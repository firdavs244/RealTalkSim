import { Star, Flame, MessageCircle, BookOpen } from 'lucide-react';
import { StatCard } from './StatCard';
import { Skeleton } from '@/components/ui/Skeleton';
import type { UserStats } from '@/types/progress';
import type { VocabularyStats } from '@/types/vocabulary';
import { formatXP } from '@/utils/formatters';

interface StatsGridProps {
  stats: UserStats | null;
  vocabStats: VocabularyStats | null;
  isLoading: boolean;
}

export function StatsGrid({ stats, vocabStats, isLoading }: StatsGridProps): React.ReactElement {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[120px]" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        label="Total XP"
        value={formatXP(stats.xp)}
        icon={Star}
        iconColor="text-amber-500"
        subtext={`Level ${stats.level}`}
      />
      <StatCard
        label="Streak"
        value={`${stats.streak_days} days`}
        icon={Flame}
        iconColor={stats.streak_days > 0 ? 'text-amber-500' : 'text-gray-400'}
        subtext={stats.streak_days > 0 ? 'Keep it going!' : 'Start today!'}
      />
      <StatCard
        label="Conversations"
        value={stats.total_conversations}
        icon={MessageCircle}
        iconColor="text-accent-violet"
        subtext={`${stats.conversations_today}/${stats.daily_limit} today`}
      />
      <StatCard
        label="Vocabulary"
        value={`${vocabStats?.mastered ?? stats.words_mastered} mastered`}
        icon={BookOpen}
        iconColor="text-emerald-500"
        subtext={`${vocabStats?.total ?? 0} words total`}
      />
    </div>
  );
}
