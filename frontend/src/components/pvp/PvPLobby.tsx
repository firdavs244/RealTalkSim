import { Swords } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { CEFR_LEVELS, LEVEL_DESCRIPTIONS } from '@/constants/levels';

const ENVIRONMENTS = [
  { id: 'office', label: 'Office', icon: '🏢' },
  { id: 'airport', label: 'Airport', icon: '✈️' },
  { id: 'restaurant', label: 'Restaurant', icon: '🍽️', premium: true },
  { id: 'hotel', label: 'Hotel', icon: '🏨', premium: true },
  { id: 'hospital', label: 'Hospital', icon: '🏥', premium: true },
];

interface PvPLobbyProps {
  onJoinQueue: (environment: string, difficulty: string) => void;
  isLoading: boolean;
  isPremium: boolean;
}

export function PvPLobby({
  onJoinQueue,
  isLoading,
  isPremium,
}: PvPLobbyProps): React.ReactElement {
  const [environment, setEnvironment] = useState('office');
  const [difficulty, setDifficulty] = useState<string>('A2');

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-100 flex items-center justify-center">
          <Swords className="w-8 h-8 text-indigo-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">PvP Battle</h2>
        <p className="text-sm text-gray-500 mt-1">
          Challenge another player to a conversation duel
        </p>
      </div>

      {/* Environment Selection */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          Choose Environment
        </label>
        <div className="grid grid-cols-2 gap-2">
          {ENVIRONMENTS.map((env) => {
            const locked = env.premium && !isPremium;
            return (
              <button
                key={env.id}
                onClick={() => !locked && setEnvironment(env.id)}
                disabled={locked}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm transition-colors',
                  environment === env.id
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700',
                  locked && 'opacity-50 cursor-not-allowed',
                )}
              >
                <span>{env.icon}</span>
                <span>{env.label}</span>
                {locked && <span className="text-[10px] text-amber-600">PRO</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty Selection */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          Difficulty Level
        </label>
        <div className="flex gap-2">
          {CEFR_LEVELS.map((level) => (
            <button
              key={level}
              onClick={() => setDifficulty(level)}
              className={cn(
                'flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-colors',
                difficulty === level
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-700',
              )}
            >
              {level}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-1">
          {LEVEL_DESCRIPTIONS[difficulty as keyof typeof LEVEL_DESCRIPTIONS]}
        </p>
      </div>

      <Button
        fullWidth
        size="lg"
        isLoading={isLoading}
        onClick={() => onJoinQueue(environment, difficulty)}
        leftIcon={<Swords className="w-5 h-5" />}
      >
        Find Opponent
      </Button>
    </div>
  );
}
