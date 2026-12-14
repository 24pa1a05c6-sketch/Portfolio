import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface GridProps extends HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4 | 12;
  gap?: 'tight' | 'default' | 'spacious';
  children: ReactNode;
}

const COLS_CLASS: Record<NonNullable<GridProps['cols']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  12: 'grid-cols-4 md:grid-cols-8 lg:grid-cols-12',
};

const GAP_CLASS: Record<NonNullable<GridProps['gap']>, string> = {
  tight: 'gap-4',
  default: 'gap-6',
  spacious: 'gap-6 md:gap-8 lg:gap-11',
};

export function Grid({
  cols = 2,
  gap = 'default',
  className,
  children,
  ...props
}: GridProps) {
  return (
    <div
      className={cn('grid', COLS_CLASS[cols], GAP_CLASS[gap], className)}
      {...props}
    >
      {children}
    </div>
  );
}
