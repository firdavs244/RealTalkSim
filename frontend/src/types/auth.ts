export interface User {
  id: string;
  email: string;
  full_name: string;
  preferred_level: 'A1' | 'A2' | 'B1';
  xp: number;
  level: number;
  streak_days: number;
  is_premium: boolean;
  daily_conversations_used: number;
  daily_conversations_limit: number;
  created_at: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  preferred_level: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}
