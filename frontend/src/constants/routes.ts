export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/',
  VOCABULARY: '/vocabulary',
  MISTAKES: '/mistakes',
  LEADERBOARD: '/leaderboard',
  GAME: '/game/:id',
  PVP: '/pvp',
  PVP_HISTORY: '/pvp/history',
  WEEKLY_REPORT: '/report',
  gamePath: (id: string, difficulty?: string): string => {
    const base = `/game/${id}`;
    return difficulty ? `${base}?difficulty=${encodeURIComponent(difficulty)}` : base;
  },
} as const;
