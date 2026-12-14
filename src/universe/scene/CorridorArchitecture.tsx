import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';
import type { UniverseMode } from '../types';

interface CorridorArchitectureProps {
  mode: UniverseMode;
  reducedMotion: boolean;
  isCompactViewport: boolean;
  enableLightShafts: boolean;
}

const PIER_Z_POSITIONS = [
  48, 34, 20, 6, -8, -22, -36, -50, -64, -78, -92, -106, -120, -134, -148,
];

const OVERHEAD_BEAM_Z = [41, 13, -15, -43, -71, -99, -127, -141];

const SKYLINE_SPIRES: readonly { x: number; z: number; w: number; h: number; d: number }[] = [
  { x: -24, z: 26, w: 3.4, h: 28, d: 3.4 },
  { x: 26, z: 18, w: 4.0, h: 32, d: 4.0 },
  { x: -28, z: -6, w: 4.8, h: 38, d: 4.5 },
  { x: 24, z: -22, w: 3.6, h: 34, d: 3.6 },
  { x: -25, z: -48, w: 5.0, h: 42, d: 5.0 },
  { x: 29, z: -60, w: 4.2, h: 36, d: 4.2 },
  { x: -27, z: -88, w: 4.4, h: 40, d: 4.4 },
  { x: 25, z: -98, w: 5.2, h: 44, d: 5.2 },
  { x: -22, z: -128, w: 4.0, h: 36, d: 4.0 },
  { x: 22, z: -132, w: 4.0, h: 38, d: 4.0 },
];

const LIGHT_SHAFT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LIGHT_SHAFT_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float edgeFade = sin(vUv.x * 3.14159265);
    float vertFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    float alpha = pow(edgeFade, 1.8) * vertFade * 0.11;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/**
 * Generates an architectural basalt tile grid canvas texture procedurally (zero network fetch).
 */
function createDeckGridTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#070a11';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(59, 130, 246, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 72);
  return texture;
}

/**
 * Monumental Brutalist Architectural Corridor:
 * - Twin-piered U-bracket colonnade (InstancedMesh)
 * - Overhead canyon tension beams (InstancedMesh)
 * - Distant megacity silhouette monoliths (InstancedMesh)
 * - Wireframe Opening Threshold pedestal cube (ref: portfolio.mp4 00:05)
 * - Terminus Concentric Cathedral Gateway & luminous slit monument
 * - Procedural architectural grid floor + central axial light spine
 */
