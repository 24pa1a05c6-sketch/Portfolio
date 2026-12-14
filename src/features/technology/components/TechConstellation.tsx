import { AnimatePresence, motion } from 'framer-motion';
import { motion as motionTokens } from '@/design-system/tokens';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { TECHNOLOGY_DATA, type TechDomainId } from '../data/skills';

const ORBIT_COORDS: Record<TechDomainId, { x: number; y: number }> = {
  programming: { x: 170, y: 46 },
  frontend: { x: 282, y: 108 },
  backend: { x: 282, y: 232 },
  mobile: { x: 170, y: 294 },
  databases: { x: 58, y: 232 },
  'ai-libraries': { x: 58, y: 108 },
};

interface TechConstellationProps {
  selectedId: TechDomainId | 'all';
  onSelect: (id: TechDomainId | 'all') => void;
}

/**
 * Interactive SVG technology ecosystem constellation connecting the 6 verified domains.
 */
export function TechConstellation({ selectedId, onSelect }: TechConstellationProps) {
  const reducedMotion = useReducedMotion();
  const activeCategory =
    selectedId === 'all'
      ? null
      : TECHNOLOGY_DATA.categories.find((c) => c.id === selectedId) ?? null;

  return (
    <div
      data-motion="constellation"
      className="jdds-panel flex flex-col justify-between rounded-sm p-6 sm:p-8"
    >
      <div className="flex items-center justify-between border-b border-[var(--jdds-border-hairline)] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
          ECOSYSTEM // CONSTELLATION
        </span>
        <button
          type="button"
          onClick={() => onSelect('all')}
          className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.14em] text-[#60a5fa] transition-opacity hover:opacity-80 active:scale-[0.96]"
        >
          {selectedId === 'all' ? 'All 6 Clusters' : 'Reset Filter'}
        </button>
      </div>

      <div className="my-6 flex justify-center">
        <svg
          viewBox="0 0 340 340"
          className="h-auto w-full max-w-[330px]"
          role="img"
          aria-label="Interactive technology constellation across six engineering domains"
        >
          {/* Concentric Orbital Guides */}
          <circle
            cx="170"
            cy="170"
            r="124"
            fill="none"
            stroke="rgba(226, 232, 240, 0.08)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="170"
            cy="170"
            r="68"
            fill="none"
            stroke="rgba(59, 130, 246, 0.16)"
            strokeWidth="1"
          />

          {/* Outer Hexagon Connections */}
          <polygon
            data-motion="spoke"
            points="170,46 282,108 282,232 170,294 58,232 58,108"
            fill="rgba(59, 130, 246, 0.03)"
            stroke="rgba(226, 232, 240, 0.12)"
            strokeWidth="1"
          />

          {/* Radial Spokes */}
          {TECHNOLOGY_DATA.categories.map((cat) => {
            const pos = ORBIT_COORDS[cat.id];
            const isHighlighted = selectedId === 'all' || selectedId === cat.id;
            return (
              <line
                key={`line-${cat.id}`}
                data-motion="spoke"
                x1="170"
                y1="170"
                x2={pos.x}
                y2={pos.y}
                stroke={
                  selectedId === cat.id
                    ? '#60a5fa'
                    : isHighlighted
                      ? 'rgba(59, 130, 246, 0.32)'
                      : 'rgba(226, 232, 240, 0.07)'
                }
                strokeWidth={selectedId === cat.id ? '1.8' : '1'}
                className="transition-colors duration-300"
              />
            );
          })}

          {/* Central Hub */}
          <circle
            cx="170"
            cy="170"
            r="26"
            fill="#0a0f1a"
            stroke="rgba(96, 165, 250, 0.5)"
            strokeWidth="1.2"
          />
          <text
            x="170"
            y="168"
            textAnchor="middle"
            fill="#f4f6fa"
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
          >
            CORE
          </text>
          <text
            x="170"
            y="179"
            textAnchor="middle"
            fill="#60a5fa"
            fontSize="7"
            fontFamily="JetBrains Mono, monospace"
          >
            STACK
          </text>

          {/* 6 Domain Nodes */}
          {TECHNOLOGY_DATA.categories.map((cat) => {
            const pos = ORBIT_COORDS[cat.id];
            const isSelected = selectedId === cat.id;
            const isDimmed = selectedId !== 'all' && !isSelected;

            return (
              <g
                key={cat.id}
                data-motion="node"
                className="cursor-pointer"
                onClick={() => onSelect(isSelected ? 'all' : cat.id)}
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isSelected ? 22 : 18}
                  fill={isSelected ? 'rgba(59, 130, 246, 0.22)' : '#0f1522'}
                  stroke={
                    isSelected
                      ? '#60a5fa'
                      : isDimmed
                        ? 'rgba(226, 232, 240, 0.14)'
                        : 'rgba(148, 163, 184, 0.4)'
                  }
                  strokeWidth={isSelected ? '1.8' : '1.1'}
                  className="transition-all duration-300"
                />
                <text
                  x={pos.x}
                  y={pos.y + 3.5}
                  textAnchor="middle"
                  fill={isSelected ? '#f4f6fa' : isDimmed ? '#475569' : '#b6c2d4'}
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {cat.index}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="min-h-[68px] border-t border-[var(--jdds-border-hairline)] pt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory ? activeCategory.id : 'overview'}
            initial={reducedMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{
              duration: reducedMotion ? 0 : motionTokens.duration.fast,
              ease: motionTokens.ease.expoOut,
            }}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#60a5fa]">
              {activeCategory
                ? `${activeCategory.index} // ${activeCategory.title}`
                : 'SYSTEM OVERVIEW'}
            </p>
            <p className="mt-1 font-sans text-xs text-[var(--jdds-text-secondary)]">
              {activeCategory
                ? `${activeCategory.subtitle} — ${activeCategory.items.join(', ')}.`
                : 'Select any node or domain tab to inspect the technologies applied in projects and coursework.'}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
