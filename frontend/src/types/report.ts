export interface WeeklyReport {
  id: string;
  week_start: string;
  week_end: string;
  total_conversations: number;
  average_score: number;
  best_score: number;
  worst_score: number;
  new_words_learned: number;
  total_words_mastered: number;
  streak_days_this_week: number;
  total_xp_earned: number;
  top_mistakes: Array<{ type: string; count: number }>;
  strong_areas: string[];
  weak_areas: string[];
  ai_coach_advice: string | null;
  recommended_focus: string[];
  score_trend: 'improving' | 'stable' | 'declining';
  previous_week_avg_score: number | null;
  is_read: boolean;
}

export interface ReportSummary {
  id: string;
  week_start: string;
  week_end: string;
  average_score: number;
  total_conversations: number;
  score_trend: string;
  total_xp_earned: number;
}
