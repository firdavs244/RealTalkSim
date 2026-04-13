import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { TrendingUp, Minus, TrendingDown, BarChart3, type LucideIcon } from 'lucide-react';
import { useReportStore } from '@/stores/report.store';
import { ROUTES } from '@/constants/routes';

const TREND_ICONS: Record<string, { Icon: LucideIcon; className: string }> = {
  improving: { Icon: TrendingUp, className: 'text-emerald-400' },
  stable: { Icon: Minus, className: 'text-gray-400' },
  declining: { Icon: TrendingDown, className: 'text-rose-400' },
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
          <BarChart3 className="w-7 h-7 text-accent-violet flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-200">Weekly Report</h3>
          {latestReport ? (
            <p className="text-xs text-gray-500 flex items-center gap-1">
              Avg {latestReport.average_score} · {latestReport.total_conversations} conversations
              {(() => {
                const t = TREND_ICONS[latestReport.score_trend];
                return t ? <t.Icon className={`w-3.5 h-3.5 ${t.className}`} /> : null;
              })()}
            </p>
          ) : (
            <p className="text-xs text-gray-500">View your weekly progress</p>
          )}
        </div>
        {latestReport && !latestReport.is_read && (
          <span className="w-2 h-2 rounded-full bg-accent-violet animate-glow-pulse" />
        )}
      </div>
    </Card>
  );
}
