import { cn } from '@/utils/cn';
import { Flame } from 'lucide-react';

interface StreakHeatmapProps {
  streakDays: number;
  lastActiveDate?: string | null;
}

export function StreakHeatmap({
  streakDays,
}: StreakHeatmapProps): React.ReactElement {
  const today = new Date();
  const days: { date: Date; active: boolean }[] = [];

  for (let i = 27; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    days.push({
      date,
      active: i < streakDays,
    });
  }

  const weekLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-semibold text-gray-200">Activity Streak</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-lg font-bold text-amber-400">{streakDays}</span>
          <span className="text-xs text-gray-500">days</span>
        </div>
      </div>

      {/* Heatmap grid: 4 rows x 7 cols */}
      <div className="space-y-1">
        {/* Column headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekLabels.map((label, i) => (
            <span key={i} className="text-[9px] text-gray-400 text-center">
              {label}
            </span>
          ))}
        </div>
        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, idx) => (
            <div
              key={idx}
              className={cn(
                'w-full aspect-square rounded-sm',
                day.active
                  ? 'bg-emerald-500/80'
                  : 'bg-white/[0.04]',
              )}
              title={day.date.toLocaleDateString()}
            />
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1 mt-3">
        <span className="text-[9px] text-gray-400">Less</span>
        <div className="w-2.5 h-2.5 rounded-sm bg-white/[0.04]" />
        <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500/30" />
        <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500/60" />
        <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
        <span className="text-[9px] text-gray-400">More</span>
      </div>
    </div>
  );
}
