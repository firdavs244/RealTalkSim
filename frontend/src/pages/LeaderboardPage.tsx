import { useEffect, useState } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { LeaderboardHeader } from '@/components/leaderboard/LeaderboardHeader';
import { TopThreePodium } from '@/components/leaderboard/TopThreePodium';
import { RankingTable } from '@/components/leaderboard/RankingTable';
import { UserRankBanner } from '@/components/leaderboard/UserRankBanner';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Trophy } from 'lucide-react';
import { useProgressStore } from '@/stores/progress.store';
import { useAuthStore } from '@/stores/auth.store';

export function LeaderboardPage(): React.ReactElement {
  const { leaderboard, fetchLeaderboard } = useProgressStore();
  const user = useAuthStore((s) => s.user);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      await fetchLeaderboard(50);
      setIsLoading(false);
    }
    void load();
  }, [fetchLeaderboard]);

  if (isLoading) {
    return (
      <PageContainer title="Leaderboard">
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageContainer>
    );
  }

  if (!leaderboard || leaderboard.entries.length === 0) {
    return (
      <PageContainer title="Leaderboard">
        <EmptyState
          icon={Trophy}
          title="No leaderboard data"
          description="The leaderboard updates at the end of each month. Start practicing to earn your spot!"
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer title="Leaderboard">
      <div className="space-y-6">
        <LeaderboardHeader totalPlayers={leaderboard.total_participants} />
        <UserRankBanner rank={leaderboard.user_rank} totalParticipants={leaderboard.total_participants} />
        <TopThreePodium entries={leaderboard.entries} />
        <RankingTable entries={leaderboard.entries} currentUserId={user?.id ?? null} />
      </div>
    </PageContainer>
  );
}
