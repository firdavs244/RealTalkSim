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
        <span className="text-xs text-gray-600">{label}</span>
        <span
          className={cn(
            'text-xs font-medium',
            isAtLimit ? 'text-red-600' : isNearLimit ? 'text-amber-600' : 'text-gray-500',
          )}
        >
          {isUnlimited ? `${used} / ∞` : `${used} / ${limit}`}
        </span>
      </div>
      {!isUnlimited && (
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              isAtLimit ? 'bg-red-500' : isNearLimit ? 'bg-amber-500' : 'bg-indigo-500',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </div>
  );
}
