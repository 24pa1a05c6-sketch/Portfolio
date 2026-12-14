import type { MutableRefObject } from 'react';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import {
  DESTINATION_INDEX,
  OPENING_CAMERA,
  PROJECT_PORTAL_POSITIONS,
} from '../constants/destinations';
import type { DestinationId, UniverseMode } from '../types';
import type { ProjectId } from '@/features/works/data/projects';

interface CameraControllerProps {
  mode: UniverseMode;
  activeDestination: DestinationId;
  focusedProject: ProjectId;
  introComplete: boolean;
  isCompactViewport: boolean;
  reducedMotion: boolean;
  parallaxStrength: number;
  pointerOffset: MutableRefObject<{ x: number; y: number }>;
}

/**
 * GSAP-coordinated spatial CameraController:
 * Flies smoothly down the architectural corridor between Opening -> Identity -> Archive -> Tech -> Journey -> Connection,
 * and subtly aims toward the focused Project Portal in Destination 02.
 */
export function CameraController({
  mode,
  activeDestination,
  focusedProject,
  introComplete,
  isCompactViewport,
  reducedMotion,
  parallaxStrength,
  pointerOffset,
}: CameraControllerProps) {
  const { camera } = useThree();
  const initialPos =
    mode === 'destination'
      ? (isCompactViewport
          ? DESTINATION_INDEX[activeDestination].mobileCameraPos
          : DESTINATION_INDEX[activeDestination].cameraPos)
      : OPENING_CAMERA.introStartPos;

  const initialLook =
    mode === 'destination'
      ? (isCompactViewport
          ? DESTINATION_INDEX[activeDestination].mobileCameraLookAt
          : DESTINATION_INDEX[activeDestination].cameraLookAt)
      : OPENING_CAMERA.introStartLookAt;

  const basePosRef = useRef(
    new THREE.Vector3(initialPos[0], initialPos[1], initialPos[2] + (mode === 'destination' ? 5 : 0)),
  );
  const lookAtRef = useRef(
    new THREE.Vector3(initialLook[0], initialLook[1], initialLook[2]),
  );
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const lookTweenRef = useRef<gsap.core.Tween | null>(null);
  const parallaxX = useRef(0);
  const parallaxY = useRef(0);

  useEffect(() => {
    // Project worlds manage their own local camera rig
    if (mode === 'project') return;

    let targetPos: readonly [number, number, number];
    let targetLook: readonly [number, number, number];

    if (mode === 'opening') {
      if (!introComplete) {
        targetPos = OPENING_CAMERA.introStartPos;
        targetLook = OPENING_CAMERA.introStartLookAt;
      } else {
        targetPos = isCompactViewport ? OPENING_CAMERA.mobilePos : OPENING_CAMERA.desktopPos;
        targetLook = isCompactViewport
          ? OPENING_CAMERA.mobileLookAt
          : OPENING_CAMERA.desktopLookAt;
      }
    } else {
      const spec = DESTINATION_INDEX[activeDestination];
      targetPos = isCompactViewport ? spec.mobileCameraPos : spec.cameraPos;
      targetLook = isCompactViewport ? spec.mobileCameraLookAt : spec.cameraLookAt;

      // Subtle camera aim bias toward hovered/focused portal inside Project Archive
      if (activeDestination === 'archive' && !isCompactViewport) {
        const portal = PROJECT_PORTAL_POSITIONS[focusedProject];
        targetLook = [
          portal.position[0] * 0.28,
          1.75,
          portal.position[2],
        ];
      }
    }

    tweenRef.current?.kill();
    lookTweenRef.current?.kill();

    if (reducedMotion) {
      basePosRef.current.set(targetPos[0], targetPos[1], targetPos[2]);
      lookAtRef.current.set(targetLook[0], targetLook[1], targetLook[2]);
      camera.position.copy(basePosRef.current);
      camera.lookAt(lookAtRef.current);
      return;
    }

    const duration = mode === 'opening' && !introComplete ? 0.5 : 1.15;

    tweenRef.current = gsap.to(basePosRef.current, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration,
      ease: 'power3.inOut',
    });

    lookTweenRef.current = gsap.to(lookAtRef.current, {
      x: targetLook[0],
      y: targetLook[1],
      z: targetLook[2],
      duration,
      ease: 'power3.inOut',
    });

    return () => {
      tweenRef.current?.kill();
      lookTweenRef.current?.kill();
    };
  }, [
    activeDestination,
    camera,
    focusedProject,
    introComplete,
    isCompactViewport,
    mode,
    reducedMotion,
  ]);

  useFrame((_, delta) => {
    if (mode === 'project') return;

    if (reducedMotion) {
      camera.position.copy(basePosRef.current);
      camera.lookAt(lookAtRef.current);
      return;
    }

    const damp = 1 - Math.exp(-delta * 5);
    const targetPx = pointerOffset.current.x * parallaxStrength;
    const targetPy = pointerOffset.current.y * (parallaxStrength * 0.55);

    parallaxX.current = THREE.MathUtils.lerp(parallaxX.current, targetPx, damp);
    parallaxY.current = THREE.MathUtils.lerp(parallaxY.current, targetPy, damp);

    camera.position.set(
      basePosRef.current.x + parallaxX.current,
      basePosRef.current.y + parallaxY.current,
      basePosRef.current.z,
    );
    camera.lookAt(lookAtRef.current);
  });

  return null;
}
