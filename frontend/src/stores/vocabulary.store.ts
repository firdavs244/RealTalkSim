import { create } from 'zustand';
import type { UserWord, VocabularyStats } from '@/types/vocabulary';
import * as vocabularyService from '@/services/vocabulary.service';

type MasteryFilter = 'all' | 'mastered' | 'learning' | 'new';

interface VocabularyState {
  words: UserWord[];
  stats: VocabularyStats | null;
  weakWords: UserWord[];
  searchQuery: string;
  masteryFilter: MasteryFilter;
  isLoading: boolean;
  error: string | null;
}

interface VocabularyActions {
  fetchWords: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchWeakWords: () => Promise<void>;
  setSearch: (query: string) => void;
  setMasteryFilter: (filter: MasteryFilter) => void;
}

type VocabularyStore = VocabularyState & VocabularyActions;

export const useVocabularyStore = create<VocabularyStore>((set, get) => ({
  words: [],
  stats: null,
  weakWords: [],
  searchQuery: '',
  masteryFilter: 'all',
  isLoading: false,
  error: null,

  fetchWords: async () => {
    set({ isLoading: true, error: null });
    try {
      const { searchQuery, masteryFilter } = get();
      const params: Record<string, string> = {};
      if (searchQuery) params.search = searchQuery;
      if (masteryFilter !== 'all') params.mastery_filter = masteryFilter;
      const data = await vocabularyService.getVocabulary(params);
      set({ words: data.words, isLoading: false });
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'detail' in err
          ? String((err as { detail: string }).detail)
          : 'Failed to load vocabulary';
      set({ isLoading: false, error: message });
    }
  },

  fetchStats: async () => {
    try {
      const stats = await vocabularyService.getVocabularyStats();
      set({ stats });
    } catch {
      /* stats are non-critical */
    }
  },

  fetchWeakWords: async () => {
    try {
      const weakWords = await vocabularyService.getWeakWords(10);
      set({ weakWords });
    } catch {
      /* weak words are non-critical */
    }
  },

  setSearch: (query) => set({ searchQuery: query }),

  setMasteryFilter: (filter) => set({ masteryFilter: filter }),
}));

export function selectFilteredWords(state: VocabularyStore): UserWord[] {
  let filtered = state.words;

  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (w) =>
        w.word.toLowerCase().includes(q) || w.translation.toLowerCase().includes(q),
    );
  }

  switch (state.masteryFilter) {
    case 'mastered':
      return filtered.filter((w) => w.mastery_level >= 80);
    case 'learning':
      return filtered.filter((w) => w.mastery_level > 0 && w.mastery_level < 80);
    case 'new':
      return filtered.filter((w) => w.mastery_level === 0);
    default:
      return filtered;
  }
}
