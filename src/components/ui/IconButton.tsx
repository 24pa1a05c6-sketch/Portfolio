import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/lib/utils/cn';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  size?: 'sm' | 'md';
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

export function IconButton({
  size = 'md',
  ref,
  className,
  children,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-sm border border-[var(--jdds-border-hairline)] bg-[#0f1522]/75 text-[var(--jdds-text-secondary)] transition-all duration-300 hover:border-[var(--jdds-border-accent)] hover:bg-[#141c2d] hover:text-[var(--jdds-text-primary)] active:scale-[0.96] disabled:pointer-events-none disabled:opacity-45',
        size === 'sm' ? 'h-9 w-9' : 'h-11 w-11',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
