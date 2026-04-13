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
    <div className="glass p-4">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={2}
          className={cn(
            'flex-1 resize-none rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5',
            'text-sm text-gray-100 placeholder:text-gray-500',
            'focus:border-accent-violet focus:ring-1 focus:ring-accent-violet/50',
            'disabled:opacity-40 disabled:cursor-not-allowed',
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
        <p className="text-xs text-amber-400 mt-2">
          Minimum 10 characters required ({message.trim().length}/10)
        </p>
      )}
    </div>
  );
}
