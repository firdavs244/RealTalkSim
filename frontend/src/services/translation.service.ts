import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { TranslationRequest, TranslationResponse } from '@/types/api';

export async function translate(data: TranslationRequest): Promise<TranslationResponse> {
  const response = await apiClient.post<TranslationResponse>(API_ENDPOINTS.TRANSLATE, data);
  return response.data;
}
