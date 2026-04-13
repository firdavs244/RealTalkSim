import { ProgressBar } from '@/components/ui/ProgressBar';

interface ScoreBreakdownProps {
  vocabulary: number;
  grammar: number;
  tone: number;
  completeness: number;
}

export function ScoreBreakdown({
  vocabulary,
  grammar,
  tone,
  completeness,
}: ScoreBreakdownProps): React.ReactElement {
  const rows: Array<{ label: string; score: number; max: number; color: string }> = [
    { label: 'Vocabulary', score: vocabulary, max: 30, color: 'bg-indigo-500' },
    { label: 'Grammar', score: grammar, max: 30, color: 'bg-emerald-500' },
    { label: 'Tone', score: tone, max: 20, color: 'bg-amber-500' },
    { label: 'Completeness', score: completeness, max: 20, color: 'bg-sky-500' },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700">Score Breakdown</h3>
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-3">
          <span className="text-xs text-gray-600 w-24">{row.label}</span>
          <div className="flex-1">
            <ProgressBar
              value={(row.score / 100) * 100}
              color={row.color}
              size="sm"
            />
          </div>
          <span className="text-xs text-gray-500 w-10 text-right">
            {Math.round(row.score * row.max / 100)}/{row.max}
          </span>
        </div>
      ))}
    </div>
  );
}
