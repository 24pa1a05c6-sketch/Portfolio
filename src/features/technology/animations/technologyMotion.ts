import {
  drawAxis,
  staggerReveal,
  type SectionTimelineContext,
} from '@/lib/animation/scrollMotion';

/**
 * Act 04 — Technology scroll choreography:
 * Header -> filter tabs -> constellation spokes & nodes (one-shot reveal) -> 6 skill clusters.
 */
export function buildTechnologyMotion({ tl, root }: SectionTimelineContext): void {
  const headerItems = root.querySelectorAll('[data-motion="header"]');
  const divider = root.querySelector('[data-motion="divider"]');
  const filters = root.querySelector('[data-motion="filters"]');
  const constellation = root.querySelector('[data-motion="constellation"]');
  const spokes = root.querySelectorAll('[data-motion="spoke"]');
  const nodes = root.querySelectorAll('[data-motion="node"]');
  const clusters = root.querySelectorAll('[data-motion="cluster"]');

  if (headerItems.length > 0) {
    staggerReveal(tl, headerItems, 0, { y: 22, stagger: 0.09 });
  }
  if (divider) {
    drawAxis(tl, divider, 'x', 0.14, 0.75);
  }
  if (filters) {
    staggerReveal(tl, filters, 0.2, { y: 12, duration: 0.55 });
  }
  if (constellation) {
    staggerReveal(tl, constellation, 0.25, { y: 20, duration: 0.72 });
  }
  if (spokes.length > 0) {
    tl.fromTo(
      spokes,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.45, stagger: 0.05 },
      0.42,
    );
  }
  if (nodes.length > 0) {
    tl.fromTo(
      nodes,
      { autoAlpha: 0, scale: 0.78, transformOrigin: 'center center' },
      { autoAlpha: 1, scale: 1, duration: 0.48, stagger: 0.06 },
      0.48,
    );
  }
  if (clusters.length > 0) {
    staggerReveal(tl, clusters, 0.3, { y: 18, stagger: 0.07, duration: 0.62 });
  }
}
