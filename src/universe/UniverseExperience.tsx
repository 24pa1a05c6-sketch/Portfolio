import { lazy, Suspense, useEffect, useRef } from 'react';
import { usePageVisibility } from '@/hooks/usePageVisibility';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { OpeningOverlay } from './components/OpeningOverlay';
import { SpatialDock } from './components/SpatialDock';
import { SpatialNavbar } from './components/SpatialNavbar';
import { UniverseFallbackBackdrop } from './components/UniverseFallbackBackdrop';
import { ArchiveDestination } from './destinations/ArchiveDestination';
import { ConnectionDestination } from './destinations/ConnectionDestination';
import { IdentityDestination } from './destinations/IdentityDestination';
import { JourneyDestination } from './destinations/JourneyDestination';
import { TechnologyDestination } from './destinations/TechnologyDestination';
import { UniverseStateProvider } from './state/UniverseStateProvider';
import { useUniverseState } from './state/universeStateContext';

const WorldScene = lazy(() => import('./scene/WorldScene'));
const ProjectWorld3D = lazy(() => import('./project-worlds/ProjectWorld3D'));
const ProjectWorldOverlay = lazy(() => import('./project-worlds/ProjectWorldOverlay'));

function UniverseStage() {
  const {
    mode,
    activeDestination,
    activeProject,
    focusedProject,
    introComplete,
    setFocusedProject,
    openProjectWorld,
    nextDestination,
    prevDestination,
  } = useUniverseState();

  const reducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();
  const isPageVisible = usePageVisibility();
  const performance = usePerformanceTier(reducedMotion, webglSupported);

  const pointerOffset = useRef({ x: 0, y: 0 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Subtle pointer normalized coordinates for damped parallax
  useEffect(() => {
    if (reducedMotion || performance.parallaxStrength === 0) return;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerOffset.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerOffset.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [performance.parallaxStrength, reducedMotion]);

  // Intentional horizontal swipe touch navigation between spatial destinations
  const handleTouchStart = (e: React.TouchEvent) => {
    if (mode === 'project' || e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (mode === 'project' || !touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.45) {
      if (dx < 0) {
        nextDestination();
      } else {
        prevDestination();
      }
    }
  };

  const fallback = <UniverseFallbackBackdrop />;

  return (
    <div
      id="universe-shell"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-dvh overflow-x-clip bg-[var(--jdds-bg-primary)] text-[var(--jdds-text-primary)]"
    >
      <a
        href="#spatial-viewport"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xs focus:border focus:border-[#60a5fa] focus:bg-[#05070b] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-[0.14em] focus:text-[#f4f6fa]"
      >
        Skip to content
      </a>

      {/* Lazy-Loaded Continuous 3D Universe + Lazy-Loaded Project Worlds */}
      {webglSupported ? (
        <Suspense fallback={fallback}>
          <WorldScene
            mode={mode}
            activeDestination={activeDestination}
            activeProject={activeProject}
            focusedProject={focusedProject}
            introComplete={introComplete}
            isPageVisible={isPageVisible}
            reducedMotion={reducedMotion}
            performance={performance}
            pointerOffset={pointerOffset}
            onHoverProject={setFocusedProject}
            onOpenProject={openProjectWorld}
            projectWorldScene={
              activeProject ? (
                <ProjectWorld3D
                  projectId={activeProject}
                  reducedMotion={reducedMotion}
                  isCompactViewport={performance.isCompactViewport}
                  parallaxStrength={performance.parallaxStrength}
                  pointerOffset={pointerOffset}
                />
              ) : null
            }
            fallback={fallback}
          />
        </Suspense>
      ) : (
        fallback
      )}

      {/* Subtle architectural gradient vignette preserving legibility over 3D world */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 35%, rgba(5, 7, 11, 0.72) 100%)',
        }}
      />

      <SpatialNavbar />

      <main id="spatial-viewport" tabIndex={-1} className="relative z-10 focus:outline-none">
        {mode === 'opening' ? <OpeningOverlay reducedMotion={reducedMotion} /> : null}

        {mode === 'destination' && activeDestination === 'identity' ? (
          <IdentityDestination reducedMotion={reducedMotion} />
        ) : null}

        {mode === 'destination' && activeDestination === 'archive' ? (
          <ArchiveDestination reducedMotion={reducedMotion} />
        ) : null}

        {mode === 'destination' && activeDestination === 'technology' ? (
          <TechnologyDestination reducedMotion={reducedMotion} />
        ) : null}

        {mode === 'destination' && activeDestination === 'journey' ? (
          <JourneyDestination reducedMotion={reducedMotion} />
        ) : null}

        {mode === 'destination' && activeDestination === 'connection' ? (
          <ConnectionDestination reducedMotion={reducedMotion} />
        ) : null}

        {mode === 'project' && activeProject ? (
          <Suspense
            fallback={
              <div className="flex min-h-dvh items-center justify-center font-mono text-xs uppercase tracking-[0.18em] text-[var(--jdds-text-secondary)]">
                Entering Project World...
              </div>
            }
          >
            <ProjectWorldOverlay projectId={activeProject} reducedMotion={reducedMotion} />
          </Suspense>
        ) : null}
      </main>

      <SpatialDock />
    </div>
  );
}

export function UniverseExperience() {
  const reducedMotion = useReducedMotion();

  return (
    <UniverseStateProvider reducedMotion={reducedMotion}>
      <UniverseStage />
    </UniverseStateProvider>
  );
}
