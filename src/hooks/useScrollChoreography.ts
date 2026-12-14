import { useEffect, type RefObject } from 'react';
import {
  createSectionTimeline,
  type SectionTimelineContext,
} from '@/lib/animation/scrollMotion';

interface UseScrollChoreographyOptions {
  rootRef: RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  start?: string;
  onBuild: (ctx: SectionTimelineContext) => void;
}

/**
 * Declarative lifecycle hook binding a GSAP ScrollTrigger choreography timeline
 * to a section ref with automatic StrictMode & unmount cleanup.
 */
export function useScrollChoreography({
  rootRef,
  reducedMotion,
  start,
  onBuild,
}: UseScrollChoreographyOptions): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    return createSectionTimeline({
      root,
      reducedMotion,
      start,
      onBuild,
    });
  }, [rootRef, reducedMotion, start, onBuild]);
}
