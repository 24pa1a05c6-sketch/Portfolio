import { ensureGsapRegistered, gsap } from '@/lib/animation/gsapConfig';

interface IntroTimelineOptions {
  root: HTMLElement;
  skipAnimation: boolean;
  onComplete: () => void;
}

/**
 * Choreographs the 6-stage cinematic introduction for Act 01 — Awakening.
 * Keeps primary headline & bio painted for fast LCP while animating subtle depth and secondary reveals.
 */
export function createIntroTimeline({
  root,
  skipAnimation,
  onComplete,
}: IntroTimelineOptions): () => void {
  ensureGsapRegistered();

  const ctx = gsap.context(() => {
    const curtain = root.querySelector('[data-intro="curtain"]');
    const revealTargets = root.querySelectorAll('[data-intro-item]');

    if (skipAnimation) {
      if (curtain) gsap.set(curtain, { autoAlpha: 0 });
      gsap.set(revealTargets, { autoAlpha: 1, y: 0 });
      onComplete();
      return;
    }

    // Keep primary headline & bio immediately visible for LCP; animate subtle transform & supporting elements
    const lcpTargets = root.querySelectorAll(
      '[data-intro="headline-primary"], [data-intro="bio"]',
    );
    const secondaryTargets = root.querySelectorAll(
      '[data-intro="eyebrow"], [data-intro="brand"], [data-intro="headline-secondary"], [data-intro="actions"], [data-intro="meta"], [data-intro="scroll"]',
    );

    gsap.set(lcpTargets, { autoAlpha: 1, y: 12 });
    gsap.set(secondaryTargets, { autoAlpha: 0, y: 14 });

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete,
    });

    if (curtain) {
      tl.fromTo(
        curtain,
        { autoAlpha: 0.45 },
        { autoAlpha: 0, duration: 0.65, ease: 'power2.out' },
        0,
      );
    }

    tl.to('[data-intro="eyebrow"]', { autoAlpha: 1, y: 0, duration: 0.45 }, 0.08)
      .to('[data-intro="brand"]', { autoAlpha: 1, y: 0, duration: 0.5 }, 0.14)
      .to('[data-intro="headline-primary"]', { y: 0, duration: 0.6 }, 0.12)
      .to('[data-intro="headline-secondary"]', { autoAlpha: 1, y: 0, duration: 0.6 }, 0.22)
      .to('[data-intro="bio"]', { y: 0, duration: 0.55 }, 0.26)
      .to('[data-intro="actions"]', { autoAlpha: 1, y: 0, duration: 0.5 }, 0.36)
      .to('[data-intro="meta"]', { autoAlpha: 1, y: 0, duration: 0.45 }, 0.42)
      .to('[data-intro="scroll"]', { autoAlpha: 1, y: 0, duration: 0.45 }, 0.48);
  }, root);

  return () => {
    ctx.revert();
  };
}
