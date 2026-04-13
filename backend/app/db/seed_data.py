"""Seed data — initial scenarios, vocabulary, missions, and demo user.

Run once or idempotently to populate the database with starter content.
"""

import asyncio
from datetime import date, datetime, timezone

from app.core.logging_config import get_logger
from app.db.session import async_session_factory
from app.models.career import CareerRank
from app.models.roulette import RoulettePrize
from app.models.scenario import Scenario
from app.models.vocabulary import UserVocabulary
from app.models.mission import DailyMission
from app.models.user import User
from app.repositories.scenario_repo import ScenarioRepository
from app.repositories.user_repo import UserRepository

logger = get_logger(__name__)

_SEED_CAREER_RANKS: list[dict[str, object]] = [
    {
        "name": "Intern",
        "level_order": 1,
        "required_conversations": 0,
        "min_score_threshold": 50,
        "required_cefr": "A1",
        "unlocked_environments": ["office"],
        "unlocked_scenario_types": ["introduction", "simple_task"],
        "badge_icon": "📎",
        "is_premium_required": False,
    },
    {
        "name": "Junior Employee",
        "level_order": 2,
        "required_conversations": 5,
        "min_score_threshold": 55,
        "required_cefr": "A2",
        "unlocked_environments": ["office", "airport"],
        "unlocked_scenario_types": ["introduction", "simple_task", "report_update"],
        "badge_icon": "📝",
        "is_premium_required": False,
    },
    {
        "name": "Employee",
        "level_order": 3,
        "required_conversations": 15,
        "min_score_threshold": 60,
        "required_cefr": "B1",
        "unlocked_environments": ["office", "airport"],
        "unlocked_scenario_types": ["introduction", "simple_task", "report_update", "giving_opinion"],
        "badge_icon": "📋",
        "is_premium_required": False,
    },
    {
        "name": "Senior Employee",
        "level_order": 4,
        "required_conversations": 30,
        "min_score_threshold": 65,
        "required_cefr": "B1+",
        "unlocked_environments": ["office", "airport"],
        "unlocked_scenario_types": ["introduction", "simple_task", "report_update", "giving_opinion", "problem_solving"],
        "badge_icon": "📊",
        "is_premium_required": False,
    },
    {
        "name": "Team Lead",
        "level_order": 5,
        "required_conversations": 50,
        "min_score_threshold": 70,
        "required_cefr": "B2",
        "unlocked_environments": ["office", "airport"],
        "unlocked_scenario_types": ["introduction", "simple_task", "report_update", "giving_opinion", "problem_solving", "team_meeting", "feedback_giving"],
        "badge_icon": "👥",
        "is_premium_required": False,
    },
    {
        "name": "Manager",
        "level_order": 6,
        "required_conversations": 80,
        "min_score_threshold": 75,
        "required_cefr": "B2+",
        "unlocked_environments": ["office", "airport"],
        "unlocked_scenario_types": ["introduction", "simple_task", "report_update", "giving_opinion", "problem_solving", "team_meeting", "feedback_giving", "conflict_resolution", "client_call"],
        "badge_icon": "💼",
        "is_premium_required": False,
    },
    {
        "name": "Director",
        "level_order": 7,
        "required_conversations": 120,
        "min_score_threshold": 80,
        "required_cefr": "C1",
        "unlocked_environments": ["office", "airport"],
        "unlocked_scenario_types": ["introduction", "simple_task", "report_update", "giving_opinion", "problem_solving", "team_meeting", "feedback_giving", "conflict_resolution", "client_call", "board_presentation", "strategy_discussion"],
        "badge_icon": "🏛️",
        "is_premium_required": True,
    },
    {
        "name": "CEO",
        "level_order": 8,
        "required_conversations": 170,
        "min_score_threshold": 85,
        "required_cefr": "C1+",
        "unlocked_environments": ["office", "airport"],
        "unlocked_scenario_types": ["introduction", "simple_task", "report_update", "giving_opinion", "problem_solving", "team_meeting", "feedback_giving", "conflict_resolution", "client_call", "board_presentation", "strategy_discussion", "press_interview", "investor_pitch"],
        "badge_icon": "👑",
        "is_premium_required": True,
    },
]

