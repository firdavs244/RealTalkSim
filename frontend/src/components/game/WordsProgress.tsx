import { CheckCircle2, XCircle } from 'lucide-react';

interface WordsProgressProps {
  wordsLearned: string[];
  wordsToReview: string[];
}

export function WordsProgress({ wordsLearned, wordsToReview }: WordsProgressProps): React.ReactElement {
  if (wordsLearned.length === 0 && wordsToReview.length === 0) return <></>;

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-300 mb-2">Vocabulary Progress</h3>

      {wordsLearned.length > 0 && (
        <div className="mb-2">
          {wordsLearned.map((word) => (
            <div key={word} className="flex items-center gap-2 py-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-sm text-emerald-400">{word}</span>
              <span className="text-xs text-emerald-500/70">mastery +</span>
            </div>
          ))}
        </div>
      )}

      {wordsToReview.length > 0 && (
        <div>
          {wordsToReview.map((word) => (
            <div key={word} className="flex items-center gap-2 py-1">
              <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span className="text-sm text-rose-400">{word}</span>
              <span className="text-xs text-rose-500/70">needs review</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
