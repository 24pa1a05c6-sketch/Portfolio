import { useState } from 'react';
import { motion } from 'framer-motion';
import { TECHNOLOGY_DATA, type TechDomainId } from '@/features/technology/data/skills';
import { cn } from '@/lib/utils/cn';

/**
 * Destination 03 — Technical Universe:
 * Left-aligned domain constellation & verified tools list while the 3D Orbital Sculpture floats on the right.
 * Strictly zero arbitrary proficiency percentages or progress bars.
 */
export function TechnologyDestination({ reducedMotion }: { reducedMotion: boolean }) {
  const [selectedDomain, setSelectedDomain] = useState<TechDomainId | 'all'>('all');

  const visibleCategories =
    selectedDomain === 'all'
      ? TECHNOLOGY_DATA.categories
      : TECHNOLOGY_DATA.categories.filter((c) => c.id === selectedDomain);

  return (
    <motion.section
      aria-label="Destination 03 — Technical Universe"
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] items-center px-[var(--jdds-gutter)] pt-20 pb-24"
    >
      <div className="w-full max-w-[700px] space-y-4 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#05070b]/82 p-5 backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jdds-border-hairline)] pb-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#60a5fa]">
            03 // TECHNICAL UNIVERSE
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-muted)]">
            VERIFIED STACK · NO INVENTED METRICS
          </span>
        </div>

        <div>
          <h1 className="font-display text-[clamp(1.75rem,3.6vw,2.75rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#f4f6fa]">
            {TECHNOLOGY_DATA.title}
          </h1>
          <p className="mt-1.5 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)] sm:text-sm">
            {TECHNOLOGY_DATA.subtitle}
          </p>
        </div>

        {/* Domain Filter Controls */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDomain('all')}
            className={cn(
              'cursor-pointer rounded-xs border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors',
              selectedDomain === 'all'
                ? 'border-[#3b82f6] bg-[#3b82f6]/18 text-[#f4f6fa]'
                : 'border-[var(--jdds-border-hairline)] bg-[#0a0f1a] text-[var(--jdds-text-muted)] hover:text-[#f4f6fa]',
            )}
          >
            All Clusters
          </button>
          {TECHNOLOGY_DATA.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedDomain(cat.id)}
              className={cn(
                'cursor-pointer rounded-xs border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors',
                selectedDomain === cat.id
                  ? 'border-[#3b82f6] bg-[#3b82f6]/18 text-[#f4f6fa]'
                  : 'border-[var(--jdds-border-hairline)] bg-[#0a0f1a] text-[var(--jdds-text-muted)] hover:text-[#f4f6fa]',
              )}
            >
              {cat.index} · {cat.title}
            </button>
          ))}
        </div>

        {/* Categorized Technology Nodes */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          {visibleCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d18]/90 p-3"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                  {cat.index} // {cat.title}
                </span>
              </div>
              <p className="mt-0.5 font-sans text-[11px] text-[var(--jdds-text-muted)]">
                {cat.subtitle}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {cat.items.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1625] px-2 py-0.5 font-mono text-[10px] text-[#f4f6fa]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
