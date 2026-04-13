import { CheckCircle, XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import type { MistakeEntry } from '@/types/mistake';

interface MistakeItemProps {
  mistake: MistakeEntry;
  onResolve: (id: string) => void;
  isResolving: boolean;
}

const TYPE_LABELS: Record<string, string> = {
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  pronunciation: 'Pronunciation',
  spelling: 'Spelling',
  word_choice: 'Word Choice',
};

export function MistakeItem({ mistake, onResolve, isResolving }: MistakeItemProps): React.ReactElement {
  return (
    <Card className={cn('transition-all', mistake.is_resolved && 'opacity-60')}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={mistake.is_resolved ? 'default' : 'warning'}>
              {TYPE_LABELS[mistake.mistake_type] ?? mistake.mistake_type}
            </Badge>
            {mistake.occurrence_count > 1 && (
              <span className="text-xs text-gray-500">
                <RotateCcw className="inline h-3 w-3 mr-0.5" />
                {mistake.occurrence_count}x
              </span>
            )}
            {mistake.is_resolved ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : (
              <XCircle className="h-4 w-4 text-red-400" />
            )}
          </div>

          <div className="flex items-center gap-2 text-sm mb-2">
            <span className="line-through text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
              {mistake.original_text}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-gray-500 shrink-0" />
            <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-medium">
              {mistake.corrected_text}
            </span>
          </div>

          <p className="text-sm text-gray-300">{mistake.explanation}</p>
          {mistake.explanation_uz && (
            <p className="text-sm text-gray-500 mt-1 italic">{mistake.explanation_uz}</p>
          )}
        </div>

        {!mistake.is_resolved && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onResolve(mistake.id)}
            isLoading={isResolving}
          >
            <CheckCircle className="h-4 w-4" />
          </Button>
        )}
      </div>
    </Card>
  );
}
