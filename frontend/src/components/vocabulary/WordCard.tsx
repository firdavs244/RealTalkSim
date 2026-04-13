import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { MasteryBar } from './MasteryBar';
import { formatRelativeTime } from '@/utils/formatters';
import type { UserWord } from '@/types/vocabulary';

interface WordCardProps {
  word: UserWord;
}

function getMasteryVariant(level: number): 'success' | 'warning' | 'default' | 'outline' {
  if (level >= 80) return 'success';
  if (level >= 40) return 'warning';
  if (level > 0) return 'default';
  return 'outline';
}

export function WordCard({ word }: WordCardProps): React.ReactElement {
  return (
    <Card hover>
      <div className="flex items-start justify-between mb-2">
        <span className="text-base font-medium text-gray-100">{word.word}</span>
        <Badge variant={getMasteryVariant(word.mastery_level)} size="sm">
          {word.mastery_level}%
        </Badge>
      </div>
      <p className="text-sm text-gray-500 mb-1">{word.translation}</p>
      {word.example_sentence && (
        <p className="text-xs text-gray-400 italic truncate mb-2">{word.example_sentence}</p>
      )}
      <MasteryBar value={word.mastery_level} className="mb-2" />
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>Used {word.usage_count} times</span>
        <span>{formatRelativeTime(word.last_practiced)}</span>
      </div>
    </Card>
  );
}
