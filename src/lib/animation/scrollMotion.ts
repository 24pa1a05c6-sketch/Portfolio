import { ensureGsapRegistered, gsap } from './gsapConfig';

export interface SectionTimelineContext {
  tl: gsap.core.Timeline;
  root: HTMLElement;
}

export interface CreateSectionTimelineOptions {
  root: HTMLElement;
  reducedMotion: boolean;
  start?: string;
  onBuild: (ctx: SectionTimelineContext) => void;
}

/**
 * Reusable GSAP + ScrollTrigger section choreography factory.
 * - Uses gsap.context() for deterministic React 19 StrictMode cleanup.
 * - Fires once when the section enters the viewport (no layout-breaking reversals).
 * - Immediately reveals all [data-motion] targets when reducedMotion is enabled.
 */
export function createSectionTimeline({
  root,
  reducedMotion,
  start = 'top 82%',
  onBuild,
}: CreateSectionTimelineOptions): () => void {
  ensureGsapRegistered();

  const ctx = gsap.context(() => {
    const targets = root.querySelectorAll('[data-motion]');

    if (reducedMotion) {
      if (targets.length > 0) {
        gsap.set(targets, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          clearProps: 'filter',
        });
      }
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out', duration: 0.72 },
      scrollTrigger: {
        trigger: root,
        start,
        once: true,
        invalidateOnRefresh: true,
      },
    });

    onBuild({ tl, root });
  }, root);

  return () => {
    ctx.revert();
  };
}

/**
 * Helper: Staggered vertical reveal with automatic fromTo so elements never remain stuck hidden.
 */
export function staggerReveal(
  tl: gsap.core.Timeline,
  targets: gsap.TweenTarget,
  position: gsap.Position = 0,
  options?: { y?: number; stagger?: number; duration?: number },
): void {
  const y = options?.y ?? 20;
  const stagger = options?.stagger ?? 0.08;
  const duration = options?.duration ?? 0.68;

  tl.fromTo(
    targets,
    { autoAlpha: 0, y },
    { autoAlpha: 1, y: 0, duration, stagger, clearProps: 'transform' },
    position,
  );
}

/**
 * Helper: Directional horizontal entrance aligned with asymmetrical layouts.
 */
export function directionalReveal(
  tl: gsap.core.Timeline,
  targets: gsap.TweenTarget,
  position: gsap.Position = 0,
  options?: { x?: number; y?: number; duration?: number; stagger?: number },
): void {
  const x = options?.x ?? 0;
  const y = options?.y ?? 14;
  const duration = options?.duration ?? 0.75;
  const stagger = options?.stagger ?? 0.07;

  tl.fromTo(
    targets,
    { autoAlpha: 0, x, y },
    { autoAlpha: 1, x: 0, y: 0, duration, stagger, clearProps: 'transform' },
    position,
  );
}

/**
 * Helper: Hairline / axis draw animation along X or Y scale.
 */
export function drawAxis(
  tl: gsap.core.Timeline,
  targets: gsap.TweenTarget,
  axis: 'x' | 'y',
  position: gsap.Position = 0,
  duration = 0.85,
): void {
  if (axis === 'x') {
    tl.fromTo(
      targets,
      { scaleX: 0, transformOrigin: 'left center' },
      { scaleX: 1, duration, ease: 'power3.out' },
      position,
    );
    return;
  }

  tl.fromTo(
    targets,
    { scaleY: 0, transformOrigin: 'top center' },
    { scaleY: 1, duration, ease: 'power3.out' },
    position,
  );
}
