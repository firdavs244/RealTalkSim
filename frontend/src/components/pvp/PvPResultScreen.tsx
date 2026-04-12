import { Trophy, Medal, ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { useAuthStore } from '@/stores/auth.store';

interface PvPResultScreenProps {
  winnerId: string | null;
  player1Score: number;
  player2Score: number;
  player1Name: string;
  player2Name: string;
  environment: string;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function PvPResultScreen({
  winnerId,
  player1Score,
  player2Score,
  player1Name,
  player2Name,
  environment,
  onPlayAgain,
  onGoHome,
}: PvPResultScreenProps): React.ReactElement {
  const userId = useAuthStore((s) => s.user?.id);
  const isWinner = winnerId === userId;
  const isDraw = winnerId === null;

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
      {/* Result Icon */}
      <div
        className={cn(
          'w-24 h-24 rounded-full flex items-center justify-center',
          isDraw
            ? 'bg-gray-100'
            : isWinner
              ? 'bg-yellow-100'
              : 'bg-gray-100',
        )}
      >
        {isDraw ? (
          <Medal className="w-12 h-12 text-gray-500" />
        ) : isWinner ? (
          <Trophy className="w-12 h-12 text-yellow-500" />
        ) : (
          <Medal className="w-12 h-12 text-gray-400" />
        )}
      </div>

      {/* Result Text */}
      <div className="text-center">
        <h2
          className={cn(
            'text-2xl font-bold mb-2',
            isDraw
              ? 'text-gray-700'
              : isWinner
                ? 'text-yellow-600'
                : 'text-gray-700',
          )}
        >
          {isDraw ? "It's a Draw!" : isWinner ? 'Victory!' : 'Defeat'}
        </h2>
        <p className="text-sm text-gray-500">
          {isDraw
            ? 'Both players performed equally well!'
            : isWinner
              ? 'Congratulations! Your English skills proved superior.'
              : 'Good effort! Keep practicing to improve.'}
        </p>
      </div>

      {/* Score Summary */}
      <div className="flex items-center gap-6 bg-white rounded-xl border border-gray-200 px-6 py-4">
        <div className="text-center">
          <p className="text-xs text-gray-500 mb-1">{player1Name}</p>
          <p className="text-3xl font-bold text-indigo-600">{player1Score}</p>
        </div>
        <div className="text-gray-300 text-lg font-bold">vs</div>
        <div className="text-center">
          <p className="text-xs text-gray-500 mb-1">{player2Name}</p>
          <p className="text-3xl font-bold text-indigo-600">{player2Score}</p>
        </div>
      </div>

      <p className="text-xs text-gray-400">
        Environment: {environment.replace('_', ' ')}
      </p>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          variant="primary"
          onClick={onPlayAgain}
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          Play Again
        </Button>
        <Button
          variant="secondary"
          onClick={onGoHome}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Dashboard
        </Button>
      </div>
    </div>
  );
}
