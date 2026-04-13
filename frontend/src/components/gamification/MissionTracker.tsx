import { cn } from '@/utils/cn';
import { Target, Check, Clock, Sparkles } from 'lucide-react';
import type { DailyMission } from '@/types/mission';

interface MissionTrackerProps {
  missions: DailyMission[];
  onComplete?: (missionId: string) => void;
}

export function MissionTracker({
  missions,
}: MissionTrackerProps): React.ReactElement {
  const completed = missions.filter((m) => m.completed).length;

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-accent-violet" />
          <h3 className="text-sm font-semibold text-gray-200">Daily Missions</h3>
        </div>
        <span className="text-xs text-gray-500">
          {completed}/{missions.length} done
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-white/[0.06] rounded-full mb-4 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-accent-violet to-accent-blue rounded-full transition-all duration-500"
          style={{
            width: missions.length > 0
              ? `${(completed / missions.length) * 100}%`
              : '0%',
          }}
        />
      </div>

      <div className="space-y-2">
        {missions.map((mission) => (
          <div
            key={mission.id}
            className={cn(
              'flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-200',
              mission.completed ? 'bg-emerald-500/10' : 'bg-white/[0.04] hover:bg-white/[0.06]',
            )}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center',
                  mission.completed ? 'bg-green-500' : 'bg-gray-600',
                )}
              >
                {mission.completed ? (
                  <Check className="w-3.5 h-3.5 text-white" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-white" />
                )}
              </div>
              <div>
                <p
                  className={cn(
                    'text-sm',
                    mission.completed
                      ? 'text-gray-500 line-through'
                      : 'text-gray-300 font-medium',
                  )}
                >
                  {mission.description}
                </p>
                <p className="text-[10px] text-accent-violet font-medium">
                  +{mission.xp_reward} XP
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {completed === missions.length && missions.length > 0 && (
        <div className="mt-3 text-center">
          <span className="text-xs text-emerald-400 font-medium flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> All missions complete!
          </span>
        </div>
      )}
    </div>
  );
}
