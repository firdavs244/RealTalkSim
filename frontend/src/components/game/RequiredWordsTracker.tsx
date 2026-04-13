import { Badge } from '@/components/ui/Badge';
import { Flame } from 'lucide-react';
import { cn } from '@/utils/cn';

interface RequiredWordsTrackerProps {
  words: string[];
  userInput: string;
  comboCount: number;
}

export function RequiredWordsTracker({
  words,
  userInput,
  comboCount,
}: RequiredWordsTrackerProps): React.ReactElement {
  if (words.length === 0) return <></>;

  const usedCount = words.filter((word) => isWordUsed(word, userInput)).length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5 mb-1">
        {words.map((word) => {
          const used = isWordUsed(word, userInput);
          return (
            <Badge
              key={word}
              variant={used ? 'success' : 'outline'}
              size="sm"
              className={cn(
                'transition-colors duration-200',
                used
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-white/10 text-gray-300 border-white/15',
              )}
            >
              {used ? `✓ ${word}` : word}
            </Badge>
          );
        })}
        {comboCount > 0 && (
          <span className={cn('text-sm font-semibold text-amber-500 ml-2 flex items-center gap-1')}>
            <Flame className="w-3.5 h-3.5" /> {comboCount}x
          </span>
        )}
      </div>
      <p className="text-xs text-gray-400">
        {usedCount}/{words.length} words used
      </p>
    </div>
  );
}

function isWordUsed(word: string, input: string): boolean {
  if (!input) return false;
  try {
    const regex = new RegExp(`\\b${escapeRegex(word)}\\b`, 'i');
    return regex.test(input);
  } catch {
    return input.toLowerCase().includes(word.toLowerCase());
  }
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
