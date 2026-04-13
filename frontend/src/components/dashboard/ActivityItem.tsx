import { EnvironmentIcon } from '@/components/shared/EnvironmentIcon';
import { Badge } from '@/components/ui/Badge';
import { formatRelativeTime, getScoreBgColor } from '@/utils/formatters';
import type { ConversationHistoryItem } from '@/types/conversation';

interface ActivityItemProps {
  item: ConversationHistoryItem;
}

export function ActivityItem({ item }: ActivityItemProps): React.ReactElement {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center flex-shrink-0">
        <EnvironmentIcon environment={item.environment} size="sm" className="text-gray-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-200 truncate">
          {item.scenario_title || item.environment}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {item.final_score !== null && (
            <Badge variant="outline" size="sm" className={getScoreBgColor(item.final_score)}>
              {Math.round(item.final_score)}%
            </Badge>
          )}
          <span className="text-xs text-gray-500">{formatRelativeTime(item.completed_at)}</span>
        </div>
      </div>
      {item.xp_earned !== null && item.xp_earned > 0 && (
        <span className="text-sm font-medium text-amber-400 tabular-nums">+{item.xp_earned} XP</span>
      )}
    </div>
  );
}
