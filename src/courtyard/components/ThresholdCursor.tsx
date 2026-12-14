import { useEffect, useState } from 'react';
import { usePortfolioStore } from '../state/usePortfolioStore';

/**
 * Monochrome precision reticle cursor across Threshold and Courtyard stages:
 * 22px thin ring + centered dot, damped in rAF, growing cleanly to 44px
 * over the Threshold cube or any Courtyard project object / hotspot button.
 */
export function ThresholdCursor() {
  const stage = usePortfolioStore((s) => s.stage);
  const cubeHovered = usePortfolioStore((s) => s.cubeHovered);
  const hoveredProject = usePortfolioStore((s) => s.hoveredProject);

  const [finePointer, setFinePointer] = useState(false);
  const [visible, setVisible] = useState(false);

  const activeStage =
    stage === 'loading' ||
    stage === 'threshold' ||
    stage === 'courtyard' ||
    stage === 'project' ||
    stage === 'about' ||
    stage === 'contact';

  const expanded =
    ((stage === 'loading' || stage === 'threshold') && cubeHovered) ||
    (stage === 'courtyard' && hoveredProject !== null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!finePointer || !activeStage) return;

    const ringEl = document.getElementById('threshold-cursor-ring');
    const dotEl = document.getElementById('threshold-cursor-dot');
    if (!ringEl || !dotEl) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { x: target.x, y: target.y };
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);
    };

    const tick = () => {
      current.x += (target.x - current.x) * 0.18;
      current.y += (target.y - current.y) * 0.18;

      ringEl.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
      dotEl.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [activeStage, finePointer]);

  if (!finePointer || !activeStage) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div
        id="threshold-cursor-ring"
        className="fixed left-0 top-0 rounded-full border transition-[width,height,border-color] duration-300 ease-out will-change-transform"
        style={{
          width: expanded ? '44px' : '22px',
          height: expanded ? '44px' : '22px',
          borderColor: expanded ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.58)',
        }}
      />
      <div
        id="threshold-cursor-dot"
        className="fixed left-0 top-0 h-[3px] w-[3px] rounded-full bg-white will-change-transform"
      />
    </div>
  );
}
