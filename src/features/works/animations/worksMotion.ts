import {
  directionalReveal,
  drawAxis,
  staggerReveal,
  type SectionTimelineContext,
} from '@/lib/animation/scrollMotion';

/**
 * Act 03 — Works section header choreography.
 */
export function buildWorksHeaderMotion({ tl, root }: SectionTimelineContext): void {
  const headerItems = root.querySelectorAll('[data-motion="header"]');
  const divider = root.querySelector('[data-motion="divider"]');

  if (headerItems.length > 0) {
    staggerReveal(tl, headerItems, 0, { y: 22, stagger: 0.09 });
  }
  if (divider) {
    drawAxis(tl, divider, 'x', 0.16, 0.8);
  }
}

/**
 * Per-project showcase choreography with alternating directional preview depth.
 */
export function buildProjectShowcaseMotion(
  { tl, root }: SectionTimelineContext,
  options: { featured: boolean; reverseColumns: boolean; compactViewport: boolean },
): void {
  const accentLine = root.querySelector('[data-motion="accent-line"]');
  const meta = root.querySelector('[data-motion="meta"]');
  const title = root.querySelector('[data-motion="title"]');
  const desc = root.querySelector('[data-motion="desc"]');
  const highlights = root.querySelectorAll('[data-motion="highlight"]');
  const footer = root.querySelectorAll('[data-motion="footer"]');
  const visual = root.querySelector('[data-motion="visual"]');

  if (accentLine) {
    drawAxis(tl, accentLine, 'x', 0, options.featured ? 0.9 : 0.7);
  }
  if (meta) {
    staggerReveal(tl, meta, 0.06, { y: 12, duration: 0.5 });
  }
  if (title) {
    staggerReveal(tl, title, 0.14, { y: 20, duration: 0.7 });
  }
  if (desc) {
    staggerReveal(tl, desc, 0.22, { y: 16, duration: 0.65 });
  }
  if (highlights.length > 0) {
    staggerReveal(tl, highlights, 0.28, { y: 10, stagger: 0.04, duration: 0.5 });
  }
  if (footer.length > 0) {
    staggerReveal(tl, footer, 0.36, { y: 12, stagger: 0.06, duration: 0.55 });
  }
  if (visual) {
    // Use vertical depth on mobile/featured to prevent horizontal overflow; alternate X on desktop
    const xOffset =
      options.compactViewport || options.featured
        ? 0
        : options.reverseColumns
          ? -24
          : 24;
    const yOffset = options.featured ? 26 : 18;

    directionalReveal(tl, visual, 0.18, {
      x: xOffset,
      y: yOffset,
      duration: options.featured ? 0.88 : 0.76,
    });
  }
}
