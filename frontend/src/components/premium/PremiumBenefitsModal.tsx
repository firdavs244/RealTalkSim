import { Crown, X, Infinity, Globe, Swords, Zap, Shield, Star } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface PremiumBenefitsModalProps {
  onClose: () => void;
  onUpgrade: () => void;
}

const BENEFITS = [
  { icon: Infinity, title: 'Unlimited Conversations', desc: 'No daily limits on practice sessions' },
  { icon: Globe, title: 'All 9 Environments', desc: 'Hospital, restaurant, hotel, and more' },
  { icon: Swords, title: 'Unlimited PvP', desc: 'Challenge others without restrictions' },
  { icon: Zap, title: 'Enhanced AI Feedback', desc: 'More detailed grammar and tone analysis' },
  { icon: Shield, title: 'Priority Access', desc: 'First access to new features and content' },
  { icon: Star, title: 'Leaderboard Rewards', desc: 'Compete for monthly premium prizes' },
];

export function PremiumBenefitsModal({
  onClose,
  onUpgrade,
}: PremiumBenefitsModalProps): React.ReactElement {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-100/90 backdrop-blur-2xl border border-white/[0.08] rounded-2xl shadow-xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-accent-violet to-accent-blue px-6 py-6 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/70 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-white/20 flex items-center justify-center">
            <Crown className="w-8 h-8 text-yellow-300" />
          </div>
          <h2 className="text-xl font-bold text-white">RealTalk Premium</h2>
          <p className="text-sm text-white/80 mt-1">
            Supercharge your English learning
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="px-6 py-5">
          <div className="grid grid-cols-1 gap-3">
            {BENEFITS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-accent-violet/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-accent-violet" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-200">{title}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            <Button fullWidth onClick={onUpgrade} size="lg">
              <Crown className="w-4 h-4 mr-2" />
              Upgrade Now
            </Button>
            <button
              onClick={onClose}
              className="w-full text-center text-sm text-gray-500 hover:text-gray-300"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
