import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useUniverse } from '@/app/providers/universeContext';
import { Container } from '@/components/layout/Container';
import { useInViewport } from '@/hooks/useInViewport';
import { createHeroExitTransition } from '../animations/heroExitTransition';
import { createIntroTimeline } from '../animations/introTimeline';
import { useHeroInteraction } from '../hooks/useHeroInteraction';
import { GatewayFallbackBackdrop } from './GatewayFallbackBackdrop';
import { HeroActions } from './HeroActions';
import { HeroContent } from './HeroContent';
import { ScrollIndicator } from './ScrollIndicator';

const LazyAwakeningScene = lazy(() => import('../scene/AwakeningScene'));

function hasActiveCaseStudyParam(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('project');
}

export function AwakeningHero() {
  const { reducedMotion, webglSupported, isPageVisible, performance, scrollToAct } =
    useUniverse();
  const rootRef = useRef<HTMLElement>(null);
  const isHeroInView = useInViewport(rootRef, '300px 0px');

  // Defer WebGL chunk download if user deep-linked directly into a case study until hero is needed,
  // and yield initial paint before hydrating heavy Three.js runtime.
  const [sceneAllowed, setSceneAllowed] = useState<boolean>(() => !hasActiveCaseStudyParam());
  const [sceneHydrated, setSceneHydrated] = useState<boolean>(false);

  useEffect(() => {
    if (!sceneAllowed) return;
    if (typeof window === 'undefined') return;

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => setSceneHydrated(true), { timeout: 220 });
      return () => win.cancelIdleCallback?.(id);
    }

    const timer = window.setTimeout(() => setSceneHydrated(true), 120);
    return () => window.clearTimeout(timer);
  }, [sceneAllowed]);

  useEffect(() => {
    if (sceneAllowed) return;
    const onRouteChange = () => {
      if (!hasActiveCaseStudyParam()) {
        setSceneAllowed(true);
      }
    };
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('jdds:routechange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('jdds:routechange', onRouteChange);
    };
  }, [sceneAllowed]);

  useEffect(() => {
    if (!sceneAllowed && isHeroInView && !hasActiveCaseStudyParam()) {
      setSceneAllowed(true);
    }
  }, [sceneAllowed, isHeroInView]);

  const { pointerOffset, skipArrival, markIntroComplete } =
    useHeroInteraction(reducedMotion);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const cleanupIntro = createIntroTimeline({
      root,
      skipAnimation: skipArrival,
      onComplete: markIntroComplete,
    });

    const cleanupExit = createHeroExitTransition({
      root,
      reducedMotion,
      enableBlur: performance.enableHeroBlur,
    });

    return () => {
      cleanupIntro();
      cleanupExit();
    };
  }, [skipArrival, markIntroComplete, reducedMotion, performance.enableHeroBlur]);

  const isSceneActive = isHeroInView && isPageVisible;

  return (
    <section
      ref={rootRef}
      id="awakening"
      aria-label="Act 01 — The Awakening"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-20 pb-6 sm:pt-24 sm:pb-8 lg:pt-28 lg:pb-8"
    >
      {/* 3D World Layer (lazy-loaded) with designed architectural fallback */}
      <div className="absolute inset-0 z-0">
        {webglSupported && sceneAllowed && sceneHydrated ? (
          <Suspense fallback={<GatewayFallbackBackdrop />}>
            <LazyAwakeningScene
              reducedMotion={reducedMotion}
              isSceneActive={isSceneActive}
              performance={performance}
              skipArrival={skipArrival}
              pointerOffset={pointerOffset}
              fallback={<GatewayFallbackBackdrop />}
            />
          </Suspense>
        ) : (
          <GatewayFallbackBackdrop />
        )}

        {/* Readability Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070b] via-[#05070b]/72 to-transparent lg:bg-gradient-to-r lg:from-[#05070b]/90 lg:via-[#05070b]/52 lg:to-transparent"
        />
      </div>

      {/* Stage 01 Opening Darkness Curtain */}
      <div
        data-intro="curtain"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-[#05070b] opacity-0"
      />

      {/* Editorial Foreground */}
      <Container
        size="wide"
        data-hero-foreground
        className="relative z-10 flex flex-1 flex-col justify-between gap-6 lg:gap-8"
      >
        <div className="my-auto max-w-[660px] space-y-5 pt-10 sm:space-y-6 sm:pt-16 lg:pt-2">
          <HeroContent />
          <HeroActions onNavigate={scrollToAct} />
        </div>

        <ScrollIndicator reducedMotion={reducedMotion} onExplore={scrollToAct} />
      </Container>
    </section>
  );
}
