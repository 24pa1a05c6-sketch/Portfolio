import type { ReactNode } from 'react';
import { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { cn } from '@/lib/utils/cn';
import { CameraRigFoundation } from './CameraRigFoundation';
import { LightingFoundation } from './LightingFoundation';
import { ValidationArtifact } from './ValidationArtifact';

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface SceneCanvasProps {
  children?: ReactNode;
  className?: string;
}

function WebGLFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center bg-[#05070b]"
    >
      <div className="h-48 w-48 rounded-full border border-[#3b82f6]/25 bg-radial from-[#3b82f6]/15 to-transparent blur-sm" />
    </div>
  );
}

/**
 * Reusable R3F Canvas foundation with adaptive DPR, WebGL capability check,
 * error boundary, and graceful reduced-motion handling.
 */
export function SceneCanvas({ children, className }: SceneCanvasProps) {
  const webglSupported = useWebGLSupport();
  const reducedMotion = useReducedMotion();

  if (!webglSupported) {
    return (
      <div className={cn('relative h-full w-full overflow-hidden', className)}>
        <WebGLFallback />
      </div>
    );
  }

  return (
    <div className={cn('relative h-full w-full overflow-hidden', className)}>
      <SceneErrorBoundary fallback={<WebGLFallback />}>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.15, 5.4], fov: 45, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
          }}
        >
          <Suspense fallback={null}>
            <LightingFoundation />
            <CameraRigFoundation reducedMotion={reducedMotion} />
            {children ?? <ValidationArtifact reducedMotion={reducedMotion} />}
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
