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
  gamePath: (id: string): string => `/game/${id}`,
} as const;
