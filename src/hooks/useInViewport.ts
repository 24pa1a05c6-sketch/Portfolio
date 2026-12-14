import { useEffect, useState, type RefObject } from 'react';

/**
 * Observes whether a landmark element is currently intersecting the viewport.
 */
export function useInViewport(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '120px 0px',
): boolean {
  const [inView, setInView] = useState<boolean>(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setInView(entries[0].isIntersecting);
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
