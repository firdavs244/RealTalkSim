import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { useVocabularyStore, selectFilteredWords } from '@/stores/vocabulary.store';
import { server } from '../mocks/server';
import { mockWords } from '../mocks/data';

beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  useVocabularyStore.setState({
    words: [],
    stats: null,
    weakWords: [],
    searchQuery: '',
    masteryFilter: 'all',
    isLoading: false,
    error: null,
  });
});
afterAll(() => server.close());

describe('vocabulary.store', () => {
  it('fetches words', async () => {
    await useVocabularyStore.getState().fetchWords();
    const state = useVocabularyStore.getState();
    expect(state.words).toEqual(mockWords);
    expect(state.isLoading).toBe(false);
  });

  it('fetches stats', async () => {
    await useVocabularyStore.getState().fetchStats();
    const state = useVocabularyStore.getState();
    expect(state.stats).not.toBeNull();
    expect(state.stats?.total).toBe(45);
  });

  it('sets search query', () => {
    useVocabularyStore.getState().setSearch('departure');
    expect(useVocabularyStore.getState().searchQuery).toBe('departure');
  });

  it('sets mastery filter', () => {
    useVocabularyStore.getState().setMasteryFilter('mastered');
    expect(useVocabularyStore.getState().masteryFilter).toBe('mastered');
  });

  describe('selectFilteredWords', () => {
    beforeEach(() => {
      useVocabularyStore.setState({ words: mockWords });
    });

    it('returns all words by default', () => {
      const result = selectFilteredWords(useVocabularyStore.getState());
      expect(result).toHaveLength(3);
    });

    it('filters by search query', () => {
      useVocabularyStore.setState({ searchQuery: 'departure' });
      const result = selectFilteredWords(useVocabularyStore.getState());
      expect(result).toHaveLength(1);
      expect(result[0]?.word).toBe('departure');
    });

    it('filters mastered words', () => {
      useVocabularyStore.setState({ masteryFilter: 'mastered' });
      const result = selectFilteredWords(useVocabularyStore.getState());
      expect(result).toHaveLength(1);
      expect(result[0]?.word).toBe('departure');
    });

    it('filters learning words', () => {
      useVocabularyStore.setState({ masteryFilter: 'learning' });
      const result = selectFilteredWords(useVocabularyStore.getState());
      expect(result).toHaveLength(1);
      expect(result[0]?.word).toBe('accommodation');
    });

    it('filters new words', () => {
      useVocabularyStore.setState({ masteryFilter: 'new' });
      const result = selectFilteredWords(useVocabularyStore.getState());
      expect(result).toHaveLength(1);
      expect(result[0]?.word).toBe('invoice');
    });
  });
});
