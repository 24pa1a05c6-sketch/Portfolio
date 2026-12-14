import { cn } from '@/lib/utils/cn';

interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  accent?: boolean;
  className?: string;
}

export function Divider({
  orientation = 'horizontal',
  accent = false,
  className,
}: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'inline-block w-px self-stretch',
          accent ? 'bg-[var(--jdds-border-accent)]' : 'bg-[var(--jdds-border-hairline)]',
          className,
        )}
      />
    );
  }

  return (
    <div
      role="separator"
      className={cn(
        'h-px w-full',
        accent
          ? 'bg-gradient-to-r from-transparent via-[#3b82f6]/50 to-transparent'
          : 'bg-[var(--jdds-border-hairline)]',
        className,
      )}
    />
  );
}
