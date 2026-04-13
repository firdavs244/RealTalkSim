import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { Flame } from 'lucide-react';
import type { TurnResultResponse } from '@/types/conversation';

interface TurnFeedbackProps {
  turn: TurnResultResponse;
  isFinalTurn: boolean;
  npcMood: string;
  npcName: string;
  onContinue: () => void;
  onViewResults: () => void;
}

export function TurnFeedback({
  turn,
  isFinalTurn,
  npcMood,
  npcName,
  onContinue,
  onViewResults,
}: TurnFeedbackProps): React.ReactElement {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const target = turn.score;
    const duration = 1500;
    const steps = 30;
    const increment = target / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        setDisplayScore(target);
        clearInterval(interval);
      } else {
        setDisplayScore(Math.round(current));
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [turn.score]);

  // Auto-proceed for non-final turns
  useEffect(() => {
    if (!isFinalTurn) {
      const timeout = setTimeout(onContinue, 4000);
      return () => clearTimeout(timeout);
    }
  }, [isFinalTurn, onContinue]);

  const scoreColor = turn.score >= 70 ? 'text-emerald-400' : turn.score >= 50 ? 'text-amber-400' : 'text-rose-400';
  const scoreLabel = turn.score >= 70 ? 'Great!' : turn.score >= 50 ? 'Good effort!' : 'Keep practicing!';

  const wordsUsed = turn.words_progress.filter((w) => w.used);
  const wordsMissed = turn.words_progress.filter((w) => !w.used);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm"
    >
      <div className="bg-surface-100/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
        <div className="text-center mb-4">
          <p className={cn('text-4xl font-bold', scoreColor)}>{displayScore}</p>
          <p className="text-sm text-gray-400 mt-1">{scoreLabel}</p>
        </div>

        {turn.words_progress.length > 0 && (
          <div className="flex flex-wrap gap-1 justify-center mb-3">
            {wordsUsed.map((w) => (
              <Badge key={w.word} variant="success" size="sm">✓ {w.word}</Badge>
            ))}
            {wordsMissed.map((w) => (
              <Badge key={w.word} variant="danger" size="sm">✗ {w.word}</Badge>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 justify-center text-xs mb-3">
          {turn.combo_count > 0 && (
            <span className="text-amber-400 flex items-center gap-1"><Flame className="w-3.5 h-3.5" /> +{turn.combo_count * 5} combo</span>
          )}
        </div>

        <p className="text-center text-amber-400 font-semibold mb-3">+{turn.xp_earned} XP</p>

        {npcMood !== 'neutral' && (
          <p className="text-xs text-gray-400 italic text-center mb-3">
            {npcName} seems {npcMood}
          </p>
        )}

        <Button
          onClick={isFinalTurn ? onViewResults : onContinue}
          fullWidth
        >
          {isFinalTurn ? 'View Results' : 'Continue'}
        </Button>
      </div>
    </motion.div>
  );
}
