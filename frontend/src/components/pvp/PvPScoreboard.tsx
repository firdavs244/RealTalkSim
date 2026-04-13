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
    <div className="glass p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Swords className="w-5 h-5 text-accent-violet" />
          <span className="text-sm font-semibold text-gray-200">PvP Battle</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-gray-400">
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
            'flex-1 rounded-xl p-3 text-center',
            yourPlayer === 'player1' ? 'bg-accent-violet/10 border border-accent-violet/20' : 'bg-white/[0.04]',
          )}
        >
          <p className="text-xs text-gray-500 mb-1">{player1Role}</p>
          <p className="text-sm font-medium text-gray-200 truncate">{player1Name}</p>
          <p className="text-xl md:text-2xl font-bold text-accent-violet mt-1">{player1Score}</p>
          {yourPlayer === 'player1' && (
            <span className="text-[10px] font-medium text-accent-violet uppercase">You</span>
          )}
        </div>

        {/* VS */}
        <div className="flex flex-col items-center">
          <div
            className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold',
              isTied
                ? 'bg-white/[0.06] text-gray-400'
                : isWinning
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-rose-500/15 text-rose-400',
            )}
          >
            VS
          </div>
        </div>

        {/* Player 2 */}
        <div
          className={cn(
            'flex-1 rounded-xl p-3 text-center',
            yourPlayer === 'player2' ? 'bg-accent-violet/10 border border-accent-violet/20' : 'bg-white/[0.04]',
          )}
        >
          <p className="text-xs text-gray-500 mb-1">{player2Role ?? 'Waiting...'}</p>
          <p className="text-sm font-medium text-gray-200 truncate">{player2Name}</p>
          <p className="text-xl md:text-2xl font-bold text-accent-violet mt-1">{player2Score}</p>
          {yourPlayer === 'player2' && (
            <span className="text-[10px] font-medium text-accent-violet uppercase">You</span>
          )}
        </div>
      </div>
    </div>
  );
}
