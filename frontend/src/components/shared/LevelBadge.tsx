import { cn } from '@/utils/cn';

const colorByLevel: Record<string, string> = {
  '1': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  '2': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  '3': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  '4': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  '5': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  '6': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  '7': 'bg-amber-100 text-amber-700 border-amber-200',
  '8': 'bg-amber-100 text-amber-700 border-amber-200',
  '9': 'bg-amber-100 text-amber-700 border-amber-200',
  '10': 'bg-gradient-to-br from-amber-200 to-yellow-100 text-amber-800 border-amber-300',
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
