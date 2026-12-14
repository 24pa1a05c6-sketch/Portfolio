import type { MutableRefObject } from 'react';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';
import type { ProjectId } from '@/features/works/data/projects';

interface ProjectWorld3DProps {
  projectId: ProjectId;
  reducedMotion: boolean;
  isCompactViewport: boolean;
  parallaxStrength: number;
  pointerOffset: MutableRefObject<{ x: number; y: number }>;
}

const ACCENT_BY_PROJECT: Record<ProjectId, string> = {
  'skill-arena': colors.projects.skillArena,
  'learnova-ai': colors.projects.learnovaAi,
  gamehub: colors.projects.gameHub,
  'n-queens-visualizer': colors.projects.nQueens,
};

/**
 * Lazy-loaded dedicated 3D environment rendered inside the primary WebGL context
 * when entering a specific Project World from Destination 02 — Project Archive.
 */
export default function ProjectWorld3D({
  projectId,
  reducedMotion,
  isCompactViewport,
  parallaxStrength,
  pointerOffset,
}: ProjectWorld3DProps) {
  const { camera } = useThree();
  const centerpieceRef = useRef<THREE.Group>(null);
  const secondaryRingRef = useRef<THREE.Mesh>(null);
  const accentHex = ACCENT_BY_PROJECT[projectId];

  const basePos = useMemo(
    () => new THREE.Vector3(isCompactViewport ? 0 : -1.8, isCompactViewport ? 3.5 : 2.8, isCompactViewport ? 12.2 : 10.6),
    [isCompactViewport],
  );
  const lookTarget = useMemo(
    () => new THREE.Vector3(isCompactViewport ? 0 : 1.35, 1.55, 0),
    [isCompactViewport],
  );

  useEffect(() => {
    if (reducedMotion) {
      camera.position.copy(basePos);
      camera.lookAt(lookTarget);
      return;
    }

    const tempPos = { x: basePos.x, y: basePos.y + 1.4, z: basePos.z + 4.5 };
    const tween = gsap.to(tempPos, {
      x: basePos.x,
      y: basePos.y,
      z: basePos.z,
      duration: 0.95,
      ease: 'power3.out',
      onUpdate: () => {
        camera.position.set(tempPos.x, tempPos.y, tempPos.z);
        camera.lookAt(lookTarget);
      },
    });
    return () => {
      tween.kill();
    };
  }, [basePos, camera, lookTarget, projectId, reducedMotion]);

  const geometries = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const octa = new THREE.OctahedronGeometry(1.1, 0);
    const torus = new THREE.TorusGeometry(2.6, 0.055, 12, 64);
    const smallTorus = new THREE.TorusGeometry(1.7, 0.04, 10, 48);
    const cylinder = new THREE.CylinderGeometry(0.28, 0.4, 1, 6);
    const floor = new THREE.CircleGeometry(22, 48);
    return { box, octa, torus, smallTorus, cylinder, floor };
  }, []);

  const materials = useMemo(() => {
    const graphite = new THREE.MeshStandardMaterial({
      color: '#0e1422',
      metalness: 0.55,
      roughness: 0.45,
    });
    const silver = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      metalness: 0.85,
      roughness: 0.22,
    });
    const floor = new THREE.MeshStandardMaterial({
      color: '#060910',
      metalness: 0.72,
      roughness: 0.28,
    });
    const accent = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.55,
      metalness: 0.4,
      roughness: 0.25,
    });
    return { graphite, silver, floor, accent };
  }, [accentHex]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useFrame((state, delta) => {
    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      if (centerpieceRef.current) {
        centerpieceRef.current.rotation.y += delta * 0.22;
        centerpieceRef.current.position.y = 2.0 + Math.sin(t * 0.7) * 0.1;
      }
      if (secondaryRingRef.current) {
        secondaryRingRef.current.rotation.z -= delta * 0.3;
      }

      const px = pointerOffset.current.x * (parallaxStrength * 0.85);
      const py = pointerOffset.current.y * (parallaxStrength * 0.45);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, basePos.x + px, 1 - Math.exp(-delta * 4));
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, basePos.y + py, 1 - Math.exp(-delta * 4));
      camera.lookAt(lookTarget);
    }
  });

  return (
    <group>
      <color attach="background" args={[colors.background.primary]} />
      <fogExp2 attach="fog" args={[colors.background.primary, 0.042]} />

      <ambientLight intensity={0.34} color="#94a3b8" />
      <directionalLight position={[10, 14, 8]} intensity={1.45} color="#e2e8f0" />
      <pointLight position={[0, 5.2, 2]} intensity={55} distance={28} decay={1.6} color={accentHex} />

      {/* Circular Obsidian Arena Floor */}
      <mesh
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        geometry={geometries.floor}
        material={materials.floor}
      />

      {/* Perimeter Colonnade Pillars framing the Project World */}
      {[-6.5, -3.5, 3.5, 6.5].map((px, i) => (
        <mesh
          key={px}
          position={[px, 4.5, -4.5 - (i % 2) * 2.5]}
          scale={[0.9, 9.5, 0.9]}
          geometry={geometries.box}
          material={materials.graphite}
        />
      ))}

      {/* Dedicated Architectural Centerpiece per Project */}
      <group position={[isCompactViewport ? 0 : -1.5, 0, 0]}>
        <mesh
          position={[0, 0.22, 0]}
          scale={[4.6, 0.44, 4.6]}
          geometry={geometries.box}
          material={materials.graphite}
        />

        <group ref={centerpieceRef} position={[0, 2.0, 0]}>
          {projectId === 'skill-arena' ? (
            <>
              <mesh geometry={geometries.torus} material={materials.silver} />
              <mesh
                ref={secondaryRingRef}
                rotation={[Math.PI / 2.4, 0.4, 0]}
                geometry={geometries.smallTorus}
                material={materials.accent}
              />
              <mesh scale={0.95} geometry={geometries.octa} material={materials.accent} />
            </>
          ) : null}

          {projectId === 'learnova-ai' ? (
            <>
              <mesh
                position={[-1.4, 0.2, 0.3]}
                rotation={[0.2, 0.35, 0.08]}
                scale={[1.45, 2.0, 0.1]}
                geometry={geometries.box}
                material={materials.silver}
              />
              <mesh scale={0.78} geometry={geometries.octa} material={materials.accent} />
              {[0, 1, 2].map((idx) => (
                <mesh
                  key={idx}
                  position={[1.35, (idx - 1) * 0.72, -idx * 0.25]}
                  rotation={[0, -0.35, 0]}
                  scale={[1.2, 0.48, 0.08]}
                  geometry={geometries.box}
                  material={idx === 1 ? materials.accent : materials.graphite}
                />
              ))}
            </>
          ) : null}

          {projectId === 'gamehub' ? (
            <>
              {[-1.5, -0.5, 0.5, 1.5].map((gx, idx) => (
                <mesh
                  key={gx}
                  position={[gx, (idx % 2 === 0 ? 0.25 : -0.25), -Math.abs(gx) * 0.3]}
                  scale={[0.68, 2.1, 0.28]}
                  geometry={geometries.box}
                  material={idx === 1 || idx === 2 ? materials.accent : materials.silver}
                />
              ))}
            </>
          ) : null}

          {projectId === 'n-queens-visualizer' ? (
            <group rotation={[0.28, 0.45, 0]}>
              <mesh scale={[3.4, 0.22, 3.4]} geometry={geometries.box} material={materials.graphite} />
              {[
                [-1.1, -0.38],
                [-0.38, 1.1],
                [0.38, -1.1],
                [1.1, 0.38],
              ].map(([qx, qz], idx) => (
                <mesh
                  key={idx}
                  position={[qx, 0.75, qz]}
                  scale={[0.45, 1.35, 0.45]}
                  geometry={geometries.cylinder}
                  material={materials.accent}
                />
              ))}
            </group>
          ) : null}
        </group>
      </group>
    </group>
  );
}
