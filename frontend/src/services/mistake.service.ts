import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { MistakeListResponse, MistakePatternResponse } from '@/types/mistake';

export async function getMistakes(params?: {
  mistake_type?: string;
}): Promise<MistakeListResponse> {
  const response = await apiClient.get<MistakeListResponse>(API_ENDPOINTS.MISTAKES.LIST, {
    params,
  });
  return response.data;
}

export async function getMistakePatterns(): Promise<MistakePatternResponse> {
  const response = await apiClient.get<MistakePatternResponse>(API_ENDPOINTS.MISTAKES.PATTERNS);
  return response.data;
}

export async function resolveMistake(
  mistakeId: string,
): Promise<{ status: string; mistake_id: string }> {
  const response = await apiClient.post<{ status: string; mistake_id: string }>(
    API_ENDPOINTS.MISTAKES.RESOLVE(mistakeId),
  );
  return response.data;
}
