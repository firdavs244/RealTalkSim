import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import type { UserStats } from '@/types/progress';

interface LevelProgressCardProps {
  stats: UserStats | null;
  isLoading: boolean;
}

export function LevelProgressCard({ stats, isLoading }: LevelProgressCardProps): React.ReactElement {
  if (isLoading || !stats) {
    return <Skeleton className="h-20 mb-6" />;
  }

  return (
    <Card className="mb-6">
      <div className="flex items-center gap-4">
        <LevelBadge level={stats.level} size="lg" />
        <div className="flex-1 min-w-0">
          <ProgressBar
            value={stats.xp_progress_percent}
            color="bg-gradient-to-r from-accent-violet to-accent-blue"
            animated
          />
          <p className="text-xs text-gray-500 mt-1.5">
            {stats.xp_to_next_level > 0
              ? `${stats.xp_to_next_level} XP to Level ${stats.level + 1}`
              : 'Max level reached!'}
          </p>
        </div>
        {stats.xp_to_next_level > 0 && (
          <LevelBadge level={stats.level + 1} size="lg" className="opacity-30" />
        )}
      </div>
    </Card>
  );
}
