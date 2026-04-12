import { Crown } from 'lucide-react';
import { cn } from '@/utils/cn';

interface UpgradeButtonProps {
  onClick: () => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function UpgradeButton({
  onClick,
  size = 'md',
  className,
}: UpgradeButtonProps): React.ReactElement {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-lg',
        'bg-gradient-to-r from-indigo-600 to-purple-600 text-white',
        'hover:from-indigo-700 hover:to-purple-700 transition-all',
        'shadow-sm hover:shadow-md',
        size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
        className,
      )}
    >
      <Crown className={cn(size === 'sm' ? 'w-3 h-3' : 'w-4 h-4', 'text-yellow-300')} />
      Upgrade
    </button>
  );
}
