import type Lenis from 'lenis';

let activeLenis: Lenis | null = null;

/**
 * Registers the active Lenis smooth-scroll instance so navigation actions
 * remain synchronized with GSAP ScrollTrigger without competing scroll loops.
 */
export function registerLenisInstance(instance: Lenis | null): void {
  activeLenis = instance;
}

/**
 * Smoothly scrolls to a target element via Lenis when active,
 * falling back to native scrollIntoView under reduced motion.
 */
export function scrollToTargetElement(
  target: HTMLElement,
  reducedMotion: boolean,
): void {
  if (!reducedMotion && activeLenis) {
    activeLenis.scrollTo(target, {
      offset: 0,
      duration: 1.15,
    });
    return;
  }

  target.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}
