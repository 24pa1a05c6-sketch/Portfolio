import type { AnchorHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface NavLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  actNumber?: string;
  label: string;
  active?: boolean;
}

export function NavLink({
  actNumber,
  label,
  active = false,
  className,
  ...props
}: NavLinkProps) {
  return (
    <a
      aria-current={active ? 'location' : undefined}
      className={cn(
        'group relative inline-flex items-center gap-1.5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-300',
        active
          ? 'text-[var(--jdds-text-primary)]'
          : 'text-[var(--jdds-text-muted)] hover:text-[var(--jdds-text-secondary)]',
        className,
      )}
      {...props}
    >
      {actNumber ? (
        <span
          className={cn(
            'text-[10px] transition-colors duration-300',
            active ? 'text-[#60a5fa]' : 'text-[var(--jdds-text-muted)]/70 group-hover:text-[#60a5fa]',
          )}
        >
          {actNumber}
        </span>
      ) : null}
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={cn(
          'absolute bottom-0 left-0 h-px bg-[#3b82f6] transition-all duration-300 ease-[var(--jdds-ease-expo)]',
          active ? 'w-full opacity-100' : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-60',
        )}
      />
    </a>
  );
}
