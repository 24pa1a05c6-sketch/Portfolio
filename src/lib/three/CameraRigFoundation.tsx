import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraRigFoundationProps {
  reducedMotion: boolean;
  basePosition?: [number, number, number];
  parallaxStrength?: number;
}

/**
 * Lightweight camera rig foundation with smooth damped pointer parallax.
 * Extended in Phase 2/4 with scroll-synchronized camera choreography.
 */
export function CameraRigFoundation({
  reducedMotion,
  basePosition = [0, 0.15, 5.4],
  parallaxStrength = 0.28,
}: CameraRigFoundationProps) {
  const { camera, pointer } = useThree();
  const targetVec = new THREE.Vector3(...basePosition);

  useFrame((_, delta) => {
    if (reducedMotion) {
      camera.position.set(...basePosition);
      camera.lookAt(0, 0, 0);
      return;
    }

    const damping = 1 - Math.exp(-3.5 * delta);
    targetVec.set(
      basePosition[0] + pointer.x * parallaxStrength,
      basePosition[1] + pointer.y * (parallaxStrength * 0.65),
      basePosition[2],
    );

    camera.position.lerp(targetVec, damping);
    camera.lookAt(0, 0, 0);
  });

  return null;
}
