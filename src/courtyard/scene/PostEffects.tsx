import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import type { BloomEffect } from 'postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import {
  phase2Anim,
  phase3Anim,
  usePortfolioStore,
} from '../state/usePortfolioStore';

interface PostEffectsProps {
  isCompactViewport: boolean;
  reducedMotion: boolean;
  enableChromaticAberration: boolean;
  enableNoise: boolean;
}

const CHROMA_OFFSET = new THREE.Vector2(0.00032, 0.00032);
const ZERO_CHROMA_OFFSET = new THREE.Vector2(0, 0);

/**
 * Restrained cinema post-processing:
 * - Dynamic Bloom intensity driven cleanly by active phase channels
 * - Low film grain (0.04) keeping reflections smooth
 * - Vignette framing outer shadows toward #050608
 */
export function PostEffects({
  isCompactViewport,
  reducedMotion,
  enableChromaticAberration,
  enableNoise,
}: PostEffectsProps) {
  const bloomRef = useRef<BloomEffect | null>(null);
  const baseIntensity = isCompactViewport ? 0.34 : 0.44;

  useFrame(() => {
    if (!bloomRef.current) return;
    const { courtyardVisible, stage } = usePortfolioStore.getState();

    if (reducedMotion) {
      bloomRef.current.intensity = baseIntensity;
      return;
    }

    const activeRaw =
      !courtyardVisible || stage === 'bursting'
        ? phase2Anim.bloomIntensity
        : phase3Anim.bloomIntensity;

    bloomRef.current.intensity = isCompactViewport
      ? Math.min(2.6, activeRaw)
      : activeRaw;
  });

  return (
    <EffectComposer frameBufferType={THREE.HalfFloatType} multisampling={0}>
      <Bloom
        ref={bloomRef}
        mipmapBlur
        luminanceThreshold={0.86}
        luminanceSmoothing={0.35}
        intensity={baseIntensity}
      />
      {enableChromaticAberration ? (
        <ChromaticAberration
          offset={reducedMotion ? ZERO_CHROMA_OFFSET : CHROMA_OFFSET}
          radialModulation
          modulationOffset={0.55}
        />
      ) : (
        <></>
      )}
      {enableNoise ? (
        <Noise
          premultiply
          blendFunction={BlendFunction.SOFT_LIGHT}
          opacity={0.04}
        />
      ) : (
        <></>
      )}
      <Vignette eskil={false} offset={0.32} darkness={0.54} />
    </EffectComposer>
  );
}
