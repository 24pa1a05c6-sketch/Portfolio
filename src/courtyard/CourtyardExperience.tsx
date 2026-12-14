import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SITE_CONFIG } from '@/config/siteConfig';
import { usePageVisibility } from '@/hooks/usePageVisibility';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { CourtyardIdentityHud } from './components/CourtyardIdentityHud';
import { LoaderOverlay } from './components/LoaderOverlay';
import { ProjectHotspotsOverlay } from './components/ProjectHotspotsOverlay';
import { StaticFallback } from './components/StaticFallback';
import { ThresholdCursor } from './components/ThresholdCursor';
import { ThresholdOverlay } from './components/ThresholdOverlay';
import {
  COURTYARD_PROJECTS,
  findProjectIndexBySlug,
} from './data/projectsMeta';
import {
  phase2Anim,
  phase3Anim,
  phase5Anim,
  resetPhase2Anim,
  resetPhase3Anim,
  usePortfolioStore,
} from './state/usePortfolioStore';

const CourtyardCanvas = lazy(() => import('./CourtyardCanvas'));
const AboutOverlay = lazy(() =>
  import('./components/AboutOverlay').then((m) => ({ default: m.AboutOverlay })),
);
const ProjectOverlay = lazy(() =>
  import('./components/ProjectOverlay').then((m) => ({
    default: m.ProjectOverlay,
  })),
);
const ContactOverlay = lazy(() =>
  import('./components/ContactOverlay').then((m) => ({
    default: m.ContactOverlay,
  })),
);

function readProjectSlugFromUrl(): number | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('project');
  return findProjectIndexBySlug(raw);
}

function readContactViewFromUrl(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('view') === 'contact';
}

function pushRouteUrl(opts: { projectIndex?: number | null; view?: 'contact' | null }) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('project');
  url.searchParams.delete('view');

  if (opts.view === 'contact') {
    url.searchParams.set('view', 'contact');
  } else if (opts.projectIndex !== undefined && opts.projectIndex !== null) {
    url.searchParams.set('project', COURTYARD_PROJECTS[opts.projectIndex].slug);
  }

  const nextHref = `${url.pathname}${url.search}${url.hash}`;
  const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextHref !== currentHref) {
    window.history.pushState(
      { projectIndex: opts.projectIndex ?? null, view: opts.view ?? null },
      '',
      nextHref,
    );
  }
  syncCanonicalMeta();
}

function syncCanonicalMeta() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  const base = SITE_CONFIG.siteUrl
    ? SITE_CONFIG.siteUrl.replace(/\/+$/, '')
    : window.location.origin;
  link.href = `${base}${window.location.pathname}${window.location.search}`;
}

/**
 * Phase 3 Experience Orchestrator:
 * - Loader -> Threshold -> Burst -> Courtyard -> Flying -> Project
 * - Syncs ?project=<slug> via pushState/popstate
 * - Supports 1.8s GSAP power3.inOut camera fly-in/back, reduced-motion 0.4s crossfade,
 *   Escape / Back return, and touch 1st-tap highlight / 2nd-tap fly-in.
 */
