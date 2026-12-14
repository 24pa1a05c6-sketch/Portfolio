import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';

interface ValidationArtifactProps {
  reducedMotion: boolean;
}

const RING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float wave = 0.55 + 0.45 * sin(vUv.x * 12.56637 + uTime * 1.1);
    float alpha = 0.22 + 0.35 * wave;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/**
 * Phase 1 lightweight technical validation artifact:
 * validates Three.js custom geometry, BufferGeometry particle field,
 * and custom GLSL ShaderMaterial pipeline.
 */
export function ValidationArtifact({ reducedMotion }: ValidationArtifactProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(colors.accent.glow) },
        },
        vertexShader: RING_VERTEX_SHADER,
        fragmentShader: RING_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const particlePositions = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 2.1 + ((i * 37) % 100) * 0.032;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.65;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    shaderMaterial.uniforms.uTime.value = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.1;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.18;
      coreRef.current.rotation.x += delta * 0.07;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y -= delta * 0.035;
    }
  });

  return (
    <group>
      <group ref={groupRef}>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial
            color="#0f1522"
            metalness={0.85}
            roughness={0.28}
            wireframe
            emissive={colors.accent.deep}
            emissiveIntensity={0.45}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2.6, 0.25, 0]} material={shaderMaterial}>
          <torusGeometry args={[1.65, 0.008, 12, 96]} />
        </mesh>
      </group>

      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.025}
          color={colors.accent.glow}
          transparent
          opacity={0.55}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
