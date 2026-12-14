import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONFIG } from '@/config/siteConfig';
import { WORKS_DATA, type ProjectId } from '@/features/works/data/projects';
import {
  DESTINATION_INDEX,
  isValidDestination,
  isValidProjectId,
  PROJECT_PORTAL_ORDER,
  UNIVERSE_DESTINATIONS,
} from '../constants/destinations';
import type { DestinationId, UniverseMode } from '../types';
import { UniverseStateContext } from './universeStateContext';

interface InitialRouteState {
  mode: UniverseMode;
  destination: DestinationId;
  project: ProjectId | null;
  hasExplicitQuery: boolean;
}

function readRouteFromLocation(): InitialRouteState {
  if (typeof window === 'undefined') {
    return { mode: 'opening', destination: 'identity', project: null, hasExplicitQuery: false };
  }

  const params = new URLSearchParams(window.location.search);
  const rawProject = params.get('project');
  if (isValidProjectId(rawProject)) {
    return {
      mode: 'project',
      destination: 'archive',
      project: rawProject,
      hasExplicitQuery: true,
    };
  }

  const rawDest = params.get('dest');
  if (isValidDestination(rawDest)) {
    return {
      mode: 'destination',
      destination: rawDest,
      project: null,
      hasExplicitQuery: true,
    };
  }

  return { mode: 'opening', destination: 'identity', project: null, hasExplicitQuery: false };
}

function syncUrlState(mode: UniverseMode, destination: DestinationId, project: ProjectId | null) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);

  if (mode === 'project' && project) {
    url.searchParams.set('dest', 'archive');
    url.searchParams.set('project', project);
  } else if (mode === 'destination') {
    url.searchParams.set('dest', destination);
    url.searchParams.delete('project');
  } else {
    url.searchParams.delete('dest');
    url.searchParams.delete('project');
  }

  const targetHref = `${url.pathname}${url.search}${url.hash}`;
  const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (targetHref !== currentHref) {
    window.history.pushState({ mode, destination, project }, '', targetHref);
  }
}

