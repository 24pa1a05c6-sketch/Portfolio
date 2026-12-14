import { colors } from '@/design-system/tokens';

/**
 * Controlled JDDS atmospheric lighting rig:
 * deep midnight ambient fill, cool silver key, and electric-blue rim accents.
 */
export function LightingFoundation() {
  return (
    <>
      <color attach="background" args={[colors.background.primary]} />
      <fogExp2 attach="fog" args={[colors.background.primary, 0.085]} />

      <ambientLight intensity={0.28} color="#94a3b8" />
      <directionalLight
        position={[4, 5, 4]}
        intensity={1.1}
        color="#f4f6fa"
      />
      <directionalLight
        position={[-5, -2, -3]}
        intensity={1.45}
        color={colors.accent.electric}
      />
      <pointLight
        position={[0, 2.2, 2.2]}
        intensity={1.2}
        distance={10}
        color={colors.accent.glow}
      />
    </>
  );
}
