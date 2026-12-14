import type { MutableRefObject } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { phase3Anim } from '../state/usePortfolioStore';
import { ProjectObjects } from './ProjectObjects';
import { createBrutalistConcreteTextures } from './proceduralTextures';

interface CourtyardSceneProps {
  isCompactViewport: boolean;
  particleScale: number;
  reflectorResolution: number;
  reducedMotion: boolean;
  hotspotRefs: MutableRefObject<(HTMLButtonElement | null)[]>;
  onSelectProject: (index: number) => void;
}

const WALL_PILLARS_Z = [1.4, -4.6, -10.4] as const;

const PLANTER_BEDS = [
  { x: -4.15, z: -1.6 },
  { x: 4.15, z: -1.6 },
  { x: -4.15, z: -7.5 },
  { x: 4.15, z: -7.5 },
] as const;

const SHAFT_VERTEX = /* glsl */ `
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

const SHAFT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(abs(dot(vNormal, viewDir)), 2.25);
    float verticalFade = smoothstep(0.08, 0.48, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
    float shimmer = 0.94 + 0.06 * sin(uTime * 0.4 + vUv.y * 3.5);
    float alpha = fresnel * verticalFade * 0.13 * shimmer;
    gl_FragColor = vec4(vec3(0.96, 0.97, 1.0), alpha);
  }
`;

const FOG_LAYER_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FOG_LAYER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float horiz = sin(vUv.x * 3.14159265);
    float vert = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
    float wisp = 0.72 + 0.28 * sin(vUv.x * 5.0 + uTime * 0.16 + uSeed);
    float alpha = pow(horiz, 1.2) * vert * wisp * uOpacity;
    gl_FragColor = vec4(vec3(0.11, 0.12, 0.14), alpha);
  }
`;

const ORB_HALO_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ORB_HALO_FRAGMENT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float facing = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
    float radial = pow(facing, 3.2);
    gl_FragColor = vec4(vec3(1.0), radial * 0.42);
  }
`;

const FLOOR_STRIP_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLOOR_STRIP_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float alpha = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.74, vUv.y) * 0.42;
    gl_FragColor = vec4(0.75, 0.77, 0.81, alpha);
  }
