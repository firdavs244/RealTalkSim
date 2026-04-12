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
      <label className="block text-sm font-medium text-gray-700 mb-1.5">English Level</label>
      <div className="grid grid-cols-3 gap-2">
        {CEFR_LEVELS.map((level) => {
          const selected = value === level;
          return (
            <button
              key={level}
              type="button"
              onClick={() => onChange(level)}
              className={cn(
                'flex flex-col items-center gap-1 p-3 rounded-lg border text-center transition-colors',
                selected
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 hover:bg-gray-50',
              )}
            >
              <div className="flex items-center gap-1">
                <span className={cn('text-sm font-semibold', selected ? 'text-indigo-700' : 'text-gray-900')}>
                  {level}
                </span>
                {selected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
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
