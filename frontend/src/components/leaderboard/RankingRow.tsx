import { Avatar } from '@/components/ui/Avatar';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { formatXP } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import type { LeaderboardEntry } from '@/types/progress';

interface RankingRowProps {
  entry: LeaderboardEntry;
  isCurrentUser: boolean;
}

export function RankingRow({ entry, isCurrentUser }: RankingRowProps): React.ReactElement {
  return (
    <tr className={cn('hover:bg-gray-50 transition-colors', isCurrentUser && 'bg-indigo-50 hover:bg-indigo-50')}>
      <td className="px-4 py-3 text-sm font-medium text-gray-700 w-16">
        #{entry.rank}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={entry.full_name} size="sm" />
          <span className={cn('text-sm font-medium', isCurrentUser ? 'text-indigo-700' : 'text-gray-900')}>
            {entry.full_name}
            {isCurrentUser && <span className="ml-1.5 text-xs text-indigo-500">(You)</span>}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <LevelBadge level={entry.level} />
      </td>
      <td className="px-4 py-3 text-right">
        <span className="text-sm font-semibold text-gray-900">{formatXP(entry.xp_earned)}</span>
      </td>
    </tr>
  );
}
