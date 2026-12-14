import { usePortfolioStore } from '../state/usePortfolioStore';

/**
 * Phase 2 Minimal Loader Overlay:
 * Full #050608 screen, centered tiny JetBrains Mono percentage counter,
 * minimum 1.2s progression then 0.8s smooth fade out.
 */
export function LoaderOverlay() {
  const stage = usePortfolioStore((s) => s.stage);
  const loadProgress = usePortfolioStore((s) => s.loadProgress);
  const loaderFading = usePortfolioStore((s) => s.loaderFading);
  const isDeepLinkEntry = usePortfolioStore((s) => s.isDeepLinkEntry);

  if (stage !== 'loading' && !loaderFading) {
    return null;
  }

  const formatted = String(Math.min(100, Math.max(0, Math.round(loadProgress)))).padStart(3, '0');
  const fadeClass = isDeepLinkEntry ? 'duration-[600ms]' : 'duration-[800ms]';

  return (
    <div
      aria-live="polite"
      aria-label={`Loading ${formatted} percent`}
      className={`pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#050608] transition-opacity ease-out ${fadeClass}`}
      style={{ opacity: loaderFading ? 0 : 1 }}
    >
      <span
        className="transition-opacity duration-300 ease-out"
        style={{
          opacity: loaderFading ? 0 : 1,
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          textTransform: 'uppercase',
          letterSpacing: '0.2em',
          color: '#E8EAEE',
        }}
      >
        {formatted}%
      </span>
    </div>
  );
}
