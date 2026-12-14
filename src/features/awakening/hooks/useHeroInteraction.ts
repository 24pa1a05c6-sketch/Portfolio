import { useCallback, useEffect, useRef, useState } from 'react';

const INTRO_SEEN_KEY = 'jdds_awakening_seen';

export function useHeroInteraction(reducedMotion: boolean) {
  const pointerOffset = useRef({ x: 0, y: 0 });
  const [hasSeenIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [introComplete, setIntroComplete] = useState<boolean>(
    () => reducedMotion || hasSeenIntro,
  );

  const markIntroComplete = useCallback(() => {
    setIntroComplete(true);
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      pointerOffset.current.x = 0;
      pointerOffset.current.y = 0;
      setIntroComplete(true);
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -((event.clientY / window.innerHeight) * 2 - 1);
      pointerOffset.current.x = Math.max(-1, Math.min(1, nx));
      pointerOffset.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerOffset.current.x = 0;
      pointerOffset.current.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [reducedMotion]);

  return {
    pointerOffset,
    skipArrival: reducedMotion || hasSeenIntro,
    introComplete,
    markIntroComplete,
  };
}