_SEED_ROULETTE_PRIZES: list[dict[str, object]] = [
    {"name": "+50 XP", "prize_type": "xp", "value": 50, "probability_free": 0.30, "probability_premium": 0.20, "rarity": "common", "description_uz": "50 ta qo'shimcha XP", "icon": "⭐"},
    {"name": "+100 XP", "prize_type": "xp", "value": 100, "probability_free": 0.20, "probability_premium": 0.20, "rarity": "common", "description_uz": "100 ta qo'shimcha XP", "icon": "🌟"},
    {"name": "+200 XP", "prize_type": "xp", "value": 200, "probability_free": 0.10, "probability_premium": 0.15, "rarity": "uncommon", "description_uz": "200 ta qo'shimcha XP", "icon": "💫"},
    {"name": "+500 XP", "prize_type": "xp", "value": 500, "probability_free": 0.03, "probability_premium": 0.13, "rarity": "rare", "description_uz": "500 ta qo'shimcha XP", "icon": "🔥"},
    {"name": "Streak Freeze", "prize_type": "streak_freeze", "value": 1, "probability_free": 0.15, "probability_premium": 0.15, "rarity": "uncommon", "description_uz": "1 kunlik streak himoyasi", "icon": "🛡️"},
    {"name": "Hint Token", "prize_type": "hint_token", "value": 1, "probability_free": 0.12, "probability_premium": 0.10, "rarity": "common", "description_uz": "1 ta bepul hint (ballsiz)", "icon": "💡"},
    {"name": "2x XP Boost", "prize_type": "xp_boost", "value": 1, "probability_free": 0.05, "probability_premium": 0.05, "rarity": "rare", "description_uz": "Keyingi suhbatda 2x XP", "icon": "⚡"},
    {"name": "1-day Premium", "prize_type": "premium_trial", "value": 1, "probability_free": 0.03, "probability_premium": 0.02, "rarity": "rare", "description_uz": "1 kunlik Premium sinov", "icon": "👑"},
    {"name": "1-week Premium", "prize_type": "premium_trial", "value": 7, "probability_free": 0.02, "probability_premium": 0.00, "rarity": "legendary", "description_uz": "1 haftalik Premium!", "icon": "💎"},
]

