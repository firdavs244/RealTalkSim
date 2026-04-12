import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { MissionItem } from './MissionItem';
import type { DailyMission } from '@/types/mission';
import { ROUTES } from '@/constants/routes';

interface DailyMissionCardProps {
  missions: DailyMission[];
  isLoading: boolean;
}

export function DailyMissionCard({ missions, isLoading }: DailyMissionCardProps): React.ReactElement {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="mb-6">
        <Skeleton className="h-6 w-32 mb-4" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Today&apos;s Missions</h3>
      <Card padding="sm">
        {missions.length > 0 ? (
          <div className="space-y-2">
            {missions.map((mission) => (
              <MissionItem
                key={mission.id}
                mission={mission}
                onStart={() => navigate(ROUTES.gamePath(`${mission.environment}?difficulty=${mission.difficulty}`))}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">
            No missions today. Check back tomorrow!
          </p>
        )}
      </Card>
    </div>
  );
}
