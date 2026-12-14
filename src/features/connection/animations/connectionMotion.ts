import {
  drawAxis,
  staggerReveal,
  type SectionTimelineContext,
} from '@/lib/animation/scrollMotion';

/**
 * Act 06 — Connection scroll choreography:
 * Header -> closing editorial statement -> contact CTAs & channel rows -> footer arrival.
 */
export function buildConnectionMotion({ tl, root }: SectionTimelineContext): void {
  const headerItems = root.querySelectorAll('[data-motion="header"]');
  const divider = root.querySelector('[data-motion="divider"]');
  const panel = root.querySelector('[data-motion="connection-panel"]');
  const closingCopy = root.querySelectorAll('[data-motion="closing-item"]');
  const channels = root.querySelectorAll('[data-motion="channel"]');
  const footer = root.querySelector('[data-motion="footer-bar"]');

  if (headerItems.length > 0) {
    staggerReveal(tl, headerItems, 0, { y: 22, stagger: 0.09 });
  }
  if (divider) {
    drawAxis(tl, divider, 'x', 0.14, 0.75);
  }
  if (panel) {
    staggerReveal(tl, panel, 0.18, { y: 22, duration: 0.76 });
  }
  if (closingCopy.length > 0) {
    staggerReveal(tl, closingCopy, 0.28, { y: 16, stagger: 0.09, duration: 0.68 });
  }
  if (channels.length > 0) {
    staggerReveal(tl, channels, 0.36, { y: 12, stagger: 0.07, duration: 0.55 });
  }
  if (footer) {
    staggerReveal(tl, footer, 0.48, { y: 12, duration: 0.55 });
  }
}
