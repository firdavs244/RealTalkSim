import { Medal } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { formatXP } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface UserRankBannerProps {
  rank: number | null;
  totalParticipants: number;
}

export function UserRankBanner({ rank, totalParticipants }: UserRankBannerProps): React.ReactElement | null {
  if (rank === null) return null;

  const percentile = Math.round(((totalParticipants - rank) / totalParticipants) * 100);

  return (
    <Card className="bg-indigo-50 border-indigo-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Medal className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-indigo-900">Your Rank: #{rank}</p>
            <p className="text-xs text-indigo-600">
              Top {percentile > 0 ? `${percentile}%` : 'N/A'} of {formatXP(totalParticipants)} players
            </p>
          </div>
        </div>
        <div className={cn(
          'text-2xl font-bold',
          rank <= 3 ? 'text-yellow-600' : rank <= 10 ? 'text-indigo-600' : 'text-gray-600',
        )}>
          #{rank}
        </div>
      </div>
    </Card>
  );
}
