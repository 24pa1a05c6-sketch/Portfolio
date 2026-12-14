import type { MutableRefObject } from 'react';
import { COURTYARD_PROJECTS } from '../data/projectsMeta';
import { usePortfolioStore } from '../state/usePortfolioStore';

interface ProjectHotspotsOverlayProps {
  hotspotRefs: MutableRefObject<(HTMLButtonElement | null)[]>;
  isPortrait: boolean;
  onSelectProject: (index: number) => void;
}

/**
 * Screen-projected real <button> hotspots anchored 24px outward from each particle sculpture:
 * Muted grey number ("01") + white mono project name ("SKILL ARENA") + 40px leader line ending in dot at object.
 */
export function ProjectHotspotsOverlay({
  hotspotRefs,
  isPortrait,
  onSelectProject,
}: ProjectHotspotsOverlayProps) {
  const hoveredProject = usePortfolioStore((s) => s.hoveredProject);
  const highlightedTouchProject = usePortfolioStore((s) => s.highlightedTouchProject);
  const setHoveredProject = usePortfolioStore((s) => s.setHoveredProject);

  return (
    <div className="pointer-events-none fixed inset-0 z-15">
      {COURTYARD_PROJECTS.map((proj, idx) => {
        const active = hoveredProject === idx || highlightedTouchProject === idx;
        const isTopMobile = idx === 1 || idx === 2;
        const isVertical = isPortrait || proj.desktopLabelDir === 'top';

        const directionClass = isPortrait
          ? isTopMobile
            ? 'flex-col-reverse gap-2 px-1 py-0 min-h-[44px] min-w-[44px]'
            : 'flex-col gap-2 px-1 py-0 min-h-[44px] min-w-[44px]'
          : proj.desktopLabelDir === 'top'
            ? 'flex-col-reverse gap-2 px-1 py-0 min-h-[44px] min-w-[44px]'
            : proj.desktopLabelDir === 'right'
              ? 'flex-row gap-2.5 px-0 py-1 min-h-[44px]'
              : 'flex-row-reverse gap-2.5 px-0 py-1 min-h-[44px]';

        return (
          <button
            key={proj.slug}
            ref={(el) => {
              hotspotRefs.current[idx] = el;
            }}
            type="button"
            aria-label={`Inspect project ${proj.hotspotLabel}`}
            onMouseEnter={() => setHoveredProject(idx)}
            onMouseLeave={() => {
              if (usePortfolioStore.getState().hoveredProject === idx) {
                setHoveredProject(null);
              }
            }}
            onFocus={() => setHoveredProject(idx)}
            onBlur={() => {
              if (usePortfolioStore.getState().hoveredProject === idx) {
                setHoveredProject(null);
              }
            }}
            onClick={() => onSelectProject(idx)}
            className={`fixed left-0 top-0 flex cursor-pointer items-center whitespace-nowrap bg-transparent opacity-0 transition-opacity duration-200 focus-visible:outline-1 focus-visible:outline-white ${directionClass}`}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
            }}
          >
            {/* Dot positioned at projected Box3 silhouette edge of its sculpture */}
            <span
              aria-hidden="true"
              className="inline-block h-1 w-1 shrink-0 rounded-full transition-colors duration-150"
              style={{
                backgroundColor: active ? '#FFFFFF' : 'rgba(232,234,238,0.86)',
              }}
            />

            {/* Leader line (>= 30px clear from dot+gap before label text renders) */}
            <span
              aria-hidden="true"
              className="inline-block shrink-0 transition-all duration-150 ease-out"
              style={
                    isVertical
                  ? {
                      width: '1px',
                      height: isPortrait
                        ? active
                          ? '44px'
                          : '34px'
                        : active
                          ? '72px'
                          : '62px',
                      backgroundColor: active ? '#FFFFFF' : 'rgba(232,234,238,0.62)',
                    }
                  : {
                      height: '1px',
                      width: active ? '52px' : '40px',
                      backgroundColor: active ? '#FFFFFF' : 'rgba(232,234,238,0.62)',
                    }
              }
            />

            {/* Label: small number (#8B929E >= 4.5:1 AA contrast), project name in white (#FFFFFF / #E8EAEE) */}
            <span className="inline-flex items-baseline gap-1.5">
              <span style={{ color: '#8B929E' }}>{proj.code}</span>
              <span style={{ color: active ? '#FFFFFF' : '#E8EAEE' }}>{proj.name}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
