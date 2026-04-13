import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { CareerProgress, CareerRank } from '@/types/career';

export async function getCareerProgress(): Promise<CareerProgress> {
  const response = await apiClient.get<CareerProgress>(API_ENDPOINTS.CAREER.PROGRESS);
  return response.data;
}

export async function getAllRanks(): Promise<CareerRank[]> {
  const response = await apiClient.get<CareerRank[]>(API_ENDPOINTS.CAREER.RANKS);
  return response.data;
}