export function CorridorArchitecture({
  mode,
  reducedMotion,
  isCompactViewport,
  enableLightShafts,
}: CorridorArchitectureProps) {
  const piersRef = useRef<THREE.InstancedMesh>(null);
  const pierRimsRef = useRef<THREE.InstancedMesh>(null);
  const capsRef = useRef<THREE.InstancedMesh>(null);
  const beamsRef = useRef<THREE.InstancedMesh>(null);
  const spiresRef = useRef<THREE.InstancedMesh>(null);
  const wireframeCubeRef = useRef<THREE.Group>(null);
  const vaultRingsRef = useRef<THREE.Group>(null);

  const deckTexture = useMemo(() => createDeckGridTexture(), []);

  const materials = useMemo(() => {
    const obsidianDeck = new THREE.MeshStandardMaterial({
      color: '#090d16',
      map: deckTexture ?? undefined,
      metalness: 0.78,
      roughness: 0.24,
    });

    const graphitePier = new THREE.MeshStandardMaterial({
      color: '#182133',
      metalness: 0.52,
      roughness: 0.48,
    });

    const platinumCap = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      metalness: 0.88,
      roughness: 0.22,
    });

    const pierRimLight = new THREE.MeshBasicMaterial({
      color: '#60a5fa',
      transparent: true,
      opacity: 0.24,
    });

    const distantSpire = new THREE.MeshStandardMaterial({
      color: '#0c1220',
      metalness: 0.35,
      roughness: 0.72,
    });

    const electricSlit = new THREE.MeshStandardMaterial({
      color: '#60a5fa',
      emissive: colors.accent.electric,
      emissiveIntensity: 2.1,
      metalness: 0.2,
      roughness: 0.2,
    });

    const floorSpine = new THREE.MeshBasicMaterial({
      color: colors.accent.glow,
      transparent: true,
      opacity: 0.35,
    });

    const beamShaft = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#7dd3fc') },
      },
      vertexShader: LIGHT_SHAFT_VERTEX,
      fragmentShader: LIGHT_SHAFT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    return {
      obsidianDeck,
      graphitePier,
      platinumCap,
      pierRimLight,
      distantSpire,
      electricSlit,
      floorSpine,
      beamShaft,
    };
  }, [deckTexture]);

  const geometries = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const ring = new THREE.TorusGeometry(6.8, 0.14, 10, 48, Math.PI * 1.15);
    const wireCubeEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.4, 2.4, 2.4));
    const wireInnerEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.35, 1.35, 1.35));
    const shaftPlane = new THREE.PlaneGeometry(6.5, 22);
    return { box, ring, wireCubeEdges, wireInnerEdges, shaftPlane };
  }, []);

  useEffect(() => {
    return () => {
      deckTexture?.dispose();
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [deckTexture, geometries, materials]);

  // Populate instanced brutalist piers & overhead canyon beams
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const xSpan = isCompactViewport ? 8.2 : 10.6;

    if (piersRef.current && capsRef.current) {
      let idx = 0;
      for (const z of PIER_Z_POSITIONS) {
        for (const side of [-1, 1]) {
          dummy.position.set(side * xSpan, 7.2, z);
          dummy.rotation.set(0, 0, side * 0.04);
          dummy.scale.set(1.65, 15.2, 2.1);
          dummy.updateMatrix();
          piersRef.current.setMatrixAt(idx, dummy.matrix);

          // Upper platinum bracket cap (twin-piers-gateway inspiration)
          dummy.position.set(side * (xSpan - 0.55), 13.8, z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(2.4, 0.55, 2.4);
          dummy.updateMatrix();
          capsRef.current.setMatrixAt(idx, dummy.matrix);

          if (pierRimsRef.current) {
            dummy.position.set(side * (xSpan - 0.85), 6.8, z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(0.06, 12.6, 0.08);
            dummy.updateMatrix();
            pierRimsRef.current.setMatrixAt(idx, dummy.matrix);
          }

          idx += 1;
        }
      }
      piersRef.current.instanceMatrix.needsUpdate = true;
      capsRef.current.instanceMatrix.needsUpdate = true;
      if (pierRimsRef.current) {
        pierRimsRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (beamsRef.current) {
      OVERHEAD_BEAM_Z.forEach((z, idx) => {
        dummy.position.set(0, 14.2, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(xSpan * 2.1, 0.45, 0.85);
        dummy.updateMatrix();
        beamsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      beamsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (spiresRef.current) {
      SKYLINE_SPIRES.forEach((spire, idx) => {
        dummy.position.set(spire.x, spire.h * 0.5 - 3, spire.z);
        dummy.rotation.set(0, idx * 0.14, 0);
        dummy.scale.set(spire.w, spire.h, spire.d);
        dummy.updateMatrix();
        spiresRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      spiresRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [isCompactViewport]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    if (wireframeCubeRef.current) {
      wireframeCubeRef.current.rotation.y += delta * 0.24;
      wireframeCubeRef.current.position.y =
        (mode === 'opening' ? 2.1 : 1.7) + Math.sin(t * 0.8) * 0.12;
    }

    if (vaultRingsRef.current) {
      vaultRingsRef.current.rotation.z = Math.sin(t * 0.22) * 0.03;
    }
  });

  return (
    <group>
      {/* Continuous reflective architectural floor deck */}
      <mesh
        position={[0, 0, -55]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.obsidianDeck}
      >
        <planeGeometry args={[52, 236]} />
      </mesh>

      {/* Luminous axial floor spine connecting the entire sanctuary */}
      <mesh
        position={[0, 0.015, -55]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.floorSpine}
      >
        <planeGeometry args={[0.09, 224]} />
      </mesh>

      {/* Raised side curb rails along the sanctuary walkway */}
      <mesh
        position={[-7.2, 0.14, -55]}
        scale={[0.35, 0.28, 220]}
        geometry={geometries.box}
        material={materials.graphitePier}
      />
      <mesh
        position={[7.2, 0.14, -55]}
        scale={[0.35, 0.28, 220]}
        geometry={geometries.box}
        material={materials.graphitePier}
      />

      {/* Instanced Paired Brutalist Colonnade Piers */}
      <instancedMesh
        ref={piersRef}
        args={[geometries.box, materials.graphitePier, PIER_Z_POSITIONS.length * 2]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={capsRef}
        args={[geometries.box, materials.platinumCap, PIER_Z_POSITIONS.length * 2]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={pierRimsRef}
        args={[geometries.box, materials.pierRimLight, PIER_Z_POSITIONS.length * 2]}
        frustumCulled={false}
      />

      {/* Instanced Overhead Canyon Cross-Trusses */}
      <instancedMesh
        ref={beamsRef}
        args={[geometries.box, materials.graphitePier, OVERHEAD_BEAM_Z.length]}
        frustumCulled={false}
      />

      {/* Instanced Distant Megacity Horizon Monolith Spires */}
      <instancedMesh
        ref={spiresRef}
        args={[geometries.box, materials.distantSpire, SKYLINE_SPIRES.length]}
        frustumCulled={false}
      />

      {/* Opening Threshold Wireframe Pedestal Cube (portfolio.mp4 00:05 reference) */}
      <group position={[0, 0, 31.5]}>
        <mesh
          position={[0, 0.12, 0]}
          scale={[3.8, 0.24, 3.8]}
          geometry={geometries.box}
          material={materials.graphitePier}
        />
        <group ref={wireframeCubeRef} position={[0, 2.1, 0]}>
          <lineSegments geometry={geometries.wireCubeEdges}>
            <lineBasicMaterial color="#94a3b8" transparent opacity={0.48} />
          </lineSegments>
          <lineSegments geometry={geometries.wireInnerEdges} rotation={[0.45, 0.65, 0]}>
            <lineBasicMaterial color={colors.accent.glow} transparent opacity={0.78} />
          </lineSegments>
        </group>
      </group>

      {/* Terminus Concentric Cathedral Gateway & Radiant Slit Monument (z = -152) */}
      <group position={[0, 0, -152]}>
        <group ref={vaultRingsRef} position={[0, 4.4, 0]}>
          {[0, 1, 2, 3].map((ringIdx) => (
            <mesh
              key={ringIdx}
              position={[0, 0, ringIdx * 2.2]}
              rotation={[0, 0, -Math.PI * 0.075]}
              scale={1 - ringIdx * 0.09}
              geometry={geometries.ring}
              material={materials.graphitePier}
            />
          ))}
        </group>

        {/* Left & Right Monumental Angled Gateway Buttress Fins */}
        <mesh
          position={[-2.1, 4.8, 1.8]}
          rotation={[0, 0, 0.14]}
          scale={[0.9, 10.5, 1.8]}
          geometry={geometries.box}
          material={materials.graphitePier}
        />
        <mesh
          position={[2.1, 4.8, 1.8]}
          rotation={[0, 0, -0.14]}
          scale={[0.9, 10.5, 1.8]}
          geometry={geometries.box}
          material={materials.graphitePier}
        />

        {/* Central Electric-Blue Vertical Light Slit Portal */}
        <mesh
          position={[0, 5.1, -0.6]}
          scale={[0.34, 11.4, 0.25]}
          geometry={geometries.box}
          material={materials.electricSlit}
        />
        <mesh
          position={[0, 0.3, 1.5]}
          scale={[7.5, 0.6, 5.2]}
          geometry={geometries.box}
          material={materials.graphitePier}
        />
      </group>

      {/* Diagonal Volumetric Light Shafts slicing across key corridor chambers */}
      {enableLightShafts ? (
        <group>
          <mesh
            position={[-2.2, 8.2, 11]}
            rotation={[0.08, 0.25, -0.34]}
            geometry={geometries.shaftPlane}
            material={materials.beamShaft}
          />
          <mesh
            position={[0, 8.5, -28]}
            rotation={[0.05, 0, 0.28]}
            geometry={geometries.shaftPlane}
            material={materials.beamShaft}
          />
          <mesh
            position={[1.8, 8.2, -66]}
            rotation={[0.08, -0.22, -0.32]}
            geometry={geometries.shaftPlane}
            material={materials.beamShaft}
          />
          <mesh
            position={[-1.4, 8.2, -104]}
            rotation={[0.08, 0.18, 0.3]}
            geometry={geometries.shaftPlane}
            material={materials.beamShaft}
          />
        </group>
      ) : null}
    </group>
  );
}
