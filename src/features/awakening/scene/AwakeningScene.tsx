import type { MutableRefObject, ReactNode } from 'react';
import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import type { PerformanceProfile } from '@/lib/performance/deviceTier';
import { CentralGateway } from './CentralGateway';
import { EnvironmentArchitecture } from './EnvironmentArchitecture';
import { HeroCameraRig } from './HeroCameraRig';
import { ParticleField } from './ParticleField';
import { SceneLighting } from './SceneLighting';

interface SceneBoundaryState {
  hasError: boolean;
}

class AwakeningSceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  SceneBoundaryState
> {
  state: SceneBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Ensures R3F immediately invalidates/repaints whenever the scene becomes active again
 * or the container viewport resizes cleanly across breakpoints.
 */
function CanvasLifecycleBridge({ isSceneActive }: { isSceneActive: boolean }) {
  const { invalidate } = useThree();

  useEffect(() => {
    if (isSceneActive) {
      invalidate();
    }
  }, [isSceneActive, invalidate]);

  useEffect(() => {
    const onResize = () => invalidate();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [invalidate]);

  return null;
}

export interface AwakeningSceneProps {
  reducedMotion: boolean;
  isSceneActive: boolean;
  performance: PerformanceProfile;
  skipArrival: boolean;
  pointerOffset: MutableRefObject<{ x: number; y: number }>;
  fallback: ReactNode;
}

/**
 * Lazy-loaded WebGL world for Act 01 — Awakening.
 * Pauses continuous GPU rendering when scrolled off-screen, hidden in background tab,
 * or under reduced-motion preference, and recovers gracefully from context loss.
 */
export default function AwakeningScene({
  reducedMotion,
  isSceneActive,
  performance,
  skipArrival,
  pointerOffset,
  fallback,
}: AwakeningSceneProps) {
  const [contextLost, setContextLost] = useState(false);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  const handleCreated = useCallback(
    ({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
      canvasElRef.current = gl.domElement;
    },
    [],
  );

  useEffect(() => {
    const el = canvasElRef.current;
    if (!el) return;

    const handleLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => {
      setContextLost(false);
    };

    el.addEventListener('webglcontextlost', handleLost, false);
    el.addEventListener('webglcontextrestored', handleRestored, false);

    return () => {
      el.removeEventListener('webglcontextlost', handleLost, false);
      el.removeEventListener('webglcontextrestored', handleRestored, false);
    };
  }, [contextLost]);

  if (contextLost) {
    return <>{fallback}</>;
  }

  const { isCompactViewport } = performance;

  return (
    <AwakeningSceneErrorBoundary fallback={fallback}>
      <Canvas
        frameloop={isSceneActive && !reducedMotion ? 'always' : 'demand'}
        dpr={performance.dpr}
        style={{ width: '100%', height: '100%', display: 'block' }}
        camera={{
          position: [0, isCompactViewport ? 0.35 : 0.15, isCompactViewport ? 8.1 : 6.75],
          fov: isCompactViewport ? 48 : 44,
          near: 0.1,
          far: 45,
        }}
        gl={{
          antialias: performance.enableAntialias,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onCreated={handleCreated}
      >
        <Suspense fallback={null}>
          <CanvasLifecycleBridge isSceneActive={isSceneActive} />
          <SceneLighting
            isCompactViewport={isCompactViewport}
            enableSecondaryLight={performance.enableSecondaryLight}
          />
          <HeroCameraRig
            reducedMotion={reducedMotion}
            isCompactViewport={isCompactViewport}
            parallaxStrength={performance.parallaxStrength}
            skipArrival={skipArrival}
            pointerOffset={pointerOffset}
          />
          <CentralGateway
            reducedMotion={reducedMotion}
            isMobile={isCompactViewport}
            pointerOffset={pointerOffset}
          />
          <EnvironmentArchitecture
            reducedMotion={reducedMotion}
            isCompactViewport={isCompactViewport}
            monolithCount={performance.monolithCount}
            enableFloatingShards={performance.enableFloatingShards}
          />
          <ParticleField
            reducedMotion={reducedMotion}
            isCompactViewport={isCompactViewport}
            particleCount={performance.particleCount}
            maxDpr={performance.dpr[1]}
          />
        </Suspense>
      </Canvas>
    </AwakeningSceneErrorBoundary>
  );
}
