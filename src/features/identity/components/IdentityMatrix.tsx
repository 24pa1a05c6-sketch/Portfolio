import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { motion as motionTokens } from '@/design-system/tokens';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils/cn';
import { IDENTITY_DATA, type IdentityPillar } from '../data/identityData';

const NODE_POSITIONS: Record<IdentityPillar['id'], { cx: number; cy: number }> = {
  explore: { cx: 160, cy: 58 },
  learn: { cx: 64, cy: 224 },
  build: { cx: 256, cy: 224 },
};

/**
 * Architectural visual representation of Exploration, Learning, and Building.
 * Interactive triad diagram with controlled sequencing and restrained tap/hover feedback.
 */
export function IdentityMatrix() {
  const [activeId, setActiveId] = useState<IdentityPillar['id']>('explore');
  const reducedMotion = useReducedMotion();
  const activePillar =
    IDENTITY_DATA.pillars.find((p) => p.id === activeId) ?? IDENTITY_DATA.pillars[0];

  return (
    <div
      data-motion="triad-panel"
      className="jdds-panel relative overflow-hidden rounded-sm p-6 sm:p-8"
    >
      <div className="flex items-center justify-between border-b border-[var(--jdds-border-hairline)] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
          COGNITIVE TRIAD // PROCESS
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
          0{activePillar.index.replace(/^0/, '')} — {activePillar.title}
        </span>
      </div>

      {/* Triad Schematic SVG */}
      <div className="my-6 flex justify-center">
        <svg
          viewBox="0 0 320 275"
          className="h-auto w-full max-w-[300px]"
          role="img"
          aria-label="Engineering triad connecting Explore, Learn, and Build"
        >
          {/* Outer orbital reticle */}
          <circle
            cx="160"
            cy="160"
            r="104"
            fill="none"
            stroke="rgba(226, 232, 240, 0.08)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="160"
            cy="160"
            r="52"
            fill="none"
            stroke="rgba(59, 130, 246, 0.22)"
            strokeWidth="1"
          />

          {/* Connecting Triad Edges */}
          <polygon
            data-motion="triad-spoke"
            points="160,58 64,224 256,224"
            fill="rgba(59, 130, 246, 0.04)"
            stroke="rgba(182, 194, 212, 0.28)"
            strokeWidth="1.2"
          />

          {/* Radial spokes to center */}
          {IDENTITY_DATA.pillars.map((pillar) => {
            const pos = NODE_POSITIONS[pillar.id];
            const isActive = pillar.id === activeId;
            return (
              <line
                key={`spoke-${pillar.id}`}
                data-motion="triad-spoke"
                x1="160"
                y1="160"
                x2={pos.cx}
                y2={pos.cy}
                stroke={isActive ? '#3b82f6' : 'rgba(226, 232, 240, 0.12)'}
                strokeWidth={isActive ? '1.5' : '1'}
                className="transition-colors duration-300"
              />
            );
          })}

          {/* Center Origin */}
          <circle cx="160" cy="160" r="4" fill="#60a5fa" />

          {/* Interactive Triad Nodes */}
          {IDENTITY_DATA.pillars.map((pillar) => {
            const pos = NODE_POSITIONS[pillar.id];
            const isActive = pillar.id === activeId;
            return (
              <g
                key={pillar.id}
                data-motion="triad-node"
                className="cursor-pointer"
                onClick={() => setActiveId(pillar.id)}
                onMouseEnter={() => setActiveId(pillar.id)}
              >
                <circle
                  cx={pos.cx}
                  cy={pos.cy}
                  r={isActive ? 22 : 17}
                  fill={isActive ? 'rgba(59, 130, 246, 0.18)' : '#0f1522'}
                  stroke={isActive ? '#60a5fa' : 'rgba(226, 232, 240, 0.28)'}
                  strokeWidth={isActive ? '1.6' : '1'}
                  className="transition-all duration-300"
                />
                <text
                  x={pos.cx}
                  y={pos.cy + 4}
                  textAnchor="middle"
                  fill={isActive ? '#f4f6fa' : '#94a3b8'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {pillar.index}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive Pillar Tabs */}
      <div className="grid grid-cols-3 gap-2 border-t border-[var(--jdds-border-hairline)] pt-4">
        {IDENTITY_DATA.pillars.map((pillar) => {
          const isActive = pillar.id === activeId;
          return (
            <button
              key={pillar.id}
              type="button"
              onClick={() => setActiveId(pillar.id)}
              className={cn(
                'cursor-pointer rounded-xs border px-3 py-2 text-left transition-all duration-200 active:scale-[0.97]',
                isActive
                  ? 'border-[#3b82f6]/60 bg-[#3b82f6]/12 text-[#f4f6fa]'
                  : 'border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/60 text-[var(--jdds-text-muted)] hover:border-[var(--jdds-border-subtle)] hover:text-[var(--jdds-text-secondary)]',
              )}
            >
              <span className="block font-mono text-[10px] text-[#60a5fa]">{pillar.index}</span>
              <span className="mt-0.5 block font-display text-xs font-medium tracking-wide uppercase">
                {pillar.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Pillar Detail with restrained transition */}
      <div className="mt-4 min-h-[76px] border-t border-[var(--jdds-border-hairline)] pt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePillar.id}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{
              duration: reducedMotion ? 0 : motionTokens.duration.fast,
              ease: motionTokens.ease.expoOut,
            }}
            className="space-y-1.5"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#60a5fa]">
              {activePillar.focus}
            </p>
            <p className="font-sans text-sm leading-relaxed text-[var(--jdds-text-secondary)]">
              {activePillar.summary}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
