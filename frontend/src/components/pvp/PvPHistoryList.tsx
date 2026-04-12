import { cn } from '@/utils/cn';
import { Trophy, X } from 'lucide-react';
import type { PvPBattleInfo } from '@/types/pvp';

interface PvPHistoryListProps {
  battles: PvPBattleInfo[];
}

export function PvPHistoryList({ battles }: PvPHistoryListProps): React.ReactElement {
  if (battles.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-gray-400">No battles yet. Challenge someone!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {battles.map((battle) => (
        <div
          key={battle.battle_id}
          className="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center',
                battle.won ? 'bg-green-100' : 'bg-red-100',
              )}
            >
              {battle.won ? (
                <Trophy className="w-4 h-4 text-green-600" />
              ) : (
                <X className="w-4 h-4 text-red-500" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                vs {battle.opponent_name}
              </p>
              <p className="text-xs text-gray-500">
                {battle.environment.replace('_', ' ')} · {battle.difficulty}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p
              className={cn(
                'text-sm font-semibold',
                battle.won ? 'text-green-600' : 'text-red-600',
              )}
            >
              {battle.player_score ?? 0} - {battle.opponent_score ?? 0}
            </p>
            {battle.played_at && (
              <p className="text-[10px] text-gray-400">
                {new Date(battle.played_at).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
