import { cn } from '@/utils/cn';

interface SkeletonProps {
  width?: string;
  height?: string;
  rounded?: boolean;
  className?: string;
}

export function Skeleton({
  width,
  height,
  rounded = false,
  className,
}: SkeletonProps): React.ReactElement {
  return (
    <div
      className={cn(
        'animate-pulse bg-white/[0.06]',
        rounded ? 'rounded-full' : 'rounded-lg',
        className,
      )}
      style={{ width, height }}
    />
  );
}