export function UniverseStateProvider({
  children,
  reducedMotion,
}: {
  children: ReactNode;
  reducedMotion: boolean;
}) {
  const initial = useMemo(() => readRouteFromLocation(), []);

  const [mode, setMode] = useState<UniverseMode>(initial.mode);
  const [activeDestination, setActiveDestination] = useState<DestinationId>(initial.destination);
  const [activeProject, setActiveProject] = useState<ProjectId | null>(initial.project);
  const [focusedProject, setFocusedProject] = useState<ProjectId>(
    initial.project ?? 'skill-arena',
  );
  const [introComplete, setIntroComplete] = useState<boolean>(
    reducedMotion || initial.hasExplicitQuery,
  );
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const transitionTimerRef = useRef<number | null>(null);

  const triggerTransitionWindow = useCallback(() => {
    if (reducedMotion) return;
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    setIsTransitioning(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
      transitionTimerRef.current = null;
    }, 680);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Sync dynamic document title & meta for destinations / project worlds
  useEffect(() => {
    if (mode === 'project' && activeProject) {
      const proj = WORKS_DATA.projects.find((item) => item.id === activeProject);
      document.title = proj
        ? `${proj.name} — Project World | ${SITE_CONFIG.brand}`
        : SITE_CONFIG.defaultTitle;
      return;
    }
    if (mode === 'destination') {
      const dest = DESTINATION_INDEX[activeDestination];
      document.title = `${dest.label} | ${SITE_CONFIG.brand}`;
      return;
    }
    document.title = SITE_CONFIG.defaultTitle;
  }, [activeDestination, activeProject, mode]);

  // Auto-complete opening cinematic camera sweep shortly after mount
  useEffect(() => {
    if (introComplete) return;
    const timer = window.setTimeout(() => {
      setIntroComplete(true);
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [introComplete]);

  // Listen to browser Back/Forward
  useEffect(() => {
    const onPopState = () => {
      const next = readRouteFromLocation();
      setMode(next.mode);
      setActiveDestination(next.destination);
      setActiveProject(next.project);
      if (next.project) {
        setFocusedProject(next.project);
      }
      setIntroComplete(true);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const skipIntro = useCallback(() => {
    setIntroComplete(true);
  }, []);

  const goToDestination = useCallback(
    (destination: DestinationId) => {
      triggerTransitionWindow();
      setIntroComplete(true);
      setActiveProject(null);
      setActiveDestination(destination);
      setMode('destination');
      syncUrlState('destination', destination, null);
    },
    [triggerTransitionWindow],
  );

  const enterUniverse = useCallback(
    (destination: DestinationId = 'identity') => {
      goToDestination(destination);
    },
    [goToDestination],
  );

  const returnToOpening = useCallback(() => {
    triggerTransitionWindow();
    setIntroComplete(true);
    setActiveProject(null);
    setMode('opening');
    syncUrlState('opening', 'identity', null);
  }, [triggerTransitionWindow]);

  const nextDestination = useCallback(() => {
    if (mode === 'opening') {
      goToDestination('identity');
      return;
    }
    const idx = UNIVERSE_DESTINATIONS.findIndex((item) => item.id === activeDestination);
    const nextIdx = (idx + 1) % UNIVERSE_DESTINATIONS.length;
    goToDestination(UNIVERSE_DESTINATIONS[nextIdx].id);
  }, [activeDestination, goToDestination, mode]);

  const prevDestination = useCallback(() => {
    if (mode === 'opening') return;
    const idx = UNIVERSE_DESTINATIONS.findIndex((item) => item.id === activeDestination);
    if (idx <= 0) {
      returnToOpening();
      return;
    }
    goToDestination(UNIVERSE_DESTINATIONS[idx - 1].id);
  }, [activeDestination, goToDestination, mode, returnToOpening]);

  const openProjectWorld = useCallback(
    (projectId: ProjectId) => {
      triggerTransitionWindow();
      setIntroComplete(true);
      setActiveDestination('archive');
      setFocusedProject(projectId);
      setActiveProject(projectId);
      setMode('project');
      syncUrlState('project', 'archive', projectId);
    },
    [triggerTransitionWindow],
  );

  const closeProjectWorld = useCallback(() => {
    triggerTransitionWindow();
    setActiveProject(null);
    setActiveDestination('archive');
    setMode('destination');
    syncUrlState('destination', 'archive', null);
  }, [triggerTransitionWindow]);

  const nextProject = useCallback(() => {
    if (!activeProject) return;
    const idx = PROJECT_PORTAL_ORDER.indexOf(activeProject);
    const nextId = PROJECT_PORTAL_ORDER[(idx + 1) % PROJECT_PORTAL_ORDER.length];
    openProjectWorld(nextId);
  }, [activeProject, openProjectWorld]);

  const prevProject = useCallback(() => {
    if (!activeProject) return;
    const idx = PROJECT_PORTAL_ORDER.indexOf(activeProject);
    const prevId =
      PROJECT_PORTAL_ORDER[
        (idx - 1 + PROJECT_PORTAL_ORDER.length) % PROJECT_PORTAL_ORDER.length
      ];
    openProjectWorld(prevId);
  }, [activeProject, openProjectWorld]);

  // Spatial keyboard shortcuts: ArrowRight / ArrowLeft / Escape / Enter
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (event.key === 'Escape') {
        if (mode === 'project') {
          event.preventDefault();
          closeProjectWorld();
        }
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (mode === 'project') {
          nextProject();
        } else {
          nextDestination();
        }
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (mode === 'project') {
          prevProject();
        } else {
          prevDestination();
        }
        return;
      }

      if (event.key === 'Enter' && target === document.body) {
        if (mode === 'opening') {
          event.preventDefault();
          enterUniverse('identity');
        } else if (mode === 'destination' && activeDestination === 'archive') {
          event.preventDefault();
          openProjectWorld(focusedProject);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeDestination,
    closeProjectWorld,
    enterUniverse,
    focusedProject,
    mode,
    nextDestination,
    nextProject,
    openProjectWorld,
    prevDestination,
    prevProject,
  ]);

  const value = useMemo(
    () => ({
      mode,
      activeDestination,
      activeProject,
      focusedProject,
      introComplete,
      isTransitioning,
      enterUniverse,
      skipIntro,
      returnToOpening,
      goToDestination,
      nextDestination,
      prevDestination,
      setFocusedProject,
      openProjectWorld,
      closeProjectWorld,
      nextProject,
      prevProject,
    }),
    [
      mode,
      activeDestination,
      activeProject,
      focusedProject,
      introComplete,
      isTransitioning,
      enterUniverse,
      skipIntro,
      returnToOpening,
      goToDestination,
      nextDestination,
      prevDestination,
      openProjectWorld,
      closeProjectWorld,
      nextProject,
      prevProject,
    ],
  );

  return <UniverseStateContext.Provider value={value}>{children}</UniverseStateContext.Provider>;
}
