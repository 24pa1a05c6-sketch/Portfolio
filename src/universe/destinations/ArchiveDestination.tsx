import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { WORKS_DATA } from '@/features/works/data/projects';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';
import { useUniverseState } from '../state/universeStateContext';

/**
 * Destination 02 — Project Archive:
 * Desktop keeps the central colonnade wide open; Mobile uses a compact horizontal portal switcher
 * docked below a dedicated 3D portal window so the architecture shines on every screen size.
 */
export function ArchiveDestination({ reducedMotion }: { reducedMotion: boolean }) {
  const { focusedProject, setFocusedProject, openProjectWorld } = useUniverseState();

  const activeItem =
    WORKS_DATA.projects.find((p) => p.id === focusedProject) ?? WORKS_DATA.projects[0];

  return (
    <motion.section
      aria-label="Destination 02 — Project Archive"
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col justify-between px-[var(--jdds-gutter)] pt-20 pb-20 sm:pt-24 sm:pb-24"
    >
      {/* Top Minimal Architectural Header (leaves middle 3D colonnade clear) */}
      <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#60a5fa]">
            02 // PROJECT ARCHIVE COLONNADE
          </span>
          <h1 className="mt-1.5 font-display text-[clamp(1.45rem,3.4vw,2.85rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#f4f6fa]">
            {WORKS_DATA.title}
          </h1>
        </div>
        <p className="hidden max-w-md font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)] md:block">
          SELECT A 3D ARCHITECTURAL PORTAL OR LAUNCH BELOW TO ENTER ITS DEDICATED PROJECT WORLD
        </p>
      </div>

      {/* Dedicated breathing space over center 3D portals on compact screens */}
      <div aria-hidden="true" className="min-h-[150px] flex-1 sm:min-h-[120px]" />

      {/* Portal Selector & Spatial Inspector HUD anchored cleanly at lower corridor deck */}
      <div className="space-y-2.5">
        {/* Horizontal Portal Monolith Tabs (compact 4-col bar on mobile, spacious 4-col on tablet/desktop) */}
        <div
          role="tablist"
          aria-label="Project archive portals"
          className="grid grid-cols-4 gap-1.5 sm:gap-2"
        >
          {WORKS_DATA.projects.map((project) => {
            const isSelected = project.id === focusedProject;
            return (
              <button
                key={project.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setFocusedProject(project.id)}
                className={cn(
                  'cursor-pointer rounded-xs border px-2 py-2 text-left backdrop-blur-md transition-all sm:px-3.5 sm:py-2.5',
                  isSelected
                    ? 'border-[var(--jdds-border-strong)] bg-[#0a101d]/92 text-[#f4f6fa]'
                    : 'border-[var(--jdds-border-hairline)] bg-[#05070b]/74 text-[var(--jdds-text-muted)] hover:border-[var(--jdds-border-subtle)] hover:text-[#f4f6fa]',
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="font-mono text-[9px] tracking-[0.12em] sm:text-[10px] sm:tracking-[0.16em]"
                    style={{ color: isSelected ? project.accentColor : undefined }}
                  >
                    <span className="hidden sm:inline">PORTAL </span>
                    {project.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isSelected ? project.accentColor : 'rgba(148,163,184,0.35)',
                    }}
                  />
                </div>
                <span className="mt-0.5 block truncate font-display text-[10px] font-semibold tracking-wide sm:mt-1 sm:text-sm">
                  {project.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Portal Brief HUD */}
        <div className="grid gap-3.5 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#05070b]/86 p-4 backdrop-blur-md sm:gap-5 sm:p-5 lg:grid-cols-12 lg:items-center lg:p-6">
          <div className="lg:col-span-5">
            <span
              className="font-mono text-[9px] uppercase tracking-[0.16em] sm:text-[10px] sm:tracking-[0.18em]"
              style={{ color: activeItem.accentColor }}
            >
              {activeItem.number} // {activeItem.category}
            </span>
            <h2 className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-[#f4f6fa] sm:text-2xl lg:text-3xl">
              {activeItem.name}
            </h2>
            <p className="mt-1.5 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)] sm:text-sm">
              {activeItem.description}
            </p>
          </div>

          <div className="space-y-2 lg:col-span-4">
            <div className="flex flex-wrap gap-1.5">
              {activeItem.technologies.slice(0, 6).map((tech) => (
                <span
                  key={tech}
                  className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0d1422] px-2 py-0.5 font-mono text-[9px] text-[var(--jdds-text-secondary)] sm:text-[10px]"
                >
                  {tech}
                </span>
              ))}
            </div>
            <p className="hidden font-mono text-[10px] leading-relaxed text-[var(--jdds-text-muted)] sm:block">
              • {activeItem.highlights[0]} · {activeItem.highlights[1]}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-3 lg:col-span-3 lg:justify-end">
            <Button
              variant="primary"
              size="md"
              onClick={() => openProjectWorld(activeItem.id)}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              ENTER PROJECT WORLD
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
