import { create } from 'zustand';
import type { UserStats, LeaderboardResponse } from '@/types/progress';
import type { DailyMission } from '@/types/mission';
import * as progressService from '@/services/progress.service';
import * as missionService from '@/services/mission.service';

interface ProgressState {
  stats: UserStats | null;
  leaderboard: LeaderboardResponse | null;
  missions: DailyMission[];
  isLoading: boolean;
  error: string | null;
}

interface ProgressActions {
  fetchStats: () => Promise<void>;
  fetchLeaderboard: (limit?: number) => Promise<void>;
  fetchMissions: () => Promise<void>;
  completeMission: (missionId: string) => Promise<void>;
}

type ProgressStore = ProgressState & ProgressActions;

export const useProgressStore = create<ProgressStore>((set, get) => ({
  stats: null,
  leaderboard: null,
  missions: [],
  isLoading: false,
  error: null,

  fetchStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const stats = await progressService.getStats();
      set({ stats, isLoading: false });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to load stats';
      set({ isLoading: false, error: message });
    }
  },

  fetchLeaderboard: async (limit?) => {
    try {
      const leaderboard = await progressService.getLeaderboard(limit);
      set({ leaderboard });
    } catch {
      /* non-critical */
    }
  },

  fetchMissions: async () => {
    try {
      const data = await missionService.getTodayMissions();
      set({ missions: data.missions });
    } catch {
      /* non-critical */
    }
  },

  completeMission: async (missionId) => {
    try {
      const result = await missionService.completeMission(missionId);
      const { missions } = get();
      set({
        missions: missions.map((m) =>
          m.id === missionId ? { ...m, completed: true, completed_at: new Date().toISOString() } : m,
        ),
      });
      return result as unknown as void;
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to complete mission';
      set({ error: message });
      throw err;
    }
  },
}));
