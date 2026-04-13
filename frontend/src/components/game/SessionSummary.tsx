import { useState, useEffect } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { ScoreBreakdown } from './ScoreBreakdown';
import { WordsProgress } from './WordsProgress';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { cn } from '@/utils/cn';
import { useAuthStore } from '@/stores/auth.store';
import { getXPProgressPercent } from '@/constants/levels';
import type { useConversation } from '@/hooks/useConversation';

interface SessionSummaryProps {
  conversation: ReturnType<typeof useConversation>;
  onTryAgain: () => void;
  onDashboard: () => void;
}

export function SessionSummary({
  conversation,
  onTryAgain,
  onDashboard,
}: SessionSummaryProps): React.ReactElement {
  const { summary, isLoading, turnHistory } = conversation;
  const updateUser = useAuthStore((s) => s.updateUser);
  const user = useAuthStore((s) => s.user);
  const [animatedScore, setAnimatedScore] = useState(0);

  // Animate score counter
  useEffect(() => {
    if (!summary) return;
    const target = summary.total_score;
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      setAnimatedScore(current);
      if (current >= target) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [summary]);

  // Update user XP when summary loads
  useEffect(() => {
    if (summary && user) {
      const newXP = user.xp + summary.xp_earned;
      updateUser({
        xp: newXP,
        level: summary.new_level ?? user.level,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary]);

  if (isLoading || !summary) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <Spinner size="lg" className="text-indigo-400" />
        <p className="text-sm text-gray-400">Analyzing your conversation...</p>
      </div>
    );
  }

  const score = summary.total_score;
  const scoreColor = score >= 70 ? 'text-emerald-600' : score >= 50 ? 'text-amber-600' : 'text-rose-600';
  const ringColor = score >= 70 ? 'stroke-emerald-500' : score >= 50 ? 'stroke-amber-500' : 'stroke-rose-500';
  const scoreLabel =
    score >= 90 ? 'Outstanding!' :
    score >= 80 ? 'Great job!' :
    score >= 70 ? 'Well done!' :
    score >= 60 ? 'Good effort!' :
    score >= 50 ? 'Keep practicing!' : "Don't give up!";

  const outcomeColor =
    score >= 70 ? 'border-emerald-500 bg-emerald-50' :
    score >= 50 ? 'border-amber-500 bg-amber-50' : 'border-rose-500 bg-rose-50';
  const outcomeIcon = score >= 70 ? '✅' : score >= 50 ? '⚠️' : '⚠️';

  // Calculate average feedback from turns
  const avgFeedback = turnHistory.length > 0 ? {
    vocabulary: Math.round(turnHistory.reduce((sum: number, turn) => sum + turn.feedback.vocabulary_score, 0) / turnHistory.length),
    grammar: Math.round(turnHistory.reduce((sum: number, turn) => sum + turn.feedback.grammar_score, 0) / turnHistory.length),
    tone: Math.round(turnHistory.reduce((sum: number, turn) => sum + turn.feedback.tone_score, 0) / turnHistory.length),
    completeness: Math.round(turnHistory.reduce((sum: number, turn) => sum + turn.feedback.completeness_score, 0) / turnHistory.length),
  } : { vocabulary: 0, grammar: 0, tone: 0, completeness: 0 };

  const lastTurnFeedback = turnHistory[turnHistory.length - 1]?.feedback;
  void lastTurnFeedback; // available for future use
  const xpProgress = user ? getXPProgressPercent(user.xp + summary.xp_earned, summary.new_level ?? user.level) : 0;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-[420px] w-full mx-4 max-h-[85vh] overflow-y-auto">
        <div className="py-6 px-5 space-y-5">
          {/* Score Circle */}
          <div className="text-center">
            <div className="relative inline-block w-24 h-24 mb-2">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#E5E7EB" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  className={ringColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(animatedScore / 100) * 264} 264`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={cn('text-2xl font-bold', scoreColor)}>{animatedScore}</span>
              </div>
            </div>
            <p className="text-sm text-gray-500">{scoreLabel}</p>
          </div>

          {/* Outcome */}
          <div className={cn('border-l-4 rounded-lg p-3', outcomeColor)}>
            <p className="text-sm text-gray-800">{outcomeIcon} {summary.outcome_description}</p>
          </div>

          {/* Score Breakdown - compact */}
          <ScoreBreakdown
            vocabulary={avgFeedback.vocabulary}
            grammar={avgFeedback.grammar}
            tone={avgFeedback.tone}
            completeness={avgFeedback.completeness}
          />

          {/* XP - compact */}
          <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4">
            <p className="text-xl font-bold text-amber-700 mb-1">+{summary.xp_earned} XP</p>
            <ProgressBar value={xpProgress} color="bg-amber-500" size="sm" />
            <p className="text-xs text-amber-600 mt-1">Level {summary.new_level ?? user?.level}</p>
            {summary.level_up && (
              <p className="text-base font-semibold text-indigo-700 mt-1">
                🎉 Level Up! Level {summary.new_level}!
              </p>
            )}
          </div>

          {/* Career Promotion */}
          {summary.promotion?.promoted && summary.promotion.new_rank && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-4 text-center">
              <span className="text-3xl block mb-1">{summary.promotion.new_rank.badge_icon}</span>
              <p className="text-sm font-semibold text-indigo-900">Promoted to {summary.promotion.new_rank.name}!</p>
              {summary.promotion.xp_bonus && (
                <p className="text-xs text-indigo-600 mt-0.5">+{summary.promotion.xp_bonus} XP bonus</p>
              )}
            </div>
          )}

          {/* Words Progress */}
          <WordsProgress
            wordsLearned={summary.words_learned}
            wordsToReview={summary.words_to_review}
          />

          {/* Cultural Tips */}
          {summary.cultural_tips.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-medium text-gray-700 mb-1">🌍 Cultural Insight</p>
              {summary.cultural_tips.map((tip: string, i: number) => (
                <p key={i} className="text-xs text-gray-600">{tip}</p>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2">
            <Button variant="secondary" onClick={onTryAgain} fullWidth>
              Try Again
            </Button>
            <Button onClick={onDashboard} fullWidth>
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
