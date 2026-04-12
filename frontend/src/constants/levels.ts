export const LEVEL_THRESHOLDS = [0, 100, 250, 500, 1000, 1750, 2750, 4000, 5500, 7500] as const;
export const MAX_LEVEL = 10;

export function getXPForLevel(level: number): number {
  if (level < 1 || level >= LEVEL_THRESHOLDS.length) return 0;
  return LEVEL_THRESHOLDS[level] ?? 0;
}

export function getXPToNextLevel(xp: number, level: number): number {
  if (level >= MAX_LEVEL) return 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] ?? 0;
  return Math.max(0, nextThreshold - xp);
}

export function getXPProgressPercent(xp: number, level: number): number {
  if (level >= MAX_LEVEL) return 100;
  const currentThreshold = level > 1 ? (LEVEL_THRESHOLDS[level - 1] ?? 0) : 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] ?? 1;
  const range = nextThreshold - currentThreshold;
  if (range <= 0) return 100;
  return Math.min(100, ((xp - currentThreshold) / range) * 100);
}

export const CEFR_LEVELS = ['A1', 'A2', 'B1'] as const;
export type CEFRLevel = (typeof CEFR_LEVELS)[number];

export const LEVEL_DESCRIPTIONS: Record<CEFRLevel, string> = {
  A1: 'Beginner — Simple words and phrases',
  A2: 'Elementary — Everyday conversations',
  B1: 'Intermediate — Opinions and discussions',
};

export const MASTERY_THRESHOLD_MASTERED = 80;
