export interface UserWord {
  id: string;
  word: string;
  translation: string;
  example_sentence: string | null;
  mastery_level: number;
  times_correct: number;
  times_incorrect: number;
  usage_count: number;
  source_environment: string | null;
  last_practiced: string | null;
}

export interface VocabularyListResponse {
  words: UserWord[];
  total: number;
  mastered: number;
  learning: number;
}

export interface VocabularyStats {
  total: number;
  mastered: number;
  learning: number;
  most_missed: string[];
  improving: string[];
}
