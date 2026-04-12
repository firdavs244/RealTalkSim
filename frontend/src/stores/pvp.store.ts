import { create } from 'zustand';
import type {
  PvPQueueStatusResponse,
  PvPBattleInfo,
  PvPTurnResult,
} from '@/types/pvp';
import * as pvpService from '@/services/pvp.service';

type PvPPhase = 'idle' | 'queuing' | 'matched' | 'battle' | 'result';

interface PvPState {
  phase: PvPPhase;
  battleId: string | null;
  battleStatus: PvPQueueStatusResponse | null;
  turnResults: PvPTurnResult[];
  history: PvPBattleInfo[];
  isLoading: boolean;
  error: string | null;
  winnerId: string | null;
}

interface PvPActions {
  joinQueue: (environment: string, difficulty: string) => Promise<void>;
  pollStatus: (battleId: string) => Promise<void>;
  addTurnResult: (result: PvPTurnResult) => void;
  setBattleEnd: (winnerId: string | null) => void;
  forfeit: () => Promise<void>;
  cancelQueue: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  updateBattleStatus: (status: Partial<PvPQueueStatusResponse>) => void;
  setPhase: (phase: PvPPhase) => void;
  reset: () => void;
}

type PvPStore = PvPState & PvPActions;

const initialState: PvPState = {
  phase: 'idle',
  battleId: null,
  battleStatus: null,
  turnResults: [],
  history: [],
  isLoading: false,
  error: null,
  winnerId: null,
};

export const usePvPStore = create<PvPStore>((set, get) => ({
  ...initialState,

  joinQueue: async (environment, difficulty) => {
    set({ isLoading: true, error: null, phase: 'queuing' });
    try {
      const result = await pvpService.joinQueue({ environment, difficulty });
      set({
        battleId: result.battle_id,
        phase: result.status === 'matched' ? 'matched' : 'queuing',
        isLoading: false,
      });
      if (result.status === 'matched') {
        const status = await pvpService.getQueueStatus(result.battle_id);
        set({ battleStatus: status, phase: 'battle' });
      }
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to join queue';
      set({ isLoading: false, error: message, phase: 'idle' });
    }
  },

  pollStatus: async (battleId: string) => {
    try {
      const status = await pvpService.getQueueStatus(battleId);
      set({ battleStatus: status });
      if (status.status === 'active') {
        set({ phase: 'battle' });
      }
    } catch {
      /* polling failure is non-critical */
    }
  },

  addTurnResult: (result) => {
    set((state) => ({
      turnResults: [...state.turnResults, result],
      battleStatus: state.battleStatus
        ? {
            ...state.battleStatus,
            player1_score: result.player1_score,
            player2_score: result.player2_score,
            current_turn: result.current_turn,
          }
        : state.battleStatus,
    }));
  },

  setBattleEnd: (winnerId) => {
    set({ phase: 'result', winnerId });
  },

  forfeit: async () => {
    const { battleId } = get();
    if (!battleId) return;
    set({ isLoading: true });
    try {
      await pvpService.forfeitBattle(battleId);
      set({ phase: 'result', isLoading: false });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to forfeit';
      set({ isLoading: false, error: message });
    }
  },

  cancelQueue: async () => {
    const { battleId } = get();
    if (!battleId) return;
    try {
      await pvpService.cancelQueue(battleId);
      set(initialState);
    } catch {
      set(initialState);
    }
  },

  fetchHistory: async () => {
    try {
      const result = await pvpService.getHistory();
      set({ history: result.battles });
    } catch {
      /* non-critical */
    }
  },

  updateBattleStatus: (status) => {
    set((state) => ({
      battleStatus: state.battleStatus
        ? { ...state.battleStatus, ...status }
        : null,
    }));
  },

  setPhase: (phase) => set({ phase }),

  reset: () => set(initialState),
}));
