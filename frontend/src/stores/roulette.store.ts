import { create } from 'zustand';
import type { RouletteStatus, SpinResult, InventoryItem } from '@/types/roulette';
import * as rouletteService from '@/services/roulette.service';

interface RouletteState {
  status: RouletteStatus | null;
  lastSpin: SpinResult | null;
  inventory: InventoryItem[];
  isSpinning: boolean;
  isLoading: boolean;
  error: string | null;
}

interface RouletteActions {
  fetchStatus: () => Promise<void>;
  spin: () => Promise<SpinResult | null>;
  fetchInventory: () => Promise<void>;
  clearLastSpin: () => void;
}

type RouletteStore = RouletteState & RouletteActions;

export const useRouletteStore = create<RouletteStore>((set) => ({
  status: null,
  lastSpin: null,
  inventory: [],
  isSpinning: false,
  isLoading: false,
  error: null,

  fetchStatus: async () => {
    set({ isLoading: true, error: null });
    try {
      const status = await rouletteService.getRouletteStatus();
      set({ status, isLoading: false });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to load roulette';
      set({ error: message, isLoading: false });
    }
  },

  spin: async () => {
    set({ isSpinning: true, error: null });
    try {
      const result = await rouletteService.spinRoulette();
      set({ lastSpin: result, isSpinning: false });
      return result;
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Spin failed';
      set({ error: message, isSpinning: false });
      return null;
    }
  },

  fetchInventory: async () => {
    try {
      const inventory = await rouletteService.getInventory();
      set({ inventory });
    } catch {
      // Inventory is supplementary
    }
  },

  clearLastSpin: () => set({ lastSpin: null }),
}));
