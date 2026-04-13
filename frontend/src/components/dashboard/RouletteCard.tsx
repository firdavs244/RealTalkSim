import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Dices } from 'lucide-react';
import { useRouletteStore } from '@/stores/roulette.store';
import { RouletteModal } from '@/components/gamification/RouletteModal';

export function RouletteCard(): React.ReactElement {
  const { status, fetchStatus } = useRouletteStore();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    void fetchStatus();
  }, [fetchStatus]);

  return (
    <>
      <Card hover onClick={() => setShowModal(true)}>
        <div className="flex items-center gap-3">
          <Dices className="w-7 h-7 text-accent-violet flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-200">Daily Roulette</h3>
            {status ? (
              <p className="text-xs text-gray-500">
                {status.can_spin
                  ? `${status.spins_remaining} spin${status.spins_remaining !== 1 ? 's' : ''} available!`
                  : 'Come back tomorrow'}
              </p>
            ) : (
              <p className="text-xs text-gray-500">Loading...</p>
            )}
          </div>
          {status?.can_spin && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
              Ready
            </span>
          )}
        </div>
      </Card>

      {showModal && <RouletteModal onClose={() => setShowModal(false)} />}
    </>
  );
}
