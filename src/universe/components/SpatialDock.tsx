import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { DESTINATION_INDEX, UNIVERSE_DESTINATIONS } from '../constants/destinations';
import { useUniverseState } from '../state/universeStateContext';

/**
 * Persistent Spatial Navigation Dock (Bottom bar):
 * Zero horizontal overflow down to 320px viewports with responsive compact spacing.
 */
export function SpatialDock() {
  const {
    mode,
    activeDestination,
    returnToOpening,
    goToDestination,
    nextDestination,
    prevDestination,
  } = useUniverseState();

  if (mode === 'project') return null;

  const currentSpec = DESTINATION_INDEX[activeDestination];

  return (
    <nav
      aria-label="Spatial destination controls"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-1.5 px-3 sm:gap-2 sm:px-[var(--jdds-gutter)]">
        {/* Left: Home & Previous */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {mode !== 'opening' ? (
            <button
              type="button"
              onClick={returnToOpening}
              aria-label="Return to Universe Opening"
              title="Universe Threshold"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xs border border-[var(--jdds-border-subtle)] bg-[#05070b]/90 text-[var(--jdds-text-secondary)] backdrop-blur-md transition-colors hover:border-[#60a5fa] hover:text-[#f4f6fa] sm:h-10 sm:w-10"
            >
              <Home className="h-3.5 w-3.5" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={prevDestination}
            disabled={mode === 'opening'}
            aria-label="Previous destination"
            className={cn(
              'inline-flex h-9 cursor-pointer items-center gap-1 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#05070b]/90 px-2 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur-md transition-colors sm:h-10 sm:gap-1.5 sm:px-3 sm:tracking-[0.16em]',
              mode === 'opening'
                ? 'cursor-not-allowed opacity-35 text-[var(--jdds-text-muted)]'
                : 'text-[var(--jdds-text-secondary)] hover:border-[#60a5fa] hover:text-[#f4f6fa]',
            )}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Previous</span>
          </button>
        </div>

        {/* Center: Compact Destination Index / Selector */}
        <div className="pointer-events-auto flex min-w-0 items-center gap-0.5 rounded-xs border border-[var(--jdds-border-hairline)] bg-[#05070b]/90 px-1.5 py-1 backdrop-blur-md sm:gap-1.5 sm:px-2.5 sm:py-1.5">
          {UNIVERSE_DESTINATIONS.map((dest) => {
            const active = mode === 'destination' && activeDestination === dest.id;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => goToDestination(dest.id)}
                aria-label={`Jump to Destination ${dest.index}: ${dest.label}`}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'cursor-pointer rounded-xs px-1.5 py-1 font-mono text-[10px] tracking-[0.08em] transition-all sm:px-2 sm:tracking-[0.14em]',
                  active
                    ? 'border border-[#3b82f6]/60 bg-[#3b82f6]/18 text-[#f4f6fa]'
                    : 'text-[var(--jdds-text-muted)] hover:text-[#f4f6fa]',
                )}
              >
                {dest.index}
              </button>
            );
          })}
          <span className="hidden border-l border-[var(--jdds-border-hairline)] pl-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-secondary)] md:inline">
            {mode === 'opening' ? '00 // THRESHOLD' : currentSpec.shortLabel}
          </span>
        </div>

        {/* Right: Next */}
        <div className="pointer-events-auto flex shrink-0 items-center">
          <button
            type="button"
            onClick={nextDestination}
            aria-label="Next destination"
            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xs border border-[var(--jdds-border-accent)] bg-[#0a1324]/92 px-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#f4f6fa] backdrop-blur-md transition-colors hover:bg-[#3b82f6]/25 sm:h-10 sm:gap-1.5 sm:px-3.5 sm:tracking-[0.16em]"
          >
            <span className="hidden sm:inline">{mode === 'opening' ? 'Enter' : 'Next'}</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#60a5fa]" />
          </button>
        </div>
      </div>
    </nav>
  );
}
