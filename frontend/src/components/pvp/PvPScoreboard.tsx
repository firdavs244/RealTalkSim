import { cn } from '@/utils/cn';
import { Swords, Clock } from 'lucide-react';

interface PvPScoreboardProps {
  player1Name: string;
  player2Name: string;
  player1Score: number;
  player2Score: number;
  currentTurn: number;
  maxTurns: number;
  player1Role: string;
  player2Role: string | null;
  yourPlayer: 'player1' | 'player2';
}

export function PvPScoreboard({
  player1Name,
  player2Name,
  player1Score,
  player2Score,
  currentTurn,
  maxTurns,
  player1Role,
  player2Role,
  yourPlayer,
}: PvPScoreboardProps): React.ReactElement {
  const isWinning =
    yourPlayer === 'player1'
      ? player1Score > player2Score
      : player2Score > player1Score;
  const isTied = player1Score === player2Score;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Swords className="w-5 h-5 text-indigo-600" />
          <span className="text-sm font-semibold text-gray-900">PvP Battle</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>
            Turn {Math.min(currentTurn, maxTurns)}/{maxTurns}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        {/* Player 1 */}
        <div
          className={cn(
            'flex-1 rounded-lg p-3 text-center',
            yourPlayer === 'player1' ? 'bg-indigo-50 border border-indigo-200' : 'bg-gray-50',
          )}
        >
          <p className="text-xs text-gray-500 mb-1">{player1Role}</p>
          <p className="text-sm font-medium text-gray-900 truncate">{player1Name}</p>
          <p className="text-xl md:text-2xl font-bold text-indigo-600 mt-1">{player1Score}</p>
          {yourPlayer === 'player1' && (
            <span className="text-[10px] font-medium text-indigo-600 uppercase">You</span>
          )}
        </div>

        {/* VS */}
        <div className="flex flex-col items-center">
          <div
            className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold',
              isTied
                ? 'bg-gray-100 text-gray-600'
                : isWinning
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700',
            )}
          >
            VS
          </div>
        </div>

        {/* Player 2 */}
        <div
          className={cn(
            'flex-1 rounded-lg p-3 text-center',
            yourPlayer === 'player2' ? 'bg-indigo-50 border border-indigo-200' : 'bg-gray-50',
          )}
        >
          <p className="text-xs text-gray-500 mb-1">{player2Role ?? 'Waiting...'}</p>
          <p className="text-sm font-medium text-gray-900 truncate">{player2Name}</p>
          <p className="text-xl md:text-2xl font-bold text-indigo-600 mt-1">{player2Score}</p>
          {yourPlayer === 'player2' && (
            <span className="text-[10px] font-medium text-indigo-600 uppercase">You</span>
          )}
        </div>
      </div>
    </div>
  );
}
