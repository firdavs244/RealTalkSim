import { cn } from '@/utils/cn';
import { Pencil, Mic } from 'lucide-react';

interface InputModeToggleProps {
  mode: 'write' | 'speak';
  onChange: (mode: 'write' | 'speak') => void;
}

export function InputModeToggle({ mode, onChange }: InputModeToggleProps): React.ReactElement {
  return (
    <div className="flex rounded-lg overflow-hidden border border-gray-600">
      <button
        onClick={() => onChange('write')}
        className={cn(
          'flex-1 px-4 py-1.5 text-sm font-medium transition-colors flex items-center justify-center gap-1.5',
          mode === 'write' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/15',
        )}
      >
        <Pencil className="w-3.5 h-3.5" /> Write
      </button>
      <button
        onClick={() => onChange('speak')}
        className={cn(
          'flex-1 px-4 py-1.5 text-sm font-medium transition-colors flex items-center justify-center gap-1.5',
          mode === 'speak' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/15',
        )}
      >
        <Mic className="w-3.5 h-3.5" /> Speak
      </button>
    </div>
  );
}
