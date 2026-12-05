import { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SkeletonProps = {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  className?: string;
  children?: ReactNode;
};

export default function Skeleton({
  width,
  height,
  className,
  children,
}: SkeletonProps) {
  if (children !== undefined) {
    return (
      <div
        aria-hidden="true"
        className={cn('skeleton skeleton-mask', className)}
        style={{ width, height }}
      >
        {children}
      </div>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn('skeleton', className)}
      style={{ width, height }}
    />
  );
}
