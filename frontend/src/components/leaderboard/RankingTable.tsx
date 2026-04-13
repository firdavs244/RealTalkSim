import { Card } from '@/components/ui/Card';
import { RankingRow } from './RankingRow';
import type { LeaderboardEntry } from '@/types/progress';

interface RankingTableProps {
  entries: LeaderboardEntry[];
  currentUserId: string | null;
}

export function RankingTable({ entries, currentUserId }: RankingTableProps): React.ReactElement {
  // Skip top 3 since they're in the podium
  const remaining = entries.slice(3);

  if (remaining.length === 0) return <></>;

  return (
    <Card padding="none">
      <div className="overflow-x-auto">
      <table className="w-full min-w-[400px]">
        <thead>
          <tr className="border-b border-white/[0.06]">
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
              Rank
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Player
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Level
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              XP
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {remaining.map((entry) => (
            <RankingRow
              key={entry.user_id}
              entry={entry}
              isCurrentUser={entry.user_id === currentUserId}
            />
          ))}
        </tbody>
      </table>
      </div>
    </Card>
  );
}
