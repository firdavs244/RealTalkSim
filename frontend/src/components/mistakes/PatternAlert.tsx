import { AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { MistakeEntry } from '@/types/mistake';

interface PatternAlertProps {
  patterns: MistakeEntry[];
}

export function PatternAlert({ patterns }: PatternAlertProps): React.ReactElement | null {
  if (patterns.length === 0) return null;

  return (
    <Card className="border-amber-500/20 bg-amber-500/10">
      <div className="flex gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-amber-300">Recurring Patterns</h3>
          <p className="text-sm text-amber-400/80 mt-1">
            You keep making similar mistakes. Focus on these areas:
          </p>
          <ul className="mt-2 space-y-1">
            {patterns.map((pattern) => (
              <li key={pattern.id} className="text-sm text-amber-300/90 flex items-start gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>
                  <strong>{pattern.mistake_type}</strong> — &ldquo;{pattern.original_text}&rdquo; → &ldquo;{pattern.corrected_text}&rdquo; ({pattern.occurrence_count}x)
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
