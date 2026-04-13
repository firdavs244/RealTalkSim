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
    <Card className="bg-accent-violet/10 border-accent-violet/20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent-violet/15 rounded-xl">
            <Medal className="h-5 w-5 text-accent-violet" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-100">Your Rank: #{rank}</p>
            <p className="text-xs text-accent-violet">
              Top {percentile > 0 ? `${percentile}%` : 'N/A'} of {formatXP(totalParticipants)} players
            </p>
          </div>
        </div>
        <div className={cn(
          'text-2xl font-bold',
          rank <= 3 ? 'text-amber-400' : rank <= 10 ? 'text-accent-violet' : 'text-gray-400',
        )}>
          #{rank}
        </div>
      </div>
    </Card>
  );
}
