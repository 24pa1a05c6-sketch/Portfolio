import { cn } from '@/lib/utils/cn';

interface LoadingIndicatorProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-9 w-9',
};

export function LoadingIndicator({
  label = 'Initializing',
  size = 'md',
  className,
}: LoadingIndicatorProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-3', className)}
    >
      <span className={cn('relative inline-flex items-center justify-center', SIZE_MAP[size])}>
        <span className="absolute inset-0 rounded-full border border-[var(--jdds-border-subtle)]" />
        <span className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-[#3b82f6]" />
        <span className="h-1 w-1 rounded-full bg-[#60a5fa]" />
      </span>
      {label ? (
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--jdds-text-muted)]">
          {label}
        </span>
      ) : null}
    </div>
  );
}
