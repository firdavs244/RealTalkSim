export interface ErrorDetail {
  wrong: string;
  correct: string;
  explanation_uz: string;
  rule_en: string;
}

export interface FeedbackDetail {
  vocabulary_score: number;
  grammar_score: number;
  tone_score: number;
  completeness_score: number;
  grammar_feedback: string;
  tone_feedback: string;
  suggestion: string;
  improved_version: string;
  cultural_tip: string;
  errors?: ErrorDetail[];
  corrected_full?: string;
}

export interface WordProgress {
  word: string;
  used: boolean;
  mastery_change: number;
}

export interface StartConversationRequest {
  environment: string;
  difficulty: string;
}

export interface StartConversationResponse {
  session_id: string;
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
  max_turns: number;
  current_turn: number;
}

export interface RespondRequest {
  user_response: string;
  mode: 'write' | 'speak';
  hint_level_used: number;
  translation_used: boolean;
  response_time_seconds: number | null;
}

export interface TurnResultResponse {
  turn_number: number;
  score: number;
  feedback: FeedbackDetail;
  npc_next_message: string | null;
  npc_mood: string;
  combo_count: number;
  words_progress: WordProgress[];
  xp_earned: number;
  is_final_turn: boolean;
}

export interface TurnSummary {
  turn_number: number;
  npc_message: string;
  user_response: string | null;
  score: number | null;
  feedback: FeedbackDetail | null;
}

export interface PromotionInfo {
  promoted: boolean;
  new_rank?: { name: string; badge_icon: string; level_order: number };
  xp_bonus?: number;
  reason?: string;
}

export interface SessionSummaryResponse {
  session_id: string;
  scenario_title: string;
  total_score: number;
  xp_earned: number;
  level_up: boolean;
  new_level: number | null;
  outcome: string;
  outcome_description: string;
  turns: TurnSummary[];
  words_learned: string[];
  words_to_review: string[];
  mistake_patterns: string[];
  cultural_tips: string[];
  promotion?: PromotionInfo | null;
}

export interface ConversationHistoryItem {
  session_id: string;
  scenario_title: string;
  environment: string;
  difficulty: string;
  final_score: number | null;
  xp_earned: number | null;
  status: string;
  completed_at: string | null;
}

export interface ConversationHistoryResponse {
  conversations: ConversationHistoryItem[];
  total: number;
}

export type GamePhase =
  | 'idle'
  | 'briefing'
  | 'exploring'
  | 'dialog'
  | 'responding'
  | 'evaluating'
  | 'turn_feedback'
  | 'summary'
  | 'complete';
