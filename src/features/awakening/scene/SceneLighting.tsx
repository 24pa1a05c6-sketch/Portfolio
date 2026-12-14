import { colors } from '@/design-system/tokens';

interface SceneLightingProps {
  isCompactViewport: boolean;
  enableSecondaryLight: boolean;
}

/**
 * Atmospheric lighting rig for Act I — The Awakening.
 * Balances cool silver architectural edge lighting with restrained electric-blue core luminance.
 */
export function SceneLighting({
  isCompactViewport,
  enableSecondaryLight,
}: SceneLightingProps) {
  return (
    <>
      <fogExp2
        attach="fog"
        args={[colors.background.primary, isCompactViewport ? 0.062 : 0.072]}
      />

      <ambientLight intensity={0.3} color="#9bb0cc" />

      <directionalLight position={[5, 6.5, 5]} intensity={1.35} color="#e6edf7" />

      <directionalLight
        position={[-3.5, 3, 4.5]}
        intensity={0.58}
        color="#cbd5e1"
      />

      <directionalLight
        position={[-4, 1.5, -6]}
        intensity={1.75}
        color={colors.accent.electric}
      />

      <pointLight
        position={[isCompactViewport ? 0 : 1.7, isCompactViewport ? 1.25 : 0.1, -0.4]}
        intensity={isCompactViewport ? 2.4 : 3.2}
        distance={11}
        decay={1.8}
        color={colors.accent.glow}
      />

      {enableSecondaryLight ? (
        <pointLight
          position={[-3.5, -1.6, 2.5]}
          intensity={0.65}
          distance={9}
          decay={2}
          color={colors.accent.deep}
        />
      ) : null}
    </>
  );
}
