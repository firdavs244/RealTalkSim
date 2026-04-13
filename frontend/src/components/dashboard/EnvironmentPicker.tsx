import { useState } from 'react';
import { EnvironmentCard } from './EnvironmentCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/cn';
import { ENVIRONMENTS } from '@/constants/environments';
import { CEFR_LEVELS } from '@/constants/levels';
import { useAuthStore, selectIsPremium } from '@/stores/auth.store';

interface EnvironmentPickerProps {
  isLoading: boolean;
}

export function EnvironmentPicker({ isLoading }: EnvironmentPickerProps): React.ReactElement {
  const user = useAuthStore((s) => s.user);
  const isPremium = useAuthStore(selectIsPremium);
  const [difficulty, setDifficulty] = useState(user?.preferred_level ?? 'A2');

  if (isLoading) {
    return (
      <div className="mb-6">
        <Skeleton className="h-6 w-40 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-100">Practice Scenarios</h3>
        <div className="flex gap-1.5">
          {CEFR_LEVELS.map((level) => (
            <button
              key={level}
              onClick={() => setDifficulty(level)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-full transition-all duration-200',
                difficulty === level
                  ? 'bg-accent-violet text-white shadow-glow-sm'
                  : 'bg-white/[0.06] text-gray-400 hover:bg-white/[0.1] hover:text-gray-200',
              )}
            >
              {level}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ENVIRONMENTS.map((env) => (
          <EnvironmentCard
            key={env.id}
            id={env.id}
            name={env.name}
            description={env.description}
            locked={!env.isFree && !isPremium}
            difficulty={difficulty}
          />
        ))}
      </div>
    </div>
  );
}
