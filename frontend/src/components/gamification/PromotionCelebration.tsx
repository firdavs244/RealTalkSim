import { useEffect, useState } from 'react';
import type { CareerRank } from '@/types/career';

interface PromotionCelebrationProps {
  newRank: CareerRank;
  xpBonus: number;
  onClose: () => void;
}

export function PromotionCelebration({
  newRank,
  xpBonus,
  onClose,
}: PromotionCelebrationProps): React.ReactElement {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        className={`bg-surface-100/80 backdrop-blur-2xl border border-white/[0.08] rounded-2xl p-8 max-w-sm w-full mx-4 text-center shadow-2xl transition-all duration-500 ${
          visible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
      >
        <div className="text-6xl mb-4 animate-bounce">{newRank.badge_icon}</div>

        <h2 className="text-2xl font-bold text-gray-100 mb-1">Promotion!</h2>
        <p className="text-lg text-accent-violet font-semibold mb-2">{newRank.name}</p>
        <p className="text-sm text-gray-400 mb-4">
          You've been promoted! Keep up the great work.
        </p>

        <div className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-500/15 rounded-full text-amber-400 text-sm font-medium mb-6">
          +{xpBonus} XP Bonus
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-gradient-to-r from-accent-violet to-accent-blue text-white font-medium rounded-xl hover:shadow-glow-md transition-all"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
