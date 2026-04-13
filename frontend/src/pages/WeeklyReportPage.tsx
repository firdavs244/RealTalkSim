import { useEffect } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { TrendingUp, Minus, TrendingDown, Bot, type LucideIcon } from 'lucide-react';
import { useReportStore } from '@/stores/report.store';

const TREND_ICONS: Record<string, { Icon: LucideIcon; color: string; label: string }> = {
  improving: { Icon: TrendingUp, color: 'text-emerald-400', label: 'Improving' },
  stable: { Icon: Minus, color: 'text-gray-400', label: 'Stable' },
  declining: { Icon: TrendingDown, color: 'text-rose-400', label: 'Declining' },
};

export function WeeklyReportPage(): React.ReactElement {
  const { latestReport, history, isLoading, error, fetchLatestReport, fetchHistory, markAsRead } =
    useReportStore();

  useEffect(() => {
    void fetchLatestReport();
    void fetchHistory();
  }, [fetchLatestReport, fetchHistory]);

  useEffect(() => {
    if (latestReport && !latestReport.is_read) {
      void markAsRead(latestReport.id);
    }
  }, [latestReport, markAsRead]);

  if (isLoading) {
    return (
      <PageContainer title="Weekly Report">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-white/[0.06] rounded w-1/3" />
          <div className="h-40 bg-white/[0.06] rounded" />
        </div>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer title="Weekly Report">
        <Card>
          <p className="text-red-500 text-center py-8">{error}</p>
        </Card>
      </PageContainer>
    );
  }

  if (!latestReport) {
    return (
      <PageContainer title="Weekly Report">
        <Card>
          <p className="text-gray-500 text-center py-8">No report available yet. Complete some conversations first!</p>
        </Card>
      </PageContainer>
    );
  }

  const trend = TREND_ICONS[latestReport.score_trend] ?? TREND_ICONS['stable']!;

  return (
    <PageContainer title="Weekly Report">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-100">Weekly Report</h1>
        <p className="text-sm text-gray-400">
          {latestReport.week_start} — {latestReport.week_end}
        </p>
      </div>

      {/* Score overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <Card>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Avg Score</p>
          <p className="text-2xl font-bold text-gray-100">{latestReport.average_score}</p>
          <p className={`text-xs ${trend.color} flex items-center gap-1`}><trend.Icon className="w-3.5 h-3.5" /> {trend.label}</p>
        </Card>
        <Card>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Conversations</p>
          <p className="text-2xl font-bold text-gray-100">{latestReport.total_conversations}</p>
        </Card>
        <Card>
          <p className="text-xs text-gray-500 uppercase tracking-wide">XP Earned</p>
          <p className="text-2xl font-bold text-gray-100">{latestReport.total_xp_earned}</p>
        </Card>
        <Card>
          <p className="text-xs text-gray-500 uppercase tracking-wide">New Words</p>
          <p className="text-2xl font-bold text-gray-100">{latestReport.new_words_learned}</p>
        </Card>
      </div>

      {/* Score details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Score Breakdown</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Best Score</span>
              <span className="font-medium text-emerald-400">{latestReport.best_score}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Worst Score</span>
              <span className="font-medium text-rose-400">{latestReport.worst_score}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Streak Days</span>
              <span className="font-medium">{latestReport.streak_days_this_week}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Words Mastered</span>
              <span className="font-medium">{latestReport.total_words_mastered}</span>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Focus Areas</h3>
          {latestReport.strong_areas.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-emerald-400 font-medium mb-1">Strengths</p>
              <div className="flex flex-wrap gap-1">
                {latestReport.strong_areas.map((area) => (
                  <span key={area} className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-xs">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}
          {latestReport.weak_areas.length > 0 && (
            <div>
              <p className="text-xs text-rose-400 font-medium mb-1">Needs Work</p>
              <div className="flex flex-wrap gap-1">
                {latestReport.weak_areas.map((area) => (
                  <span key={area} className="px-2 py-0.5 bg-rose-500/10 text-rose-400 rounded text-xs">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Top mistakes */}
      {latestReport.top_mistakes && latestReport.top_mistakes.length > 0 && (
        <Card className="mb-6">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Top Mistakes</h3>
          <div className="space-y-1">
            {latestReport.top_mistakes.map((mistake, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-300">{mistake.type}</span>
                <span className="text-gray-400 text-xs">{mistake.count}×</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* AI Coach */}
      {latestReport.ai_coach_advice && (
        <Card className="mb-6 border-accent-violet/20 bg-accent-violet/5">
          <div className="flex items-start gap-3">
            <Bot className="w-6 h-6 text-accent-violet flex-shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-gray-200 mb-2">AI Coach Advice</h3>
              <p className="text-sm text-gray-300 whitespace-pre-line">{latestReport.ai_coach_advice}</p>
            </div>
          </div>
        </Card>
      )}

      {/* History */}
      {history.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold text-gray-300 mb-3">Previous Weeks</h3>
          <div className="space-y-2">
            {history.map((week) => {
              const weekTrend = TREND_ICONS[week.score_trend] ?? TREND_ICONS['stable'];
              return (
                <div key={week.id} className="flex items-center justify-between text-sm py-1.5 border-b border-white/[0.04] last:border-0">
                  <span className="text-gray-500">{week.week_start}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-gray-300 font-medium">Avg {week.average_score}</span>
                    {weekTrend && <weekTrend.Icon className={`w-3.5 h-3.5 ${weekTrend.color}`} />}
                    <span className="text-xs text-gray-400">{week.total_conversations} conv</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </PageContainer>
  );
}
