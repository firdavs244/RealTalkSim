import { cn } from '@/utils/cn';
import type { Badge } from '@/constants/badges';

interface BadgeGridProps {
  badges: Badge[];
}

export function BadgeGrid({ badges }: BadgeGridProps): React.ReactElement {
  const earned = badges.filter((b) => b.earned);

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-200">Badges</h3>
        <span className="text-xs text-gray-500">
          {earned.length}/{badges.length} earned
        </span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className={cn(
              'flex flex-col items-center text-center p-2 rounded-xl transition-all duration-200',
              badge.earned ? 'opacity-100' : 'opacity-30',
            )}
          >
            <div
              className={cn(
                'w-12 h-12 rounded-2xl flex items-center justify-center text-xl mb-1',
                badge.earned ? 'bg-accent-violet/15' : 'bg-white/[0.04]',
              )}
            >
              {badge.icon}
            </div>
            <span className="text-[10px] font-medium text-gray-400 leading-tight">
              {badge.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
