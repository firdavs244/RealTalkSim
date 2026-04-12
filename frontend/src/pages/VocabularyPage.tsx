import { useEffect } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { VocabHeader } from '@/components/vocabulary/VocabHeader';
import { VocabStatsRow } from '@/components/vocabulary/VocabStatsRow';
import { WeakWordsAlert } from '@/components/vocabulary/WeakWordsAlert';
import { VocabFilters } from '@/components/vocabulary/VocabFilters';
import { WordGrid } from '@/components/vocabulary/WordGrid';
import { useVocabularyStore, selectFilteredWords } from '@/stores/vocabulary.store';

export function VocabularyPage(): React.ReactElement {
  const {
    words,
    stats,
    weakWords,
    searchQuery,
    masteryFilter,
    isLoading,
    fetchWords,
    fetchStats,
    fetchWeakWords,
    setSearch,
    setMasteryFilter,
  } = useVocabularyStore();

  const filteredWords = useVocabularyStore(selectFilteredWords);

  useEffect(() => {
    void fetchStats();
    void fetchWeakWords();
  }, [fetchStats, fetchWeakWords]);

  // Fetch/re-fetch words when filters change (including on mount)
  useEffect(() => {
    void fetchWords();
  }, [searchQuery, masteryFilter, fetchWords]);

  const handleClearFilters = () => {
    setSearch('');
    setMasteryFilter('all');
  };

  return (
    <PageContainer title="Vocabulary">
      <VocabHeader />
      <VocabStatsRow stats={stats} />
      <WeakWordsAlert weakWords={weakWords} />
      <VocabFilters
        searchQuery={searchQuery}
        masteryFilter={masteryFilter}
        onSearchChange={setSearch}
        onFilterChange={setMasteryFilter}
        counts={{
          all: words.length,
          mastered: words.filter((w) => w.mastery_level >= 80).length,
          learning: words.filter((w) => w.mastery_level > 0 && w.mastery_level < 80).length,
          new: words.filter((w) => w.mastery_level === 0).length,
        }}
      />
      <WordGrid
        words={filteredWords}
        isLoading={isLoading}
        hasAnyWords={words.length > 0}
        onClearFilters={handleClearFilters}
      />
    </PageContainer>
  );
}
