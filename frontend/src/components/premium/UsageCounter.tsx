import { cn } from '@/utils/cn';

interface UsageCounterProps {
  used: number;
  limit: number;
  label: string;
  className?: string;
}

export function UsageCounter({
  used,
  limit,
  label,
  className,
}: UsageCounterProps): React.ReactElement {
  const isUnlimited = limit >= 999999;
  const percent = isUnlimited ? 0 : Math.min(100, (used / limit) * 100);
  const isNearLimit = !isUnlimited && percent >= 80;
  const isAtLimit = !isUnlimited && used >= limit;

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">{label}</span>
        <span
          className={cn(
            'text-xs font-medium',
            isAtLimit ? 'text-rose-400' : isNearLimit ? 'text-amber-400' : 'text-gray-400',
          )}
        >
          {isUnlimited ? `${used} / ∞` : `${used} / ${limit}`}
        </span>
      </div>
      {!isUnlimited && (
        <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              isAtLimit ? 'bg-rose-500' : isNearLimit ? 'bg-amber-500' : 'bg-accent-violet',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </div>
  );
}
