import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { RouletteStatus, SpinResult, InventoryItem } from '@/types/roulette';

export async function getRouletteStatus(): Promise<RouletteStatus> {
  const response = await apiClient.get<RouletteStatus>(API_ENDPOINTS.ROULETTE.STATUS);
  return response.data;
}

export async function spinRoulette(): Promise<SpinResult> {
  const response = await apiClient.post<SpinResult>(API_ENDPOINTS.ROULETTE.SPIN);
  return response.data;
}

export async function getInventory(): Promise<InventoryItem[]> {
  const response = await apiClient.get<InventoryItem[]>(API_ENDPOINTS.ROULETTE.INVENTORY);
  return response.data;
}
