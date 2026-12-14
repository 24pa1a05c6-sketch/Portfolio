import { useState } from 'react';
import { ArrowUpRight, FileText, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '@/config/siteConfig';
import { cn } from '@/lib/utils/cn';
import { UNIVERSE_DESTINATIONS } from '../constants/destinations';
import { useUniverseState } from '../state/universeStateContext';

/**
 * Persistent Spatial Navigation Header (Recruiter Direct Jump Navigation).
 * Allows immediate access to Opening, Destinations 01–05, and mobile drawer menu.
 * Resume action only appears when SITE_CONFIG.links.resumeUrl is explicitly configured.
 */
export function SpatialNavbar() {
  const {
    mode,
    activeDestination,
    activeProject,
    returnToOpening,
    goToDestination,
    closeProjectWorld,
  } = useUniverseState();
  const [mobileOpen, setMobileOpen] = useState(false);

  const resumeUrl = SITE_CONFIG.links.resumeUrl;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--jdds-border-hairline)] bg-[#05070b]/76 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-[var(--jdds-gutter)]">
          {/* Brand Return to Threshold */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              returnToOpening();
            }}
            className="group flex cursor-pointer items-center gap-3 text-left focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1522] font-mono text-[10px] font-medium text-[#60a5fa] transition-colors group-hover:border-[#3b82f6]"
            >
              J
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xs font-semibold tracking-[0.18em] text-[#f4f6fa] sm:text-sm">
                {SITE_CONFIG.brand}
              </span>
              <span className="mt-1 hidden font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--jdds-text-muted)] sm:block">
                Digital Universe
              </span>
            </span>
          </button>

          {/* Direct Destination Navigation (Desktop) */}
          <nav
            aria-label="Spatial universe destinations"
            className="hidden items-center gap-5 lg:flex"
          >
            {UNIVERSE_DESTINATIONS.map((dest) => {
              const isCurrent =
                (mode === 'destination' && activeDestination === dest.id) ||
                (mode === 'project' && dest.id === 'archive');
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => goToDestination(dest.id)}
                  className={cn(
                    'group relative cursor-pointer py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors',
                    isCurrent
                      ? 'text-[#f4f6fa]'
                      : 'text-[var(--jdds-text-muted)] hover:text-[#f4f6fa]',
                  )}
                >
                  <span className="mr-1.5 text-[#60a5fa] opacity-80">{dest.index}</span>
                  <span>{dest.label}</span>
                  <span
                    className={cn(
                      'absolute inset-x-0 -bottom-0.5 h-px bg-[#3b82f6] transition-transform duration-300',
                      isCurrent ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-75',
                    )}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2.5">
            {mode === 'project' && activeProject ? (
              <button
                type="button"
                onClick={closeProjectWorld}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xs border border-[var(--jdds-border-accent)] bg-[#3b82f6]/12 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4f6fa] transition-colors hover:bg-[#3b82f6]/22"
              >
                <span>Exit World</span>
              </button>
            ) : null}

            {resumeUrl ? (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden cursor-pointer items-center gap-1.5 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1522] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-[#f4f6fa] transition-colors hover:border-[#60a5fa] sm:inline-flex"
              >
                <FileText className="h-3 w-3 text-[#60a5fa]" />
                <span>Resume</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : null}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1522] text-[#f4f6fa] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile universe destinations"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#05070b]/96 px-[var(--jdds-gutter)] pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--jdds-border-hairline)] pb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#60a5fa]">
              UNIVERSE INDEX // NAVIGATOR
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1522] text-[#f4f6fa]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="my-auto space-y-2 py-6">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                returnToOpening();
              }}
              className={cn(
                'flex w-full cursor-pointer items-center justify-between border-b border-[var(--jdds-border-hairline)] py-3 text-left font-display text-xl',
                mode === 'opening' ? 'text-[#60a5fa]' : 'text-[#f4f6fa]',
              )}
            >
              <span>Threshold // Opening</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em]">00</span>
            </button>

            {UNIVERSE_DESTINATIONS.map((dest) => {
              const isCurrent = mode !== 'opening' && activeDestination === dest.id;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    goToDestination(dest.id);
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between border-b border-[var(--jdds-border-hairline)] py-3 text-left font-display text-xl',
                    isCurrent ? 'text-[#60a5fa]' : 'text-[#f4f6fa]',
                  )}
                >
                  <span>{dest.label}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                    {dest.index}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-[var(--jdds-border-hairline)] pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
            {SITE_CONFIG.owner.name} · {SITE_CONFIG.owner.institution}
          </div>
        </div>
      ) : null}
    </>
  );
}
