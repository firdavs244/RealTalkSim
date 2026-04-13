import { useState, useEffect, useMemo, useCallback } from 'react';
import { BookX, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { PatternAlert } from './PatternAlert';
import { MistakeGroup } from './MistakeGroup';
import { getMistakes, getMistakePatterns, resolveMistake } from '@/services/mistake.service';
import type { MistakeEntry } from '@/types/mistake';
import { cn } from '@/utils/cn';
import toast from 'react-hot-toast';

const FILTER_OPTIONS = ['all', 'grammar', 'vocabulary', 'spelling', 'word_choice'] as const;
type FilterType = (typeof FILTER_OPTIONS)[number];

const FILTER_LABELS: Record<FilterType, string> = {
  all: 'All',
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  spelling: 'Spelling',
  word_choice: 'Word Choice',
};

export function MistakeJournal(): React.ReactElement {
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [patterns, setPatterns] = useState<MistakeEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showResolved, setShowResolved] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const [mistakeRes, patternRes] = await Promise.all([
          getMistakes(),
          getMistakePatterns(),
        ]);
        setMistakes(mistakeRes.mistakes);
        setPatterns(patternRes.patterns);
      } catch {
        toast.error('Failed to load mistakes');
      } finally {
        setIsLoading(false);
      }
    }
    void load();
  }, []);

  const handleResolve = useCallback(async (id: string) => {
    setResolvingId(id);
    try {
      await resolveMistake(id);
      setMistakes((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_resolved: true } : m)),
      );
      toast.success('Mistake marked as resolved');
    } catch {
      toast.error('Failed to resolve mistake');
    } finally {
      setResolvingId(null);
    }
  }, []);

  const filteredMistakes = useMemo(() => {
    let result = mistakes;
    if (activeFilter !== 'all') {
      result = result.filter((m) => m.mistake_type === activeFilter);
    }
    if (!showResolved) {
      result = result.filter((m) => !m.is_resolved);
    }
    return result;
  }, [mistakes, activeFilter, showResolved]);

  const groupedMistakes = useMemo(() => {
    const groups: Record<string, MistakeEntry[]> = {};
    for (const mistake of filteredMistakes) {
      const key = mistake.mistake_type;
      if (!groups[key]) groups[key] = [];
      groups[key].push(mistake);
    }
    return groups;
  }, [filteredMistakes]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: mistakes.filter((m) => !m.is_resolved).length };
    for (const m of mistakes) {
      if (!m.is_resolved) {
        counts[m.mistake_type] = (counts[m.mistake_type] ?? 0) + 1;
      }
    }
    return counts;
  }, [mistakes]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PatternAlert patterns={patterns} />

      {/* Filters */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-gray-400" />
          {FILTER_OPTIONS.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                activeFilter === filter
                  ? 'bg-accent-violet/15 text-accent-violet'
                  : 'bg-white/[0.06] text-gray-400 hover:bg-white/[0.08]',
              )}
            >
              {FILTER_LABELS[filter]}
              {(typeCounts[filter] ?? 0) > 0 && (
                <Badge variant={activeFilter === filter ? 'default' : 'outline'} className="text-xs px-1.5 py-0">
                  {typeCounts[filter]}
                </Badge>
              )}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
          <input
            type="checkbox"
            checked={showResolved}
            onChange={(e) => setShowResolved(e.target.checked)}
            className="rounded border-white/[0.15] bg-white/[0.04] text-accent-violet focus:ring-accent-violet/50"
          />
          Show resolved
        </label>
      </div>

      {/* Mistake groups */}
      {Object.keys(groupedMistakes).length === 0 ? (
        <EmptyState
          icon={BookX}
          title="No mistakes found"
          description={showResolved ? 'No mistakes match this filter.' : 'All mistakes resolved! Keep practicing.'}
        />
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedMistakes).map(([type, items]) => (
            <MistakeGroup
              key={type}
              type={type}
              mistakes={items}
              onResolve={handleResolve}
              resolvingId={resolvingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
