import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import type { ContainerSize } from '@/types/design-system';

const MAX_WIDTH_MAP: Record<ContainerSize, string> = {
  narrow: 'max-w-[780px]',
  default: 'max-w-[1280px]',
  wide: 'max-w-[1440px]',
  full: 'max-w-full',
};

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: ContainerSize;
  children: ReactNode;
}

export function Container({
  size = 'default',
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-[var(--jdds-gutter)]',
        MAX_WIDTH_MAP[size],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
