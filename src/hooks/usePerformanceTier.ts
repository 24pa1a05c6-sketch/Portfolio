import { useEffect, useMemo, useState } from 'react';
import {
  buildPerformanceProfile,
  resolvePerformanceTier,
  type PerformanceProfile,
} from '@/lib/performance/deviceTier';

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

export function usePerformanceTier(
  reducedMotion: boolean,
  webglSupported: boolean,
): PerformanceProfile {
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1280, h: 800 },
  );
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(pointer: coarse)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const handleResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setViewport({ w: window.innerWidth, h: window.innerHeight });
      });
    };

    const mq = window.matchMedia ? window.matchMedia('(pointer: coarse)') : null;
    const syncPointer = () => {
      if (mq) setIsCoarsePointer(mq.matches);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    mq?.addEventListener('change', syncPointer);
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      mq?.removeEventListener('change', syncPointer);
    };
  }, []);

  return useMemo(() => {
    const nav =
      typeof navigator !== 'undefined' ? (navigator as NavigatorWithMemory) : undefined;
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1;
    const isPortrait = viewport.w < viewport.h;
    const isMobile = isCoarsePointer || viewport.w < 768;
    const tier = resolvePerformanceTier({
      viewportWidth: viewport.w,
      viewportHeight: viewport.h,
      devicePixelRatio: dpr,
      hardwareConcurrency: nav?.hardwareConcurrency,
      deviceMemory: nav?.deviceMemory,
      isCoarsePointer,
      reducedMotion,
      webglSupported,
    });
    return buildPerformanceProfile(tier, viewport.w, isMobile, isPortrait);
  }, [viewport.w, viewport.h, isCoarsePointer, reducedMotion, webglSupported]);
}
