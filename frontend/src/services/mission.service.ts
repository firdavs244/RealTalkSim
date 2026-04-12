import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { MissionsResponse, MissionCompleteResponse } from '@/types/mission';

export async function getTodayMissions(): Promise<MissionsResponse> {
  const response = await apiClient.get<MissionsResponse>(API_ENDPOINTS.MISSIONS.TODAY);
  return response.data;
}

export async function completeMission(missionId: string): Promise<MissionCompleteResponse> {
  const response = await apiClient.post<MissionCompleteResponse>(
    API_ENDPOINTS.MISSIONS.COMPLETE(missionId),
  );
  return response.data;
}
