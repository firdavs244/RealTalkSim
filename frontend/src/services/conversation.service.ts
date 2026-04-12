import { apiClient } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import type {
  StartConversationRequest,
  StartConversationResponse,
  RespondRequest,
  TurnResultResponse,
  SessionSummaryResponse,
  ConversationHistoryResponse,
} from '@/types/conversation';

export async function startConversation(
  data: StartConversationRequest,
): Promise<StartConversationResponse> {
  const response = await apiClient.post<StartConversationResponse>(
    API_ENDPOINTS.CONVERSATIONS.START,
    data,
  );
  return response.data;
}

export async function respondToConversation(
  sessionId: string,
  data: RespondRequest,
): Promise<TurnResultResponse> {
  const response = await apiClient.post<TurnResultResponse>(
    API_ENDPOINTS.CONVERSATIONS.RESPOND(sessionId),
    data,
  );
  return response.data;
}

export async function getSessionSummary(sessionId: string): Promise<SessionSummaryResponse> {
  const response = await apiClient.get<SessionSummaryResponse>(
    API_ENDPOINTS.CONVERSATIONS.SUMMARY(sessionId),
  );
  return response.data;
}

export async function getConversationHistory(params?: {
  skip?: number;
  limit?: number;
}): Promise<ConversationHistoryResponse> {
  const response = await apiClient.get<ConversationHistoryResponse>(
    API_ENDPOINTS.CONVERSATIONS.HISTORY,
    { params },
  );
  return response.data;
}
