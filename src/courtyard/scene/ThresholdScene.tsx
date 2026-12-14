import { useEffect, useMemo, useRef } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { phase2Anim, usePortfolioStore } from '../state/usePortfolioStore';

interface ThresholdSceneProps {
  isCompactViewport: boolean;
  reflectorResolution: number;
  reducedMotion: boolean;
  onEnter: () => void;
}

const THRESHOLD_SHAFT_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const THRESHOLD_SHAFT_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    float fresnel = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 2.1);
    float vert = smoothstep(0.05, 0.35, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
    gl_FragColor = vec4(vec3(0.95, 0.97, 1.0), fresnel * vert * uOpacity);
  }
`;

const LIGHTNING_MASS_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vNoise;

  float hash3(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
        mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
        mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  void main() {
    float n1 = noise3(normal * 2.8 + vec3(uTime * 2.4, -uTime * 1.9, uTime * 1.6));
    float n2 = noise3(normal * 6.5 - vec3(uTime * 3.1, uTime * 2.8, -uTime * 2.2));
    float disp = (n1 * 0.65 + n2 * 0.35 - 0.5) * 0.95;

    vNoise = n1 * 0.6 + n2 * 0.4;
    vec3 displaced = (position + normal * disp) * uScale;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LIGHTNING_MASS_FRAG = /* glsl */ `
  uniform float uMix;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vNoise;

  void main() {
    float facing = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
    // Smooth Fresnel edge falloff eliminates polygon boundary corners completely
    float softMask = pow(facing, 2.65);
    float innerCore = pow(facing, 4.5);
    float filament = smoothstep(0.36, 0.85, vNoise + 0.1 * sin(uTime * 9.0));
    vec3 coldWhiteBlue = vec3(0.812, 0.894, 1.0); // #CFE4FF
    vec3 col = mix(coldWhiteBlue, vec3(1.0), innerCore * 0.72 + filament * 0.35) * (2.4 + filament * 1.6);
    float alpha = clamp(softMask * (0.72 + filament * 0.48) * uMix, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Phase 2 Threshold Scene:
 * Pitch-black void, faint reflective floor, plinth with thin glowing top outline,
 * softly rotating/bobbing 1.1-unit glass/wireframe cube, faint vertical shaft + motes,
 * and noise-displaced #CFE4FF volumetric lightning mass for the click burst.
 * Disposes all GPU buffers & shaders immediately when unmounted in 'courtyard'.
 */
export function ThresholdScene({
  isCompactViewport,
  reflectorResolution,
  reducedMotion,
  onEnter,
}: ThresholdSceneProps) {
  const setCubeHovered = usePortfolioStore((s) => s.setCubeHovered);
  const stage = usePortfolioStore((s) => s.stage);

  const cubeGroupRef = useRef<THREE.Group>(null);
  const lightningMeshRef = useRef<THREE.Mesh>(null);
  const motesRef = useRef<THREE.Points>(null);

  const geometries = useMemo(() => {
    const plinthBox = new THREE.BoxGeometry(1.75, 0.12, 1.75);
    const plinthRimEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.76, 0.01, 1.76));
    const cubeBox = new THREE.BoxGeometry(1.1, 1.1, 1.1);
    const cubeEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.104, 1.104, 1.104));
    const shaftCone = new THREE.CylinderGeometry(0.18, 0.88, 9.2, 32, 1, true);
    const lightningIco = new THREE.IcosahedronGeometry(0.75, 5);
    return { plinthBox, plinthRimEdges, cubeBox, cubeEdges, shaftCone, lightningIco };
  }, []);

  const materials = useMemo(() => {
    const plinthMat = new THREE.MeshStandardMaterial({
      color: '#0c0d10',
      roughness: 0.7,
      metalness: 0.25,
    });
    const plinthEdgeMat = new THREE.LineBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.45,
    });
    const cubeGlassMat = new THREE.MeshStandardMaterial({
      color: '#d8dde6',
      transparent: true,
      opacity: 0.06,
      roughness: 0.14,
      metalness: 0.9,
      depthWrite: false,
    });
    const cubeEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(1.0, 1.0, 1.0),
      transparent: true,
      opacity: 0.48,
      toneMapped: false,
    });
    const shaftMat = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0.08 } },
      vertexShader: THRESHOLD_SHAFT_VERT,
      fragmentShader: THRESHOLD_SHAFT_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const lightningMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMix: { value: 0 },
        uScale: { value: 0.6 },
      },
      vertexShader: LIGHTNING_MASS_VERT,
      fragmentShader: LIGHTNING_MASS_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });

    return {
      plinthMat,
      plinthEdgeMat,
      cubeGlassMat,
      cubeEdgeMat,
      shaftMat,
      lightningMat,
    };
  }, []);

  const motePositions = useMemo(() => {
    const count = isCompactViewport ? 16 : 32;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r1 = ((Math.sin(i * 17.13) * 43758.5453) % 1 + 1) % 1;
      const r2 = ((Math.sin(i * 41.89) * 24634.6345) % 1 + 1) % 1;
      const r3 = ((Math.sin(i * 73.47) * 18423.9123) % 1 + 1) % 1;
      const rad = r3 * 0.55;
      const ang = r1 * Math.PI * 2;
      arr[i * 3] = Math.cos(ang) * rad;
      arr[i * 3 + 1] = 0.55 + r2 * 4.2;
      arr[i * 3 + 2] = Math.sin(ang) * rad;
    }
    return arr;
  }, [isCompactViewport]);

  // Dispose threshold GPU assets completely upon exit/unmount
  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
      setCubeHovered(false);
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials, setCubeHovered]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (cubeGroupRef.current) {
      if (!reducedMotion) {
        cubeGroupRef.current.rotation.y += delta * 0.28;
        cubeGroupRef.current.rotation.x = Math.sin(t * 0.45) * 0.12;
        cubeGroupRef.current.position.y = 1.24 + Math.sin(t * 0.9) * 0.055;
      }
      cubeGroupRef.current.scale.setScalar(phase2Anim.cubeScale);
      cubeGroupRef.current.visible = phase2Anim.lightningMix < 0.25;
    }

    // Drive edge & shaft intensification cleanly from shared GSAP state
    materials.cubeEdgeMat.opacity = Math.min(1, phase2Anim.edgeIntensity * 0.66);
    const boost = Math.max(1, phase2Anim.edgeIntensity);
    materials.cubeEdgeMat.color.setRGB(boost, boost, boost);
    materials.shaftMat.uniforms.uOpacity.value = phase2Anim.shaftOpacity * 0.55;

    if (lightningMeshRef.current) {
      const active = phase2Anim.lightningMix > 0.01;
      lightningMeshRef.current.visible = active;
      if (active) {
        materials.lightningMat.uniforms.uTime.value = t;
        materials.lightningMat.uniforms.uMix.value = phase2Anim.lightningMix;
        materials.lightningMat.uniforms.uScale.value = phase2Anim.lightningScale;
      }
    }

    if (motesRef.current && !reducedMotion) {
      motesRef.current.rotation.y += delta * 0.04;
    }
  });

  return (
    <group>
      <color attach="background" args={['#050608']} />
      <fogExp2 attach="fog" args={['#050608', 0.095]} />

      {/* Minimal nocturnal rim lighting so cube is only just visible */}
      <ambientLight intensity={0.08} color="#d4d8df" />
      <spotLight
        position={[0.4, 6.2, 0.8]}
        angle={0.42}
        penumbra={0.95}
        intensity={4.5}
        distance={14}
        decay={1.8}
        color="#f3f5f8"
      />

      {/* Faint Dark Reflective Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <MeshReflectorMaterial
          blur={[160, 48]}
          resolution={reflectorResolution}
          mixBlur={0.7}
          mixStrength={10}
          roughness={0.38}
          color="#060709"
          metalness={0.42}
          mirror={0.45}
        />
      </mesh>

      {/* Flat Square Plinth with Thin Glowing White Top Edge */}
      <mesh
        position={[0, 0.06, 0]}
        geometry={geometries.plinthBox}
        material={materials.plinthMat}
      />
      <lineSegments
        position={[0, 0.122, 0]}
        geometry={geometries.plinthRimEdges}
        material={materials.plinthEdgeMat}
      />

      {/* Floating Wireframe / Faint Glass Cube (1.1 units) */}
      <group
        ref={cubeGroupRef}
        position={[0, 1.24, 0]}
        onPointerOver={(e) => {
          if (stage !== 'threshold') return;
          e.stopPropagation();
          setCubeHovered(true);
        }}
        onPointerOut={() => {
          setCubeHovered(false);
        }}
        onClick={(e) => {
          if (stage !== 'threshold') return;
          e.stopPropagation();
          onEnter();
        }}
      >
        <mesh geometry={geometries.cubeBox} material={materials.cubeGlassMat} />
        <lineSegments geometry={geometries.cubeEdges} material={materials.cubeEdgeMat} />
      </group>

      {/* Soft Noise-Displaced #CFE4FF Volumetric Lightning Mass (Burst 0.6-1.2s) */}
      <mesh
        ref={lightningMeshRef}
        position={[0, 1.32, 0]}
        visible={false}
        geometry={geometries.lightningIco}
        material={materials.lightningMat}
      />

      {/* One Very Faint Vertical Light Shaft from Above */}
      <mesh
        position={[0, 4.6, 0]}
        geometry={geometries.shaftCone}
        material={materials.shaftMat}
      />

      {/* Sparse Floating Dust Motes Inside Threshold Shaft */}
      <points ref={motesRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[motePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffffff"
          size={0.022}
          transparent
          opacity={0.38}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
