import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface ResponseInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  timer: number;
  isLoading: boolean;
  minLength?: number;
  maxLength?: number;
}

export function ResponseInput({
  value,
  onChange,
  onSubmit,
  timer,
  isLoading,
  minLength = 3,
  maxLength = 2000,
}: ResponseInputProps): React.ReactElement {
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(() => {
    if (value.trim().length < minLength) {
      setError(`Please write at least ${minLength} characters`);
      return;
    }
    setError(null);
    onSubmit();
  }, [value, minLength, onSubmit]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const minutes = Math.floor(timer / 60);
  const seconds = timer % 60;
  const timerColor = timer > 90 ? 'text-red-500' : timer > 60 ? 'text-amber-500' : 'text-gray-400';

  return (
    <div>
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Type your response in English..."
          maxLength={maxLength}
          rows={3}
          className={cn(
            'block w-full rounded-lg border px-3 py-2 text-sm resize-none',
            'bg-white/5 text-gray-100',
            'transition-colors duration-150',
            'placeholder:text-gray-500',
            'focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500',
            error ? 'border-red-500' : 'border-gray-600',
          )}
        />
        <div className="absolute top-2 right-2 flex items-center gap-2">
          <span className={cn('text-xs', timerColor)}>
            ⏱ {minutes}:{seconds.toString().padStart(2, '0')}
          </span>
        </div>
        <div className="absolute bottom-2 right-2">
          <span className="text-xs text-gray-500">
            {value.length}/{maxLength}
          </span>
        </div>
      </div>

      {error && <p className="text-sm text-red-400 mt-1">{error}</p>}

      <Button
        onClick={handleSubmit}
        fullWidth
        isLoading={isLoading}
        disabled={value.trim().length < minLength || isLoading}
        className="mt-2"
      >
        {isLoading ? 'Evaluating...' : 'Submit Response'}
      </Button>
    </div>
  );
}
