import {
  drawAxis,
  staggerReveal,
  type SectionTimelineContext,
} from '@/lib/animation/scrollMotion';

/**
 * Act 02 — Identity scroll choreography:
 * Editorial header -> divider draw -> intro & philosophy quote -> academic dossier -> Cognitive Triad sequence.
 */
export function buildIdentityMotion({ tl, root }: SectionTimelineContext): void {
  const headerItems = root.querySelectorAll('[data-motion="header"]');
  const divider = root.querySelector('[data-motion="divider"]');
  const intro = root.querySelector('[data-motion="intro"]');
  const quoteBar = root.querySelector('[data-motion="quote-bar"]');
  const quoteText = root.querySelector('[data-motion="quote-text"]');
  const dossierItems = root.querySelectorAll('[data-motion="dossier"]');
  const triadPanel = root.querySelector('[data-motion="triad-panel"]');
  const triadSpokes = root.querySelectorAll('[data-motion="triad-spoke"]');
  const triadNodes = root.querySelectorAll('[data-motion="triad-node"]');

  if (headerItems.length > 0) {
    staggerReveal(tl, headerItems, 0, { y: 22, stagger: 0.1 });
  }
  if (divider) {
    drawAxis(tl, divider, 'x', 0.14, 0.75);
  }
  if (intro) {
    staggerReveal(tl, intro, 0.2, { y: 18, duration: 0.72 });
  }
  if (quoteBar) {
    drawAxis(tl, quoteBar, 'y', 0.3, 0.65);
  }
  if (quoteText) {
    staggerReveal(tl, quoteText, 0.34, { y: 16, duration: 0.72 });
  }
  if (dossierItems.length > 0) {
    staggerReveal(tl, dossierItems, 0.42, { y: 16, stagger: 0.08 });
  }
  if (triadPanel) {
    staggerReveal(tl, triadPanel, 0.25, { y: 24, duration: 0.78 });
  }
  if (triadSpokes.length > 0) {
    tl.fromTo(
      triadSpokes,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.45, stagger: 0.08 },
      0.48,
    );
  }
  if (triadNodes.length > 0) {
    tl.fromTo(
      triadNodes,
      { autoAlpha: 0, scale: 0.82, transformOrigin: 'center center' },
      { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.1 },
      0.56,
    );
  }
}