`;

/**
 * Helper mounting a directional SpotLight whose target is attached inside the Three.js scene graph,
 * ensuring uplights wash strictly upward up the textured concrete walls & pillars.
 */
function AimedSpotLight({
  position,
  target,
  color,
  intensity,
  distance,
  angle,
  penumbra,
  decay = 1.45,
}: {
  position: [number, number, number];
  target: [number, number, number];
  color: string;
  intensity: number;
  distance: number;
  angle: number;
  penumbra: number;
  decay?: number;
}) {
  const targetObj = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(...target);
    return obj;
  }, [target]);

  return (
    <>
      <primitive object={targetObj} />
      <spotLight
        position={position}
        target={targetObj}
        color={color}
        intensity={intensity}
        distance={distance}
        angle={angle}
        penumbra={penumbra}
        decay={decay}
      />
    </>
  );
}

/**
 * Phase 1 (Refined): Dark Brutalist Concrete Courtyard at Night
 */
export function CourtyardScene({
  isCompactViewport,
  particleScale,
  reflectorResolution,
  reducedMotion,
  hotspotRefs,
  onSelectProject,
}: CourtyardSceneProps) {
  const fogRef = useRef<THREE.FogExp2>(null);
  const shaftMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const fogMatRefs = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const foliageMeshRef = useRef<THREE.InstancedMesh>(null);
  const orbCoreRef = useRef<THREE.Mesh>(null);
  const orbHaloRef = useRef<THREE.Mesh>(null);
  const portalParticlesRef = useRef<THREE.Points>(null);
  const shaftMotesRef = useRef<THREE.Points>(null);

  const textures = useMemo(() => createBrutalistConcreteTextures(), []);

  const materials = useMemo(() => {
    const concrete = new THREE.MeshStandardMaterial({
      color: '#888e96',
      map: textures.colorMap ?? undefined,
      bumpMap: textures.bumpMap ?? undefined,
      bumpScale: 0.065,
      roughness: 0.88,
      metalness: 0.04,
    });
    // Subtle continuous vertical architectural wall-wash gradient (no spotlight oval blobs)
    concrete.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vConcreteWorldY;\nvarying float vConcreteWorldZ;',
        )
        .replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nvec4 concreteWp = modelMatrix * vec4(transformed, 1.0);\nvConcreteWorldY = concreteWp.y;\nvConcreteWorldZ = concreteWp.z;',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vConcreteWorldY;\nvarying float vConcreteWorldZ;',
        )
        .replace(
          '#include <opaque_fragment>',
          `float washGrad = smoothstep(7.2, 0.15, vConcreteWorldY);
           float depthFade = smoothstep(-18.5, -2.5, vConcreteWorldZ) * 0.45 + 0.55;
           vec3 verticalWash = diffuseColor.rgb * vec3(0.55, 0.51, 0.46) * pow(washGrad, 1.35) * depthFade;
           outgoingLight += verticalWash * 0.72;
           #include <opaque_fragment>`,
        );
    };

    const concreteDark = new THREE.MeshStandardMaterial({
      color: '#5c6168',
      map: textures.colorMap ?? undefined,
      bumpMap: textures.bumpMap ?? undefined,
      bumpScale: 0.05,
      roughness: 0.92,
      metalness: 0.04,
    });

    const slimFrameMat = new THREE.MeshStandardMaterial({
      color: '#25282e',
      roughness: 0.52,
      metalness: 0.48,
    });

    const floorEdgeStrip = new THREE.ShaderMaterial({
      vertexShader: FLOOR_STRIP_VERTEX,
      fragmentShader: FLOOR_STRIP_FRAGMENT,
      transparent: true,
      depthWrite: false,
    });

    const brightWhite = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.4, 1.4, 1.4),
      toneMapped: false,
    });

    const slattedBar = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.12, 1.12, 1.12),
      toneMapped: false,
    });

    const orbCoreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.75, 1.75, 1.75),
      toneMapped: false,
    });

    const orbHaloMat = new THREE.ShaderMaterial({
      vertexShader: ORB_HALO_VERTEX,
      fragmentShader: ORB_HALO_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const foliageMat = new THREE.MeshStandardMaterial({
      color: '#6b8e3d',
      roughness: 0.88,
      metalness: 0.02,
    });

    const soilMat = new THREE.MeshStandardMaterial({
      color: '#11120e',
      roughness: 0.98,
    });

    const shaftMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: SHAFT_VERTEX,
      fragmentShader: SHAFT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const fogLayers = [0, 1, 2].map(
      (idx) =>
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uSeed: { value: idx * 2.1 },
            uOpacity: { value: idx === 0 ? 0.14 : idx === 1 ? 0.18 : 0.22 },
          },
          vertexShader: FOG_LAYER_VERTEX,
          fragmentShader: FOG_LAYER_FRAGMENT,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
    );

    return {
      concrete,
      concreteDark,
      slimFrameMat,
      floorEdgeStrip,
      brightWhite,
      slattedBar,
      orbCoreMat,
      orbHaloMat,
      foliageMat,
      soilMat,
      shaftMat,
      fogLayers,
    };
  }, [textures]);

  const geometries = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const leafCard = new THREE.IcosahedronGeometry(0.115, 0);
    const sphere = new THREE.SphereGeometry(0.28, 24, 24);
    const haloSphere = new THREE.SphereGeometry(0.62, 24, 24);
    const shaftCone = new THREE.CylinderGeometry(0.5, 2.35, 13.5, 48, 1, true);
    const fogPlane = new THREE.PlaneGeometry(20, 6.2);
    return { box, leafCard, sphere, haloSphere, shaftCone, fogPlane };
  }, []);

  // Total organic foliage instances across all 4 planter beds (scaled softly by device tier)
  const totalLeaves = Math.round(520 * particleScale);

  useLayoutEffect(() => {
    if (!foliageMeshRef.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const perBed = Math.floor(totalLeaves / PLANTER_BEDS.length);

    let idx = 0;
    PLANTER_BEDS.forEach((bed, bIdx) => {
      for (let i = 0; i < perBed; i += 1) {
        const seed1 = ((Math.sin((idx + 1) * 12.9898) * 43758.5453) % 1 + 1) % 1;
        const seed2 = ((Math.sin((idx + 1) * 78.233) * 24634.6345) % 1 + 1) % 1;
        const seed3 = ((Math.sin((idx + 1) * 45.164) * 19834.1234) % 1 + 1) % 1;

        const spreadX = (seed1 - 0.5) * 1.15;
        const spreadZ = (seed2 - 0.5) * 1.85;
        // Dome-shaped dense natural shrub canopy height
        const radialDist = Math.sqrt((spreadX / 0.65) ** 2 + (spreadZ / 1.0) ** 2);
        const maxH = Math.max(0.14, 0.58 * (1 - radialDist * 0.55));
        const y = 0.24 + seed3 * maxH;

        dummy.position.set(bed.x + spreadX, y, bed.z + spreadZ);
        dummy.rotation.set(seed1 * Math.PI, seed2 * Math.PI * 2, seed3 * Math.PI);
        const s = 0.72 + seed3 * 0.9;
        dummy.scale.set(s * 1.35, s * 0.55, s * 0.9);
        dummy.updateMatrix();
        foliageMeshRef.current!.setMatrixAt(idx, dummy.matrix);

        // Organic yellow-green variation (warmer near bottom uplights, deeper olive on top)
        const heightNorm = Math.min(1, Math.max(0, (y - 0.24) / 0.55));
        const h = 0.22 + (1 - heightNorm) * 0.04 + (bIdx % 2) * 0.01;
        const sat = 0.42 + (1 - heightNorm) * 0.16;
        const light = 0.18 + (1 - heightNorm) * 0.18;
        color.setHSL(h, sat, light);
        foliageMeshRef.current!.setColorAt(idx, color);

        idx += 1;
      }
    });

    foliageMeshRef.current.instanceMatrix.needsUpdate = true;
    if (foliageMeshRef.current.instanceColor) {
      foliageMeshRef.current.instanceColor.needsUpdate = true;
    }
  }, [totalLeaves]);

  // Sparse dust motes suspended inside the single overhead shaft
  const shaftMotePositions = useMemo(() => {
    const count = isCompactViewport ? 24 : 48;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r1 = ((Math.sin(i * 19.31) * 43758.5453) % 1 + 1) % 1;
      const r2 = ((Math.sin(i * 47.17) * 24634.6345) % 1 + 1) % 1;
      const r3 = ((Math.sin(i * 83.73) * 18423.9123) % 1 + 1) % 1;
      const radius = 0.45 + (1 - r2) * 1.35;
      const angle = r1 * Math.PI * 2;
      arr[i * 3] = 0.3 + Math.cos(angle) * radius * r3;
      arr[i * 3 + 1] = 1.2 + r2 * 8.2;
      arr[i * 3 + 2] = -4.8 + Math.sin(angle) * radius * r3;
    }
    return arr;
  }, [isCompactViewport]);

  // Particles orbiting gently inside the doorway orb
  const orbParticlePositions = useMemo(() => {
    const count = isCompactViewport ? 36 : 72;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r1 = ((Math.sin(i * 14.7) * 43758.5453) % 1 + 1) % 1;
      const r2 = ((Math.sin(i * 63.1) * 24634.6345) % 1 + 1) % 1;
      const r3 = ((Math.sin(i * 91.4) * 18423.9123) % 1 + 1) % 1;
      const theta = r1 * Math.PI * 2;
      const phi = (r2 - 0.5) * Math.PI;
      const rad = 0.35 + r3 * 0.95;
      arr[i * 3] = Math.cos(theta) * Math.cos(phi) * rad;
      arr[i * 3 + 1] = Math.sin(phi) * rad * 1.35;
      arr[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * rad * 0.45;
    }
    return arr;
  }, [isCompactViewport]);

  // Dashed bright white rectangular segments framing the doorway
  const dashedSegments = useMemo(() => {
    const segs: { pos: [number, number, number]; scale: [number, number, number] }[] = [];
    const gateW = 3.22;
    const gateH = 4.24;
    const halfW = gateW / 2;

    for (let i = -3; i <= 3; i += 1) {
      const x = i * 0.44;
      segs.push({ pos: [x, gateH, 0.33], scale: [0.24, 0.022, 0.025] });
      segs.push({ pos: [x, 0.06, 0.33], scale: [0.24, 0.022, 0.025] });
    }
    for (let j = 0; j < 8; j += 1) {
      const y = 0.36 + j * 0.49;
      segs.push({ pos: [-halfW, y, 0.33], scale: [0.022, 0.24, 0.025] });
      segs.push({ pos: [halfW, y, 0.33], scale: [0.022, 0.24, 0.025] });
    }
    return segs;
  }, []);

  useEffect(() => {
    shaftMatRef.current = materials.shaftMat;
    fogMatRefs.current = materials.fogLayers;
    return () => {
      textures.colorMap?.dispose();
      textures.bumpMap?.dispose();
      textures.floorRoughnessMap?.dispose();
      materials.fogLayers.forEach((m) => m.dispose());
      Object.entries(materials).forEach(([k, m]) => {
        if (k !== 'fogLayers' && 'dispose' in m) {
          (m as THREE.Material).dispose();
        }
      });
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries, materials, textures]);

  useFrame((state, delta) => {
    if (fogRef.current) {
      fogRef.current.density = phase3Anim.fogDensity;
    }

    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    if (shaftMatRef.current) {
      shaftMatRef.current.uniforms.uTime.value = t;
    }
    for (const mat of fogMatRefs.current) {
      if (mat) mat.uniforms.uTime.value = t;
    }
    if (shaftMotesRef.current) {
      shaftMotesRef.current.rotation.y += delta * 0.02;
    }

    // Subtle pulsing doorway orb & orbiting doorway particles
    const pulse = 1 + Math.sin(t * 1.45) * 0.08;
    if (orbCoreRef.current) {
      orbCoreRef.current.scale.setScalar(pulse);
    }
    if (orbHaloRef.current) {
      orbHaloRef.current.scale.setScalar(1 + Math.sin(t * 1.45 - 0.5) * 0.12);
    }
    if (portalParticlesRef.current) {
      portalParticlesRef.current.rotation.y += delta * 0.16;
      portalParticlesRef.current.rotation.z = Math.sin(t * 0.4) * 0.08;
    }
  });

  return (
    <group>
      <color attach="background" args={['#050608']} />
      <fogExp2
        ref={fogRef}
        attach="fog"
        args={['#050608', isCompactViewport ? 0.036 : 0.038]}
      />

      {/* Raised Night Ambient + gentle vertical bounce so concrete reads clearly without wall blobs */}
      <ambientLight intensity={0.46} color="#dfe3ea" />
      <hemisphereLight args={['#1a1e26', '#4a4339', 0.42]} />

      {/* Gentle overhead courtyard directional bounce lighting top bevels & back wall */}
      <directionalLight position={[4, 11, 6]} intensity={0.72} color="#e5e7eb" />
      <directionalLight position={[-4, 10, 4]} intensity={0.58} color="#d4d7de" />

      {/* One Strong Overhead Volumetric Shaft Spotlight (angled down at center courtyard) */}
      <AimedSpotLight
        position={[1.35, 11.8, -5.0]}
        target={[0.25, 0, -4.7]}
        color="#f8f9fa"
        intensity={18}
        distance={24}
        angle={0.42}
        penumbra={1}
        decay={1.15}
      />

      {/* Soft Broad Architectural Side Fill (replaces close pillar spots to avoid blurry wall blobs) */}
      <AimedSpotLight
        position={[-1.4, 2.2, -5.2]}
        target={[-5.8, 3.8, -5.2]}
        color="#e6dcd0"
        intensity={7.5}
        distance={16}
        angle={1.25}
        penumbra={1}
        decay={1.2}
      />
      <AimedSpotLight
        position={[1.4, 2.2, -5.2]}
        target={[5.8, 3.8, -5.2]}
        color="#e6dcd0"
        intensity={7.5}
        distance={16}
        angle={1.25}
        penumbra={1}
        decay={1.2}
      />

      {/* Soft Wide Back-Wall Wash behind the Gate */}
      <AimedSpotLight
        position={[-3.2, 1.4, -13.6]}
        target={[-3.2, 4.8, -16.6]}
        color="#ede3d4"
        intensity={7.2}
        distance={14}
        angle={1.08}
        penumbra={1}
      />
      <AimedSpotLight
        position={[3.2, 1.4, -13.6]}
        target={[3.2, 4.8, -16.6]}
        color="#ede3d4"
        intensity={7.2}
        distance={14}
        angle={1.08}
        penumbra={1}
      />

      {/* Focused Yellow-Green Planter Uplights under the foliage beds */}
      {PLANTER_BEDS.map((bed, idx) => (
        <AimedSpotLight
          key={`plant-up-${idx}`}
          position={[bed.x, 0.28, bed.z]}
          target={[bed.x, 2.8, bed.z]}
          color="#a8cc5c"
          intensity={4.2}
          distance={3.3}
          angle={0.72}
          penumbra={0.95}
          decay={1.6}
        />
      ))}

      {/* Smooth Wet Concrete Floor (Procedural puddle roughnessMap, visible dark concrete floor tone) */}
      <mesh position={[0, 0, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 34]} />
        <MeshReflectorMaterial
          blur={[128, 36]}
          resolution={reflectorResolution}
          mixBlur={0.48}
          mixStrength={14}
          roughness={0.46}
          roughnessMap={textures.floorRoughnessMap ?? undefined}
          depthScale={0.6}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.3}
          color="#16191f"
          metalness={0.45}
          mirror={0.55}
        />
      </mesh>

      {/* Subtle Elongated Floor Edge Light Strips fading cleanly at both ends */}
      <mesh
        position={[-2.95, 0.012, -2.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.floorEdgeStrip}
      >
        <planeGeometry args={[0.026, 20.0]} />
      </mesh>
      <mesh
        position={[2.95, 0.012, -2.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.floorEdgeStrip}
      >
        <planeGeometry args={[0.026, 20.0]} />
      </mesh>

      {/* Left & Right Rough Board-Formed Charcoal Concrete Walls */}
      <mesh
        position={[-6.8, 5.2, -5.5]}
        scale={[1.4, 10.6, 26]}
        geometry={geometries.box}
        material={materials.concrete}
      />
      <mesh
        position={[6.8, 5.2, -5.5]}
        scale={[1.4, 10.6, 26]}
        geometry={geometries.box}
        material={materials.concrete}
      />

      {/* Visible Rear Concrete Wall Behind the Gate */}
      <mesh
        position={[0, 5.2, -16.8]}
        scale={[15.6, 10.6, 1.4]}
        geometry={geometries.box}
        material={materials.concrete}
      />

      {/* Tall Rough Concrete Courtyard Pillars (clean base with zero glowing corner strips) */}
      {WALL_PILLARS_Z.map((z) => (
        <group key={`pier-row-${z}`}>
          <mesh
            position={[-5.65, 5.1, z]}
            scale={[1.25, 10.4, 1.35]}
            geometry={geometries.box}
            material={materials.concrete}
          />
          <mesh
            position={[5.65, 5.1, z]}
            scale={[1.25, 10.4, 1.35]}
            geometry={geometries.box}
            material={materials.concrete}
          />
        </group>
      ))}

      {/* Visible Top-Left & Top-Right Concrete Roof Soffits / Overhangs */}
      <mesh
        position={[-4.35, 7.65, -5.5]}
        scale={[4.9, 0.72, 24]}
        geometry={geometries.box}
        material={materials.concreteDark}
      />
      <mesh
        position={[4.35, 7.65, -5.5]}
        scale={[4.9, 0.72, 24]}
        geometry={geometries.box}
        material={materials.concreteDark}
      />

      {/* Concrete Planter Kerbs */}
      {PLANTER_BEDS.map((bed, bedIdx) => (
        <group key={`bed-${bedIdx}`} position={[bed.x, 0, bed.z]}>
          <mesh
            position={[0, 0.14, 0]}
            scale={[1.48, 0.28, 2.2]}
            geometry={geometries.box}
            material={materials.concreteDark}
          />
          <mesh
            position={[0, 0.27, 0]}
            scale={[1.26, 0.05, 1.96]}
            geometry={geometries.box}
            material={materials.soilMat}
          />
        </group>
      ))}

      {/* Dense Organic Instanced Foliage across Planters */}
      <instancedMesh
        ref={foliageMeshRef}
        args={[geometries.leafCard, materials.foliageMat, totalLeaves]}
        frustumCulled={false}
      />

      {/* Middle-Distance Slatted White Gate (real depth slats, slim frame, doorway light orb & particles, "ENTER" label) */}
      <group position={[0, 0, -11.2]}>
        {/* Slim Brutalist Dark Portal Frame */}
        <mesh
          position={[-1.72, 2.15, 0]}
          scale={[0.2, 4.3, 0.58]}
          geometry={geometries.box}
          material={materials.slimFrameMat}
        />
        <mesh
          position={[1.72, 2.15, 0]}
          scale={[0.2, 4.3, 0.58]}
          geometry={geometries.box}
          material={materials.slimFrameMat}
        />
        <mesh
          position={[0, 4.38, 0]}
          scale={[3.64, 0.2, 0.58]}
          geometry={geometries.box}
          material={materials.slimFrameMat}
        />

        {/* Deep Vertical White Slats with real architectural thickness */}
        {Array.from({ length: 11 }).map((_, idx) => {
          const x = -1.3 + idx * 0.26;
          return (
            <mesh
              key={`slat-${idx}`}
              position={[x, 2.15, -0.02]}
              scale={[0.068, 4.05, 0.32]}
              geometry={geometries.box}
              material={materials.slattedBar}
            />
          );
        })}

        {/* Slim Dashed Bright White Rectangular Frame */}
        {dashedSegments.map((seg, idx) => (
          <mesh
            key={`dash-${idx}`}
            position={seg.pos}
            scale={seg.scale}
            geometry={geometries.box}
            material={materials.brightWhite}
          />
        ))}

        {/* Glowing Pulsing White Orb + Orbiting Particles Inside the Doorway */}
        <group position={[0, 2.05, 0.28]}>
          <mesh ref={orbCoreRef} geometry={geometries.sphere} material={materials.orbCoreMat} />
          <mesh ref={orbHaloRef} scale={1.45} geometry={geometries.haloSphere} material={materials.orbHaloMat} />
          <pointLight
            position={[0, 0, 0.4]}
            intensity={4.5}
            distance={10}
            decay={1.8}
            color="#ffffff"
          />
          <points ref={portalParticlesRef}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[orbParticlePositions, 3]} />
            </bufferGeometry>
            <pointsMaterial
              color="#ffffff"
              size={0.03}
              transparent
              opacity={0.78}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </group>
      </group>

      {/* 3 Layered Atmospheric Fog Curtains for Deep Depth Separation */}
      <mesh position={[0, 2.8, -5.8]} geometry={geometries.fogPlane} material={materials.fogLayers[0]} />
      <mesh position={[0, 3.0, -10.3]} geometry={geometries.fogPlane} material={materials.fogLayers[1]} />
      <mesh position={[0, 3.2, -14.6]} geometry={geometries.fogPlane} material={materials.fogLayers[2]} />

      {/* Exactly One Strong Volumetric Light Shaft Descending from Above */}
      <mesh
        position={[0.7, 6.8, -4.8]}
        rotation={[0.04, 0, -0.14]}
        geometry={geometries.shaftCone}
        material={materials.shaftMat}
      />

      {/* Sparse Dust Motes Strictly Inside the Shaft */}
      <points ref={shaftMotesRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[shaftMotePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffffff"
          size={isCompactViewport ? 0.03 : 0.025}
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Phase 3: 4 Architectural Project Sculptures & Plinths flanking the central walkway */}
      <ProjectObjects
        isCompactViewport={isCompactViewport}
        particleScale={particleScale}
        reducedMotion={reducedMotion}
        hotspotRefs={hotspotRefs}
        onSelectProject={onSelectProject}
      />
    </group>
  );
}
