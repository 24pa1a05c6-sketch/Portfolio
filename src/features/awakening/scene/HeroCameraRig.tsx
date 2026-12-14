import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ensureGsapRegistered, gsap } from '@/lib/animation/gsapConfig';

interface HeroCameraRigProps {
  reducedMotion: boolean;
  isCompactViewport: boolean;
  parallaxStrength: number;
  skipArrival: boolean;
  pointerOffset: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Cinematic opening camera rig:
 * Performs a restrained wide-to-hero arrival sweep on first visit,
 * then settles into adaptive mouse/touch parallax without drifting the headline out of frame.
 */
export function HeroCameraRig({
  reducedMotion,
  isCompactViewport,
  parallaxStrength,
  skipArrival,
  pointerOffset,
}: HeroCameraRigProps) {
  const { camera } = useThree();
  const basePositionRef = useRef({
    x: 0,
    y: isCompactViewport ? 0.35 : 0.15,
    z: isCompactViewport ? 8.1 : 6.75,
  });
  const lookAtTarget = useRef(
    new THREE.Vector3(isCompactViewport ? 0 : 0.55, isCompactViewport ? 0.45 : 0.05, -0.8),
  );

  useEffect(() => {
    const targetX = 0;
    const targetY = isCompactViewport ? 0.35 : 0.15;
    const targetZ = isCompactViewport ? 8.1 : 6.75;

    lookAtTarget.current.set(
      isCompactViewport ? 0 : 0.55,
      isCompactViewport ? 0.45 : 0.05,
      -0.8,
    );

    if (reducedMotion || skipArrival) {
      basePositionRef.current.x = targetX;
      basePositionRef.current.y = targetY;
      basePositionRef.current.z = targetZ;
      camera.position.set(targetX, targetY, targetZ);
      camera.lookAt(lookAtTarget.current);
      return;
    }

    ensureGsapRegistered();

    basePositionRef.current.x = isCompactViewport ? 0 : -0.35;
    basePositionRef.current.y = isCompactViewport ? 0.75 : 0.52;
    basePositionRef.current.z = isCompactViewport ? 9.8 : 8.9;
    camera.position.set(
      basePositionRef.current.x,
      basePositionRef.current.y,
      basePositionRef.current.z,
    );

    const tween = gsap.to(basePositionRef.current, {
      x: targetX,
      y: targetY,
      z: targetZ,
      duration: 1.85,
      ease: 'expo.out',
    });

    return () => {
      tween.kill();
    };
  }, [camera, isCompactViewport, reducedMotion, skipArrival]);

  useFrame((_, delta) => {
    const base = basePositionRef.current;

    if (reducedMotion) {
      camera.position.set(base.x, base.y, base.z);
      camera.lookAt(lookAtTarget.current);
      return;
    }

    const targetX = base.x + pointerOffset.current.x * parallaxStrength;
    const targetY = base.y + pointerOffset.current.y * (parallaxStrength * 0.55);
    const damping = 1 - Math.exp(-3.2 * Math.min(delta, 0.05));

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, damping);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, damping);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, base.z, damping);
    camera.lookAt(lookAtTarget.current);
  });

  return null;
}
