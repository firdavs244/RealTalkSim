import { cn } from '@/utils/cn';
import type { PvPTurnResult } from '@/types/pvp';

interface PvPChatLogProps {
  turns: PvPTurnResult[];
  player1Name: string;
  player2Name: string;
  yourPlayer: 'player1' | 'player2';
}

export function PvPChatLog({
  turns,
  player1Name,
  player2Name,
  yourPlayer,
}: PvPChatLogProps): React.ReactElement {
  return (
    <div className="glass flex-1 overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-white/[0.06]">
        <h3 className="text-sm font-semibold text-gray-200">Conversation</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {turns.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">
            No messages yet. Start the conversation!
          </p>
        )}
        {turns.map((turn, idx) => {
          const isYou = turn.player === yourPlayer;
          const name = turn.player === 'player1' ? player1Name : player2Name;
          return (
            <div
              key={idx}
              className={cn(
                'flex flex-col max-w-[85%]',
                isYou ? 'ml-auto items-end' : 'items-start',
              )}
            >
              <span className="text-[10px] text-gray-400 mb-1">{name}</span>
              <div
                className={cn(
                  'rounded-xl px-4 py-2.5 text-sm',
                  isYou
                    ? 'bg-gradient-to-r from-accent-violet to-accent-blue text-white rounded-br-sm'
                    : 'bg-white/[0.06] text-gray-200 rounded-bl-sm',
                )}
              >
                {turn.message}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={cn(
                    'text-[10px] font-medium',
                    turn.turn_score >= 70
                      ? 'text-emerald-400'
                      : turn.turn_score >= 40
                        ? 'text-amber-400'
                        : 'text-rose-400',
                  )}
                >
                  +{turn.turn_score} pts
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
