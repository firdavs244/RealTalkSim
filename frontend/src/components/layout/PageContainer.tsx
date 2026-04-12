import { useEffect, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface PageContainerProps {
  title?: string;
  className?: string;
  children: ReactNode;
}

export function PageContainer({ title, className, children }: PageContainerProps): React.ReactElement {
  useEffect(() => {
    if (title) {
      document.title = `${title} — RealTalk`;
    }
  }, [title]);

  return (
    <div className={cn('max-w-7xl mx-auto p-4 lg:p-6', className)}>
      {children}
    </div>
  );
}
