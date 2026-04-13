import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface CardProps {
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md';
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

const paddingMap = {
  none: '',
  sm: 'p-3',
  md: 'p-5',
} as const;

export function Card({
  hover = false,
  padding = 'md',
  className,
  children,
  onClick,
}: CardProps): React.ReactElement {
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
      className={cn(
        'bg-white/[0.04] backdrop-blur-xl border border-white/[0.06] rounded-2xl',
        paddingMap[padding],
        hover && 'glass-hover cursor-pointer',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {children}
    </div>
  );
}