export function CourtyardExperience() {
  const reducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();
  const isPageVisible = usePageVisibility();
  const performance = usePerformanceTier(reducedMotion, webglSupported);
  const [permanentWebGLFailure, setPermanentWebGLFailure] = useState(false);
  const [canvasMountReady, setCanvasMountReady] = useState(
    () => readContactViewFromUrl() || readProjectSlugFromUrl() !== null,
  );

  useEffect(() => {
    if (canvasMountReady) return;
    const id = window.setTimeout(() => setCanvasMountReady(true), 120);
    return () => window.clearTimeout(id);
  }, [canvasMountReady]);

  const stage = usePortfolioStore((s) => s.stage);
  const setStage = usePortfolioStore((s) => s.setStage);
  const setLoadProgress = usePortfolioStore((s) => s.setLoadProgress);
  const setLoaderFading = usePortfolioStore((s) => s.setLoaderFading);
  const setIsDeepLinkEntry = usePortfolioStore((s) => s.setIsDeepLinkEntry);
  const setCourtyardVisible = usePortfolioStore((s) => s.setCourtyardVisible);
  const setActiveProject = usePortfolioStore((s) => s.setActiveProject);
  const setHoveredProject = usePortfolioStore((s) => s.setHoveredProject);
  const setHighlightedTouchProject = usePortfolioStore(
    (s) => s.setHighlightedTouchProject,
  );
  const setContactReturnProject = usePortfolioStore(
    (s) => s.setContactReturnProject,
  );

  const pointerOffset = useRef({ x: 0, y: 0 });
  const isCoarsePointerRef = useRef(false);
  const hotspotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const crossfadeRef = useRef<HTMLDivElement | null>(null);

  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const flyTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const loaderTweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse)');
    const sync = () => {
      isCoarsePointerRef.current = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Fly camera to close 3/4 Project View (1.8s power3.inOut) or 0.4s crossfade if reducedMotion
  // Smoothly handles both Courtyard -> Project and Project -> Project direct switching
  const flyToProject = useCallback(
    (index: number, pushHistory = true) => {
      const currentActive = usePortfolioStore.getState().activeProject;
      if (currentActive === index && usePortfolioStore.getState().stage === 'project') {
        return;
      }

      const isSwitchingProjects =
        currentActive !== null && phase3Anim.flyProgress > 0.25;

      flyTimelineRef.current?.kill();
      setHoveredProject(null);
      setHighlightedTouchProject(null);
      setActiveProject(index);

      if (pushHistory) {
        pushRouteUrl({ projectIndex: index });
      }

      if (reducedMotion) {
        const veil = crossfadeRef.current;
        if (!veil) {
          phase3Anim.prevTargetIndex = index;
          phase3Anim.flyTargetIndex = index;
          phase3Anim.switchProgress = 1;
          phase3Anim.flyProgress = 1;
          phase3Anim.fogDensity = 0.022;
          phase3Anim.bloomIntensity = 0.66;
          setStage('project');
          return;
        }
        setStage('flying');
        const tl = gsap.timeline({ onComplete: () => setStage('project') });
        flyTimelineRef.current = tl;
        tl.to(veil, { opacity: 1, duration: 0.18, ease: 'power1.inOut' })
          .add(() => {
            phase3Anim.prevTargetIndex = index;
            phase3Anim.flyTargetIndex = index;
            phase3Anim.switchProgress = 1;
            phase3Anim.flyProgress = 1;
            phase3Anim.fogDensity = 0.022;
            phase3Anim.bloomIntensity = 0.66;
          })
          .to(veil, { opacity: 0, duration: 0.22, ease: 'power1.out' });
        return;
      }

      setStage('flying');
      const tl = gsap.timeline({
        onComplete: () => {
          phase3Anim.prevTargetIndex = index;
          phase3Anim.switchProgress = 1;
          setStage('project');
        },
      });
      flyTimelineRef.current = tl;

      if (isSwitchingProjects && currentActive !== null) {
        phase3Anim.prevTargetIndex = currentActive;
        phase3Anim.flyTargetIndex = index;
        phase3Anim.switchProgress = 0;
        tl.to(phase3Anim, {
          switchProgress: 1,
          flyProgress: 1,
          fogDensity: 0.022,
          bloomIntensity: 0.66,
          duration: 1.8,
          ease: 'power3.inOut',
        });
      } else {
        phase3Anim.prevTargetIndex = index;
        phase3Anim.flyTargetIndex = index;
        phase3Anim.switchProgress = 1;
        tl.to(phase3Anim, {
          flyProgress: 1,
          fogDensity: 0.022,
          bloomIntensity: 0.66,
          duration: 1.8,
          ease: 'power3.inOut',
        });
      }
    },
    [
      reducedMotion,
      setActiveProject,
      setHighlightedTouchProject,
      setHoveredProject,
      setStage,
    ],
  );

  // Return camera back to Courtyard overview (1.8s power3.inOut) or 0.4s crossfade
  const flyBackToCourtyard = useCallback(
    (pushHistory = true) => {
      const currentActive = usePortfolioStore.getState().activeProject;
      if (currentActive === null && usePortfolioStore.getState().stage === 'courtyard') {
        return;
      }

      flyTimelineRef.current?.kill();
      setHoveredProject(null);
      setHighlightedTouchProject(null);

      if (pushHistory) {
        pushRouteUrl({});
      }

      if (reducedMotion) {
        const veil = crossfadeRef.current;
        if (!veil) {
          phase3Anim.flyProgress = 0;
          phase3Anim.fogDensity = 0.038;
          phase3Anim.bloomIntensity = 0.44;
          setActiveProject(null);
          setStage('courtyard');
          return;
        }
        setStage('flying');
        const tl = gsap.timeline({
          onComplete: () => {
            setActiveProject(null);
            setStage('courtyard');
          },
        });
        flyTimelineRef.current = tl;
        tl.to(veil, { opacity: 1, duration: 0.18, ease: 'power1.inOut' })
          .add(() => {
            phase3Anim.flyProgress = 0;
            phase3Anim.fogDensity = 0.038;
            phase3Anim.bloomIntensity = 0.44;
            setActiveProject(null);
          })
          .to(veil, { opacity: 0, duration: 0.22, ease: 'power1.out' });
        return;
      }

      setStage('flying');
      setActiveProject(null);
      if (phase3Anim.switchProgress < 1 && currentActive !== null) {
        phase3Anim.prevTargetIndex = currentActive;
        phase3Anim.flyTargetIndex = currentActive;
        phase3Anim.switchProgress = 1;
      }
      const tl = gsap.timeline({
        onComplete: () => {
          setStage('courtyard');
        },
      });
      flyTimelineRef.current = tl;

      tl.to(phase3Anim, {
        flyProgress: 0,
        fogDensity: 0.038,
        bloomIntensity: 0.44,
        duration: 1.8,
        ease: 'power3.inOut',
      });
    },
    [
      reducedMotion,
      setActiveProject,
      setHighlightedTouchProject,
      setHoveredProject,
      setStage,
    ],
  );

  // Touch rule: first tap highlights object & label; second tap flies into project
  const handleSelectProject = useCallback(
    (index: number) => {
      const state = usePortfolioStore.getState();
      if (state.stage !== 'courtyard') return;

      if (isCoarsePointerRef.current && state.highlightedTouchProject !== index) {
        setHighlightedTouchProject(index);
        return;
      }
      flyToProject(index, true);
    },
    [flyToProject, setHighlightedTouchProject],
  );

  // Open / close About overlay on top of slowly orbiting Courtyard
  const openAbout = useCallback(() => {
    const state = usePortfolioStore.getState();
    if (state.stage !== 'courtyard') return;
    setHoveredProject(null);
    setHighlightedTouchProject(null);
    setStage('about');
  }, [setHighlightedTouchProject, setHoveredProject, setStage]);

  const closeAbout = useCallback(() => {
    if (usePortfolioStore.getState().stage !== 'about') return;
    setStage('courtyard');
  }, [setStage]);

  // Fly camera out of Courtyard / Project to empty Contact Particle Tree scene (1.8s power3.inOut)
  const flyToContact = useCallback(
    (fromProjectIndex: number | null, pushHistory = true) => {
      flyTimelineRef.current?.kill();
      setHoveredProject(null);
      setHighlightedTouchProject(null);
      setContactReturnProject(fromProjectIndex);
      setActiveProject(null);

      if (pushHistory) {
        pushRouteUrl({ view: 'contact' });
      }

      if (reducedMotion) {
        const veil = crossfadeRef.current;
        if (!veil) {
          phase5Anim.contactMix = 1;
          phase5Anim.aboutOrbitMix = 0;
          phase3Anim.bloomIntensity = 0.42;
          setCourtyardVisible(false);
          setStage('contact');
          return;
        }
        setStage('flying');
        const tl = gsap.timeline({ onComplete: () => setStage('contact') });
        flyTimelineRef.current = tl;
        tl.to(veil, { opacity: 1, duration: 0.18, ease: 'power1.inOut' })
          .add(() => {
            phase5Anim.contactMix = 1;
            phase5Anim.aboutOrbitMix = 0;
            phase3Anim.bloomIntensity = 0.42;
            setCourtyardVisible(false);
          })
          .to(veil, { opacity: 0, duration: 0.22, ease: 'power1.out' });
        return;
      }

      setStage('flying');
      const tl = gsap.timeline({
        onComplete: () => {
          // Disable heavy courtyard scene & reflector while resting inside Contact scene
          setCourtyardVisible(false);
          setStage('contact');
        },
      });
      flyTimelineRef.current = tl;

      tl.to(phase5Anim, {
        contactMix: 1,
        aboutOrbitMix: 0,
        duration: 1.8,
        ease: 'power3.inOut',
      });
      tl.to(
        phase3Anim,
        {
          bloomIntensity: 0.42,
          fogDensity: 0.028,
          duration: 1.8,
          ease: 'power3.inOut',
        },
        0,
      );
    },
    [
      reducedMotion,
      setActiveProject,
      setContactReturnProject,
      setCourtyardVisible,
      setHighlightedTouchProject,
      setHoveredProject,
      setStage,
    ],
  );

  // Return from Contact space back to Courtyard or previous Project view (1.8s power3.inOut)
  const flyBackFromContact = useCallback(
    (targetProjectIndex: number | null, pushHistory = true) => {
      flyTimelineRef.current?.kill();
      setHoveredProject(null);
      setHighlightedTouchProject(null);
      setContactReturnProject(null);

      if (pushHistory) {
        pushRouteUrl({ projectIndex: targetProjectIndex });
      }

      if (targetProjectIndex !== null) {
        phase3Anim.prevTargetIndex = targetProjectIndex;
        phase3Anim.flyTargetIndex = targetProjectIndex;
        phase3Anim.switchProgress = 1;
        phase3Anim.flyProgress = 1;
      } else {
        phase3Anim.flyProgress = 0;
      }

      setCourtyardVisible(true);

      if (reducedMotion) {
        const veil = crossfadeRef.current;
        if (!veil) {
          phase5Anim.contactMix = 0;
          phase3Anim.fogDensity = targetProjectIndex !== null ? 0.022 : 0.038;
          phase3Anim.bloomIntensity = targetProjectIndex !== null ? 0.66 : 0.44;
          setActiveProject(targetProjectIndex);
          setStage(targetProjectIndex !== null ? 'project' : 'courtyard');
          return;
        }
        setStage('flying');
        const tl = gsap.timeline({
          onComplete: () => {
            setActiveProject(targetProjectIndex);
            setStage(targetProjectIndex !== null ? 'project' : 'courtyard');
          },
        });
        flyTimelineRef.current = tl;
        tl.to(veil, { opacity: 1, duration: 0.18, ease: 'power1.inOut' })
          .add(() => {
            phase5Anim.contactMix = 0;
            phase3Anim.fogDensity = targetProjectIndex !== null ? 0.022 : 0.038;
            phase3Anim.bloomIntensity = targetProjectIndex !== null ? 0.66 : 0.44;
            setActiveProject(targetProjectIndex);
          })
          .to(veil, { opacity: 0, duration: 0.22, ease: 'power1.out' });
        return;
      }

      setStage('flying');
      setActiveProject(targetProjectIndex);
      const tl = gsap.timeline({
        onComplete: () => {
          setStage(targetProjectIndex !== null ? 'project' : 'courtyard');
        },
      });
      flyTimelineRef.current = tl;

      tl.to(phase5Anim, {
        contactMix: 0,
        duration: 1.8,
        ease: 'power3.inOut',
      });
      tl.to(
        phase3Anim,
        {
          fogDensity: targetProjectIndex !== null ? 0.022 : 0.038,
          bloomIntensity: targetProjectIndex !== null ? 0.66 : 0.44,
          duration: 1.8,
          ease: 'power3.inOut',
        },
        0,
      );
    },
    [
      reducedMotion,
      setActiveProject,
      setContactReturnProject,
      setCourtyardVisible,
      setHighlightedTouchProject,
      setHoveredProject,
      setStage,
    ],
  );

  // Initial mount:
  // - If ?view=contact or ?project= is present: show Loader, skip Threshold/Burst (0.6s fade), land settled
  // - Otherwise run Loader -> Threshold.
  useEffect(() => {
    syncCanonicalMeta();
    resetPhase2Anim();
    resetPhase3Anim();

    const searchParams =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isContactRoute = readContactViewFromUrl();
    const hasProjectParam = searchParams?.has('project') ?? false;
    const hasViewParam = searchParams?.has('view') ?? false;
    const deepLinkedIdx = readProjectSlugFromUrl();

    if (isContactRoute || hasProjectParam || hasViewParam) {
      if (!isContactRoute && deepLinkedIdx === null && typeof window !== 'undefined') {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('project');
        cleanUrl.searchParams.delete('view');
        window.history.replaceState(
          { projectIndex: null, view: null },
          '',
          `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`,
        );
      }

      phase2Anim.dollyBackOffset = 0;

      if (isContactRoute) {
        phase5Anim.contactMix = 1;
        phase3Anim.fogDensity = 0.028;
        phase3Anim.bloomIntensity = 0.42;
      } else if (deepLinkedIdx !== null) {
        phase3Anim.prevTargetIndex = deepLinkedIdx;
        phase3Anim.flyTargetIndex = deepLinkedIdx;
        phase3Anim.switchProgress = 1;
        phase3Anim.flyProgress = 1;
        phase3Anim.fogDensity = 0.022;
        phase3Anim.bloomIntensity = 0.66;
      } else {
        phase3Anim.prevTargetIndex = 0;
        phase3Anim.flyTargetIndex = 0;
        phase3Anim.switchProgress = 1;
        phase3Anim.flyProgress = 0;
        phase3Anim.fogDensity = 0.038;
        phase3Anim.bloomIntensity = 0.44;
      }

      setIsDeepLinkEntry(true);
      setStage('loading');
      // For Contact deep-link keep heavy Courtyard off cleanly; for project/courtyard warm behind opaque loader
      setCourtyardVisible(!isContactRoute);
      setActiveProject(isContactRoute ? null : deepLinkedIdx);
      setLoaderFading(false);
      setLoadProgress(0);

      const counter = { value: 0 };
      let fadeTimer = 0;
      let unmountTimer = 0;
      let finished = false;

      const finishDeepLinkLoad = () => {
        if (finished) return;
        finished = true;
        loaderTweenRef.current?.kill();
        setLoadProgress(100);
        setStage(
          isContactRoute
            ? 'contact'
            : deepLinkedIdx !== null
              ? 'project'
              : 'courtyard',
        );
        setLoaderFading(true);
        fadeTimer = window.setTimeout(() => {
          setIsDeepLinkEntry(false);
        }, 620);
        unmountTimer = window.setTimeout(() => {
          setLoaderFading(false);
        }, 620);
      };

      const failSafeTimer = window.setTimeout(finishDeepLinkLoad, 10000);

      loaderTweenRef.current = gsap.to(counter, {
        value: 100,
        duration: reducedMotion ? 0.45 : 1.2,
        ease: 'power2.out',
        onUpdate: () => {
          setLoadProgress(counter.value);
        },
        onComplete: finishDeepLinkLoad,
      });

      return () => {
        loaderTweenRef.current?.kill();
        window.clearTimeout(failSafeTimer);
        window.clearTimeout(fadeTimer);
        window.clearTimeout(unmountTimer);
      };
    }

    setIsDeepLinkEntry(false);
    setStage('loading');
    setCourtyardVisible(false);
    setActiveProject(null);
    setLoaderFading(false);
    setLoadProgress(0);

    const counter = { value: 0 };
    let thresholdTimer = 0;
    let unmountTimer = 0;
    let normalFinished = false;

    const finishNormalLoad = () => {
      if (normalFinished) return;
      normalFinished = true;
      loaderTweenRef.current?.kill();
      setLoadProgress(100);
      setLoaderFading(true);
      thresholdTimer = window.setTimeout(() => {
        setStage('threshold');
      }, 250);
      unmountTimer = window.setTimeout(() => {
        setLoaderFading(false);
      }, 820);
    };

    const failSafeTimer = window.setTimeout(finishNormalLoad, 10000);

    loaderTweenRef.current = gsap.to(counter, {
      value: 100,
      duration: reducedMotion ? 0.5 : 1.2,
      ease: 'power2.out',
      onUpdate: () => {
        setLoadProgress(counter.value);
      },
      onComplete: finishNormalLoad,
    });

    return () => {
      loaderTweenRef.current?.kill();
      window.clearTimeout(failSafeTimer);
      window.clearTimeout(thresholdTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [
    reducedMotion,
    setActiveProject,
    setCourtyardVisible,
    setIsDeepLinkEntry,
    setLoadProgress,
    setLoaderFading,
    setStage,
  ]);

  // Browser Back / Forward URL synchronization across Courtyard, Project, and ?view=contact
  useEffect(() => {
    const onPopState = () => {
      syncCanonicalMeta();
      const isContact = readContactViewFromUrl();
      const idx = readProjectSlugFromUrl();
      const state = usePortfolioStore.getState();

      if (isContact) {
        if (state.stage !== 'contact') {
          flyToContact(state.activeProject, false);
        }
        return;
      }

      // Leaving Contact space back toward project or courtyard
      if (state.stage === 'contact' || phase5Anim.contactMix > 0.1) {
        flyBackFromContact(idx, false);
        return;
      }

      if (idx !== null) {
        if (!state.courtyardVisible) {
          phase2Anim.dollyBackOffset = 0;
          phase3Anim.prevTargetIndex = idx;
          phase3Anim.flyTargetIndex = idx;
          phase3Anim.switchProgress = 1;
          phase3Anim.flyProgress = 1;
          phase3Anim.fogDensity = 0.022;
          phase3Anim.bloomIntensity = 0.66;
          setCourtyardVisible(true);
          setActiveProject(idx);
          setStage('project');
        } else {
          flyToProject(idx, false);
        }
      } else if (state.courtyardVisible) {
        if (state.stage === 'about') {
          setStage('courtyard');
        } else {
          flyBackToCourtyard(false);
        }
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [
    flyBackFromContact,
    flyBackToCourtyard,
    flyToContact,
    flyToProject,
    setActiveProject,
    setCourtyardVisible,
    setStage,
  ]);

  // Smooth 0.6s crossfade (used by prefers-reduced-motion AND SKIP)
  const triggerCrossfadeToCourtyard = useCallback(() => {
    setCanvasMountReady(true);
    loaderTweenRef.current?.kill();
    activeTimelineRef.current?.kill();
    setLoaderFading(false);
    setStage('bursting');

    const veil = crossfadeRef.current;
    if (!veil) {
      phase2Anim.dollyBackOffset = 0;
      phase2Anim.bloomIntensity = 0.44;
      setCourtyardVisible(true);
      setStage('courtyard');
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setStage('courtyard');
      },
    });
    activeTimelineRef.current = tl;

    tl.to(veil, { opacity: 1, duration: 0.28, ease: 'power1.inOut' })
      .add(() => {
        phase2Anim.dollyBackOffset = 0;
        phase2Anim.bloomIntensity = 0.44;
        setCourtyardVisible(true);
      })
      .to(veil, { opacity: 0, duration: 0.32, ease: 'power1.out' });
  }, [setCourtyardVisible, setLoaderFading, setStage]);

  // Burst Timeline (2.6s)
  const triggerEnter = useCallback(() => {
    if (usePortfolioStore.getState().stage !== 'threshold') return;

    if (reducedMotion) {
      triggerCrossfadeToCourtyard();
      return;
    }

    activeTimelineRef.current?.kill();
    setStage('bursting');

    const flash = flashRef.current;
    const tl = gsap.timeline({
      onComplete: () => {
        setStage('courtyard');
      },
    });
    activeTimelineRef.current = tl;

    tl.to(phase2Anim, {
      cubeScale: 1.4,
      edgeIntensity: 2.6,
      shaftOpacity: 0.5,
      bloomIntensity: 1.15,
      duration: 0.6,
      ease: 'power2.in',
    });

    tl.to(
      phase2Anim,
      {
        lightningMix: 1,
        lightningScale: 2.15,
        bloomIntensity: 3.0,
        duration: 0.6,
        ease: 'power2.out',
      },
      0.6,
    );

    if (flash) {
      tl.to(flash, { opacity: 1, duration: 0.4, ease: 'power2.in' }, 1.2);
    }

    tl.add(() => {
      phase2Anim.dollyBackOffset = 3.0;
      setCourtyardVisible(true);
    }, 1.6);

    if (flash) {
      tl.to(flash, { opacity: 0, duration: 1.0, ease: 'power2.out' }, 1.6);
    }

    tl.to(
      phase2Anim,
      {
        dollyBackOffset: 0,
        bloomIntensity: 0.44,
        duration: 1.0,
        ease: 'power3.inOut',
      },
      1.6,
    );
  }, [reducedMotion, setCourtyardVisible, setStage, triggerCrossfadeToCourtyard]);

  // Keyboard shortcuts: Enter/Space in Threshold, Escape across Project / About / Contact
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const state = usePortfolioStore.getState();
      const currentStage = state.stage;
      if (currentStage === 'threshold' && (e.key === 'Enter' || e.key === ' ')) {
        const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
        if (tag === 'button' && e.key === 'Enter') return;
        e.preventDefault();
        triggerEnter();
      } else if (e.key === 'Escape') {
        if (currentStage === 'about') {
          e.preventDefault();
          closeAbout();
        } else if (currentStage === 'contact') {
          e.preventDefault();
          flyBackFromContact(state.contactReturnProject, true);
        } else if (
          (currentStage === 'project' || currentStage === 'flying') &&
          state.activeProject !== null
        ) {
          e.preventDefault();
          flyBackToCourtyard(true);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeAbout, flyBackFromContact, flyBackToCourtyard, triggerEnter]);

  // Mouse parallax tracking
  useEffect(() => {
    if (reducedMotion || performance.parallaxStrength === 0) return;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointerOffset.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerOffset.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [performance.parallaxStrength, reducedMotion]);

  useEffect(() => {
    return () => {
      loaderTweenRef.current?.kill();
      activeTimelineRef.current?.kill();
      flyTimelineRef.current?.kill();
    };
  }, []);

  const webglActive = webglSupported && !permanentWebGLFailure;
  const fallback = <StaticFallback />;

  if (!webglActive) {
    return fallback;
  }

  return (
    <div
      id="courtyard-shell"
      data-tier={performance.tier}
      className="relative min-h-dvh w-full overflow-hidden bg-[#050608] text-[#e8eaee]"
      onClick={() => {
        if (
          isCoarsePointerRef.current &&
          stage === 'courtyard' &&
          usePortfolioStore.getState().highlightedTouchProject !== null
        ) {
          setHighlightedTouchProject(null);
        }
      }}
    >
      {/* Accessible Skip Link (First focusable item in Tab order) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:border focus:border-white focus:bg-[#050608] focus:px-4 focus:text-white"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
        }}
      >
        Skip to content
      </a>

      {canvasMountReady ? (
        <Suspense
          fallback={
            <div aria-hidden="true" className="fixed inset-0 z-0 bg-[#050608]" />
          }
        >
          <CourtyardCanvas
            performance={performance}
            reducedMotion={reducedMotion}
            isPageVisible={isPageVisible}
            pointerOffset={pointerOffset}
            hotspotRefs={hotspotRefs}
            onEnterThreshold={triggerEnter}
            onSelectProject={handleSelectProject}
            onPermanentContextLoss={() => setPermanentWebGLFailure(true)}
            fallback={fallback}
          />
        </Suspense>
      ) : (
        <div aria-hidden="true" className="fixed inset-0 z-0 bg-[#050608]" />
      )}

      {/* Phase 2 Threshold & Burst Overlays */}
      <LoaderOverlay />
      <ThresholdOverlay
        onEnter={triggerEnter}
        onSkip={triggerCrossfadeToCourtyard}
        flashRef={flashRef}
        crossfadeRef={crossfadeRef}
      />

      {/* Landmark & predictable Tab order: HUD -> 4 Project Hotspots -> Overlays */}
      <main id="main-content">
        <CourtyardIdentityHud
          reducedMotion={reducedMotion}
          onOpenAbout={openAbout}
          onOpenContact={() => flyToContact(null, true)}
        />
        <ProjectHotspotsOverlay
          hotspotRefs={hotspotRefs}
          isPortrait={performance.isPortrait}
          onSelectProject={handleSelectProject}
        />

        <Suspense fallback={null}>
          <AboutOverlay reducedMotion={reducedMotion} onClose={closeAbout} />
          <ProjectOverlay
            reducedMotion={reducedMotion}
            onSelectProject={(idx) => flyToProject(idx, true)}
            onReturnToIndex={() => flyBackToCourtyard(true)}
            onOpenContact={() =>
              flyToContact(usePortfolioStore.getState().activeProject, true)
            }
          />
          <ContactOverlay
            reducedMotion={reducedMotion}
            onBackToCourtyard={() => flyBackFromContact(null, true)}
          />
        </Suspense>

        {/* Visually hidden semantic text layer for screen readers, SEO crawlers & non-3D assistive tech */}
        <section className="sr-only" aria-label="Kota Jaswanth Portfolio Summary">
          <h2>{SITE_CONFIG.owner.name} — Beyond the code. Into the unknown.</h2>
          <p>
            Computer Science and Engineering undergraduate at{' '}
            {SITE_CONFIG.owner.institution} ({SITE_CONFIG.owner.studyPeriod}, CGPA{' '}
            {SITE_CONFIG.owner.cgpa}) with Core Java internship experience. Builds
            across Flutter application development, AI-enabled full-stack learning
            and interactive JavaScript applications, seeking a software
            engineering internship.
          </p>
          <p>
            Experience: Java Development Intern, ShadowFox, February 2026.
            Developed a console-based calculator and a contact management system
            using Core Java, applying Java fundamentals to application logic and
            contact-management functionality.
          </p>
          <p>
            Contact: {SITE_CONFIG.owner.email}. Location:{' '}
            {SITE_CONFIG.owner.location}.
            {SITE_CONFIG.links.githubUrl
              ? ` GitHub: ${SITE_CONFIG.links.githubUrl}.`
              : ''}
            {SITE_CONFIG.links.linkedinUrl
              ? ` LinkedIn: ${SITE_CONFIG.links.linkedinUrl}.`
              : ''}
          </p>
          <ul>
            {COURTYARD_PROJECTS.map((proj) => {
              const projLinks = SITE_CONFIG.projects[proj.configKey];
              return (
                <li key={proj.slug}>
                  <h3>
                    {proj.indexName} ({proj.tagline}): {proj.headline}
                  </h3>
                  <p>{proj.body}</p>
                  <p>
                    Role: {proj.role}. Tech Stack: {proj.stackText}.
                    {projLinks.githubUrl ? ` GitHub: ${projLinks.githubUrl}.` : ''}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      {/* Monochrome Reticle Cursor */}
      <ThresholdCursor />
    </div>
  );
}
