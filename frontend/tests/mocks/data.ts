import type { User } from '@/types/auth';
import type { UserStats, LeaderboardEntry } from '@/types/progress';
import type { UserWord, VocabularyStats } from '@/types/vocabulary';
import type { DailyMission } from '@/types/mission';
import type { MistakeEntry } from '@/types/mistake';
import type { Scenario } from '@/types/scenario';

export const mockUser: User = {
  id: 'user-1',
  email: 'test@example.com',
  full_name: 'Test User',
  preferred_level: 'A2',
  xp: 350,
  level: 3,
  streak_days: 5,
  is_premium: false,
  created_at: '2024-01-01T00:00:00Z',
};

export const mockPremiumUser: User = {
  ...mockUser,
  id: 'user-2',
  email: 'premium@example.com',
  full_name: 'Premium User',
  is_premium: true,
};

export const mockStats: UserStats = {
  xp: 350,
  level: 3,
  streak_days: 5,
  conversations_today: 2,
  daily_limit: 5,
  average_score: 72,
  best_score: 91,
  total_conversations: 18,
  words_mastered: 24,
  xp_to_next_level: 150,
  xp_progress_percent: 70,
};

export const mockVocabStats: VocabularyStats = {
  total: 45,
  mastered: 12,
  learning: 28,
  most_missed: ['accommodation', 'receipt'],
  improving: ['schedule', 'departure'],
};

export const mockWords: UserWord[] = [
  {
    id: 'word-1',
    word: 'departure',
    translation: "jo'nab bo'lish",
    example_sentence: 'The departure time is 3pm.',
    mastery_level: 85,
    times_correct: 8,
    times_incorrect: 2,
    usage_count: 10,
    source_environment: 'airport',
    last_practiced: '2024-01-15T00:00:00Z',
  },
  {
    id: 'word-2',
    word: 'accommodation',
    translation: 'turar joy',
    example_sentence: 'We need to find accommodation.',
    mastery_level: 35,
    times_correct: 3,
    times_incorrect: 5,
    usage_count: 8,
    source_environment: 'hotel',
    last_practiced: '2024-01-14T00:00:00Z',
  },
  {
    id: 'word-3',
    word: 'invoice',
    translation: 'hisob-faktura',
    example_sentence: null,
    mastery_level: 0,
    times_correct: 0,
    times_incorrect: 0,
    usage_count: 0,
    source_environment: null,
    last_practiced: null,
  },
];

export const mockMissions: DailyMission[] = [
  {
    id: 'mission-1',
    title: 'First Conversation',
    description: 'Complete your first conversation today',
    xp_reward: 25,
    is_completed: false,
    mission_type: 'conversation_count',
    target_value: 1,
    current_value: 0,
  },
  {
    id: 'mission-2',
    title: 'Score 70+',
    description: 'Score 70 or above in a conversation',
    xp_reward: 50,
    is_completed: true,
    mission_type: 'score_threshold',
    target_value: 70,
    current_value: 72,
  },
];

export const mockMistakes: MistakeEntry[] = [
  {
    id: 'mistake-1',
    mistake_type: 'grammar',
    original_text: 'I go there yesterday',
    corrected_text: 'I went there yesterday',
    explanation: 'Use past simple tense for completed actions in the past.',
    explanation_uz: "O'tgan zamon uchun past simple ishlating.",
    occurrence_count: 3,
    is_resolved: false,
  },
  {
    id: 'mistake-2',
    mistake_type: 'vocabulary',
    original_text: 'I want to do a reservation',
    corrected_text: 'I want to make a reservation',
    explanation: 'Use "make" with reservation, not "do".',
    explanation_uz: null,
    occurrence_count: 1,
    is_resolved: true,
  },
];

export const mockLeaderboardEntries: LeaderboardEntry[] = [
  { rank: 1, user_id: 'u1', full_name: 'Alice Champion', xp_earned: 2500, level: 8 },
  { rank: 2, user_id: 'u2', full_name: 'Bob Runner', xp_earned: 2100, level: 7 },
  { rank: 3, user_id: 'u3', full_name: 'Charlie Stars', xp_earned: 1800, level: 6 },
  { rank: 4, user_id: 'user-1', full_name: 'Test User', xp_earned: 350, level: 3 },
  { rank: 5, user_id: 'u5', full_name: 'Eve Learner', xp_earned: 200, level: 2 },
];

export const mockScenario: Scenario = {
  id: 'scenario-1',
  environment: 'airport',
  difficulty: 'A2',
  title_en: 'Airport Check-in',
  title_uz: 'Aeroportda ro\'yxatdan o\'tish',
  description_en: 'Check in for your flight at the airport counter.',
  description_uz: null,
  system_prompt: '',
  npc_name: 'Sara',
  npc_role: 'Check-in Agent',
  is_premium: false,
};
