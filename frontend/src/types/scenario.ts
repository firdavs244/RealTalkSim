export interface Scenario {
  id: string;
  environment: string;
  difficulty: string;
  npc_name: string;
  npc_role: string;
  situation_title: string;
  situation_description: string;
  npc_opening_line: string;
  required_words: string[];
  hint_level_1: string;
  hint_level_2: string;
  hint_level_3: string;
  hint_uzbek: string;
  good_outcome_description: string;
  bad_outcome_description: string;
  xp_reward: number;
}

export interface EnvironmentInfo {
  id: string;
  name: string;
  description: string;
  locked: boolean;
  requires: string | null;
}

export interface EnvironmentListResponse {
  environments: EnvironmentInfo[];
}
