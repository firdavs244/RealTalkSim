import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { Scenario, EnvironmentListResponse } from '@/types/scenario';

export async function getEnvironments(): Promise<EnvironmentListResponse> {
  const response = await apiClient.get<EnvironmentListResponse>(API_ENDPOINTS.SCENARIOS.ENVIRONMENTS);
  return response.data;
}

export async function getScenarios(params?: {
  environment?: string;
  difficulty?: string;
  skip?: number;
  limit?: number;
}): Promise<Scenario[]> {
  const response = await apiClient.get<Scenario[]>(API_ENDPOINTS.SCENARIOS.LIST, { params });
  return response.data;
}
