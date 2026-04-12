import { Badge } from '@/components/ui/Badge';

const difficultyVariant: Record<string, 'success' | 'default' | 'warning' | 'danger'> = {
  A1: 'success',
  A2: 'default',
  B1: 'warning',
  B2: 'danger',
};

interface DifficultyBadgeProps {
  difficulty: string;
}

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps): React.ReactElement {
  return (
    <Badge variant={difficultyVariant[difficulty] ?? 'default'} size="sm">
      {difficulty}
    </Badge>
  );
}
