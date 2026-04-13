import { Trophy, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface LeaderboardHeaderProps {
  totalPlayers: number;
}

export function LeaderboardHeader({ totalPlayers }: LeaderboardHeaderProps): React.ReactElement {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-amber-500/15 rounded-xl">
          <Trophy className="h-6 w-6 text-amber-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-100">Global Leaderboard</h2>
          <p className="text-sm text-gray-400 flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5" />
            {totalPlayers} active players
          </p>
        </div>
      </div>
      <Badge variant="outline">Updated weekly</Badge>
    </div>
  );
}
