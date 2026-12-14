import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/lib/utils/cn';
import type { ButtonSize, ButtonVariant } from '@/types/design-system';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#f4f6fa] text-[#05070b] border border-transparent hover:bg-[#ffffff] hover:shadow-[0_0_28px_-8px_rgba(96,165,250,0.55)] active:scale-[0.99]',
  secondary:
    'bg-[#0f1522]/85 text-[#f4f6fa] border border-[var(--jdds-border-subtle)] hover:border-[var(--jdds-border-accent)] hover:bg-[#141c2d]',
  ghost:
    'bg-transparent text-[var(--jdds-text-secondary)] border border-transparent hover:text-[#f4f6fa] hover:bg-white/[0.04]',
  editorial:
    'bg-transparent text-[#f4f6fa] border-b border-[var(--jdds-border-strong)] rounded-none px-0 hover:border-[#3b82f6] hover:text-[#60a5fa]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-4 py-2 text-xs tracking-[0.12em]',
  md: 'min-h-[44px] px-6 py-2.5 text-xs tracking-[0.14em]',
  lg: 'min-h-[50px] px-7 py-3 text-xs tracking-[0.16em]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  ref,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'group inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-sm font-mono uppercase transition-all duration-300 ease-[var(--jdds-ease-expo)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {leftIcon ? <span className="shrink-0">{leftIcon}</span> : null}
      <span>{children}</span>
      {rightIcon ? (
        <span className="shrink-0 transition-transform duration-300 group-hover:translate-x-0.5">
          {rightIcon}
        </span>
      ) : null}
    </button>
  );
}
