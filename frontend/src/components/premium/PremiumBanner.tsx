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
          'bg-gradient-to-r from-accent-violet to-accent-blue rounded-lg',
          'hover:shadow-glow-md transition-all',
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
        'bg-gradient-to-r from-accent-violet to-accent-blue rounded-xl p-5 shadow-glow-sm',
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
          className="flex-shrink-0 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-sm font-medium text-white hover:bg-white/20 transition-colors"
        >
          Upgrade
        </button>
      </div>
    </div>
  );
}