_SEED_SCENARIOS: list[dict[str, object]] = [
    {
        "environment": "office",
        "difficulty": "A1",
        "npc_name": "Sarah Chen",
        "npc_role": "Office Manager",
        "npc_personality_prompt": "You are Sarah Chen, a friendly office manager. You speak clearly and simply. Be patient with beginners.",
        "situation_title": "First Day at Work",
        "situation_description": "You are starting your first day at a new office. Sarah greets you and asks basic questions.",
        "npc_opening_line": "Hello! Welcome to our office. My name is Sarah. What is your name?",
        "required_words": ["name", "nice", "work"],
        "hint_level_1": "Introduce yourself and say something nice",
        "hint_level_2": "Say: My name is ___. Nice to meet you. I am happy to work here.",
        "hint_level_3": "My name is [your name]. Nice to meet you, Sarah. I am excited to work here.",
        "hint_uzbek": "Mening ismim ___. Tanishganimdan xursandman. Bu yerda ishlashdan xursandman.",
        "good_outcome_description": "Sarah smiles warmly and shows you to your desk.",
        "bad_outcome_description": "Sarah looks confused but tries to help anyway.",
        "xp_reward": 100,
        "is_generated": False,
    },
    {
        "environment": "office",
        "difficulty": "A2",
        "npc_name": "David Park",
        "npc_role": "Team Leader",
        "npc_personality_prompt": "You are David Park, a supportive team leader. You use clear language and encourage questions.",
        "situation_title": "Team Meeting Discussion",
        "situation_description": "David is leading a team meeting and asks you to share updates on your project.",
        "npc_opening_line": "Good morning everyone! Let's start with project updates. Can you tell us about your progress this week?",
        "required_words": ["meeting", "deadline", "schedule", "update"],
        "hint_level_1": "Talk about your project progress and any upcoming deadlines",
        "hint_level_2": "Share what you completed and mention the deadline you are working toward",
        "hint_level_3": "Thank you, David. This week I completed the report. The deadline is Friday and we are on schedule.",
        "hint_uzbek": "Rahmat, David. Bu hafta hisobotni tugatdim. Muddati juma va biz jadvalda turibmiz.",
        "good_outcome_description": "David nods approvingly and thanks you for the clear update.",
        "bad_outcome_description": "David asks follow-up questions trying to understand your progress.",
        "xp_reward": 100,
    },
    {
        "environment": "airport",
        "difficulty": "A1",
        "npc_name": "Officer Johnson",
        "npc_role": "Immigration Officer",
        "npc_personality_prompt": "You are a calm, professional immigration officer at the airport. You ask standard questions.",
        "situation_title": "Passport Control",
        "situation_description": "You arrive at the airport and need to go through passport control.",
        "npc_opening_line": "Good afternoon. Passport, please. What is the purpose of your visit?",
        "required_words": ["passport", "visit", "stay"],
        "hint_level_1": "Tell the officer why you are visiting and how long you will stay",
        "hint_level_2": "Say: Here is my passport. I am here for ___. I will stay for ___ days.",
        "hint_level_3": "Here is my passport. I am here for vacation. I will stay for seven days.",
        "hint_uzbek": "Mana pasportim. Men dam olish uchun keldim. Yetti kun turaman.",
        "good_outcome_description": "The officer stamps your passport and waves you through with a nod.",
        "bad_outcome_description": "The officer asks additional questions about your trip.",
        "xp_reward": 100,
        "is_generated": False,
    },
    {
        "environment": "airport",
        "difficulty": "A2",
        "npc_name": "Lisa",
        "npc_role": "Airline Staff",
        "npc_personality_prompt": "You are Lisa, a helpful airline check-in attendant. You help passengers with their flights.",
        "situation_title": "Check-in Counter",
        "situation_description": "You need to check in for your flight and handle your luggage.",
        "npc_opening_line": "Hello! Welcome to Sky Airlines. May I see your boarding pass and passport? Where are you flying to today?",
        "required_words": ["boarding", "luggage", "gate", "flight"],
        "hint_level_1": "Show your documents and ask about the gate and luggage",
        "hint_level_2": "Give your documents and ask: Which gate is my flight? Can I check my luggage?",
        "hint_level_3": "Here is my boarding pass and passport. I am flying to London. Which gate is my flight? I have one luggage to check.",
        "hint_uzbek": "Mana chiptam va pasportim. Men Londonga uchyapman. Reysum qaysi darvozada? Bitta yukimni topshirmoqchiman.",
        "good_outcome_description": "Lisa checks you in smoothly and directs you to your gate.",
        "bad_outcome_description": "Lisa repeats the gate information and asks you to hurry.",
        "xp_reward": 100,
    },
    {
        "environment": "restaurant",
        "difficulty": "A2",
        "npc_name": "Marco",
        "npc_role": "Waiter",
        "npc_personality_prompt": "You are Marco, an Italian restaurant waiter. You are cheerful and love describing the menu.",
        "situation_title": "Ordering Dinner",
        "situation_description": "You are at an Italian restaurant and need to order food for yourself.",
        "npc_opening_line": "Buonasera! Welcome to Casa Bella. Here is your menu. Are you ready to order, or do you need a few minutes?",
        "required_words": ["order", "menu", "recommend", "water"],
        "hint_level_1": "Ask about the menu and order something to eat and drink",
        "hint_level_2": "Ask: What do you recommend? I would like to order ___. Can I have water?",
        "hint_level_3": "Thank you for the menu, Marco. What do you recommend? I would like to order the pasta. Can I also have a glass of water, please?",
        "hint_uzbek": "Menyu uchun rahmat, Marko. Nimani tavsiya qilasiz? Men pasta buyurtma qilmoqchiman. Bir stakan suv ham berarmisiz?",
        "good_outcome_description": "Marco takes your order with a smile and promises an excellent meal.",
        "bad_outcome_description": "Marco looks a bit confused but takes your order.",
        "xp_reward": 100,
    },
    {
        "environment": "hotel",
        "difficulty": "B1",
        "npc_name": "Emily Turner",
        "npc_role": "Hotel Receptionist",
        "npc_personality_prompt": "You are Emily, a professional hotel receptionist. You handle requests efficiently and offer upgrades.",
        "situation_title": "Hotel Check-in and Complaint",
        "situation_description": "You arrive at your hotel but discover your room has an issue that needs to be resolved.",
        "npc_opening_line": "Good evening! Welcome to The Grand Hotel. I have your reservation here. Unfortunately, it seems the room you booked is currently being renovated. May I offer you an alternative?",
        "required_words": ["reservation", "room", "upgrade", "checkout", "available"],
        "hint_level_1": "Discuss the room issue and ask about alternatives or upgrades",
        "hint_level_2": "Express concern about the room. Ask about upgrade options and checkout time.",
        "hint_level_3": "I understand about the room renovation. Is there an upgrade available? What time is checkout? I had a reservation for a quiet room.",
        "hint_uzbek": "Ta'mirlash haqida tushundim. Xonani yaxshilash mumkinmi? Chiqish vaqti qachon? Men tinch xona band qilgan edim.",
        "good_outcome_description": "Emily upgrades you to a suite at no extra charge with an apologetic smile.",
        "bad_outcome_description": "Emily offers you a basic room on a different floor.",
        "xp_reward": 120,
    },
    {
        "environment": "hospital",
        "difficulty": "B1",
        "npc_name": "Dr. Williams",
        "npc_role": "General Practitioner",
        "npc_personality_prompt": "You are Dr. Williams, a patient and thorough doctor. You take time to explain medical terms simply.",
        "situation_title": "Doctor's Appointment",
        "situation_description": "You are visiting the doctor because you have been feeling unwell for a few days.",
        "npc_opening_line": "Hello, please have a seat. I see from the notes that you haven't been feeling well. Can you describe your symptoms for me?",
        "required_words": ["symptoms", "headache", "medicine", "appointment", "prescription"],
        "hint_level_1": "Describe your symptoms and ask about treatment options",
        "hint_level_2": "Tell about your headache and other symptoms. Ask about medicine and follow-up.",
        "hint_level_3": "Thank you, Doctor. My symptoms include a bad headache and sore throat. Could you prescribe some medicine? Should I schedule another appointment?",
        "hint_uzbek": "Rahmat, doktor. Simptomlarim qattiq bosh og'rig'i va tomoq og'rig'i. Dori yozib bera olasizmi? Yana uchrashuv belgilaymmi?",
        "good_outcome_description": "Dr. Williams writes a prescription and gives you helpful advice about recovery.",
        "bad_outcome_description": "Dr. Williams orders additional tests to understand your condition better.",
        "xp_reward": 120,
    },
    {
        "environment": "job_interview",
        "difficulty": "B1",
        "npc_name": "Amanda Foster",
        "npc_role": "HR Manager",
        "npc_personality_prompt": "You are Amanda Foster, an experienced HR manager. You are professional but warm, and you look for clear communication skills.",
        "situation_title": "Job Interview",
        "situation_description": "You are at a job interview for a software developer position.",
        "npc_opening_line": "Welcome, thank you for coming in today. I've reviewed your resume and I'm impressed. Could you tell me about your experience and why you're interested in this position?",
        "required_words": ["experience", "skills", "team", "challenge", "opportunity"],
        "hint_level_1": "Talk about your experience, skills, and why you want this job",
        "hint_level_2": "Mention your experience and skills. Explain why this opportunity interests you.",
        "hint_level_3": "Thank you, Amanda. I have three years of experience in software development. My key skills include Python and teamwork. I see this position as a great opportunity and I enjoy tackling new challenges.",
        "hint_uzbek": "Rahmat, Amanda. Men dasturiy ta'minotda uch yillik tajribam bor. Asosiy ko'nikmalarim Python va jamoada ishlash. Bu lavozimni zo'r imkoniyat deb bilaman va yangi qiyinchiliklarni yoqtiraman.",
        "good_outcome_description": "Amanda is impressed with your answers and invites you for a second round interview.",
        "bad_outcome_description": "Amanda thanks you for your time and says she'll be in touch.",
        "xp_reward": 150,
    },
    {
        "environment": "shopping_mall",
        "difficulty": "A2",
        "npc_name": "Jake",
        "npc_role": "Store Associate",
        "npc_personality_prompt": "You are Jake, an enthusiastic store associate. You love helping customers find what they need.",
        "situation_title": "Shopping for Clothes",
        "situation_description": "You are shopping for clothes and need help finding the right size and style.",
        "npc_opening_line": "Hey there! Welcome to Style Zone. Are you looking for something specific today, or just browsing?",
        "required_words": ["size", "price", "try", "color"],
        "hint_level_1": "Ask about sizes, colors, and if you can try something on",
        "hint_level_2": "Say what you're looking for, ask about size and price, request to try it on.",
        "hint_level_3": "Hi Jake! I'm looking for a jacket. Do you have this in a medium size? What's the price? I'd like to try it on. Do you have it in blue color?",
        "hint_uzbek": "Salom, Jeyk! Men kurtka qidiryapman. Buni o'rta o'lchamda bormi? Narxi qancha? Kiyib ko'rmoqchiman. Ko'k rangda bormi?",
        "good_outcome_description": "Jake helps you find the perfect jacket and offers a loyalty card.",
        "bad_outcome_description": "Jake doesn't have your size but suggests checking back next week.",
        "xp_reward": 100,
    },
    {
        "environment": "bank",
        "difficulty": "B1",
        "npc_name": "Rachel Kim",
        "npc_role": "Bank Teller",
        "npc_personality_prompt": "You are Rachel Kim, a professional bank teller. You explain financial services clearly and are very detail-oriented.",
        "situation_title": "Opening a Bank Account",
        "situation_description": "You need to open a new bank account and learn about available services.",
        "npc_opening_line": "Good morning! Welcome to City Bank. How may I assist you today?",
        "required_words": ["account", "savings", "transfer", "interest", "balance"],
        "hint_level_1": "Ask about opening an account and available banking services",
        "hint_level_2": "Say you want to open an account. Ask about savings, interest rates, and transfers.",
        "hint_level_3": "Good morning. I'd like to open a savings account. Could you tell me about the interest rate? I'll also need to make international transfers. What's the minimum balance required?",
        "hint_uzbek": "Xayrli tong. Men jamg'arma hisobi ochmoqchiman. Foiz stavkasi haqida aytib bera olasizmi? Xalqaro o'tkazmalar ham kerak bo'ladi. Minimal balans qancha bo'lishi kerak?",
        "good_outcome_description": "Rachel sets up your account efficiently and welcomes you as a new customer.",
        "bad_outcome_description": "Rachel asks for additional documentation before opening the account.",
        "xp_reward": 120,
    },
]


