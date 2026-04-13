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
        className={`bg-white rounded-2xl p-8 max-w-sm w-full mx-4 text-center shadow-2xl transition-all duration-500 ${
          visible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
      >
        <div className="text-6xl mb-4 animate-bounce">{newRank.badge_icon}</div>

        <h2 className="text-2xl font-bold text-gray-900 mb-1">Promotion!</h2>
        <p className="text-lg text-indigo-600 font-semibold mb-2">{newRank.name}</p>
        <p className="text-sm text-gray-500 mb-4">
          You've been promoted! Keep up the great work.
        </p>

        <div className="inline-flex items-center gap-1 px-3 py-1.5 bg-yellow-50 rounded-full text-yellow-700 text-sm font-medium mb-6">
          +{xpBonus} XP Bonus
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
