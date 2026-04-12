import { Search } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { WordCard } from './WordCard';
import type { UserWord } from '@/types/vocabulary';

interface WordGridProps {
  words: UserWord[];
  isLoading: boolean;
  hasAnyWords: boolean;
  onClearFilters: () => void;
}

export function WordGrid({ words, isLoading, hasAnyWords, onClearFilters }: WordGridProps): React.ReactElement {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[160px]" />
        ))}
      </div>
    );
  }

  if (!hasAnyWords) {
    return (
      <EmptyState
        icon={Search}
        title="No vocabulary yet"
        description="Your vocabulary will grow as you practice. Start a conversation!"
      />
    );
  }

  if (words.length === 0) {
    return (
      <EmptyState
        icon={Search}
        title="No words found"
        description="Try changing your search or filter."
        action={{ label: 'Clear filters', onClick: onClearFilters }}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {words.map((word) => (
        <WordCard key={word.id} word={word} />
      ))}
    </div>
  );
}
