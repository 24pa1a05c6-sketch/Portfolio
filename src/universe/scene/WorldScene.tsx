import type { MutableRefObject, ReactNode } from 'react';
import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import type { ProjectId } from '@/features/works/data/projects';
import type { PerformanceProfile } from '@/lib/performance/deviceTier';
import type { DestinationId, UniverseMode } from '../types';
import { CameraController } from './CameraController';
import { CorridorArchitecture } from './CorridorArchitecture';
import { DestinationStructures } from './DestinationStructures';
import { WorldLighting } from './WorldLighting';
import { WorldParticles } from './WorldParticles';

interface SceneBoundaryState {
  hasError: boolean;
}

class WorldSceneErrorBoundary extends Component<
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

function CanvasLifecycleBridge({
  isSceneActive,
  invalidateToken,
}: {
  isSceneActive: boolean;
  invalidateToken: string;
}) {
  const { invalidate } = useThree();

  useEffect(() => {
    if (isSceneActive) {
      invalidate();
    }
  }, [invalidate, invalidateToken, isSceneActive]);

  useEffect(() => {
    const onResize = () => invalidate();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [invalidate]);

  return null;
}

export interface WorldSceneProps {
  mode: UniverseMode;
  activeDestination: DestinationId;
  activeProject: ProjectId | null;
  focusedProject: ProjectId;
  introComplete: boolean;
  isPageVisible: boolean;
  reducedMotion: boolean;
  performance: PerformanceProfile;
  pointerOffset: MutableRefObject<{ x: number; y: number }>;
  onHoverProject: (projectId: ProjectId) => void;
  onOpenProject: (projectId: ProjectId) => void;
  projectWorldScene?: ReactNode;
  fallback: ReactNode;
}

/**
 * Single persistent lazy-loaded WebGL Universe Canvas.
 * Hosts the connected architectural corridor (Destinations 01–05 + Opening)
 * AND swaps cleanly into lazy-loaded 3D Project Worlds when mode === 'project' without creating extra WebGL contexts.
 */
export default function WorldScene({
  mode,
  activeDestination,
  activeProject,
  focusedProject,
  introComplete,
  isPageVisible,
  reducedMotion,
  performance,
  pointerOffset,
  onHoverProject,
  onOpenProject,
  projectWorldScene,
  fallback,
}: WorldSceneProps) {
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
      el.removeEventListener('webglcontextlost', handleLost);
      el.removeEventListener('webglcontextrestored', handleRestored);
    };
  }, []);

  if (contextLost) {
    return <>{fallback}</>;
  }

  const frameloopMode: 'always' | 'demand' =
    isPageVisible && !reducedMotion ? 'always' : 'demand';

  return (
    <WorldSceneErrorBoundary fallback={fallback}>
      <div className="fixed inset-0 z-0 h-full w-full" aria-hidden="true">
        <Canvas
          dpr={performance.dpr}
          frameloop={frameloopMode}
          camera={{ position: [0, 5.4, 62], fov: 44, near: 0.2, far: 260 }}
          gl={{
            antialias: performance.enableAntialias,
            alpha: false,
            powerPreference: 'high-performance',
          }}
          onCreated={handleCreated}
        >
          <CanvasLifecycleBridge
            isSceneActive={isPageVisible}
            invalidateToken={`${mode}:${activeDestination}:${activeProject ?? ''}:${focusedProject}`}
          />

          <Suspense fallback={null}>
            {mode === 'project' && projectWorldScene ? (
              projectWorldScene
            ) : (
              <>
                <WorldLighting
                  mode={mode}
                  activeDestination={activeDestination}
                  isCompactViewport={performance.isCompactViewport}
                  enableSecondaryLight={performance.enableSecondaryLight}
                />

                <CameraController
                  mode={mode}
                  activeDestination={activeDestination}
                  focusedProject={focusedProject}
                  introComplete={introComplete}
                  isCompactViewport={performance.isCompactViewport}
                  reducedMotion={reducedMotion}
                  parallaxStrength={performance.parallaxStrength}
                  pointerOffset={pointerOffset}
                />

                <WorldParticles
                  reducedMotion={reducedMotion}
                  isCompactViewport={performance.isCompactViewport}
                  particleCount={performance.particleCount}
                  maxDpr={performance.dpr[1]}
                />

                <CorridorArchitecture
                  mode={mode}
                  reducedMotion={reducedMotion}
                  isCompactViewport={performance.isCompactViewport}
                  enableLightShafts={performance.tier !== 'low'}
                />

                <DestinationStructures
                  activeDestination={activeDestination}
                  focusedProject={focusedProject}
                  reducedMotion={reducedMotion}
                  onHoverProject={onHoverProject}
                  onOpenProject={onOpenProject}
                />
              </>
            )}
          </Suspense>
        </Canvas>
      </div>
    </WorldSceneErrorBoundary>
  );
}
