import { Flame } from 'lucide-react';
import { cn } from '@/utils/cn';

interface StreakIndicatorProps {
  currentStreak: number;
  className?: string;
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function StreakIndicator({ currentStreak, className }: StreakIndicatorProps): React.ReactElement {
  const today = new Date().getDay();
  // Convert Sunday=0 to Monday=0 based
  const dayIndex = today === 0 ? 6 : today - 1;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex items-center gap-1">
        <Flame className={cn('h-4 w-4', currentStreak > 0 ? 'text-amber-400' : 'text-gray-500')} />
        <span className="text-sm font-medium text-gray-300">{currentStreak}</span>
      </div>
      <div className="flex gap-0.5">
        {DAYS.map((day, i) => {
          const isActive = i <= dayIndex && i > dayIndex - currentStreak;
          return (
            <div
              key={`${day}-${i}`}
              className={cn(
                'w-5 h-5 rounded-sm flex items-center justify-center text-[10px] font-medium',
                isActive
                  ? 'bg-amber-500 text-white'
                  : i <= dayIndex
                    ? 'bg-white/[0.08] text-gray-500'
                    : 'bg-white/[0.04] text-gray-600'
              )}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}
