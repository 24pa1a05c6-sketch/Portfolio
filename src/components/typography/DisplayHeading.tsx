import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4';
type HeadingScale = 'hero' | 'h1' | 'h2' | 'h3';

const SCALE_CLASSES: Record<HeadingScale, string> = {
  hero: 'text-[clamp(2.75rem,7.2vw,6.75rem)] leading-[0.96] tracking-[-0.035em] font-semibold',
  h1: 'text-[clamp(2.15rem,5vw,4.5rem)] leading-[1.03] tracking-[-0.03em] font-semibold',
  h2: 'text-[clamp(1.65rem,3.4vw,3rem)] leading-[1.1] tracking-[-0.025em] font-medium',
  h3: 'text-[clamp(1.25rem,2vw,1.75rem)] leading-[1.22] tracking-[-0.015em] font-medium',
};

interface DisplayHeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: HeadingTag;
  scale?: HeadingScale;
  children: ReactNode;
}

export function DisplayHeading({
  as: Tag = 'h2',
  scale = 'h2',
  className,
  children,
  ...props
}: DisplayHeadingProps) {
  return (
    <Tag
      className={cn(
        'font-display text-[var(--jdds-text-primary)]',
        SCALE_CLASSES[scale],
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
