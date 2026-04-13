import { cn } from '@/utils/cn';

interface InputModeToggleProps {
  mode: 'write' | 'speak';
  onChange: (mode: 'write' | 'speak') => void;
}

export function InputModeToggle({ mode, onChange }: InputModeToggleProps): React.ReactElement {
  return (
    <div className="flex rounded-lg overflow-hidden border border-gray-200">
      <button
        onClick={() => onChange('write')}
        className={cn(
          'flex-1 px-4 py-1.5 text-sm font-medium transition-colors',
          mode === 'write' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
        )}
      >
        ✏️ Write
      </button>
      <button
        onClick={() => onChange('speak')}
        className={cn(
          'flex-1 px-4 py-1.5 text-sm font-medium transition-colors',
          mode === 'speak' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
        )}
      >
        🎤 Speak
      </button>
    </div>
  );
}
