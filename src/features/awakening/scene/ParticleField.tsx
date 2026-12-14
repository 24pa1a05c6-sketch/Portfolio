import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';

interface ParticleFieldProps {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  particleCount: number;
  maxDpr: number;
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aPhase) * 0.12;
    pos.x += cos(uTime * 0.22 + aPhase) * 0.06;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = aScale * uPixelRatio * (52.0 / dist);
    vAlpha = smoothstep(18.0, 2.5, dist) * (0.45 + 0.35 * sin(uTime * 0.6 + aPhase));
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float softEdge = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(uColor, softEdge * vAlpha * 0.72);
  }
`;

/**
 * Fine atmospheric particle field rendered in a single GPU draw call
 * with adaptive count and DPR scaling.
 */
export function ParticleField({
  reducedMotion,
  isCompactViewport,
  particleCount,
  maxDpr,
}: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, scales, phases } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const scl = new Float32Array(particleCount);
    const phs = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      const rx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1;
      const rz = ((Math.sin(i * 39.425) * 18423.9123) % 1 + 1) % 1;

      pos[i * 3] = (rx - 0.5) * (isCompactViewport ? 9 : 15);
      pos[i * 3 + 1] = (ry - 0.45) * 6.5;
      pos[i * 3 + 2] = -rz * 12 + 2.5;

      scl[i] = 0.6 + (i % 5) * 0.25;
      phs[i] = i * 0.47;
    }

    return { positions: pos, scales: scl, phases: phs };
  }, [particleCount, isCompactViewport]);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: {
            value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, maxDpr) : 1,
          },
          uColor: { value: new THREE.Color(colors.accent.glow) },
        },
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [maxDpr],
  );

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    shaderMaterial.uniforms.uTime.value = state.clock.elapsedTime;
    if (pointsRef.current) {
      pointsRef.current.rotation.y += Math.min(delta, 0.05) * 0.012;
    }
  });

  return (
    <points ref={pointsRef} material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
    </points>
  );
}
