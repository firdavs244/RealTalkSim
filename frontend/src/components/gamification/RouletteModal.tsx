import { useEffect, useState, useCallback } from 'react';
import { useRouletteStore } from '@/stores/roulette.store';
import type { SpinResult } from '@/types/roulette';

interface RouletteModalProps {
  onClose: () => void;
}

const RARITY_COLORS: Record<string, string> = {
  common: 'border-gray-500/30 bg-white/[0.04]',
  uncommon: 'border-emerald-400/30 bg-emerald-500/10',
  rare: 'border-blue-400/30 bg-blue-500/10',
  epic: 'border-purple-400/30 bg-purple-500/10',
  legendary: 'border-amber-400/30 bg-amber-500/10',
};

export function RouletteModal({ onClose }: RouletteModalProps): React.ReactElement {
  const { status, isSpinning, fetchStatus, spin, clearLastSpin } = useRouletteStore();
  const [result, setResult] = useState<SpinResult | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    void fetchStatus();
    return () => clearLastSpin();
  }, [fetchStatus, clearLastSpin]);

  const handleSpin = useCallback(async () => {
    if (!status?.can_spin || isSpinning || spinning) return;

    setSpinning(true);
    setResult(null);

    // Start visual spin
    const extraRotations = 5 + Math.random() * 3;
    setRotation((prev) => prev + 360 * extraRotations);

    const spinResult = await spin();

    // Wait for visual spin to finish
    setTimeout(() => {
      setSpinning(false);
      setResult(spinResult);
      void fetchStatus(); // Refresh status after spin
    }, 3000);
  }, [status, isSpinning, spinning, spin, fetchStatus]);

  const prizes = status?.prizes ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-surface-100/80 backdrop-blur-2xl border border-white/[0.08] rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-100">Daily Roulette</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 text-xl leading-none"
          >
            ×
          </button>
        </div>

        {status && (
          <p className="text-sm text-gray-400 mb-4 text-center">
            {status.spins_remaining} / {status.max_spins} spins remaining today
          </p>
        )}

        {/* Wheel visualization */}
        <div className="relative w-64 h-64 mx-auto mb-6">
          <div
            className="w-full h-full rounded-full border-4 border-accent-violet/40 overflow-hidden transition-transform ease-out"
            style={{
              transform: `rotate(${rotation}deg)`,
              transitionDuration: spinning ? '3s' : '0s',
            }}
          >
            {prizes.map((prize, i) => {
              const angle = (360 / prizes.length) * i;
              return (
                <div
                  key={prize.id}
                  className="absolute inset-0 flex items-start justify-center pt-4"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <span className="text-lg">{prize.icon}</span>
                </div>
              );
            })}
          </div>
          {/* Center pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-0 h-0 border-l-8 border-r-8 border-t-12 border-l-transparent border-r-transparent border-t-accent-violet z-10" />
        </div>

        {/* Result display */}
        {result && (
          <div
            className={`p-4 rounded-lg border-2 mb-4 text-center ${
              RARITY_COLORS[result.prize.rarity] ?? 'border-gray-300 bg-gray-50'
            }`}
          >
            <span className="text-3xl block mb-2">{result.prize.icon}</span>
            <p className="font-semibold text-gray-100">{result.prize.name}</p>
            <p className="text-sm text-gray-400">{result.prize.description_uz}</p>
          </div>
        )}

        {/* Spin button */}
        <button
          onClick={handleSpin}
          disabled={!status?.can_spin || isSpinning || spinning}
          className="w-full py-3 bg-gradient-to-r from-accent-violet to-accent-blue text-white font-semibold rounded-xl hover:shadow-glow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {spinning ? 'Spinning...' : !status?.can_spin ? 'No Spins Left' : 'Spin!'}
        </button>
      </div>
    </div>
  );
}
