import { PodiumCard } from './PodiumCard';
import type { LeaderboardEntry } from '@/types/progress';

interface TopThreePodiumProps {
  entries: LeaderboardEntry[];
}

export function TopThreePodium({ entries }: TopThreePodiumProps): React.ReactElement | null {
  const first = entries[0];
  const second = entries[1];
  const third = entries[2];
  if (!first || !second || !third) return null;

  return (
    <div className="flex items-end justify-center gap-2 md:gap-4 py-6">
      <PodiumCard entry={second} position={2} />
      <PodiumCard entry={first} position={1} />
      <PodiumCard entry={third} position={3} />
    </div>
  );
}
