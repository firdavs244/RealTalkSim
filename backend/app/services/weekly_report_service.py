"""Weekly report service — generates and retrieves weekly analytics reports."""

from datetime import date, timedelta

from sqlalchemy import func, select

from app.core.ai_client import get_ai_client, get_ai_model
from app.core.logging_config import get_logger
from app.models.base import utc_now
from app.models.conversation import ConversationSession, ConversationTurn
from app.models.mistake import MistakeLog
from app.models.vocabulary import UserVocabulary
from app.repositories.career_repo import CareerRankRepository
from app.repositories.user_repo import UserRepository
from app.repositories.weekly_report_repo import WeeklyReportRepository

logger = get_logger(__name__)


def _get_week_bounds(reference: date | None = None) -> tuple[date, date]:
    """Get Monday–Sunday bounds for the week containing the reference date."""
    today = reference or date.today()
    monday = today - timedelta(days=today.weekday())
    sunday = monday + timedelta(days=6)
    return monday, sunday


class WeeklyReportService:
    """Generates and retrieves weekly analytics reports."""

    def __init__(
        self,
        report_repo: WeeklyReportRepository,
        user_repo: UserRepository,
        rank_repo: CareerRankRepository,
    ) -> None:
        self._report_repo = report_repo
        self._user_repo = user_repo
        self._rank_repo = rank_repo

    async def generate_report(self, user_id: str, week_start: date | None = None) -> dict:
        monday, sunday = _get_week_bounds(week_start)

        existing = await self._report_repo.get_for_week(user_id, monday)
        if existing:
            return self._report_to_dict(existing)

        user = await self._user_repo.get_by_id(user_id)
        if not user:
            return {}

        db = self._report_repo.session

        # Conversations this week
        from datetime import datetime
        week_start_dt = datetime(monday.year, monday.month, monday.day)
        week_end_dt = datetime(sunday.year, sunday.month, sunday.day, 23, 59, 59)

        stmt = select(ConversationSession).where(
            ConversationSession.user_id == user_id,
            ConversationSession.status == "completed",
            ConversationSession.ended_at >= week_start_dt,
            ConversationSession.ended_at <= week_end_dt,
        )
        result = await db.execute(stmt)
        sessions = list(result.scalars().all())

        total_conversations = len(sessions)
        scores = [s.final_score for s in sessions if s.final_score is not None]
        avg_score = round(sum(scores) / max(len(scores), 1), 1) if scores else 0.0
        best_score = max(scores) if scores else 0
        worst_score = min(scores) if scores else 0
        total_xp = sum(s.total_xp_earned or 0 for s in sessions)

        # Words learned this week
        stmt = select(func.count()).select_from(UserVocabulary).where(
            UserVocabulary.user_id == user_id,
            UserVocabulary.created_at >= week_start_dt,
            UserVocabulary.created_at <= week_end_dt,
        )
        result = await db.execute(stmt)
        new_words = result.scalar_one()

        stmt = select(func.count()).select_from(UserVocabulary).where(
            UserVocabulary.user_id == user_id,
            UserVocabulary.mastery_level >= 80,
        )
        result = await db.execute(stmt)
        total_mastered = result.scalar_one()

        # Top mistakes
        stmt = (
            select(
                MistakeLog.mistake_type,
                MistakeLog.original_text,
                MistakeLog.corrected_text,
                MistakeLog.explanation,
                MistakeLog.occurrence_count,
            )
            .where(
                MistakeLog.user_id == user_id,
                MistakeLog.last_seen_at >= week_start_dt,
            )
            .order_by(MistakeLog.occurrence_count.desc())
            .limit(5)
        )
        result = await db.execute(stmt)
        mistakes_rows = result.all()
        top_mistakes = [
            {
                "type": row[0],
                "original": row[1],
                "corrected": row[2],
                "explanation": row[3],
                "count": row[4],
            }
            for row in mistakes_rows
        ]

        # Determine strong/weak areas from feedback
        session_ids = [s.id for s in sessions]
        strong_areas: list[str] = []
        weak_areas: list[str] = []
        if session_ids:
            stmt = select(ConversationTurn.feedback).where(
                ConversationTurn.session_id.in_(session_ids),
                ConversationTurn.feedback.isnot(None),
            )
            result = await db.execute(stmt)
            feedbacks = [row[0] for row in result.all() if row[0]]

            totals = {"vocabulary": 0, "grammar": 0, "tone": 0, "completeness": 0}
            count = 0
            for fb in feedbacks:
                if isinstance(fb, dict):
                    for key in totals:
                        totals[key] += int(fb.get(f"{key}_score", 0))
                    count += 1
            if count > 0:
                avgs = {k: v / count for k, v in totals.items()}
                for area, score in sorted(avgs.items(), key=lambda x: x[1], reverse=True):
                    if score >= 18:
                        strong_areas.append(area.replace("_", " ").title())
                    elif score < 14:
                        weak_areas.append(area.replace("_", " ").title())

        # Previous week comparison
        prev_monday = monday - timedelta(days=7)
        prev_report = await self._report_repo.get_for_week(user_id, prev_monday)
        previous_avg = prev_report.average_score if prev_report else None
        if previous_avg is not None:
            if avg_score > previous_avg + 2:
                score_trend = "improving"
            elif avg_score < previous_avg - 2:
                score_trend = "declining"
            else:
                score_trend = "stable"
        else:
            score_trend = "stable"

        # Generate AI coach advice
        career_rank_name = "Intern"
        if user.career_rank_id:
            rank = await self._rank_repo.get_by_id(user.career_rank_id)
            if rank:
                career_rank_name = rank.name

        ai_advice = await self._generate_ai_coach_advice(
            total=total_conversations,
            avg=avg_score,
            prev_avg=previous_avg,
            trend=score_trend,
            top_mistakes=top_mistakes,
            strong=strong_areas,
            weak=weak_areas,
            rank=career_rank_name,
            new_words=new_words,
            level=user.preferred_level,
        )

        recommended_focus = weak_areas[:3] if weak_areas else ["General practice"]

        report = await self._report_repo.create({
            "user_id": user_id,
            "week_start": monday,
            "week_end": sunday,
            "total_conversations": total_conversations,
            "average_score": avg_score,
            "best_score": best_score,
            "worst_score": worst_score,
            "new_words_learned": new_words,
            "total_words_mastered": total_mastered,
            "streak_days_this_week": min(user.streak_days, 7),
            "total_xp_earned": total_xp,
            "top_mistakes": top_mistakes,
            "strong_areas": strong_areas,
            "weak_areas": weak_areas,
            "ai_coach_advice": ai_advice,
            "recommended_focus": recommended_focus,
            "score_trend": score_trend,
            "previous_week_avg_score": previous_avg,
            "generated_at": utc_now(),
            "is_read": False,
        })

        return self._report_to_dict(report)

    async def _generate_ai_coach_advice(
        self,
        total: int,
        avg: float,
        prev_avg: float | None,
        trend: str,
        top_mistakes: list[dict],
        strong: list[str],
        weak: list[str],
        rank: str,
        new_words: int,
        level: str,
    ) -> str:
        mistakes_text = "; ".join(
            f"{m['type']}: '{m.get('original', '')}' → '{m.get('corrected', '')}' ({m['count']}x)"
            for m in top_mistakes[:3]
        ) if top_mistakes else "none"

        prompt = f"""You are a personal English coach for an Uzbek learner.

This week's stats:
- Conversations: {total}
- Average score: {avg} (last week: {prev_avg or 'N/A'}, trend: {trend})
- Most common mistakes: {mistakes_text}
- Strong areas: {', '.join(strong) if strong else 'none yet'}
- Weak areas: {', '.join(weak) if weak else 'none yet'}
- Current career rank: {rank}
- Words learned this week: {new_words}
- CEFR level: {level}

Write a personalized weekly coaching message in UZBEK language. Include:
1. Brief encouragement (1-2 sentences)
2. Analysis of their biggest weakness this week (2-3 sentences, with specific examples from their mistakes)
3. Concrete practice plan for next week (3 specific tasks/goals)
4. One grammar or vocabulary tip relevant to their mistakes

Keep it warm, motivating, and actionable. Max 200 words."""

        try:
            client = get_ai_client()
            model = get_ai_model()
            response = await client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=500,
                temperature=0.7,
            )
            return response.choices[0].message.content or ""
        except Exception:
            logger.warning("ai_coach_advice_generation_failed")
            return "Bu hafta yaxshi ish qildingiz! Davom eting va har kuni mashq qiling."

    async def get_latest_report(self, user_id: str, is_premium: bool) -> dict:
        monday, _ = _get_week_bounds()
        report = await self._report_repo.get_for_week(user_id, monday)
        if not report:
            report_dict = await self.generate_report(user_id)
            if not report_dict:
                return {}
            report = await self._report_repo.get_for_week(user_id, monday)
            if not report:
                return report_dict

        full = self._report_to_dict(report)

        if not is_premium:
            full["top_mistakes"] = (full.get("top_mistakes") or [])[:2]
            full["ai_coach_advice"] = None
            full["recommended_focus"] = None
            full["strong_areas"] = (full.get("strong_areas") or [])[:1]
            full["weak_areas"] = (full.get("weak_areas") or [])[:1]
            full["is_full_report"] = False
            full["premium_cta"] = "To'liq hisobot va AI coach maslahati uchun Premium ga o'ting"
        else:
            full["is_full_report"] = True
            full["premium_cta"] = None

        return full

    async def get_report_history(self, user_id: str, limit: int = 8) -> list[dict]:
        reports = await self._report_repo.get_history(user_id, limit)
        return [
            {
                "week_start": r.week_start.isoformat(),
                "week_end": r.week_end.isoformat(),
                "average_score": r.average_score,
                "score_trend": r.score_trend,
                "total_conversations": r.total_conversations,
                "is_read": r.is_read,
            }
            for r in reports
        ]

    async def mark_as_read(self, user_id: str, report_id: str) -> bool:
        report = await self._report_repo.get_by_id(report_id)
        if not report or report.user_id != user_id:
            return False
        report.is_read = True
        await self._report_repo.session.flush()
        return True

    def _report_to_dict(self, report) -> dict:
        return {
            "id": report.id,
            "user_id": report.user_id,
            "week_start": report.week_start.isoformat(),
            "week_end": report.week_end.isoformat(),
            "total_conversations": report.total_conversations,
            "average_score": report.average_score,
            "best_score": report.best_score,
            "worst_score": report.worst_score,
            "new_words_learned": report.new_words_learned,
            "total_words_mastered": report.total_words_mastered,
            "streak_days_this_week": report.streak_days_this_week,
            "total_xp_earned": report.total_xp_earned,
            "top_mistakes": report.top_mistakes,
            "strong_areas": report.strong_areas,
            "weak_areas": report.weak_areas,
            "ai_coach_advice": report.ai_coach_advice,
            "recommended_focus": report.recommended_focus,
            "score_trend": report.score_trend,
            "previous_week_avg_score": report.previous_week_avg_score,
            "generated_at": report.generated_at.isoformat() if report.generated_at else None,
            "is_read": report.is_read,
        }
