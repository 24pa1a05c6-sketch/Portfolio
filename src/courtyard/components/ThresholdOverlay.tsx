import type { MutableRefObject } from 'react';
import { usePortfolioStore } from '../state/usePortfolioStore';

interface ThresholdOverlayProps {
  onEnter: () => void;
  onSkip: () => void;
  flashRef: MutableRefObject<HTMLDivElement | null>;
  crossfadeRef: MutableRefObject<HTMLDivElement | null>;
}

/**
 * Monochrome UI Layer for Phase 2:
 * - "SKIP" mono button (top-right during loading & threshold)
 * - Centered muted "CLICK TO ENTER" prompt (10px uppercase JetBrains Mono, 0.2em tracking, slow pulse)
 * - Full white flash layer (burst 1.2-2.6s) & dark crossfade veil (reduced-motion / skip)
 */
export function ThresholdOverlay({
  onEnter,
  onSkip,
  flashRef,
  crossfadeRef,
}: ThresholdOverlayProps) {
  const stage = usePortfolioStore((s) => s.stage);
  const isDeepLinkEntry = usePortfolioStore((s) => s.isDeepLinkEntry);
  const showSkip = !isDeepLinkEntry && (stage === 'loading' || stage === 'threshold');
  const isThreshold = stage === 'threshold';

  return (
    <>
      {/* Fullscreen interactive click/tap zone during threshold */}
      {isThreshold ? (
        <button
          type="button"
          aria-label="Click to enter courtyard"
          onClick={onEnter}
          className="fixed inset-0 z-20 cursor-none bg-transparent focus-visible:outline-none"
        />
      ) : null}

      {/* Centered "CLICK TO ENTER" prompt */}
      {isThreshold ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-14 z-25 flex justify-center sm:bottom-16">
          <span
            className="animate-[pulse_3.2s_ease-in-out_infinite]"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              color: '#8B929E',
            }}
          >
            CLICK TO ENTER
          </span>
        </div>
      ) : null}

      {/* Top-right "SKIP INTRO" mono action during loader and threshold */}
      {showSkip ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSkip();
          }}
          className="fixed right-4 top-4 z-40 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border border-white/15 bg-[#050608]/80 px-3.5 text-[#E8EAEE] transition-colors hover:border-white/50 sm:right-6 sm:top-6"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.16em',
          }}
        >
          SKIP INTRO
        </button>
      ) : null}

      {/* Pure White Lightning Flash Overlay (GSAP burst 1.2-2.6s) */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-45 bg-white opacity-0 will-change-[opacity]"
      />

      {/* Monochrome #050608 Crossfade Veil (prefers-reduced-motion / skip) */}
      <div
        ref={crossfadeRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-45 bg-[#050608] opacity-0 will-change-[opacity]"
      />
    </>
  );
}
