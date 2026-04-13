import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface ProgressBarProps {
  value: number;
  color?: string;
  size?: 'sm' | 'md';
  showLabel?: boolean;
  animated?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  color = 'bg-indigo-600',
  size = 'sm',
  showLabel = false,
  animated = true,
  className,
}: ProgressBarProps): React.ReactElement {
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'w-full rounded-full bg-white/[0.06] overflow-hidden',
          size === 'sm' ? 'h-2' : 'h-3',
        )}
      >
        {animated ? (
          <motion.div
            className={cn('h-full rounded-full', color)}
            initial={{ width: 0 }}
            animate={{ width: `${clampedValue}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        ) : (
          <div
            className={cn('h-full rounded-full', color)}
            style={{ width: `${clampedValue}%` }}
          />
        )}
      </div>
      {showLabel && (
        <span className="text-xs text-gray-500 mt-1">{Math.round(clampedValue)}%</span>
      )}
    </div>
  );
}
