import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { useReportStore } from '@/stores/report.store';
import { ROUTES } from '@/constants/routes';

const TREND_ICONS: Record<string, string> = {
  improving: '📈',
  stable: '➖',
  declining: '📉',
};

export function WeeklyReportCard(): React.ReactElement {
  const { latestReport, fetchLatestReport } = useReportStore();
  const navigate = useNavigate();

  useEffect(() => {
    void fetchLatestReport();
  }, [fetchLatestReport]);

  return (
    <Card hover onClick={() => navigate(ROUTES.WEEKLY_REPORT)}>
      <div className="flex items-center gap-3">
        <span className="text-3xl">📊</span>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-700">Weekly Report</h3>
          {latestReport ? (
            <p className="text-xs text-gray-500">
              Avg {latestReport.average_score} · {latestReport.total_conversations} conversations{' '}
              {TREND_ICONS[latestReport.score_trend] ?? ''}
            </p>
          ) : (
            <p className="text-xs text-gray-400">View your weekly progress</p>
          )}
        </div>
        {latestReport && !latestReport.is_read && (
          <span className="w-2 h-2 rounded-full bg-red-500" />
        )}
      </div>
    </Card>
  );
}
