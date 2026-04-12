import { apiClient } from './api';
import type {
  PvPQueueRequest,
  PvPQueueResponse,
  PvPQueueStatusResponse,
  PvPHistoryResponse,
} from '@/types/pvp';

const PVP_BASE = '/pvp';

export async function joinQueue(data: PvPQueueRequest): Promise<PvPQueueResponse> {
  const response = await apiClient.post<PvPQueueResponse>(`${PVP_BASE}/queue`, data);
  return response.data;
}

export async function getQueueStatus(battleId: string): Promise<PvPQueueStatusResponse> {
  const response = await apiClient.get<PvPQueueStatusResponse>(
    `${PVP_BASE}/queue/${battleId}/status`,
  );
  return response.data;
}

export async function getHistory(
  skip = 0,
  limit = 20,
): Promise<PvPHistoryResponse> {
  const response = await apiClient.get<PvPHistoryResponse>(`${PVP_BASE}/history`, {
    params: { skip, limit },
  });
  return response.data;
}

export async function forfeitBattle(battleId: string): Promise<{ status: string }> {
  const response = await apiClient.post<{ status: string }>(
    `${PVP_BASE}/${battleId}/forfeit`,
  );
  return response.data;
}

export async function cancelQueue(battleId: string): Promise<void> {
  await apiClient.delete(`${PVP_BASE}/queue/${battleId}`);
}

export async function getBattleDetails(
  battleId: string,
): Promise<PvPQueueStatusResponse> {
  const response = await apiClient.get<PvPQueueStatusResponse>(
    `${PVP_BASE}/${battleId}`,
  );
  return response.data;
}
