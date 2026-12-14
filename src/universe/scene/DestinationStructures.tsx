import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';
import type { ProjectId } from '@/features/works/data/projects';
import { PROJECT_PORTAL_ORDER, PROJECT_PORTAL_POSITIONS } from '../constants/destinations';
import type { DestinationId } from '../types';

interface DestinationStructuresProps {
  activeDestination: DestinationId;
  focusedProject: ProjectId;
  reducedMotion: boolean;
  onHoverProject: (projectId: ProjectId) => void;
  onOpenProject: (projectId: ProjectId) => void;
}

const TECH_ORBIT_CLUSTERS = [
  { angle: 0, radius: 3.1, height: 0.7, color: '#3B82F6' },
  { angle: 1.05, radius: 3.1, height: -0.45, color: '#60A5FA' },
  { angle: 2.1, radius: 3.1, height: 0.55, color: '#93C5FD' },
  { angle: 3.14, radius: 3.1, height: -0.6, color: '#3B82F6' },
  { angle: 4.18, radius: 3.1, height: 0.4, color: '#60A5FA' },
  { angle: 5.23, radius: 3.1, height: -0.35, color: '#93C5FD' },
] as const;

/**
 * Spatial 3D monuments anchored at Destinations 01–04 along the architectural corridor:
 * 01 Identity Prism Core (z = +10)
 * 02 Project Archive Interactive Portal Colonnade (z = -28)
 * 03 Technology Orbital Constellation Sculpture (z = -66)
 * 04 Journey Chronological Viaduct Pylons (z = -104)
 */
