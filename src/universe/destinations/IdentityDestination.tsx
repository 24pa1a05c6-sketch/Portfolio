import { useState } from 'react';
import { motion } from 'framer-motion';
import { IDENTITY_DATA } from '@/features/identity/data/identityData';
import { cn } from '@/lib/utils/cn';

const INTERESTS = [
  'Software Engineering',
  'Full-Stack Development',
  'Mobile Application Development',
  'Intelligent Technologies',
] as const;

export function IdentityDestination({ reducedMotion }: { reducedMotion: boolean }) {
  const [activePillarId, setActivePillarId] = useState<'explore' | 'learn' | 'build'>('explore');
  const activePillar =
    IDENTITY_DATA.pillars.find((p) => p.id === activePillarId) ?? IDENTITY_DATA.pillars[0];

  return (
    <motion.section
      aria-label="Destination 01 — Identity"
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] items-center justify-end px-[var(--jdds-gutter)] pt-20 pb-24"
    >
      {/* Right-weighted editorial column leaving left 3D Gyroscopic Prism Core visible */}
      <div className="w-full max-w-[640px] space-y-4 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#05070b]/82 p-5 backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jdds-border-hairline)] pb-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#60a5fa]">
            01 // IDENTITY CHAMBER
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
            {IDENTITY_DATA.academic.period} · CGPA {IDENTITY_DATA.academic.cgpa}
          </span>
        </div>

        <div>
          <h1 className="font-display text-[clamp(1.75rem,3.6vw,2.75rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f4f6fa]">
            {IDENTITY_DATA.title}
          </h1>
          <p className="mt-2.5 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)] sm:text-sm">
            {IDENTITY_DATA.introduction}
          </p>
        </div>

        {/* Academic Matrix */}
        <div className="grid gap-2.5 border-y border-[var(--jdds-border-hairline)] py-3 sm:grid-cols-3">
          <div>
            <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--jdds-text-muted)]">
              Engineer
            </span>
            <span className="mt-0.5 block font-display text-xs font-medium text-[#f4f6fa] sm:text-sm">
              {IDENTITY_DATA.academic.name}
            </span>
          </div>
          <div>
            <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--jdds-text-muted)]">
              Degree
            </span>
            <span className="mt-0.5 block font-display text-xs font-medium text-[#f4f6fa] sm:text-sm">
              {IDENTITY_DATA.academic.degree}
            </span>
          </div>
          <div>
            <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--jdds-text-muted)]">
              Institution
            </span>
            <span className="mt-0.5 block font-display text-xs font-medium text-[#f4f6fa] sm:text-sm">
              Vishnu Institute of Technology
            </span>
          </div>
        </div>

        {/* Interactive Cognitive Triad */}
        <div>
          <div className="flex flex-wrap gap-1.5">
            {IDENTITY_DATA.pillars.map((pillar) => {
              const selected = pillar.id === activePillarId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillarId(pillar.id)}
                  className={cn(
                    'cursor-pointer rounded-xs border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors',
                    selected
                      ? 'border-[#3b82f6] bg-[#3b82f6]/15 text-[#f4f6fa]'
                      : 'border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/70 text-[var(--jdds-text-muted)] hover:text-[#f4f6fa]',
                  )}
                >
                  {pillar.index} · {pillar.title}
                </button>
              );
            })}
          </div>
          <div className="mt-2 rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d17]/90 p-3">
            <p className="font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)]">
              {activePillar.summary}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#60a5fa]">
              {activePillar.focus}
            </p>
          </div>
        </div>

        {/* Professional Interests & Philosophy */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
          <div className="flex flex-wrap gap-1.5">
            {INTERESTS.map((item) => (
              <span
                key={item}
                className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/75 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--jdds-text-secondary)]"
              >
                {item}
              </span>
            ))}
          </div>
          <p className="font-editorial text-base italic text-[var(--jdds-text-secondary)] sm:text-lg">
            “{IDENTITY_DATA.philosophy}”
          </p>
        </div>
      </div>
    </motion.section>
  );
}
