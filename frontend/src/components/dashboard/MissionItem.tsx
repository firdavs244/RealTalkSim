import { Check, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';
import type { DailyMission } from '@/types/mission';
import { useAuthStore, selectIsPremium } from '@/stores/auth.store';

interface MissionItemProps {
  mission: DailyMission;
  onStart: () => void;
}

export function MissionItem({ mission, onStart }: MissionItemProps): React.ReactElement {
  const isPremium = useAuthStore(selectIsPremium);
  const isLocked = mission.is_premium && !isPremium;

  return (
    <div className={cn(
      'flex items-center gap-3 p-3 rounded-xl border border-white/[0.06]',
      mission.completed && 'opacity-60',
      isLocked && 'opacity-50',
    )}>
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm font-medium text-gray-200', mission.completed && 'line-through')}>
          {mission.title}
        </p>
        <p className="text-xs text-gray-500">{mission.description}</p>
      </div>
      <Badge variant="warning" size="sm">+{mission.xp_reward} XP</Badge>
      {mission.completed ? (
        <Badge variant="success" size="sm"><Check className="w-3 h-3 mr-1" />Done</Badge>
      ) : isLocked ? (
        <Lock className="w-4 h-4 text-gray-500" />
      ) : (
        <button
          onClick={onStart}
          className="text-xs font-medium text-accent-violet hover:text-violet-300 whitespace-nowrap transition-colors"
        >
          Start →
        </button>
      )}
    </div>
  );
}
