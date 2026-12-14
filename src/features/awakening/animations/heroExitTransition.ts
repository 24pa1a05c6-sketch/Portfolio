import { ensureGsapRegistered, gsap } from '@/lib/animation/gsapConfig';

interface HeroExitOptions {
  root: HTMLElement;
  reducedMotion: boolean;
  enableBlur: boolean;
}

/**
 * Scroll-linked exit transition for Act 01 — Awakening.
 * Uses GPU-only opacity + transform on balanced/low tiers, adding subtle defocus on high tier.
 */
export function createHeroExitTransition({
  root,
  reducedMotion,
  enableBlur,
}: HeroExitOptions): () => void {
  ensureGsapRegistered();

  const ctx = gsap.context(() => {
    const foreground = root.querySelector('[data-hero-foreground]');
    if (!foreground) return;

    if (reducedMotion) {
      gsap.set(foreground, { opacity: 1, y: 0, clearProps: 'filter' });
      return;
    }

    gsap.fromTo(
      foreground,
      enableBlur ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 1, y: 0 },
      {
        opacity: 0.14,
        y: -36,
        ...(enableBlur ? { filter: 'blur(4px)' } : {}),
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      },
    );
  }, root);

  return () => {
    ctx.revert();
  };
}
