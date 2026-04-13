import { Crown, X, Zap, Shield, Globe, Infinity } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface LimitReachedModalProps {
  resource: 'conversations' | 'pvp' | 'speaking';
  limit: number;
  onClose: () => void;
  onUpgrade: () => void;
}

const RESOURCE_LABELS: Record<string, string> = {
  conversations: 'Conversations',
  pvp: 'PvP Battles',
  speaking: 'Speaking Exercises',
};

export function LimitReachedModal({
  resource,
  limit,
  onClose,
  onUpgrade,
}: LimitReachedModalProps): React.ReactElement {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-100/90 backdrop-blur-2xl border border-white/[0.08] rounded-2xl shadow-xl max-w-sm w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-accent-violet to-accent-blue px-6 py-5 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/70 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-white/20 flex items-center justify-center">
            <Crown className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-lg font-bold text-white">Daily Limit Reached</h2>
          <p className="text-sm text-white/80 mt-1">
            You've used all {limit} free {RESOURCE_LABELS[resource]} for today
          </p>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-gray-400 text-center">
            Upgrade to Premium for unlimited access to all features
          </p>

          <div className="space-y-2">
            {[
              { icon: Infinity, text: 'Unlimited conversations' },
              { icon: Zap, text: 'Unlimited PvP battles' },
              { icon: Globe, text: 'All 9 environments' },
              { icon: Shield, text: 'Priority AI feedback' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 text-accent-violet flex-shrink-0" />
                <span className="text-sm text-gray-300">{text}</span>
              </div>
            ))}
          </div>

          <Button fullWidth onClick={onUpgrade} size="lg">
            <Crown className="w-4 h-4 mr-2" />
            Upgrade to Premium
          </Button>
          <button
            onClick={onClose}
            className="w-full text-center text-sm text-gray-500 hover:text-gray-300"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
