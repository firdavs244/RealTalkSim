import { useEffect, useState } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { WelcomeSection } from '@/components/dashboard/WelcomeSection';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { LevelProgressCard } from '@/components/dashboard/LevelProgressCard';
import { EnvironmentPicker } from '@/components/dashboard/EnvironmentPicker';
import { DailyMissionCard } from '@/components/dashboard/DailyMissionCard';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { OnboardingWizard, hasCompletedOnboarding } from '@/components/onboarding/OnboardingWizard';
import { BadgeGrid } from '@/components/gamification/BadgeGrid';
import { StreakHeatmap } from '@/components/gamification/StreakHeatmap';
import { CareerLadder } from '@/components/dashboard/CareerLadder';
import { RouletteCard } from '@/components/dashboard/RouletteCard';
import { InventoryBar } from '@/components/dashboard/InventoryBar';
import { WeeklyReportCard } from '@/components/dashboard/WeeklyReportCard';
import { evaluateBadges } from '@/constants/badges';
import { useProgressStore } from '@/stores/progress.store';
import { getVocabularyStats } from '@/services/vocabulary.service';
import { getConversationHistory } from '@/services/conversation.service';
import type { VocabularyStats } from '@/types/vocabulary';
import type { ConversationHistoryItem } from '@/types/conversation';

export function DashboardPage(): React.ReactElement {
  const { stats, missions, isLoading, fetchStats, fetchMissions } = useProgressStore();
  const [vocabStats, setVocabStats] = useState<VocabularyStats | null>(null);
  const [recentConversations, setRecentConversations] = useState<ConversationHistoryItem[]>([]);
  const [isLoadingExtra, setIsLoadingExtra] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(!hasCompletedOnboarding());

  useEffect(() => {
    void fetchStats();
    void fetchMissions();

    async function loadExtra() {
      setIsLoadingExtra(true);
      try {
        const [vocab, history] = await Promise.all([
          getVocabularyStats(),
          getConversationHistory({ limit: 5 }),
        ]);
        setVocabStats(vocab);
        setRecentConversations(history.conversations);
      } catch {
        // non-critical, UI handles empty state
      } finally {
        setIsLoadingExtra(false);
      }
    }
    void loadExtra();
  }, [fetchStats, fetchMissions]);

  const loading = isLoading || isLoadingExtra;

  const badges = stats
    ? evaluateBadges({
        total_conversations: stats.total_conversations,
        streak_days: stats.streak_days,
        pvp_wins: stats.pvp_wins,
        words_mastered: stats.words_mastered,
        best_score: stats.best_score,
        level: stats.level,
      })
    : [];

  return (
    <PageContainer title="Dashboard">
      {showOnboarding && (
        <OnboardingWizard onComplete={() => setShowOnboarding(false)} />
      )}

      <WelcomeSection />

      <StatsGrid stats={stats} vocabStats={vocabStats} isLoading={loading} />

      <LevelProgressCard stats={stats} isLoading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <EnvironmentPicker isLoading={loading} />
          <DailyMissionCard missions={missions} isLoading={loading} />
          <RecentActivity conversations={recentConversations} isLoading={loading} />
        </div>
        <div>
          <QuickActions />
          <RouletteCard />
          <WeeklyReportCard />
          <InventoryBar />
          {stats && (
            <>
              <StreakHeatmap streakDays={stats.streak_days} />
              <BadgeGrid badges={badges} />
            </>
          )}
          <CareerLadder />
        </div>
      </div>
    </PageContainer>
  );
}
