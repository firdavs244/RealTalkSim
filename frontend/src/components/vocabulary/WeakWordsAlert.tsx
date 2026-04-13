import { useState } from 'react';
import { X, Info } from 'lucide-react';
import type { UserWord } from '@/types/vocabulary';

interface WeakWordsAlertProps {
  weakWords: UserWord[];
}

export function WeakWordsAlert({ weakWords }: WeakWordsAlertProps): React.ReactElement | null {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || weakWords.length === 0) return null;

  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan mb-4">
      <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
      <p className="text-sm flex-1">
        You have <strong>{weakWords.length}</strong> words that need practice.
        They&apos;ll appear in your next conversation.
      </p>
      <button onClick={() => setDismissed(true)} className="text-accent-cyan/50 hover:text-accent-cyan">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
