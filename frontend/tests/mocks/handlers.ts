import { http, HttpResponse } from 'msw';
import {
  mockUser,
  mockStats,
  mockVocabStats,
  mockWords,
  mockMissions,
  mockMistakes,
  mockLeaderboardEntries,
} from './data';

const BASE = 'http://localhost:8000/api/v1';

export const handlers = [
  // Auth
  http.post(`${BASE}/auth/login`, () => {
    return HttpResponse.json({
      access_token: 'mock-token-123',
      token_type: 'bearer',
      user: mockUser,
    });
  }),

  http.post(`${BASE}/auth/register`, () => {
    return HttpResponse.json({
      access_token: 'mock-token-456',
      token_type: 'bearer',
      user: mockUser,
    });
  }),

  http.get(`${BASE}/auth/me`, () => {
    return HttpResponse.json(mockUser);
  }),

  // Progress
  http.get(`${BASE}/progress/stats`, () => {
    return HttpResponse.json(mockStats);
  }),

  http.get(`${BASE}/progress/leaderboard`, () => {
    return HttpResponse.json({
      entries: mockLeaderboardEntries,
      user_rank: 4,
      month: 1,
      year: 2024,
      total_participants: 42,
    });
  }),

  // Vocabulary
  http.get(`${BASE}/vocabulary`, () => {
    return HttpResponse.json({
      words: mockWords,
      total: mockWords.length,
      mastered: 1,
      learning: 1,
    });
  }),

  http.get(`${BASE}/vocabulary/stats`, () => {
    return HttpResponse.json(mockVocabStats);
  }),

  http.get(`${BASE}/vocabulary/weak-words`, () => {
    return HttpResponse.json(mockWords.slice(1, 2));
  }),

  // Missions
  http.get(`${BASE}/missions/today`, () => {
    return HttpResponse.json({ missions: mockMissions });
  }),

  // Mistakes
  http.get(`${BASE}/mistakes`, () => {
    return HttpResponse.json({ mistakes: mockMistakes, total: mockMistakes.length });
  }),

  http.get(`${BASE}/mistakes/patterns`, () => {
    return HttpResponse.json({ patterns: mockMistakes.slice(0, 1), total: 1 });
  }),

  http.post(`${BASE}/mistakes/:id/resolve`, ({ params }) => {
    return HttpResponse.json({ status: 'resolved', mistake_id: params['id'] });
  }),
];
