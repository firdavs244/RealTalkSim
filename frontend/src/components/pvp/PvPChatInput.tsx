import { useState } from 'react';
import { Send, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface PvPChatInputProps {
  onSend: (message: string) => void;
  onForfeit: () => void;
  disabled: boolean;
  placeholder?: string;
}

export function PvPChatInput({
  onSend,
  onForfeit,
  disabled,
  placeholder = 'Type your response...',
}: PvPChatInputProps): React.ReactElement {
  const [message, setMessage] = useState('');
  const [showForfeitConfirm, setShowForfeitConfirm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length >= 10) {
      onSend(trimmed);
      setMessage('');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={2}
          className={cn(
            'flex-1 resize-none rounded-lg border border-gray-300 px-4 py-2.5',
            'text-sm text-gray-900 placeholder:text-gray-400',
            'focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500',
            'disabled:bg-gray-50 disabled:cursor-not-allowed',
          )}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <div className="flex flex-col gap-2">
          <Button
            type="submit"
            size="sm"
            disabled={disabled || message.trim().length < 10}
            leftIcon={<Send className="w-4 h-4" />}
          >
            Send
          </Button>
          {showForfeitConfirm ? (
            <div className="flex gap-1">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  onForfeit();
                  setShowForfeitConfirm(false);
                }}
              >
                Yes
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForfeitConfirm(false)}
              >
                No
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowForfeitConfirm(true)}
              leftIcon={<AlertTriangle className="w-3.5 h-3.5" />}
            >
              Forfeit
            </Button>
          )}
        </div>
      </form>
      {message.trim().length > 0 && message.trim().length < 10 && (
        <p className="text-xs text-amber-600 mt-2">
          Minimum 10 characters required ({message.trim().length}/10)
        </p>
      )}
    </div>
  );
}
