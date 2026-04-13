import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import { CEFR_LEVELS, LEVEL_DESCRIPTIONS, type CEFRLevel } from '@/constants/levels';

interface LevelSelectorProps {
  value: string;
  onChange: (level: string) => void;
}

export function LevelSelector({ value, onChange }: LevelSelectorProps): React.ReactElement {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1.5">English Level</label>
      <div className="grid grid-cols-3 gap-2">
        {CEFR_LEVELS.map((level) => {
          const selected = value === level;
          return (
            <button
              key={level}
              type="button"
              onClick={() => onChange(level)}
              className={cn(
                'flex flex-col items-center gap-1 p-3 rounded-xl border text-center transition-all duration-200',
                selected
                  ? 'border-accent-violet bg-accent-violet/10 shadow-glow-sm'
                  : 'border-white/[0.06] hover:bg-white/[0.04]',
              )}
            >
              <div className="flex items-center gap-1">
                <span className={cn('text-sm font-semibold', selected ? 'text-accent-violet' : 'text-gray-200')}>
                  {level}
                </span>
                {selected && <Check className="w-3.5 h-3.5 text-accent-violet" />}
              </div>
              <span className="text-[10px] text-gray-500 leading-tight">
                {LEVEL_DESCRIPTIONS[level as CEFRLevel]?.split('—')[1]?.trim()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
