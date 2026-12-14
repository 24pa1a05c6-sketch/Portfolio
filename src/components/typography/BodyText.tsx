import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface BodyTextProps extends HTMLAttributes<HTMLParagraphElement> {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'primary' | 'secondary' | 'muted';
  measure?: 'narrow' | 'editorial' | 'wide' | 'full';
  children: ReactNode;
}

const SIZE_MAP = {
  sm: 'text-sm leading-[1.55]',
  md: 'text-base leading-[1.65]',
  lg: 'text-[clamp(1.0625rem,1.35vw,1.25rem)] leading-[1.65]',
};

const TONE_MAP = {
  primary: 'text-[var(--jdds-text-primary)]',
  secondary: 'text-[var(--jdds-text-secondary)]',
  muted: 'text-[var(--jdds-text-muted)]',
};

const MEASURE_MAP = {
  narrow: 'max-w-[44ch]',
  editorial: 'max-w-[62ch]',
  wide: 'max-w-[74ch]',
  full: 'max-w-none',
};

export function BodyText({
  size = 'md',
  tone = 'secondary',
  measure = 'editorial',
  className,
  children,
  ...props
}: BodyTextProps) {
  return (
    <p
      className={cn(
        'font-sans',
        SIZE_MAP[size],
        TONE_MAP[tone],
        MEASURE_MAP[measure],
        className,
      )}
      {...props}
    >
      {children}
    </p>
  );
}
