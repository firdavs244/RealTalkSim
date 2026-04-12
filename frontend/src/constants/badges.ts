export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: string;
  earned: boolean;
  earnedAt?: string;
}

export const BADGES: Omit<Badge, 'earned' | 'earnedAt'>[] = [
  {
    id: 'first_conversation',
    name: 'First Steps',
    description: 'Complete your first conversation',
    icon: '🎯',
    requirement: 'total_conversations >= 1',
  },
  {
    id: 'streak_3',
    name: 'On Fire',
    description: 'Maintain a 3-day streak',
    icon: '🔥',
    requirement: 'streak_days >= 3',
  },
  {
    id: 'streak_7',
    name: 'Week Warrior',
    description: 'Maintain a 7-day streak',
    icon: '⚡',
    requirement: 'streak_days >= 7',
  },
  {
    id: 'pvp_winner',
    name: 'Champion',
    description: 'Win your first PvP battle',
    icon: '🏆',
    requirement: 'pvp_wins >= 1',
  },
  {
    id: 'vocabulary_50',
    name: 'Word Collector',
    description: 'Learn 50 vocabulary words',
    icon: '📚',
    requirement: 'words_mastered >= 50',
  },
  {
    id: 'perfect_score',
    name: 'Perfectionist',
    description: 'Score 90+ in a conversation',
    icon: '💎',
    requirement: 'best_score >= 90',
  },
  {
    id: 'level_5',
    name: 'Rising Star',
    description: 'Reach Level 5',
    icon: '⭐',
    requirement: 'level >= 5',
  },
  {
    id: 'conversations_25',
    name: 'Chatterbox',
    description: 'Complete 25 conversations',
    icon: '💬',
    requirement: 'total_conversations >= 25',
  },
];

export function evaluateBadges(stats: {
  total_conversations: number;
  streak_days: number;
  pvp_wins: number;
  words_mastered: number;
  best_score: number;
  level: number;
}): Badge[] {
  return BADGES.map((badge) => {
    let earned = false;
    switch (badge.id) {
      case 'first_conversation':
        earned = stats.total_conversations >= 1;
        break;
      case 'streak_3':
        earned = stats.streak_days >= 3;
        break;
      case 'streak_7':
        earned = stats.streak_days >= 7;
        break;
      case 'pvp_winner':
        earned = stats.pvp_wins >= 1;
        break;
      case 'vocabulary_50':
        earned = stats.words_mastered >= 50;
        break;
      case 'perfect_score':
        earned = stats.best_score >= 90;
        break;
      case 'level_5':
        earned = stats.level >= 5;
        break;
      case 'conversations_25':
        earned = stats.total_conversations >= 25;
        break;
    }
    return { ...badge, earned };
  });
}
