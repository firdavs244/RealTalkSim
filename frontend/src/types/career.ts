export interface CareerRank {
  id: string;
  name: string;
  level_order: number;
  required_conversations: number;
  min_score_threshold: number;
  required_cefr: string;
  unlocked_environments: string[];
  unlocked_scenario_types: string[];
  badge_icon: string;
  is_premium_required: boolean;
}

export interface CareerHistoryEntry {
  from_rank: string;
  to_rank: string;
  promoted_at: string;
  xp_bonus: number;
}

export interface CareerProgress {
  current_rank: CareerRank | null;
  next_rank: CareerRank | null;
  successful_conversations: number;
  conversations_progress: number;
  score_progress: number;
  recent_avg_score: number;
  career_history: CareerHistoryEntry[];
  unlocked_environments: string[];
  unlocked_scenario_types: string[];
}

export interface PromotionResult {
  promoted: boolean;
  new_rank?: CareerRank;
  xp_bonus?: number;
  reason?: string;
}
