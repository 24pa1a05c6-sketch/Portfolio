import { motion } from 'framer-motion';
import { JOURNEY_DATA } from '@/features/journey/data/milestones';

/**
 * Destination 04 — The Journey:
 * Presents verified academic and internship milestones paired with the 3D Viaduct Pylon Arches.
 */
export function JourneyDestination({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.section
      aria-label="Destination 04 — The Journey"
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] items-center justify-end px-[var(--jdds-gutter)] pt-20 pb-24"
    >
      <div className="w-full max-w-[650px] space-y-4 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#05070b]/82 p-5 backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jdds-border-hairline)] pb-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#60a5fa]">
            04 // THE ARCHITECTURAL VIADUCT
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-muted)]">
            VERIFIED MILESTONES
          </span>
        </div>

        <div>
          <h1 className="font-display text-[clamp(1.75rem,3.6vw,2.75rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f4f6fa]">
            {JOURNEY_DATA.title}
          </h1>
          <p className="mt-1.5 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)] sm:text-sm">
            {JOURNEY_DATA.subtitle}
          </p>
        </div>

        <ol className="relative space-y-3.5 border-l border-[var(--jdds-border-accent)] pl-5">
          {JOURNEY_DATA.milestones.map((milestone) => (
            <li key={milestone.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full border border-[#60a5fa] bg-[#05070b]"
              />
              <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d18]/90 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#60a5fa]">
                    {milestone.period}
                  </span>
                  {milestone.badge ? (
                    <span className="rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1626] px-2 py-0.5 font-mono text-[10px] text-[#f4f6fa]">
                      {milestone.badge}
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-1.5 font-display text-base font-medium text-[#f4f6fa] sm:text-lg">
                  {milestone.title}
                </h2>
                <p className="font-sans text-xs text-[var(--jdds-text-secondary)]">
                  {milestone.organization}
                  {milestone.location ? ` · ${milestone.location}` : ''}
                </p>

                <ul className="mt-2.5 space-y-1">
                  {milestone.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)]"
                    >
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#60a5fa]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </motion.section>
  );
}
