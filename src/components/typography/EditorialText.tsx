import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface EditorialTextProps extends HTMLAttributes<HTMLElement> {
  as?: 'p' | 'span' | 'blockquote';
  italic?: boolean;
  size?: 'md' | 'lg' | 'xl';
  children: ReactNode;
}

const SIZE_MAP = {
  md: 'text-[clamp(1.25rem,2.2vw,1.75rem)] leading-[1.3]',
  lg: 'text-[clamp(1.5rem,3vw,2.5rem)] leading-[1.2]',
  xl: 'text-[clamp(2rem,4.5vw,3.75rem)] leading-[1.08]',
};

export function EditorialText({
  as: Tag = 'p',
  italic = false,
  size = 'lg',
  className,
  children,
  ...props
}: EditorialTextProps) {
  return (
    <Tag
      className={cn(
        'font-editorial tracking-[-0.01em] text-[var(--jdds-text-primary)]',
        italic && 'italic',
        SIZE_MAP[size],
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
