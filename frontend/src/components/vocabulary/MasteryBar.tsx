import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface MasteryBarProps {
  value: number;
  className?: string;
}

function getColor(value: number): string {
  if (value >= 80) return 'bg-emerald-500';
  if (value >= 40) return 'bg-amber-500';
  if (value > 0) return 'bg-sky-500';
  return 'bg-gray-600';
}

export function MasteryBar({ value, className }: MasteryBarProps): React.ReactElement {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden', className)}>
      <motion.div
        className={cn('h-full rounded-full', getColor(clamped))}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  );
}
