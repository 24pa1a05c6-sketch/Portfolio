import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';

interface EnvironmentArchitectureProps {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  monolithCount: number;
  enableFloatingShards: boolean;
}

interface MonolithSpec {
  position: [number, number, number];
  scale: [number, number, number];
  rotationY: number;
}

const MONOLITHS: readonly MonolithSpec[] = [
  { position: [-6.8, -0.6, -7.5], scale: [1.1, 6.2, 1.1], rotationY: 0.2 },
  { position: [6.4, -0.4, -6.8], scale: [1.2, 7.0, 1.2], rotationY: -0.25 },
  { position: [-4.4, -1.2, -11.0], scale: [1.5, 8.5, 1.4], rotationY: -0.15 },
  { position: [8.8, -1.0, -10.5], scale: [1.8, 9.2, 1.6], rotationY: 0.12 },
  { position: [0.4, -1.5, -14.0], scale: [2.4, 10.5, 1.6], rotationY: 0 },
  { position: [-9.2, 0.2, -13.5], scale: [1.6, 8.0, 1.5], rotationY: 0.35 },
  { position: [4.6, -1.8, -4.2], scale: [0.55, 3.2, 0.55], rotationY: -0.1 },
  { position: [-3.2, -2.0, -4.8], scale: [0.6, 2.8, 0.6], rotationY: 0.18 },
];

const COMPACT_MONOLITHS: readonly MonolithSpec[] = [
  { position: [-3.8, -0.6, -8.5], scale: [1.0, 6.5, 1.0], rotationY: 0.2 },
  { position: [3.9, -0.4, -8.0], scale: [1.0, 6.8, 1.0], rotationY: -0.2 },
  { position: [-2.2, -1.2, -12.5], scale: [1.4, 8.5, 1.2], rotationY: 0.08 },
  { position: [2.4, -1.2, -12.5], scale: [1.4, 8.5, 1.2], rotationY: -0.08 },
];

const FLOATING_SHARDS: readonly { position: [number, number, number]; size: number }[] = [
  { position: [-1.4, 1.65, -2.1], size: 0.18 },
  { position: [4.1, 1.85, -1.6], size: 0.22 },
  { position: [3.85, -1.15, 0.45], size: 0.14 },
  { position: [-2.25, -1.05, -2.8], size: 0.16 },
];

/**
 * Environmental Architecture:
 * Reuses shared geometries & materials across monoliths and shards with clean GPU disposal.
 */
export function EnvironmentArchitecture({
  reducedMotion,
  isCompactViewport,
  monolithCount,
  enableFloatingShards,
}: EnvironmentArchitectureProps) {
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);

  const resources = useMemo(() => {
    const monolithGeo = new THREE.BoxGeometry(1, 1, 1);
    const shardGeo = new THREE.OctahedronGeometry(1, 0);
    const floorGeo = new THREE.CircleGeometry(24, 40);
    const innerRingGeo = new THREE.RingGeometry(2.75, 2.78, 56);
    const outerRingGeo = new THREE.RingGeometry(4.4, 4.42, 56);

    const monolithMat = new THREE.MeshStandardMaterial({
      color: '#080c14',
      metalness: 0.22,
      roughness: 0.85,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#060910',
      metalness: 0.48,
      roughness: 0.42,
    });
    const ringLineMat = new THREE.MeshBasicMaterial({
      color: colors.accent.electric,
      transparent: true,
      opacity: 0.18,
    });
    const shardMat = new THREE.MeshStandardMaterial({
      color: '#6b7d96',
      metalness: 0.8,
      roughness: 0.25,
    });

    return {
      monolithGeo,
      shardGeo,
      floorGeo,
      innerRingGeo,
      outerRingGeo,
      monolithMat,
      floorMat,
      ringLineMat,
      shardMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(resources).forEach((item) => item.dispose());
    };
  }, [resources]);

  useFrame((state, delta) => {
    if (reducedMotion || !enableFloatingShards) return;
    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.05);

    FLOATING_SHARDS.forEach((spec, idx) => {
      const mesh = shardRefs.current[idx];
      if (!mesh) return;
      mesh.position.y = spec.position[1] + Math.sin(t * (0.85 + idx * 0.14) + idx) * 0.14;
      mesh.rotation.y += clampedDelta * (0.28 + idx * 0.06);
      mesh.rotation.x += clampedDelta * 0.14;
    });
  });

  const activeMonoliths = (isCompactViewport ? COMPACT_MONOLITHS : MONOLITHS).slice(
    0,
    monolithCount,
  );
  const floorOriginX = isCompactViewport ? 0 : 1.75;
  const floorOriginZ = isCompactViewport ? -1.6 : -0.8;

  return (
    <group>
      {activeMonoliths.map((item, index) => (
        <mesh
          key={`monolith-${index}`}
          geometry={resources.monolithGeo}
          material={resources.monolithMat}
          position={item.position}
          scale={item.scale}
          rotation={[0, item.rotationY, 0]}
        />
      ))}

      <group position={[floorOriginX, -2.35, floorOriginZ]}>
        <mesh
          geometry={resources.floorGeo}
          material={resources.floorMat}
          rotation={[-Math.PI / 2, 0, 0]}
        />
        <mesh
          geometry={resources.innerRingGeo}
          material={resources.ringLineMat}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.01, 0]}
        />
        <mesh
          geometry={resources.outerRingGeo}
          material={resources.ringLineMat}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.01, 0]}
        />
      </group>

      {enableFloatingShards
        ? FLOATING_SHARDS.map((shard, index) => (
            <mesh
              key={`shard-${index}`}
              ref={(el) => {
                shardRefs.current[index] = el;
              }}
              geometry={resources.shardGeo}
              material={resources.shardMat}
              position={shard.position}
              scale={shard.size}
            />
          ))
        : null}
    </group>
  );
}
