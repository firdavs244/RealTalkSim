import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { UserStats, LeaderboardResponse } from '@/types/progress';

export async function getStats(): Promise<UserStats> {
  const response = await apiClient.get<UserStats>(API_ENDPOINTS.PROGRESS.STATS);
  return response.data;
}

export async function getLeaderboard(limit?: number): Promise<LeaderboardResponse> {
  const response = await apiClient.get<LeaderboardResponse>(API_ENDPOINTS.PROGRESS.LEADERBOARD, {
    params: { limit },
  });
  return response.data;
}
