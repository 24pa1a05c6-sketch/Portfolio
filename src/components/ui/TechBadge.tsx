import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface TechBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
  children: ReactNode;
}

export function TechBadge({
  active = false,
  className,
  children,
  ...props
}: TechBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-sm border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors duration-200',
        active
          ? 'border-[#3b82f6]/50 bg-[#3b82f6]/10 text-[#f4f6fa]'
          : 'border-[var(--jdds-border-hairline)] bg-[#0f1522]/60 text-[var(--jdds-text-secondary)]',
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
