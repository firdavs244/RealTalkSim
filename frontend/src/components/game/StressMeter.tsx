import { cn } from '@/utils/cn';

interface StressMeterProps {
  value: number;
}

export function StressMeter({ value }: StressMeterProps): React.ReactElement {
  const clampedValue = Math.min(100, Math.max(0, value));
  const fillColor =
    clampedValue <= 30 ? 'bg-emerald-500' : clampedValue <= 60 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="flex flex-col items-end gap-0.5">
      <span className="text-[10px] text-gray-500">Stress</span>
      <div className="h-1.5 w-20 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', fillColor, clampedValue > 60 && 'animate-pulse')}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
}
