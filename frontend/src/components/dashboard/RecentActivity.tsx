import { MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ActivityItem } from './ActivityItem';
import type { ConversationHistoryItem } from '@/types/conversation';

interface RecentActivityProps {
  conversations: ConversationHistoryItem[];
  isLoading: boolean;
}

export function RecentActivity({ conversations, isLoading }: RecentActivityProps): React.ReactElement {
  if (isLoading) {
    return (
      <div className="mb-6">
        <Skeleton className="h-6 w-36 mb-4" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-100 mb-4">Recent Activity</h3>
      <Card>
        {conversations.length > 0 ? (
          <div className="divide-y divide-white/[0.06]">
            {conversations.slice(0, 5).map((conv) => (
              <ActivityItem key={conv.session_id} item={conv} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={MessageCircle}
            title="No conversations yet"
            description="Start your first practice to see activity here!"
          />
        )}
      </Card>
    </div>
  );
}
