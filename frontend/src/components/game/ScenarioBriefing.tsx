import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DifficultyBadge } from '@/components/shared/DifficultyBadge';
import { EnvironmentIcon } from '@/components/shared/EnvironmentIcon';
import type { useConversation } from '@/hooks/useConversation';

interface ScenarioBriefingProps {
  conversation: ReturnType<typeof useConversation>;
  onStart: () => void;
  onBack: () => void;
}

export function ScenarioBriefing({
  conversation,
  onStart,
  onBack,
}: ScenarioBriefingProps): React.ReactElement {
  const { session, isLoading, error } = conversation;

  if (isLoading || !session) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <Spinner size="lg" className="text-indigo-400" />
        <p className="text-sm text-gray-400">Preparing your scenario...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm text-center">
          <p className="text-sm text-red-600 mb-4">{error}</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onBack} fullWidth>
              Go Back
            </Button>
            <Button
              onClick={() => void conversation.startSession(session?.situation_title ?? 'office', 'A2')}
              fullWidth
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-full p-4">
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 bg-indigo-50 rounded-lg">
            <EnvironmentIcon environment={session.situation_title.toLowerCase().includes('airport') ? 'airport' : 'office'} className="text-indigo-600" />
          </div>
          <span className="text-sm font-medium text-gray-500 capitalize">
            {session.situation_title.toLowerCase().includes('airport') ? 'Airport' : 'Office'}
          </span>
        </div>

        <h2 className="text-xl font-semibold text-gray-900 mb-3">{session.situation_title}</h2>

        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <p className="text-sm text-gray-700 mb-2">{session.situation_description}</p>
          <p className="text-sm text-gray-600">
            You&apos;ll be talking to <span className="font-medium">{session.npc_name}</span>,{' '}
            {session.npc_role}
          </p>
          <div className="mt-2">
            <DifficultyBadge difficulty={conversation.session?.situation_title ? 'A2' : 'A2'} />
          </div>
        </div>

        {session.required_words.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Today&apos;s target words:</p>
            <div className="flex flex-wrap gap-1.5 mb-1">
              {session.required_words.map((word: string) => (
                <Badge key={word} variant="default">{word}</Badge>
              ))}
            </div>
            <p className="text-xs text-gray-400">Try to use these words naturally</p>
          </div>
        )}

        <div className="flex items-center gap-4 text-xs text-gray-500 mb-5">
          <span>📝 {session.max_turns} turns</span>
          <span>⭐ Up to +50 XP</span>
        </div>

        <Button onClick={onStart} fullWidth className="mb-2">
          Start Practice
        </Button>
        <Button variant="ghost" onClick={onBack} fullWidth>
          Go Back
        </Button>
      </div>
    </div>
  );
}
