import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '@/config/siteConfig';
import { usePortfolioStore } from '../state/usePortfolioStore';

interface ContactOverlayProps {
  reducedMotion: boolean;
  onBackToCourtyard: () => void;
}

/**
 * Contact Scene Overlay (?view=contact):
 * - Desktop: left void holds the particle tree; right holds editorial copy + copy/open actions.
 * - Mobile: particle tree sits in upper ~38% with editorial copy + links stacked cleanly below.
 * - Unconfigured URLs in siteConfig.ts are omitted cleanly without placeholders.
 */
export function ContactOverlay({
  reducedMotion,
  onBackToCourtyard,
}: ContactOverlayProps) {
  const stage = usePortfolioStore((s) => s.stage);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [entered, setEntered] = useState(false);
  const copyTimerRef = useRef<number>(0);

  const isVisible = stage === 'contact';

  useEffect(() => {
    if (!isVisible) {
      setEntered(false);
      return;
    }
    if (reducedMotion) {
      setEntered(true);
      return;
    }
    const id = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(id);
  }, [isVisible, reducedMotion]);

  useEffect(() => {
    return () => {
      window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = useCallback(async (key: string, value: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const area = document.createElement('textarea');
        area.value = value;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopiedKey(key);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      // Clipboard blocked in restricted context: silent fallback
    }
  }, []);

  if (!isVisible) {
    return null;
  }

  const email = SITE_CONFIG.owner.email;
  const { githubUrl, linkedinUrl, resumeUrl } = SITE_CONFIG.links;
  const activeColCount =
    1 + (githubUrl ? 1 : 0) + (linkedinUrl ? 1 : 0) + (resumeUrl ? 1 : 0);
  const gridColsClass =
    activeColCount === 1
      ? 'grid-cols-1 max-w-md'
      : activeColCount === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      aria-label="Contact Kota Jaswanth"
      className={`fixed inset-0 z-25 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        reducedMotion ? '' : 'transition-opacity duration-[450ms] ease-out'
      }`}
      style={{ opacity: entered ? 1 : 0 }}
    >
      {/* Subtle directional gradient scrim ensuring high contrast without boxing the particle tree */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden md:block"
        style={{
          background:
            'linear-gradient(270deg, rgba(5, 6, 8, 0.52) 0%, rgba(5, 6, 8, 0.34) 46%, rgba(5, 6, 8, 0) 68%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 md:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 6, 8, 0.08) 0%, rgba(5, 6, 8, 0.04) 32%, rgba(5, 6, 8, 0.5) 48%, rgba(5, 6, 8, 0.55) 100%)',
        }}
      />

      <div className="relative z-10 flex min-h-dvh w-full flex-col justify-between px-5 pb-24 pt-[39dvh] md:justify-center md:px-7 md:pb-24 md:pl-[49%] md:pr-10 md:pt-20 lg:pl-[51%] lg:pr-16">
        <div className="max-w-[560px]">
          {/* Upper half: availability badge + Space Grotesk Light headline */}
          <div
            className="inline-flex items-center gap-2 text-[#E8EAEE]"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
            }}
          >
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full bg-white"
            />
            <span>OPEN TO SOFTWARE ENGINEERING INTERNSHIPS</span>
          </div>

          <h1
            className="mt-4 font-light"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(30px, 4.4vw, 56px)',
              fontWeight: 300,
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
            }}
          >
            <span className="text-[#E8EAEE]">The next great thing</span>{' '}
            <span className="text-[#8B929E]">starts with a conversation.</span>
          </h1>

          {/* Lower half: verified channels only */}
          <div className={`mt-8 grid gap-8 md:mt-10 ${gridColsClass}`}>
            {/* Email Column (Always verified) */}
            <div className="space-y-2.5">
              <div
                className="text-[#8B929E]"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                }}
              >
                [ EMAIL ]
              </div>
              <div
                className="whitespace-nowrap text-[#E8EAEE]"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  letterSpacing: '0.02em',
                }}
              >
                {email}
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void handleCopy('email', email)}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center bg-transparent pr-2 text-[#9AA0AA] transition-colors duration-150 hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  {copiedKey === 'email' ? 'COPIED' : 'CLICK TO COPY'}
                </button>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex min-h-[44px] items-center border border-white/25 px-3.5 text-[#E8EAEE] transition-colors duration-200 hover:border-white hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  SEND EMAIL ↗
                </a>
              </div>
            </div>

            {/* GitHub Column (Rendered ONLY when configured in siteConfig.ts) */}
            {githubUrl ? (
              <div className="space-y-2.5">
                <div
                  className="text-[#8B929E]"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  [ GITHUB ]
                </div>
                <div
                  className="truncate text-[#E8EAEE]"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                  }}
                >
                  {githubUrl.replace(/^https?:\/\//, '')}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopy('github', githubUrl)}
                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center bg-transparent pr-2 text-[#9AA0AA] transition-colors duration-150 hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    {copiedKey === 'github' ? 'COPIED' : 'CLICK TO COPY'}
                  </button>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3.5 text-[#E8EAEE] transition-colors duration-200 hover:border-white hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    OPEN ↗
                  </a>
                </div>
              </div>
            ) : null}

            {/* LinkedIn Column (Rendered ONLY when configured in siteConfig.ts) */}
            {linkedinUrl ? (
              <div className="space-y-2.5">
                <div
                  className="text-[#8B929E]"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  [ LINKEDIN ]
                </div>
                <div
                  className="truncate text-[#E8EAEE]"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                  }}
                >
                  {linkedinUrl.replace(/^https?:\/\//, '')}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopy('linkedin', linkedinUrl)}
                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center bg-transparent pr-2 text-[#9AA0AA] transition-colors duration-150 hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    {copiedKey === 'linkedin' ? 'COPIED' : 'CLICK TO COPY'}
                  </button>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3.5 text-[#E8EAEE] transition-colors duration-200 hover:border-white hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    OPEN ↗
                  </a>
                </div>
              </div>
            ) : null}

            {/* Resume Column (Rendered ONLY when configured in siteConfig.ts) */}
            {resumeUrl ? (
              <div className="space-y-2.5">
                <div
                  className="text-[#8B929E]"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  [ RESUME ]
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopy('resume', resumeUrl)}
                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center bg-transparent pr-2 text-[#9AA0AA] transition-colors duration-150 hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    {copiedKey === 'resume' ? 'COPIED' : 'CLICK TO COPY'}
                  </button>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3.5 text-[#E8EAEE] transition-colors duration-200 hover:border-white hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    OPEN ↗
                  </a>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="pointer-events-none fixed inset-x-5 bottom-3 z-30 flex flex-col gap-1 md:inset-x-7 md:bottom-5 md:flex-row md:items-center md:justify-between">
        <button
          type="button"
          onClick={onBackToCourtyard}
          className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] self-start cursor-pointer items-center bg-transparent pr-3 text-[#9AA0AA] transition-colors duration-200 hover:text-white focus-visible:outline-1 focus-visible:outline-white"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          ← BACK TO COURTYARD
        </button>

        <div
          className="text-[#8B929E]"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          BHIMAVARAM, ANDHRA PRADESH, INDIA
        </div>
      </div>
    </section>
  );
}
