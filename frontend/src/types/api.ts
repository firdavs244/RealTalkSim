export interface ApiError {
  error: boolean;
  error_code: string;
  detail: string;
  timestamp: string;
  path: string;
  errors?: Array<{ field: string; message: string }>;
}

export interface MessageResponse {
  message: string;
}

export interface TranslationRequest {
  text: string;
  target_language?: string;
}

export interface TranslationResponse {
  original: string;
  translation: string;
  target_language: string;
  cached: boolean;
}
