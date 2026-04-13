import { cn } from '@/utils/cn';

const sizeMap = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
} as const;

const palette = [
  'bg-indigo-500/20 text-indigo-400',
  'bg-emerald-500/20 text-emerald-400',
  'bg-amber-500/20 text-amber-400',
  'bg-sky-500/20 text-sky-400',
  'bg-rose-500/20 text-rose-400',
  'bg-violet-500/20 text-violet-400',
  'bg-teal-500/20 text-teal-400',
];

function getColorFromName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length] ?? palette[0]!;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

interface AvatarProps {
  name: string;
  size?: keyof typeof sizeMap;
  className?: string;
}

export function Avatar({ name, size = 'md', className }: AvatarProps): React.ReactElement {
  return (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full font-medium',
        sizeMap[size],
        getColorFromName(name),
        className,
      )}
    >
      {getInitials(name)}
    </div>
  );
}
