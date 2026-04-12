export interface DailyMission {
  id: string;
  title: string;
  description: string;
  environment: string;
  difficulty: string;
  target_words: string[];
  xp_reward: number;
  is_premium: boolean;
  completed: boolean;
  completed_at: string | null;
}

export interface MissionsResponse {
  missions: DailyMission[];
  date: string;
}

export interface MissionCompleteResponse {
  mission_id: string;
  xp_earned: number;
  message: string;
}
