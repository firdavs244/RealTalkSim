import { cn } from '@/utils/cn';

const colorByLevel: Record<string, string> = {
  '1': 'bg-accent-violet/15 text-accent-violet border-accent-violet/20',
  '2': 'bg-accent-violet/15 text-accent-violet border-accent-violet/20',
  '3': 'bg-accent-violet/15 text-accent-violet border-accent-violet/20',
  '4': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  '5': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  '6': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  '7': 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  '8': 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  '9': 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  '10': 'bg-gradient-to-br from-amber-500/25 to-yellow-500/15 text-amber-300 border-amber-400/30',
};

const sizeMap = {
  sm: 'w-6 h-6 text-[10px]',
  md: 'w-8 h-8 text-xs',
  lg: 'w-10 h-10 text-sm',
} as const;

interface LevelBadgeProps {
  level: number;
  size?: keyof typeof sizeMap;
  className?: string;
}

export function LevelBadge({ level, size = 'md', className }: LevelBadgeProps): React.ReactElement {
  const colors = colorByLevel[String(level)] ?? colorByLevel['1']!;

  return (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full font-bold border',
        sizeMap[size],
        colors,
        className,
      )}
    >
      {level}
    </div>
  );
}
