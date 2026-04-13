import { useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { useCareerStore } from '@/stores/career.store';

const RANK_COLORS: Record<number, string> = {
  1: 'bg-gray-400',
  2: 'bg-green-500',
  3: 'bg-blue-500',
  4: 'bg-purple-500',
  5: 'bg-yellow-500',
  6: 'bg-orange-500',
  7: 'bg-red-500',
  8: 'bg-gradient-to-r from-yellow-400 to-yellow-600',
};

export function CareerLadder(): React.ReactElement {
  const { progress, allRanks, isLoading, fetchProgress, fetchAllRanks } = useCareerStore();

  useEffect(() => {
    void fetchProgress();
    void fetchAllRanks();
  }, [fetchProgress, fetchAllRanks]);

  if (isLoading || !progress) {
    return (
      <Card>
        <div className="animate-pulse space-y-3">
          <div className="h-5 bg-white/[0.06] rounded w-1/3" />
          <div className="h-20 bg-white/[0.06] rounded" />
        </div>
      </Card>
    );
  }

  const currentLevel = progress.current_rank?.level_order ?? 0;

  return (
    <Card>
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
        Career Progression
      </h3>

      {progress.current_rank && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-accent-violet/10 border border-accent-violet/20 rounded-xl">
          <span className="text-2xl">{progress.current_rank.badge_icon}</span>
          <div>
            <p className="font-semibold text-gray-100">{progress.current_rank.name}</p>
            <p className="text-xs text-accent-violet">
              {progress.successful_conversations} successful conversations
            </p>
          </div>
        </div>
      )}

      {/* Progress bars */}
      {progress.next_rank && (
        <div className="space-y-2 mb-4">
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Conversations</span>
              <span>{Math.min(progress.conversations_progress, 100).toFixed(0)}%</span>
            </div>
            <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-violet rounded-full transition-all duration-500"
                style={{ width: `${Math.min(progress.conversations_progress, 100)}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Avg Score</span>
              <span>{Math.min(progress.score_progress, 100).toFixed(0)}%</span>
            </div>
            <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(progress.score_progress, 100)}%` }}
              />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Next: {progress.next_rank.name} ({progress.next_rank.badge_icon})
          </p>
        </div>
      )}

      {/* Rank ladder */}
      <div className="space-y-1">
        {allRanks.map((rank) => {
          const isActive = rank.level_order === currentLevel;
          const isPast = rank.level_order < currentLevel;
          return (
            <div
              key={rank.id}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all duration-200 ${
                isActive
                  ? 'bg-accent-violet/15 border border-accent-violet/20 text-gray-100 font-semibold'
                  : isPast
                  ? 'text-gray-400'
                  : 'text-gray-600'
              }`}
            >
              <span className="text-base">{rank.badge_icon}</span>
              <span className="flex-1">{rank.name}</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  isActive ? 'bg-accent-violet shadow-glow-sm' : isPast ? RANK_COLORS[rank.level_order] || 'bg-gray-500' : 'bg-white/[0.06]'
                }`}
              />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
