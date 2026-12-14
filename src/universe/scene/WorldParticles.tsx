import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';

interface WorldParticlesProps {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  particleCount: number;
  maxDpr: number;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.3 + aPhase) * 0.24;
    pos.x += cos(uTime * 0.18 + aPhase) * 0.14;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = aScale * uPixelRatio * (68.0 / dist);
    vAlpha = smoothstep(70.0, 4.0, dist) * (0.4 + 0.38 * sin(uTime * 0.55 + aPhase));
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(uColor, soft * vAlpha * 0.72);
  }
`;

/**
 * Single draw-call atmospheric particle field distributed down the full corridor span (+62 to -165).
 */
export function WorldParticles({
  reducedMotion,
  isCompactViewport,
  particleCount,
  maxDpr,
}: WorldParticlesProps) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const { positions, scales, phases } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const scl = new Float32Array(particleCount);
    const phs = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      const rx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1;
      const rz = ((Math.sin(i * 39.425) * 18423.9123) % 1 + 1) % 1;

      pos[i * 3] = (rx - 0.5) * (isCompactViewport ? 22 : 34);
      pos[i * 3 + 1] = 0.4 + ry * 12.5;
      pos[i * 3 + 2] = 62 - rz * 227;

      scl[i] = 0.75 + (i % 5) * 0.28;
      phs[i] = i * 0.53;
    }

    return { positions: pos, scales: scl, phases: phs };
  }, [particleCount, isCompactViewport]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: {
          value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, maxDpr) : 1,
        },
        uColor: { value: new THREE.Color(colors.accent.glow) },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [maxDpr]);

  useEffect(() => {
    matRef.current = material;
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (reducedMotion || !matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
      <primitive object={material} attach="material" />
    </points>
  );
}
