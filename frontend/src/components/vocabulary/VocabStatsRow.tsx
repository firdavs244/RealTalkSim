import { Badge } from '@/components/ui/Badge';
import type { VocabularyStats } from '@/types/vocabulary';

interface VocabStatsRowProps {
  stats: VocabularyStats | null;
}

export function VocabStatsRow({ stats }: VocabStatsRowProps): React.ReactElement {
  if (!stats) return <></>;

  return (
    <div className="flex items-center gap-2 mb-4">
      <Badge variant="outline">Total: {stats.total}</Badge>
      <Badge variant="success">Mastered: {stats.mastered}</Badge>
      <Badge variant="warning">Learning: {stats.learning}</Badge>
    </div>
  );
}
