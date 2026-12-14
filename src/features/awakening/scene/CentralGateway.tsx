import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';

interface CentralGatewayProps {
  reducedMotion: boolean;
  isMobile: boolean;
  pointerOffset: React.MutableRefObject<{ x: number; y: number }>;
}

const PORTAL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uCoreColor;
  uniform vec3 uGlowColor;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered) * 2.0;

    // Soft abyssal horizon falloff inside the gateway aperture
    float radial = smoothstep(1.0, 0.08, dist);
    float innerRim = exp(-pow((dist - 0.72) * 5.2, 2.0));
    float pulse = 0.88 + 0.12 * sin(uTime * 0.75 - dist * 3.0);

    // Subtle vertical light column emerging from within the portal
    float verticalBeam = exp(-pow(centered.x * 4.5, 2.0)) * smoothstep(0.95, 0.0, abs(centered.y));

    vec3 col = mix(uDeepColor, uCoreColor, radial * 0.65);
    col += uGlowColor * (innerRim * 0.42 + verticalBeam * 0.28) * pulse;

    float alpha = clamp(radial * 0.72 + innerRim * 0.32, 0.0, 0.88) * smoothstep(1.02, 0.82, dist);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * The Central Gateway — Signature monumental portal for JASWANTH®.
 * Multi-layered dark graphite piers, brushed metal framing, satin silver aperture rings,
 * and a controlled GLSL atmospheric horizon core.
 */
export function CentralGateway({
  reducedMotion,
  isMobile,
  pointerOffset,
}: CentralGatewayProps) {
  const gatewayGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreOctagonRef = useRef<THREE.Mesh>(null);

  // Shared materials to minimize GPU state switches and draw-call overhead
  const materials = useMemo(() => {
    const graphiteMat = new THREE.MeshStandardMaterial({
      color: '#111827',
      metalness: 0.35,
      roughness: 0.65,
    });

    const brushedMetalMat = new THREE.MeshStandardMaterial({
      color: '#232f45',
      metalness: 0.84,
      roughness: 0.3,
    });

    const satinSilverMat = new THREE.MeshStandardMaterial({
      color: '#8f9fb5',
      metalness: 0.72,
      roughness: 0.26,
    });

    const electricRimMat = new THREE.MeshStandardMaterial({
      color: '#1e3a8a',
      metalness: 0.4,
      roughness: 0.3,
      emissive: colors.accent.electric,
      emissiveIntensity: 0.95,
    });

    const portalShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color('#05070b') },
        uCoreColor: { value: new THREE.Color(colors.accent.deep) },
        uGlowColor: { value: new THREE.Color(colors.accent.glow) },
      },
      vertexShader: PORTAL_VERTEX_SHADER,
      fragmentShader: PORTAL_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    return {
      graphiteMat,
      brushedMetalMat,
      satinSilverMat,
      electricRimMat,
      portalShaderMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((mat) => mat.dispose());
    };
  }, [materials]);

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    materials.portalShaderMat.uniforms.uTime.value = reducedMotion ? 0 : elapsed;

    if (!reducedMotion) {
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z += delta * 0.045;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.z -= delta * 0.075;
      }
      if (coreOctagonRef.current) {
        coreOctagonRef.current.rotation.z += delta * 0.03;
      }

      if (gatewayGroupRef.current) {
        const targetRotY = (isMobile ? 0 : -0.14) + pointerOffset.current.x * 0.06;
        const targetRotX = pointerOffset.current.y * 0.035;
        gatewayGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          gatewayGroupRef.current.rotation.y,
          targetRotY,
          1 - Math.exp(-3 * delta),
        );
        gatewayGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          gatewayGroupRef.current.rotation.x,
          targetRotX,
          1 - Math.exp(-3 * delta),
        );
      }
    }
  });

  const position: [number, number, number] = isMobile ? [0, 1.75, -1.9] : [1.75, 0.1, -0.8];
  const scale = isMobile ? 0.62 : 1;

  return (
    <group ref={gatewayGroupRef} position={position} scale={scale}>
      {/* Left & Right Monumental Graphite Piers */}
      <mesh position={[-1.95, -0.05, 0]} material={materials.graphiteMat}>
        <boxGeometry args={[0.52, 4.1, 0.78]} />
      </mesh>
      <mesh position={[1.95, -0.05, 0]} material={materials.graphiteMat}>
        <boxGeometry args={[0.52, 4.1, 0.78]} />
      </mesh>

      {/* Recessed Brushed Metal Inner Flanges */}
      <mesh position={[-1.62, -0.05, 0.08]} material={materials.brushedMetalMat}>
        <boxGeometry args={[0.16, 3.6, 0.92]} />
      </mesh>
      <mesh position={[1.62, -0.05, 0.08]} material={materials.brushedMetalMat}>
        <boxGeometry args={[0.16, 3.6, 0.92]} />
      </mesh>

      {/* Monumental Crown Lintel & Stepped Base Plinth */}
      <mesh position={[0, 2.08, 0.04]} material={materials.brushedMetalMat}>
        <boxGeometry args={[4.6, 0.34, 0.96]} />
      </mesh>
      <mesh position={[0, 2.34, -0.1]} material={materials.graphiteMat}>
        <boxGeometry args={[3.5, 0.18, 0.65]} />
      </mesh>
      <mesh position={[0, -2.18, 0.15]} material={materials.graphiteMat}>
        <boxGeometry args={[5.2, 0.32, 1.45]} />
      </mesh>

      {/* Satin Silver Precision Trim Bars */}
      <mesh position={[-1.53, 0, 0.56]} material={materials.satinSilverMat}>
        <boxGeometry args={[0.025, 3.1, 0.03]} />
      </mesh>
      <mesh position={[1.53, 0, 0.56]} material={materials.satinSilverMat}>
        <boxGeometry args={[0.025, 3.1, 0.03]} />
      </mesh>

      {/* Layer 1: Outer Stepped Architectural Aperture Ring */}
      <mesh ref={outerRingRef} position={[0, 0.04, 0.12]} material={materials.brushedMetalMat}>
        <torusGeometry args={[1.38, 0.065, 16, 48]} />
      </mesh>

      {/* Layer 2: Satin Silver Segmented Bevel Ring */}
      <mesh ref={innerRingRef} position={[0, 0.04, 0.24]} material={materials.satinSilverMat}>
        <torusGeometry args={[1.14, 0.018, 12, 64]} />
      </mesh>

      {/* Layer 3: Octagonal Precision Inner Aperture */}
      <mesh ref={coreOctagonRef} position={[0, 0.04, 0.02]} material={materials.electricRimMat}>
        <torusGeometry args={[0.92, 0.014, 12, 8]} />
      </mesh>

      {/* Inner Volumetric Horizon Core Shader Plane */}
      <mesh position={[0, 0.04, -0.08]} material={materials.portalShaderMat}>
        <planeGeometry args={[2.35, 2.35]} />
      </mesh>

      {/* Deep Back Portal Recess Frame */}
      <mesh position={[0, 0.04, -0.45]} material={materials.graphiteMat}>
        <ringGeometry args={[1.18, 1.68, 32]} />
      </mesh>
    </group>
  );
}
