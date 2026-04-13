import { ArrowLeft } from 'lucide-react';
import { cn } from '@/utils/cn';
import { MoodIndicator } from './MoodIndicator';
import { TurnCounter } from './TurnCounter';
import { StressMeter } from './StressMeter';

interface GameHeaderProps {
  title: string;
  npcMood: string;
  turnNumber: number;
  maxTurns: number;
  showTurnInfo: boolean;
  onBack: () => void;
}

export function GameHeader({
  title,
  npcMood,
  turnNumber,
  maxTurns,
  showTurnInfo,
  onBack,
}: GameHeaderProps): React.ReactElement {
  const stressValue = npcMood === 'angry' ? 90 : npcMood === 'annoyed' ? 60 : npcMood === 'neutral' ? 30 : 10;

  return (
    <div className="h-12 bg-gray-900 border-b border-gray-800 flex items-center px-4 shrink-0">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={onBack}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className={cn('text-sm font-medium text-white truncate', !title && 'text-gray-500')}>
          {title || 'Loading...'}
        </span>
      </div>

      {showTurnInfo && (
        <div className="flex items-center gap-4">
          <MoodIndicator mood={npcMood} />
          <TurnCounter current={turnNumber} max={maxTurns} />
        </div>
      )}

      <div className="flex items-center gap-3 ml-4">
        <StressMeter value={stressValue} />
      </div>
    </div>
  );
}
