/**
 * JASWANTH DIGITAL DESIGN SYSTEM (JDDS) — Motion Language Tokens
 * Deliberate, restrained exponential easing and cinematic pacing.
 */
export const motion = {
  duration: {
    instant: 0.16,
    fast: 0.28,
    base: 0.52,
    cinematic: 0.85,
    atmospheric: 1.35,
  },
  ease: {
    expoOut: [0.16, 1, 0.3, 1] as const,
    cinematic: [0.22, 1, 0.36, 1] as const,
    subtle: [0.4, 0, 0.2, 1] as const,
    gsapExpo: 'expo.out',
    gsapPower: 'power3.out',
    gsapInOut: 'power2.inOut',
  },
  stagger: {
    tight: 0.05,
    default: 0.09,
    editorial: 0.14,
  },
  distance: {
    revealY: 22,
    microY: 8,
  },
} as const;

export type JDDSMotion = typeof motion;
