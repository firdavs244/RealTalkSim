import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { VocabularyListResponse, VocabularyStats, UserWord } from '@/types/vocabulary';

export async function getVocabulary(params?: {
  search?: string;
  mastery_filter?: string;
}): Promise<VocabularyListResponse> {
  const response = await apiClient.get<VocabularyListResponse>(API_ENDPOINTS.VOCABULARY.LIST, {
    params,
  });
  return response.data;
}

export async function getVocabularyStats(): Promise<VocabularyStats> {
  const response = await apiClient.get<VocabularyStats>(API_ENDPOINTS.VOCABULARY.STATS);
  return response.data;
}

export async function getWeakWords(limit?: number): Promise<UserWord[]> {
  const response = await apiClient.get<UserWord[]>(API_ENDPOINTS.VOCABULARY.WEAK, {
    params: { limit },
  });
  return response.data;
}
