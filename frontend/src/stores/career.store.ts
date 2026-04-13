import { create } from 'zustand';
import type { CareerProgress, CareerRank } from '@/types/career';
import * as careerService from '@/services/career.service';

interface CareerState {
  progress: CareerProgress | null;
  allRanks: CareerRank[];
  isLoading: boolean;
  error: string | null;
}

interface CareerActions {
  fetchProgress: () => Promise<void>;
  fetchAllRanks: () => Promise<void>;
}

type CareerStore = CareerState & CareerActions;

export const useCareerStore = create<CareerStore>((set) => ({
  progress: null,
  allRanks: [],
  isLoading: false,
  error: null,

  fetchProgress: async () => {
    set({ isLoading: true, error: null });
    try {
      const progress = await careerService.getCareerProgress();
      set({ progress, isLoading: false });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to load career progress';
      set({ error: message, isLoading: false });
    }
  },

  fetchAllRanks: async () => {
    try {
      const allRanks = await careerService.getAllRanks();
      set({ allRanks });
    } catch {
      // Ranks are supplementary, no error state needed
    }
  },
}));
