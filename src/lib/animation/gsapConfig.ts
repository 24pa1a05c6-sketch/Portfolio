import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let isRegistered = false;

/**
 * Registers GSAP plugins once on the client and sets JDDS default easing.
 */
export function ensureGsapRegistered(): void {
  if (isRegistered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({
    ease: 'power3.out',
    duration: 0.75,
  });
  isRegistered = true;
}

export { gsap, ScrollTrigger };
