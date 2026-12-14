import type { MutableRefObject, ReactNode } from 'react';
import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import type { PerformanceProfile } from '@/lib/performance/deviceTier';
import { phase5Anim, usePortfolioStore } from './state/usePortfolioStore';
import { CourtyardCameraRig } from './scene/CourtyardCameraRig';
import { CourtyardScene } from './scene/CourtyardScene';
import { ParticleTree } from './scene/ParticleTree';
import { PostEffects } from './scene/PostEffects';
import { ThresholdScene } from './scene/ThresholdScene';

interface BoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; onError?: () => void; children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function ResizeInvalidator({ isPageVisible }: { isPageVisible: boolean }) {
  const { invalidate, scene } = useThree();

  useEffect(() => {
    if (isPageVisible) invalidate();
  }, [invalidate, isPageVisible]);

  // Global draw-call telemetry covering both Courtyard and Contact scenes
  useEffect(() => {
    const prevAfterRender = scene.onAfterRender;
    scene.onAfterRender = (renderer, scn, cam, geom, mat, grp) => {
      if (typeof prevAfterRender === 'function') {
        prevAfterRender(renderer, scn, cam, geom, mat, grp);
      }
      if (typeof document !== 'undefined') {
        const shell = document.getElementById('courtyard-shell');
        if (shell && renderer.info.render.calls >= 1) {
          shell.dataset.drawCalls = String(renderer.info.render.calls);
          shell.dataset.triangles = String(renderer.info.render.triangles);
        }
      }
    };
    return () => {
      scene.onAfterRender = prevAfterRender;
    };
  }, [scene]);

  useEffect(() => {
    let rafId = 0;
    let timerId = 0;
    const scheduleInvalidate = () => {
      invalidate();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        invalidate();
      });
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => invalidate(), 120);
    };

    window.addEventListener('resize', scheduleInvalidate, { passive: true });
    window.addEventListener('orientationchange', scheduleInvalidate, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', scheduleInvalidate);
      window.removeEventListener('orientationchange', scheduleInvalidate);
    };
  }, [invalidate]);

  return null;
}

export interface CourtyardCanvasProps {
  performance: PerformanceProfile;
  reducedMotion: boolean;
  isPageVisible: boolean;
  pointerOffset: MutableRefObject<{ x: number; y: number }>;
  hotspotRefs: MutableRefObject<(HTMLButtonElement | null)[]>;
  onEnterThreshold: () => void;
  onSelectProject: (index: number) => void;
  onPermanentContextLoss?: () => void;
  fallback: ReactNode;
}

/**
 * Single fixed lazy-loaded WebGL <Canvas> behind all HTML.
 */
export default function CourtyardCanvas({
  performance,
  reducedMotion,
  isPageVisible,
  pointerOffset,
  hotspotRefs,
  onEnterThreshold,
  onSelectProject,
  onPermanentContextLoss,
  fallback,
}: CourtyardCanvasProps) {
  const [contextLost, setContextLost] = useState(false);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const invalidateRef = useRef<(() => void) | null>(null);
  const permanentLossTimerRef = useRef<number>(0);

  const stage = usePortfolioStore((s) => s.stage);
  const courtyardVisible = usePortfolioStore((s) => s.courtyardVisible);
  const isDeepLinkEntry = usePortfolioStore((s) => s.isDeepLinkEntry);

  const handleCreated = useCallback(
    ({
      gl,
      invalidate,
    }: {
      gl: { domElement: HTMLCanvasElement };
      invalidate: () => void;
    }) => {
      setCanvasEl(gl.domElement);
      invalidateRef.current = invalidate;
      invalidate();
    },
    [],
  );

  // Bind webglcontextlost/webglcontextrestored once canvas element is created, escalating permanent loss
  useEffect(() => {
    if (!canvasEl) return;

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
      window.clearTimeout(permanentLossTimerRef.current);
      permanentLossTimerRef.current = window.setTimeout(() => {
        onPermanentContextLoss?.();
      }, 2500);
    };
    const onRestored = () => {
      window.clearTimeout(permanentLossTimerRef.current);
      setContextLost(false);
      window.requestAnimationFrame(() => invalidateRef.current?.());
    };

    canvasEl.addEventListener('webglcontextlost', onLost, false);
    canvasEl.addEventListener('webglcontextrestored', onRestored, false);
    return () => {
      window.clearTimeout(permanentLossTimerRef.current);
      canvasEl.removeEventListener('webglcontextlost', onLost);
      canvasEl.removeEventListener('webglcontextrestored', onRestored);
    };
  }, [canvasEl, onPermanentContextLoss]);

  const cappedDpr: [number, number] = [
    performance.dpr[0],
    performance.tier === 'low' ? 1.25 : Math.min(1.75, performance.dpr[1]),
  ];

  const frameloop: 'always' | 'demand' =
    isPageVisible && !reducedMotion ? 'always' : 'demand';

  const shouldMountThreshold =
    !isDeepLinkEntry &&
    (stage === 'loading' || stage === 'threshold' || (stage === 'bursting' && !courtyardVisible));

  // Unmount ParticleTree when returning outside Contact so GPU buffers & textures are disposed immediately
  const shouldMountContact =
    stage === 'contact' || stage === 'flying' || phase5Anim.contactMix > 0.01;

  return (
    <CanvasErrorBoundary fallback={fallback} onError={onPermanentContextLoss}>
      <div className="fixed inset-0 z-0 h-dvh w-dvw" aria-hidden="true">
        <Canvas
          dpr={cappedDpr}
          frameloop={frameloop}
          camera={{ position: [0, 1.12, 4.35], fov: 50, near: 0.12, far: 120 }}
          gl={{
            antialias: false,
            alpha: false,
            powerPreference: 'high-performance',
          }}
          onCreated={handleCreated}
        >
          <ResizeInvalidator isPageVisible={isPageVisible} />

          <Suspense fallback={null}>
            <CourtyardCameraRig
              isCompactViewport={performance.isCompactViewport}
              reducedMotion={reducedMotion}
              pointerOffset={pointerOffset}
            />

            {shouldMountThreshold ? (
              <ThresholdScene
                isCompactViewport={performance.isCompactViewport}
                reflectorResolution={performance.reflectorResolution}
                reducedMotion={reducedMotion}
                onEnter={onEnterThreshold}
              />
            ) : null}

            <group visible={courtyardVisible}>
              <CourtyardScene
                isCompactViewport={performance.isCompactViewport}
                particleScale={performance.particleScale}
                reflectorResolution={performance.reflectorResolution}
                reducedMotion={reducedMotion}
                hotspotRefs={hotspotRefs}
                onSelectProject={onSelectProject}
              />
            </group>

            {shouldMountContact ? (
              <ParticleTree
                isCompactViewport={performance.isCompactViewport}
                particleScale={performance.particleScale}
                reducedMotion={reducedMotion}
              />
            ) : null}

            <PostEffects
              isCompactViewport={performance.isCompactViewport}
              reducedMotion={reducedMotion}
              enableChromaticAberration={performance.enableChromaticAberration}
              enableNoise={performance.enableNoise}
            />
          </Suspense>
        </Canvas>
        {contextLost ? (
          <div className="fixed inset-0 z-40">{fallback}</div>
        ) : null}
      </div>
    </CanvasErrorBoundary>
  );
}
