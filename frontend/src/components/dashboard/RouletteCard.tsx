import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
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
          <span className="text-3xl">🎰</span>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-700">Daily Roulette</h3>
            {status ? (
              <p className="text-xs text-gray-500">
                {status.can_spin
                  ? `${status.spins_remaining} spin${status.spins_remaining !== 1 ? 's' : ''} available!`
                  : 'Come back tomorrow'}
              </p>
            ) : (
              <p className="text-xs text-gray-400">Loading...</p>
            )}
          </div>
          {status?.can_spin && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
              Ready
            </span>
          )}
        </div>
      </Card>

      {showModal && <RouletteModal onClose={() => setShowModal(false)} />}
    </>
  );
}
