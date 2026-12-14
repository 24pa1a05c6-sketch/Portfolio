import { usePortfolioStore } from '../state/usePortfolioStore';

interface CourtyardIdentityHudProps {
  reducedMotion: boolean;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

/**
 * Quiet atmospheric HUD visible ONLY during Courtyard overview ('courtyard').
 * Fades cleanly out when entering a project, About, or Contact.
 * Never obscures sculptures or the central portal.
 */
export function CourtyardIdentityHud({
  reducedMotion,
  onOpenAbout,
  onOpenContact,
}: CourtyardIdentityHudProps) {
  const stage = usePortfolioStore((s) => s.stage);
  const courtyardVisible = usePortfolioStore((s) => s.courtyardVisible);

  const visible = courtyardVisible && stage === 'courtyard';

  return (
    <div
      aria-hidden={!visible}
      className={`pointer-events-none fixed inset-0 z-20 ${
        reducedMotion ? '' : 'transition-opacity duration-500 ease-out'
      }`}
      style={{ opacity: visible ? 1 : 0 }}
    >
      {/* Subtle bottom-edge scrim (max 45% opacity) backing the bottom headline without touching sculptures/gate */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-44 md:h-40"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 6, 8, 0) 0%, rgba(5, 6, 8, 0.34) 55%, rgba(5, 6, 8, 0.45) 100%)',
        }}
      />

      {/* Top-Left Brand Identity */}
      <header className="fixed left-5 top-5 md:left-7 md:top-6">
        <div
          className="text-[#E8EAEE]"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '20px',
            fontWeight: 300,
            letterSpacing: '0.02em',
            lineHeight: 1.1,
          }}
        >
          JASWANTH®
        </div>
        <div
          className="mt-1 text-[#8B929E]"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          COMPUTER SCIENCE UNDERGRADUATE
        </div>
      </header>

      {/* Top-Right Monospace Navigation Controls */}
      <nav
        aria-label="Courtyard navigation"
        className={`fixed right-5 top-4 flex items-center gap-3 md:right-7 md:top-5 md:gap-5 ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <button
          type="button"
          tabIndex={visible ? 0 : -1}
          onClick={onOpenAbout}
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center bg-transparent px-1.5 text-[#9AA0AA] underline-offset-4 decoration-1 transition-colors duration-200 hover:text-white hover:underline focus-visible:outline-1 focus-visible:outline-white"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          ABOUT
        </button>
        <button
          type="button"
          tabIndex={visible ? 0 : -1}
          onClick={onOpenContact}
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center bg-transparent px-1.5 text-[#9AA0AA] underline-offset-4 decoration-1 transition-colors duration-200 hover:text-white hover:underline focus-visible:outline-1 focus-visible:outline-white"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          CONTACT
        </button>
      </nav>

      {/* Bottom Statement & Institutional Signal + Desktop Right Prompt */}
      <div className="fixed inset-x-5 bottom-5 flex flex-col gap-3 md:inset-x-7 md:bottom-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[540px]">
          <h1
            className="font-light"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(28px, 3.4vw, 44px)',
              fontWeight: 300,
              lineHeight: 1.06,
              letterSpacing: '-0.02em',
            }}
          >
            <span className="text-[#E8EAEE]">Beyond the code.</span>{' '}
            <span className="text-[#8B929E]">Into the unknown.</span>
          </h1>
          <p
            className="mt-2.5 leading-relaxed text-[#8B929E]"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
            }}
          >
            VISHNU INSTITUTE OF TECHNOLOGY, BHIMAVARAM · OPEN TO SOFTWARE ENGINEERING INTERNSHIPS
          </p>
        </div>

        <div
          className="shrink-0 text-[#8B929E] md:text-right"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          HOVER A SCULPTURE / CLICK TO ENTER
        </div>
      </div>
    </div>
  );
}
