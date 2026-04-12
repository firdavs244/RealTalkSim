import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type { LoginRequest, RegisterRequest, TokenResponse, User } from '@/types/auth';

export async function login(data: LoginRequest): Promise<TokenResponse> {
  const response = await apiClient.post<TokenResponse>(API_ENDPOINTS.AUTH.LOGIN, data);
  return response.data;
}

export async function register(data: RegisterRequest): Promise<TokenResponse> {
  const response = await apiClient.post<TokenResponse>(API_ENDPOINTS.AUTH.REGISTER, data);
  return response.data;
}

export async function getMe(): Promise<User> {
  const response = await apiClient.get<User>(API_ENDPOINTS.AUTH.ME);
  return response.data;
}
