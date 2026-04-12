export interface UserStats {
  xp: number;
  level: number;
  streak_days: number;
  conversations_today: number;
  daily_limit: number;
  average_score: number;
  best_score: number;
  total_conversations: number;
  words_mastered: number;
  xp_to_next_level: number;
  xp_progress_percent: number;
  pvp_wins: number;
  pvp_total: number;
  environments_completed: string[];
  is_premium: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  full_name: string;
  xp_earned: number;
  level: number;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  user_rank: number | null;
  month: number;
  year: number;
  total_participants: number;
}
