import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { MistakeItem } from './MistakeItem';
import type { MistakeEntry } from '@/types/mistake';

interface MistakeGroupProps {
  type: string;
  mistakes: MistakeEntry[];
  onResolve: (id: string) => void;
  resolvingId: string | null;
}

const TYPE_LABELS: Record<string, string> = {
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  pronunciation: 'Pronunciation',
  spelling: 'Spelling',
  word_choice: 'Word Choice',
};

export function MistakeGroup({ type, mistakes, onResolve, resolvingId }: MistakeGroupProps): React.ReactElement {
  const [isExpanded, setIsExpanded] = useState(true);
  const unresolvedCount = mistakes.filter((m) => !m.is_resolved).length;

  return (
    <div>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between py-2 px-1 text-left hover:bg-white/[0.04] rounded-xl transition-colors"
      >
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-200">
            {TYPE_LABELS[type] ?? type}
          </h3>
          <span className="text-xs text-gray-500">
            {unresolvedCount} unresolved / {mistakes.length} total
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-gray-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-gray-400" />
        )}
      </button>

      {isExpanded && (
        <div className="space-y-3 mt-2">
          {mistakes.map((mistake) => (
            <MistakeItem
              key={mistake.id}
              mistake={mistake}
              onResolve={onResolve}
              isResolving={resolvingId === mistake.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
