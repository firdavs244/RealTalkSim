export interface MistakeEntry {
  id: string;
  mistake_type: string;
  original_text: string;
  corrected_text: string;
  explanation: string;
  explanation_uz: string | null;
  occurrence_count: number;
  is_resolved: boolean;
}

export interface MistakeListResponse {
  mistakes: MistakeEntry[];
  total: number;
}

export interface MistakePatternResponse {
  patterns: MistakeEntry[];
  total: number;
}
