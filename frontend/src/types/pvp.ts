export type PvPStatus = 'waiting' | 'active' | 'completed' | 'cancelled';

export interface PvPBattle {
  id: string;
  player1_id: string;
  player2_id: string;
  status: PvPStatus;
  winner_id: string | null;
  player1_score: number | null;
  player2_score: number | null;
}

export interface PvPQueueRequest {
  environment: string;
  difficulty: string;
}

export interface PvPQueueResponse {
  battle_id: string;
  status: string;
}

export interface PvPQueueStatusResponse {
  battle_id: string;
  status: PvPStatus;
  opponent_name: string | null;
  environment: string;
  difficulty: string;
  current_turn: number;
  max_turns: number;
  player1_role: string;
  player2_role: string | null;
  player1_score: number;
  player2_score: number;
  your_role: string | null;
  your_player: 'player1' | 'player2';
}

export interface PvPBattleInfo {
  battle_id: string;
  opponent_name: string;
  player_score: number | null;
  opponent_score: number | null;
  won: boolean;
  environment: string;
  difficulty: string;
  played_at: string | null;
}

export interface PvPHistoryResponse {
  battles: PvPBattleInfo[];
  total: number;
}

export interface PvPTurnResult {
  turn: number;
  turn_score: number;
  message: string;
  player1_score: number;
  player2_score: number;
  current_turn: number;
  is_final: boolean;
  player: 'player1' | 'player2';
  winner_id?: string;
}

export interface PvPWSMessage {
  type: string;
  [key: string]: unknown;
}
