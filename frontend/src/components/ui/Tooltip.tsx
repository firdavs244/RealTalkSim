import { useState, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface TooltipProps {
  content: string;
  position?: 'top' | 'bottom';
  children: ReactNode;
}

export function Tooltip({
  content,
  position = 'top',
  children,
}: TooltipProps): React.ReactElement {
  const [visible, setVisible] = useState(false);

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          className={cn(
            'absolute z-50 px-2.5 py-1.5 text-xs font-medium text-gray-200 bg-surface-300 border border-white/[0.08] rounded-xl whitespace-nowrap shadow-lg',
            'animate-fade-in pointer-events-none',
            position === 'top' && 'bottom-full left-1/2 -translate-x-1/2 mb-2',
            position === 'bottom' && 'top-full left-1/2 -translate-x-1/2 mt-2',
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
}
