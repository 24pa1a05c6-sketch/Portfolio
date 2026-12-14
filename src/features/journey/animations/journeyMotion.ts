import {
  drawAxis,
  staggerReveal,
  type SectionTimelineContext,
} from '@/lib/animation/scrollMotion';

/**
 * Act 05 — Journey scroll choreography:
 * Header -> vertical timeline axis draw -> progressive milestone dots & cards.
 */
export function buildJourneyMotion({ tl, root }: SectionTimelineContext): void {
  const headerItems = root.querySelectorAll('[data-motion="header"]');
  const divider = root.querySelector('[data-motion="divider"]');
  const axis = root.querySelector('[data-motion="timeline-axis"]');
  const dots = root.querySelectorAll('[data-motion="milestone-dot"]');
  const cards = root.querySelectorAll('[data-motion="milestone-card"]');

  if (headerItems.length > 0) {
    staggerReveal(tl, headerItems, 0, { y: 22, stagger: 0.09 });
  }
  if (divider) {
    drawAxis(tl, divider, 'x', 0.14, 0.75);
  }
  if (axis) {
    drawAxis(tl, axis, 'y', 0.22, 0.95);
  }
  if (dots.length > 0) {
    tl.fromTo(
      dots,
      { autoAlpha: 0, scale: 0.5 },
      { autoAlpha: 1, scale: 1, duration: 0.45, stagger: 0.16 },
      0.28,
    );
  }
  if (cards.length > 0) {
    staggerReveal(tl, cards, 0.26, { y: 20, stagger: 0.16, duration: 0.7 });
  }
}
