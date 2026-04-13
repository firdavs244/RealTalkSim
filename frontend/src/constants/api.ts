export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    ME: '/auth/me',
  },
  SCENARIOS: {
    LIST: '/scenarios',
    ENVIRONMENTS: '/scenarios/environments',
  },
  CONVERSATIONS: {
    START: '/conversations/start',
    RESPOND: (sessionId: string): string => `/conversations/${sessionId}/respond`,
    SUMMARY: (sessionId: string): string => `/conversations/${sessionId}/summary`,
    HISTORY: '/conversations/history',
  },
  VOCABULARY: {
    LIST: '/vocabulary',
    STATS: '/vocabulary/stats',
    WEAK: '/vocabulary/weak',
  },
  MISTAKES: {
    LIST: '/mistakes',
    PATTERNS: '/mistakes/patterns',
    RESOLVE: (mistakeId: string): string => `/mistakes/${mistakeId}/resolve`,
  },
  PROGRESS: {
    STATS: '/progress/stats',
    LEADERBOARD: '/progress/leaderboard',
  },
  MISSIONS: {
    TODAY: '/missions/today',
    COMPLETE: (missionId: string): string => `/missions/${missionId}/complete`,
  },
  TRANSLATE: '/translate',
  PVP: {
    QUEUE: '/pvp/queue',
    QUEUE_STATUS: (battleId: string): string => `/pvp/queue/${battleId}/status`,
    HISTORY: '/pvp/history',
    FORFEIT: (battleId: string): string => `/pvp/${battleId}/forfeit`,
    CANCEL: (battleId: string): string => `/pvp/queue/${battleId}`,
    DETAILS: (battleId: string): string => `/pvp/${battleId}`,
  },
  CAREER: {
    PROGRESS: '/career/progress',
    RANKS: '/career/ranks',
  },
  ROULETTE: {
    STATUS: '/roulette/status',
    SPIN: '/roulette/spin',
    INVENTORY: '/roulette/inventory',
  },
  REPORTS: {
    LATEST: '/reports/latest',
    HISTORY: '/reports/history',
    MARK_READ: (reportId: string): string => `/reports/${reportId}/read`,
  },
} as const;
