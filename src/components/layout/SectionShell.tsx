import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import { cn } from '@/lib/utils/cn';
import type { ActId } from '@/types/navigation';

interface SectionShellProps extends ComponentPropsWithoutRef<'section'> {
  id: ActId | string;
  compact?: boolean;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

export function SectionShell({
  id,
  compact = false,
  ref,
  className,
  children,
  ...props
}: SectionShellProps) {
  return (
    <section
      ref={ref}
      id={id}
      className={cn(
        'relative w-full scroll-mt-20',
        compact
          ? 'py-[clamp(3rem,6vw,5.5rem)]'
          : 'py-[var(--jdds-section-y)]',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}
