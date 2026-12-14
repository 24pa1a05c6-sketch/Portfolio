import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface SectionLabelProps extends HTMLAttributes<HTMLDivElement> {
  index?: string;
  label: string;
  accent?: boolean;
}

export function SectionLabel({
  index,
  label,
  accent = true,
  className,
  ...props
}: SectionLabelProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--jdds-text-muted)]',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block h-1.5 w-1.5 rounded-full',
          accent ? 'bg-[#3b82f6] shadow-[0_0_8px_rgba(59,130,246,0.85)]' : 'bg-[var(--jdds-text-muted)]',
        )}
      />
      {index ? (
        <span className="shrink-0 whitespace-nowrap text-[var(--jdds-text-secondary)]">
          {index}
        </span>
      ) : null}
      {index ? <span aria-hidden="true" className="text-[var(--jdds-border-strong)]">/</span> : null}
      <span>{label}</span>
    </div>
  );
}
