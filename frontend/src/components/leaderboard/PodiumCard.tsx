import { Crown } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { XPDisplay } from '@/components/shared/XPDisplay';
import { cn } from '@/utils/cn';
import type { LeaderboardEntry } from '@/types/progress';

interface PodiumCardProps {
  entry: LeaderboardEntry;
  position: 1 | 2 | 3;
}

const POSITION_CONFIG = {
  1: { height: 'h-32', bg: 'bg-yellow-50 border-yellow-300', crown: 'text-yellow-500', ring: 'ring-yellow-400' },
  2: { height: 'h-24', bg: 'bg-gray-50 border-gray-300', crown: 'text-gray-400', ring: 'ring-gray-300' },
  3: { height: 'h-20', bg: 'bg-orange-50 border-orange-300', crown: 'text-orange-400', ring: 'ring-orange-300' },
} as const;

export function PodiumCard({ entry, position }: PodiumCardProps): React.ReactElement {
  const config = POSITION_CONFIG[position];

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-2">
        {position === 1 && (
          <Crown className={cn('absolute -top-4 left-1/2 -translate-x-1/2 h-6 w-6', config.crown)} />
        )}
        <Avatar
          name={entry.full_name}
          size="lg"
          className={cn('ring-2', config.ring)}
        />
      </div>
      <p className="text-sm font-semibold text-gray-900 text-center truncate max-w-[100px]">
        {entry.full_name}
      </p>
      <LevelBadge level={entry.level} className="mt-1" />
      <XPDisplay xp={entry.xp_earned} className="mt-1" />
      <div className={cn('w-20 rounded-t-lg border-t border-x mt-2 flex items-end justify-center', config.height, config.bg)}>
        <span className="text-2xl font-bold text-gray-700 pb-2">#{position}</span>
      </div>
    </div>
  );
}