export function DestinationStructures({
  activeDestination,
  focusedProject,
  reducedMotion,
  onHoverProject,
  onOpenProject,
}: DestinationStructuresProps) {
  const identityGyroRef = useRef<THREE.Group>(null);
  const techOrbitRef = useRef<THREE.Group>(null);
  const portalCoreRefs = useRef<Record<string, THREE.Object3D | null>>({});

  const geometries = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const octa = new THREE.OctahedronGeometry(0.95, 0);
    const torus = new THREE.TorusGeometry(2.3, 0.045, 10, 48);
    const smallTorus = new THREE.TorusGeometry(1.55, 0.035, 10, 42);
    const ringFloor = new THREE.RingGeometry(1.15, 1.24, 36);
    const pillar = new THREE.CylinderGeometry(0.32, 0.44, 1, 6);
    return { box, octa, torus, smallTorus, ringFloor, pillar };
  }, []);

  const materials = useMemo(() => {
    const graphite = new THREE.MeshStandardMaterial({
      color: '#141c2c',
      metalness: 0.55,
      roughness: 0.45,
    });
    const brushedSilver = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      metalness: 0.85,
      roughness: 0.24,
    });
    const electricCore = new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      emissive: colors.accent.electric,
      emissiveIntensity: 1.35,
      metalness: 0.3,
      roughness: 0.25,
    });
    return { graphite, brushedSilver, electricCore };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    if (identityGyroRef.current) {
      identityGyroRef.current.rotation.y += delta * 0.28;
      identityGyroRef.current.rotation.x = Math.sin(t * 0.4) * 0.16;
    }

    if (techOrbitRef.current) {
      techOrbitRef.current.rotation.y += delta * 0.2;
    }

    for (const id of PROJECT_PORTAL_ORDER) {
      const obj = portalCoreRefs.current[id];
      if (!obj) continue;
      const isFocused = activeDestination === 'archive' && focusedProject === id;
      obj.rotation.y += delta * (isFocused ? 0.65 : 0.2);
      obj.position.y = 2.15 + Math.sin(t * 1.1 + id.length) * (isFocused ? 0.12 : 0.05);
    }
  });

  return (
    <group>
      {/* DESTINATION 01 — IDENTITY: Gyroscopic Prism Core Monument (z = +10) */}
      <group position={[-2.6, 0, 10]}>
        <mesh
          position={[0, 0.35, 0]}
          scale={[3.2, 0.7, 3.2]}
          geometry={geometries.box}
          material={materials.graphite}
        />
        <group ref={identityGyroRef} position={[0, 2.75, 0]}>
          <mesh geometry={geometries.torus} material={materials.brushedSilver} />
          <mesh
            rotation={[Math.PI / 2.6, 0.4, 0]}
            geometry={geometries.smallTorus}
            material={materials.brushedSilver}
          />
          <mesh geometry={geometries.octa} material={materials.electricCore} />
        </group>
      </group>

      {/* DESTINATION 02 — PROJECT ARCHIVE: 4 Distinct Architectural Portals (z = -28) */}
      <group>
        {PROJECT_PORTAL_ORDER.map((projectId) => {
          const portal = PROJECT_PORTAL_POSITIONS[projectId];
          const isFocused = focusedProject === projectId;

          return (
            <group
              key={projectId}
              position={[portal.position[0], 0, portal.position[2]]}
              onPointerOver={(e) => {
                e.stopPropagation();
                onHoverProject(projectId);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                onOpenProject(projectId);
              }}
            >
              {/* Stepped Architectural Plinth */}
              <mesh
                position={[0, 0.25, 0]}
                scale={[2.1, 0.5, 2.1]}
                geometry={geometries.box}
                material={materials.graphite}
              />

              {/* Floor Light Reticle Ring (brightens when focused) */}
              <mesh
                position={[0, 0.03, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                geometry={geometries.ringFloor}
              >
                <meshBasicMaterial
                  color={portal.accent}
                  transparent
                  opacity={isFocused ? 0.92 : 0.28}
                />
              </mesh>

              {/* Twin flanking vertical portal pylons */}
              <mesh
                position={[-0.85, 2.35, 0]}
                scale={[0.22, 4.2, 0.42]}
                geometry={geometries.box}
                material={materials.graphite}
              />
              <mesh
                position={[0.85, 2.35, 0]}
                scale={[0.22, 4.2, 0.42]}
                geometry={geometries.box}
                material={materials.graphite}
              />
              {/* Lintel bridge */}
              <mesh
                position={[0, 4.4, 0]}
                scale={[2.0, 0.22, 0.5]}
                geometry={geometries.box}
                material={materials.brushedSilver}
              />

              {/* Distinct Center Sculpture per Project */}
              <group
                ref={(el) => {
                  portalCoreRefs.current[projectId] = el;
                }}
                position={[0, 2.15, 0]}
              >
                {projectId === 'skill-arena' ? (
                  <>
                    <mesh scale={0.78} geometry={geometries.octa}>
                      <meshStandardMaterial
                        color={portal.accent}
                        emissive={portal.accent}
                        emissiveIntensity={isFocused ? 1.8 : 0.7}
                        metalness={0.5}
                        roughness={0.25}
                      />
                    </mesh>
                    <mesh scale={0.55} geometry={geometries.smallTorus} material={materials.brushedSilver} />
                  </>
                ) : null}

                {projectId === 'learnova-ai' ? (
                  <>
                    <mesh rotation={[0.25, 0.4, 0.1]} scale={[0.95, 1.35, 0.08]} geometry={geometries.box}>
                      <meshStandardMaterial
                        color={portal.accent}
                        emissive={portal.accent}
                        emissiveIntensity={isFocused ? 1.6 : 0.6}
                        metalness={0.4}
                        roughness={0.2}
                      />
                    </mesh>
                    <mesh position={[0, 0.4, 0.18]} scale={[0.7, 0.9, 0.06]} geometry={geometries.box} material={materials.brushedSilver} />
                  </>
                ) : null}

                {projectId === 'gamehub' ? (
                  <>
                    <mesh position={[-0.25, -0.15, 0]} scale={[0.38, 1.15, 0.26]} geometry={geometries.box} material={materials.brushedSilver} />
                    <mesh position={[0.25, 0.15, 0.12]} scale={[0.38, 1.35, 0.26]} geometry={geometries.box}>
                      <meshStandardMaterial
                        color={portal.accent}
                        emissive={portal.accent}
                        emissiveIntensity={isFocused ? 1.65 : 0.6}
                        metalness={0.5}
                        roughness={0.25}
                      />
                    </mesh>
                  </>
                ) : null}

                {projectId === 'n-queens-visualizer' ? (
                  <>
                    <mesh position={[0, -0.55, 0]} scale={[1.15, 0.18, 1.15]} geometry={geometries.box} material={materials.graphite} />
                    <mesh position={[-0.26, 0.05, 0.18]} scale={[0.26, 1.1, 0.26]} geometry={geometries.pillar}>
                      <meshStandardMaterial
                        color={portal.accent}
                        emissive={portal.accent}
                        emissiveIntensity={isFocused ? 1.75 : 0.65}
                      />
                    </mesh>
                    <mesh position={[0.26, -0.1, -0.18]} scale={[0.24, 0.85, 0.24]} geometry={geometries.pillar} material={materials.brushedSilver} />
                  </>
                ) : null}
              </group>
            </group>
          );
        })}
      </group>

      {/* DESTINATION 03 — TECHNOLOGY: Orbital Constellation Foundry (z = -66) */}
      <group position={[2.1, 2.5, -66]}>
        <mesh scale={0.62} geometry={geometries.octa} material={materials.electricCore} />
        <group ref={techOrbitRef}>
          <mesh rotation={[Math.PI / 2.2, 0.2, 0]} scale={1.35} geometry={geometries.torus} material={materials.brushedSilver} />
          <mesh rotation={[-Math.PI / 3, 0.5, 0]} scale={1.05} geometry={geometries.torus}>
            <meshBasicMaterial color={colors.accent.electric} transparent opacity={0.45} />
          </mesh>
          {TECH_ORBIT_CLUSTERS.map((node, idx) => (
            <mesh
              key={idx}
              position={[
                Math.cos(node.angle) * node.radius,
                node.height,
                Math.sin(node.angle) * node.radius,
              ]}
              scale={0.34}
              geometry={geometries.octa}
            >
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={0.9}
                metalness={0.6}
                roughness={0.25}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* DESTINATION 04 — JOURNEY: Chronological Viaduct Pylon Arches (z = -104) */}
      <group position={[-1.8, 0, -104]}>
        {/* Arch 1: 2024–2028 Education */}
        <group position={[-1.6, 0, 2.4]}>
          <mesh position={[0, 2.4, 0]} scale={[0.9, 4.8, 0.9]} geometry={geometries.box} material={materials.graphite} />
          <mesh position={[0, 4.9, 0]} scale={[1.35, 0.3, 1.35]} geometry={geometries.box} material={materials.electricCore} />
        </group>
        {/* Arch 2: Feb 2026 Internship */}
        <group position={[1.4, 0, -2.6]}>
          <mesh position={[0, 2.9, 0]} scale={[0.9, 5.8, 0.9]} geometry={geometries.box} material={materials.graphite} />
          <mesh position={[0, 5.9, 0]} scale={[1.35, 0.3, 1.35]} geometry={geometries.box} material={materials.electricCore} />
        </group>
        {/* Linking structural timeline truss */}
        <mesh
          position={[-0.1, 3.2, -0.1]}
          rotation={[0, -0.55, 0]}
          scale={[0.14, 0.14, 6.2]}
          geometry={geometries.box}
          material={materials.brushedSilver}
        />
      </group>
    </group>
  );
}
