import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { cn } from '@/utils/cn';

type Filter = 'all' | 'mastered' | 'learning' | 'new';

interface VocabFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  masteryFilter: Filter;
  onFilterChange: (filter: Filter) => void;
  counts: { all: number; mastered: number; learning: number; new: number };
}

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'mastered', label: 'Mastered' },
  { value: 'learning', label: 'Learning' },
  { value: 'new', label: 'New' },
];

export function VocabFilters({
  searchQuery,
  onSearchChange,
  masteryFilter,
  onFilterChange,
  counts,
}: VocabFiltersProps): React.ReactElement {
  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <div className="relative flex-1">
        <Input
          placeholder="Search words..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
          rightIcon={
            searchQuery ? (
              <button
                onClick={() => onSearchChange('')}
                className="pointer-events-auto text-gray-500 hover:text-gray-300"
              >
                <X className="w-4 h-4" />
              </button>
            ) : undefined
          }
        />
      </div>
      <div className="flex gap-1">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => onFilterChange(f.value)}
            className={cn(
              'px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap',
              masteryFilter === f.value
                ? 'bg-gradient-to-r from-accent-violet to-accent-blue text-white'
                : 'bg-white/[0.06] text-gray-400 hover:bg-white/[0.08]',
            )}
          >
            {f.label} ({counts[f.value]})
          </button>
        ))}
      </div>
    </div>
  );
}
