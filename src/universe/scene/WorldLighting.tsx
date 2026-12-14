import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colors } from '@/design-system/tokens';
import { DESTINATION_INDEX, OPENING_CAMERA } from '../constants/destinations';
import type { DestinationId, UniverseMode } from '../types';

interface WorldLightingProps {
  mode: UniverseMode;
  activeDestination: DestinationId;
  isCompactViewport: boolean;
  enableSecondaryLight: boolean;
}

/**
 * Dynamic atmospheric lighting rig following the visitor along the architectural corridor.
 * Preserves high-contrast obsidian shadows, cool silver rim highlights, and restrained electric-blue core luminance.
 */
export function WorldLighting({
  mode,
  activeDestination,
  isCompactViewport,
  enableSecondaryLight,
}: WorldLightingProps) {
  const followerLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    const targetZ =
      mode === 'opening'
        ? OPENING_CAMERA.desktopLookAt[2] + 18
        : DESTINATION_INDEX[activeDestination].zoneZ;

    if (followerLightRef.current) {
      followerLightRef.current.position.z = THREE.MathUtils.lerp(
        followerLightRef.current.position.z,
        targetZ + 4,
        1 - Math.exp(-delta * 3.5),
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.position.z = THREE.MathUtils.lerp(
        rimLightRef.current.position.z,
        targetZ - 8,
        1 - Math.exp(-delta * 3.5),
      );
    }
  });

  return (
    <>
      <color attach="background" args={[colors.background.primary]} />
      <fogExp2
        attach="fog"
        args={[colors.background.primary, isCompactViewport ? 0.022 : 0.024]}
      />

      {/* Base obsidian architectural ambient bounce */}
      <ambientLight intensity={0.28} color="#94a8c4" />

      {/* Cool silver directional chiaroscuro rim from upper gallery */}
      <directionalLight position={[14, 24, 18]} intensity={1.4} color="#e2e8f0" />
      <directionalLight position={[-12, 16, -24]} intensity={0.75} color="#cbd5e1" />

      {/* Moving electric-blue key illuminator centered on the active architectural zone */}
      <pointLight
        ref={followerLightRef}
        position={[0, 6.2, 28]}
        intensity={isCompactViewport ? 48 : 65}
        distance={36}
        decay={1.55}
        color={colors.accent.electric}
      />

      {/* Moving crisp platinum edge spotlight */}
      {enableSecondaryLight ? (
        <pointLight
          ref={rimLightRef}
          position={[0, 8.5, 16]}
          intensity={32}
          distance={32}
          decay={1.6}
          color="#cbd5e1"
        />
      ) : null}

      {/* Distant Cathedral Slit Portal permanent monument beacon at corridor terminus */}
      <pointLight
        position={[0, 5.5, -148]}
        intensity={90}
        distance={48}
        decay={1.45}
        color={colors.accent.glow}
      />
    </>
  );
}