async def seed_database() -> None:
    """Seed the database with initial data (idempotent).

    Checks if scenarios already exist before inserting.
    Creates a demo user for development testing.
    """
    async with async_session_factory() as session:
        # Seed career ranks
        from sqlalchemy import select
        rank_check = await session.execute(
            select(CareerRank).limit(1)
        )
        intern_rank_id = None
        if rank_check.scalar_one_or_none() is None:
            for rd in _SEED_CAREER_RANKS:
                rank = CareerRank(**rd)
                session.add(rank)
                if rd["level_order"] == 1:
                    await session.flush()
                    intern_rank_id = rank.id
            await session.flush()
            logger.info("seeded_%d_career_ranks", len(_SEED_CAREER_RANKS))
        else:
            logger.info("career_ranks_already_exist, skipping")
            result = await session.execute(
                select(CareerRank).where(CareerRank.level_order == 1)
            )
            intern = result.scalar_one_or_none()
            if intern:
                intern_rank_id = intern.id

        # Seed roulette prizes
        prize_check = await session.execute(
            select(RoulettePrize).limit(1)
        )
        if prize_check.scalar_one_or_none() is None:
            for pd in _SEED_ROULETTE_PRIZES:
                prize = RoulettePrize(**pd)
                session.add(prize)
            await session.flush()
            logger.info("seeded_%d_roulette_prizes", len(_SEED_ROULETTE_PRIZES))
        else:
            logger.info("roulette_prizes_already_exist, skipping")

        # Check if scenarios already exist
        scenario_repo = ScenarioRepository(session)
        existing = await scenario_repo.get_active(limit=1)
        if existing:
            logger.info("seed_data_already_exists, skipping scenario seeding")
        else:
            for s in _SEED_SCENARIOS:
                await scenario_repo.create(dict(s))
            logger.info("seeded_%d_scenarios", len(_SEED_SCENARIOS))

        # Seed daily missions for today
        today = date.today()
        mission_check = await session.execute(
            select(DailyMission).where(DailyMission.active_date == today).limit(1)
        )
        if mission_check.scalar_one_or_none() is None:
            missions_data = [
                {
                    "title": "First Steps",
                    "description": "Complete a conversation at the office",
                    "environment": "office",
                    "difficulty": "A2",
                    "target_words": ["meeting", "deadline", "schedule"],
                    "xp_reward": 200,
                    "active_date": today,
                    "is_premium": False,
                },
                {
                    "title": "Airport Navigator",
                    "description": "Navigate through airport situations",
                    "environment": "airport",
                    "difficulty": "A2",
                    "target_words": ["boarding", "passport", "gate"],
                    "xp_reward": 200,
                    "active_date": today,
                    "is_premium": False,
                },
                {
                    "title": "Hotel Check-in Pro",
                    "description": "Handle a hotel check-in conversation",
                    "environment": "hotel",
                    "difficulty": "B1",
                    "target_words": ["reservation", "checkout", "amenities"],
                    "xp_reward": 300,
                    "active_date": today,
                    "is_premium": True,
                },
            ]
            for md in missions_data:
                mission = DailyMission(**md)
                session.add(mission)
            await session.flush()
            logger.info("seeded_%d_daily_missions", len(missions_data))
        else:
            logger.info("daily_missions_already_exist, skipping mission seeding")

        # Create demo user if not exists
        user_repo = UserRepository(session)
        demo = await user_repo.get_by_email("demo@realtalk.uz")
        if demo is None:
            from passlib.context import CryptContext
            pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
            demo_user = User(
                email="demo@realtalk.uz",
                hashed_password=pwd_ctx.hash("demo1234"),
                full_name="Demo User",
                preferred_level="A2",
                xp=1250,
                level=5,
                streak_days=7,
                is_premium=False,
                career_rank_id=intern_rank_id,
                successful_conversations=0,
            )
            session.add(demo_user)
            await session.flush()

            # Add demo vocabulary entries
            demo_words = [
                {"word": "deadline", "translation": "muddat", "example_sentence": "The project deadline is next Friday.", "source_environment": "office", "mastery_level": 80, "usage_count": 8, "times_correct": 6, "times_incorrect": 2},
                {"word": "reservation", "translation": "band qilish", "example_sentence": "I have a reservation for two nights.", "source_environment": "hotel", "mastery_level": 60, "usage_count": 5, "times_correct": 3, "times_incorrect": 2},
                {"word": "boarding pass", "translation": "chiqish kartasi", "example_sentence": "Please show your boarding pass at the gate.", "source_environment": "airport", "mastery_level": 100, "usage_count": 10, "times_correct": 9, "times_incorrect": 1},
                {"word": "prescription", "translation": "retsept", "example_sentence": "The doctor wrote a prescription for antibiotics.", "source_environment": "hospital", "mastery_level": 40, "usage_count": 4, "times_correct": 2, "times_incorrect": 2},
                {"word": "recommend", "translation": "tavsiya qilmoq", "example_sentence": "What do you recommend from the menu?", "source_environment": "restaurant", "mastery_level": 80, "usage_count": 7, "times_correct": 5, "times_incorrect": 2},
                {"word": "experience", "translation": "tajriba", "example_sentence": "I have three years of experience in this field.", "source_environment": "job_interview", "mastery_level": 60, "usage_count": 6, "times_correct": 4, "times_incorrect": 2},
                {"word": "balance", "translation": "balans", "example_sentence": "What is the minimum balance for this account?", "source_environment": "bank", "mastery_level": 20, "usage_count": 2, "times_correct": 1, "times_incorrect": 1},
                {"word": "schedule", "translation": "jadval", "example_sentence": "Let me check the meeting schedule.", "source_environment": "office", "mastery_level": 80, "usage_count": 9, "times_correct": 7, "times_incorrect": 2},
            ]
            for w in demo_words:
                vocab = UserVocabulary(user_id=demo_user.id, **w)
                session.add(vocab)
            await session.flush()
            logger.info("seeded_demo_user demo@realtalk.uz with %d vocabulary words", len(demo_words))
        else:
            logger.info("demo_user_already_exists, skipping")

        # Create leaderboard users if not enough users exist
        all_users = await session.execute(select(User).limit(15))
        user_count = len(all_users.scalars().all())
        if user_count < 5:
            from passlib.context import CryptContext
            pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
            leaderboard_users = [
                {"full_name": "Aziza Karimova", "email": "aziza@example.com", "xp": 3200, "level": 8, "streak_days": 14},
                {"full_name": "James Wilson", "email": "james@example.com", "xp": 2800, "level": 7, "streak_days": 10},
                {"full_name": "Nodira Alimova", "email": "nodira@example.com", "xp": 2100, "level": 6, "streak_days": 8},
                {"full_name": "Park Jimin", "email": "jimin@example.com", "xp": 1800, "level": 5, "streak_days": 5},
                {"full_name": "Sardor Toshmatov", "email": "sardor@example.com", "xp": 1500, "level": 5, "streak_days": 12},
                {"full_name": "Maria Garcia", "email": "maria@example.com", "xp": 1100, "level": 4, "streak_days": 3},
                {"full_name": "Dilshod Umarov", "email": "dilshod@example.com", "xp": 900, "level": 3, "streak_days": 6},
                {"full_name": "Emma Johnson", "email": "emma@example.com", "xp": 600, "level": 2, "streak_days": 2},
                {"full_name": "Bekzod Rahimov", "email": "bekzod@example.com", "xp": 400, "level": 2, "streak_days": 1},
                {"full_name": "Yuki Tanaka", "email": "yuki@example.com", "xp": 200, "level": 1, "streak_days": 0},
            ]
            hashed = pwd_ctx.hash("password123")
            for u in leaderboard_users:
                lb_user = User(
                    email=u["email"],
                    hashed_password=hashed,
                    full_name=u["full_name"],
                    preferred_level="A2",
                    xp=u["xp"],
                    level=u["level"],
                    streak_days=u["streak_days"],
                    is_premium=False,
                )
                session.add(lb_user)
            await session.flush()
            logger.info("seeded_%d_leaderboard_users", len(leaderboard_users))
        else:
            logger.info("leaderboard_users_already_exist, skipping")

        await session.commit()
        logger.info("seed_data_complete")


def main() -> None:
    """Entry point for manual seeding."""
    asyncio.run(seed_database())


if __name__ == "__main__":
    main()
