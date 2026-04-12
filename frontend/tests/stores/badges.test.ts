import { describe, it, expect } from 'vitest';
import { evaluateBadges, BADGES } from '@/constants/badges';

describe('evaluateBadges', () => {
  it('returns all badges as not earned for zero stats', () => {
    const badges = evaluateBadges({
      total_conversations: 0,
      streak_days: 0,
      pvp_wins: 0,
      words_mastered: 0,
      best_score: 0,
      level: 1,
    });
    expect(badges.every((b) => !b.earned)).toBe(true);
  });

  it('earns first_conversation badge', () => {
    const badges = evaluateBadges({
      total_conversations: 1,
      streak_days: 0,
      pvp_wins: 0,
      words_mastered: 0,
      best_score: 0,
      level: 1,
    });
    const badge = badges.find((b) => b.id === 'first_conversation');
    expect(badge?.earned).toBe(true);
  });

  it('earns streak badges', () => {
    const badges = evaluateBadges({
      total_conversations: 0,
      streak_days: 7,
      pvp_wins: 0,
      words_mastered: 0,
      best_score: 0,
      level: 1,
    });
    expect(badges.find((b) => b.id === 'streak_3')?.earned).toBe(true);
    expect(badges.find((b) => b.id === 'streak_7')?.earned).toBe(true);
  });

  it('earns pvp_winner badge', () => {
    const badges = evaluateBadges({
      total_conversations: 0,
      streak_days: 0,
      pvp_wins: 1,
      words_mastered: 0,
      best_score: 0,
      level: 1,
    });
    expect(badges.find((b) => b.id === 'pvp_winner')?.earned).toBe(true);
  });

  it('returns correct total count', () => {
    expect(BADGES.length).toBe(8);
  });
});
