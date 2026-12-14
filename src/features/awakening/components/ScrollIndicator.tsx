import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { ActId } from '@/types/navigation';

interface ScrollIndicatorProps {
  reducedMotion: boolean;
  onExplore: (id: ActId) => void;
}

export function ScrollIndicator({ reducedMotion, onExplore }: ScrollIndicatorProps) {
  return (
    <div
      data-intro="scroll"
      data-intro-item
      className="flex items-center justify-between border-t border-[var(--jdds-border-hairline)] pt-5"
    >
      <button
        type="button"
        onClick={() => onExplore('identity')}
        className="group inline-flex cursor-pointer items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--jdds-text-muted)] transition-colors duration-300 hover:text-[var(--jdds-text-primary)]"
      >
        <span
          aria-hidden="true"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--jdds-border-subtle)] transition-colors duration-300 group-hover:border-[#3b82f6]"
        >
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 text-[#60a5fa]',
              !reducedMotion && 'animate-bounce',
            )}
          />
        </span>
        <span>Scroll to enter Act 02</span>
      </button>

      <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--jdds-text-muted)] sm:inline">
        01 // THE AWAKENING
      </span>
    </div>
  );
}
