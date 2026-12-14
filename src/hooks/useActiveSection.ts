import { useEffect, useState } from 'react';
import type { ActId } from '@/types/navigation';

/**
 * Tracks the currently active Act deterministically using a viewport focus line
 * (35% from top of viewport), ensuring accurate highlighting even for tall
 * multi-project sections like #works as well as compact closing sections.
 */
export function useActiveSection(
  sectionIds: readonly ActId[],
  fallback: ActId = 'awakening',
): ActId {
  const [activeId, setActiveId] = useState<ActId>(fallback);

  useEffect(() => {
    let rafId = 0;

    const computeActive = () => {
      rafId = 0;
      if (window.scrollY < 48) {
        setActiveId(sectionIds[0]);
        return;
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      const focusLineY = window.innerHeight * 0.36;
      let current: ActId = sectionIds[0];

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= focusLineY) {
          current = id;
        }
      }

      setActiveId(current);
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [sectionIds]);

  return activeId;
}
