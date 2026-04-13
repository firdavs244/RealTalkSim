import { cn } from '@/utils/cn';

const moodConfig: Record<string, { color: string; label: string }> = {
  angry: { color: 'bg-red-500', label: 'Angry' },
  annoyed: { color: 'bg-amber-500', label: 'Annoyed' },
  neutral: { color: 'bg-gray-400', label: 'Neutral' },
  pleased: { color: 'bg-emerald-500', label: 'Pleased' },
  impressed: { color: 'bg-indigo-500', label: 'Impressed' },
};

interface MoodIndicatorProps {
  mood: string;
  size?: 'sm' | 'md';
}

const defaultMood = { color: 'bg-gray-400', label: 'Neutral' };

export function MoodIndicator({ mood, size = 'sm' }: MoodIndicatorProps): React.ReactElement {
  const config = moodConfig[mood] ?? defaultMood;
  const { color, label } = config;

  return (
    <div className="flex items-center gap-1.5">
      <div className={cn('rounded-full', color, size === 'sm' ? 'w-2 h-2' : 'w-3 h-3')} />
      <span className={cn('font-medium', size === 'sm' ? 'text-xs text-gray-300' : 'text-sm text-gray-600')}>
        {label}
      </span>
    </div>
  );
}
