import { ArrowRight, Compass, FastForward } from 'lucide-react';
import { motion } from 'framer-motion';
import { SITE_CONFIG } from '@/config/siteConfig';
import { HERO_CONTENT } from '@/features/awakening/data/heroContent';
import { Button } from '@/components/ui/Button';
import { useUniverseState } from '../state/universeStateContext';

interface OpeningOverlayProps {
  reducedMotion: boolean;
}

/**
 * Opening Cinematic Experience (Stage 01–06 sequence):
 * Pairs dark architectural horizon depth with crisp editorial typography
 * and direct entry points ("ENTER THE UNIVERSE", "EXPLORE PROJECTS", "Skip Intro").
 */
export function OpeningOverlay({ reducedMotion }: OpeningOverlayProps) {
  const { introComplete, skipIntro, enterUniverse } = useUniverseState();

  return (
    <section
      aria-label="Opening digital universe threshold"
      className="relative z-10 flex min-h-dvh flex-col justify-between px-[var(--jdds-gutter)] pt-24 pb-24 sm:pb-28"
    >
      {/* Top Technical Telemetry Bar */}
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rounded-full bg-[#60a5fa] shadow-[0_0_10px_#3b82f6]"
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--jdds-text-secondary)]">
            {HERO_CONTENT.eyebrow}
          </span>
        </div>

        {!introComplete ? (
          <button
            type="button"
            onClick={skipIntro}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#05070b]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-secondary)] backdrop-blur-sm transition-colors hover:border-[#60a5fa] hover:text-[#f4f6fa]"
          >
            <FastForward className="h-3 w-3" />
            <span>Skip Intro</span>
          </button>
        ) : (
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--jdds-text-muted)] sm:inline">
            STATUS // CORRIDOR ONLINE
          </span>
        )}
      </div>

      {/* Center / Lower-Third Editorial Anchor leaving 3D Gateway clearly visible */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto my-auto grid w-full max-w-[1440px] gap-8 lg:grid-cols-12 lg:items-end"
      >
        <div className="lg:col-span-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#60a5fa]">
            {SITE_CONFIG.brand}
          </p>

          <h1 className="mt-3 font-display text-[clamp(2.5rem,7.2vw,6.25rem)] font-semibold leading-[0.94] tracking-[-0.035em] text-[#f4f6fa]">
            <span className="block">{HERO_CONTENT.headlinePrimary}</span>
            <span className="block font-editorial text-[clamp(2.35rem,6.6vw,5.65rem)] font-normal italic tracking-[-0.02em] text-[var(--jdds-text-secondary)]">
              {HERO_CONTENT.headlineSecondary}
            </span>
          </h1>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button
              size="lg"
              variant="primary"
              onClick={() => enterUniverse('identity')}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              ENTER THE UNIVERSE
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => enterUniverse('archive')}
              rightIcon={<Compass className="h-4 w-4" />}
            >
              EXPLORE PROJECTS
            </Button>
          </div>
        </div>

        <div className="border-l border-[var(--jdds-border-subtle)] bg-[#05070b]/68 p-5 backdrop-blur-md lg:col-span-4">
          <p className="font-sans text-sm leading-relaxed text-[var(--jdds-text-secondary)] sm:text-[15px]">
            {HERO_CONTENT.introduction}
          </p>
          <div className="mt-4 space-y-1.5 border-t border-[var(--jdds-border-hairline)] pt-3.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
            <p className="text-[var(--jdds-text-primary)]">{SITE_CONFIG.owner.institution}</p>
            <p>{HERO_CONTENT.location}</p>
            <p className="text-[#60a5fa]">{HERO_CONTENT.availability}</p>
          </div>
        </div>
      </motion.div>

      <div aria-hidden="true" className="h-2" />
    </section>
  );
}
