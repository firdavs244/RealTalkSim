import { Crown, ArrowRight } from 'lucide-react';
import { cn } from '@/utils/cn';

interface PremiumBannerProps {
  onUpgrade: () => void;
  className?: string;
  compact?: boolean;
}

export function PremiumBanner({
  onUpgrade,
  className,
  compact = false,
}: PremiumBannerProps): React.ReactElement {
  if (compact) {
    return (
      <button
        onClick={onUpgrade}
        className={cn(
          'w-full flex items-center justify-between px-4 py-2.5',
          'bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg',
          'hover:from-indigo-700 hover:to-purple-700 transition-all',
          className,
        )}
      >
        <div className="flex items-center gap-2">
          <Crown className="w-4 h-4 text-yellow-300" />
          <span className="text-sm font-medium text-white">Go Premium</span>
        </div>
        <ArrowRight className="w-4 h-4 text-white/70" />
      </button>
    );
  }

  return (
    <div
      className={cn(
        'bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-5 shadow-sm',
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-5 h-5 text-yellow-300" />
            <h3 className="text-sm font-semibold text-white">Upgrade to Premium</h3>
          </div>
          <p className="text-sm text-white/80 max-w-xs">
            Unlock unlimited conversations, all environments, and PvP battles.
          </p>
        </div>
        <button
          onClick={onUpgrade}
          className="flex-shrink-0 px-4 py-2 bg-white rounded-lg text-sm font-medium text-indigo-600 hover:bg-gray-50 transition-colors"
        >
          Upgrade
        </button>
      </div>
    </div>
  );
}
