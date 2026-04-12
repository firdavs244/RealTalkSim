import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatXP } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface XPDisplayProps {
  xp: number;
  animated?: boolean;
  className?: string;
}

export function XPDisplay({ xp, animated = false, className }: XPDisplayProps): React.ReactElement {
  return (
    <div className={cn('flex items-center gap-1.5 text-amber-500', className)}>
      <Star className="w-4 h-4" />
      {animated ? (
        <motion.span
          className="text-sm font-semibold tabular-nums"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {formatXP(xp)}
        </motion.span>
      ) : (
        <span className="text-sm font-semibold tabular-nums">{formatXP(xp)}</span>
      )}
    </div>
  );
}
