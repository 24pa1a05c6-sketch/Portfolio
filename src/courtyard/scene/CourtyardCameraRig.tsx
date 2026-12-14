import type { MutableRefObject } from 'react';
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { COURTYARD_PROJECTS } from '../data/projectsMeta';
import {
  phase2Anim,
  phase3Anim,
  phase4Anim,
  phase5Anim,
  usePortfolioStore,
} from '../state/usePortfolioStore';
import { CONTACT_TREE_WORLD_POS } from './ParticleTree';

interface CourtyardCameraRigProps {
  isCompactViewport: boolean;
  reducedMotion: boolean;
  pointerOffset: MutableRefObject<{ x: number; y: number }>;
}

const THRESHOLD_PARALLAX = THREE.MathUtils.degToRad(3);
const COURTYARD_PARALLAX = THREE.MathUtils.degToRad(4);
const PROJECT_PARALLAX = THREE.MathUtils.degToRad(2);

/**
 * Unified single-canvas Camera Rig covering:
 * - Threshold ('loading' | 'threshold'): Low threshold camera + 3° parallax
 * - Courtyard Reveal ('bursting'): Dollies forward +3 -> 0 units
 * - Courtyard Overview ('courtyard'): Low FOV-50 eye height + slow drift + 4° parallax
 * - Project Fly-In & Close View ('flying' | 'project'): Smoothly interpolates (phase3Anim.flyProgress)
 *   to a 3/4 view placing the sculpture on right-center (leaving left negative space for Phase 4 text).
 *   Disables parallax while flying and caps parallax at 2° in settled project view.
 */
export function CourtyardCameraRig({
  isCompactViewport,
  reducedMotion,
  pointerOffset,
}: CourtyardCameraRigProps) {
  const { camera, size } = useThree();
  const stage = usePortfolioStore((s) => s.stage);
  const courtyardVisible = usePortfolioStore((s) => s.courtyardVisible);
  const isPortraitViewport = size.width / Math.max(1, size.height) < 1.0;

  const lookVecRef = useRef(new THREE.Vector3(0, 1.24, 0));
  const basePosVec = useRef(new THREE.Vector3());
  const overviewPosVec = useRef(new THREE.Vector3());
  const overviewLookVec = useRef(new THREE.Vector3(0, 1.85, -11.4));
  const prevProjectPosVec = useRef(new THREE.Vector3());
  const prevProjectLookVec = useRef(new THREE.Vector3());
  const projectPosVec = useRef(new THREE.Vector3());
  const projectLookVec = useRef(new THREE.Vector3());
  const orbitPosVec = useRef(new THREE.Vector3());
  const orbitLookVec = useRef(new THREE.Vector3());
  const contactPosVec = useRef(new THREE.Vector3());
  const contactLookVec = useRef(new THREE.Vector3());
  const offsetVecRef = useRef(new THREE.Vector3());

  const dampedYaw = useRef(0);
  const dampedPitch = useRef(0);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const isThreshold = !courtyardVisible && stage !== 'contact' && phase5Anim.contactMix < 0.01;

    if (isThreshold) {
      const tPos: readonly [number, number, number] = isCompactViewport
        ? [0, 1.15, 4.85]
        : [0, 1.12, 4.35];
      const zPush = stage === 'bursting' ? -(1 - phase2Anim.cubeScale) * 2.2 : 0;

      if (reducedMotion) {
        camera.position.set(tPos[0], tPos[1], tPos[2]);
        camera.lookAt(0, 1.24, 0);
        return;
      }

      const alpha = 1 - Math.exp(-delta * 4.2);
      dampedYaw.current = THREE.MathUtils.lerp(
        dampedYaw.current,
        pointerOffset.current.x * THRESHOLD_PARALLAX,
        alpha,
      );
      dampedPitch.current = THREE.MathUtils.lerp(
        dampedPitch.current,
        pointerOffset.current.y * (THRESHOLD_PARALLAX * 0.65),
        alpha,
      );

      lookVecRef.current.set(0, 1.24, 0);
      offsetVecRef.current.set(tPos[0], tPos[1], tPos[2] + zPush).sub(lookVecRef.current);
      const radius = offsetVecRef.current.length();

      camera.position.set(
        tPos[0] + Math.sin(dampedYaw.current) * radius * 0.55 + Math.sin(t * 0.25) * 0.06,
        tPos[1] + Math.sin(dampedPitch.current) * radius * 0.42 + Math.cos(t * 0.2) * 0.03,
        tPos[2] + zPush,
      );
      camera.lookAt(lookVecRef.current);
      return;
    }

    // Courtyard Overview vs Close 3/4 Project View interpolation
    const dollyBack = stage === 'bursting' ? phase2Anim.dollyBackOffset : 0;
    const overviewPos: readonly [number, number, number] = isPortraitViewport
      ? [0, 4.1, 25.0 + dollyBack]
      : [0, 1.65, 10.2 + dollyBack];

    overviewPosVec.current.set(...overviewPos);
    overviewLookVec.current.set(0, isPortraitViewport ? 1.35 : 1.5, isPortraitViewport ? -5.5 : -11.4);

    const computeProjectFrame = (
      specIndex: number,
      outPos: THREE.Vector3,
      outLook: THREE.Vector3,
    ) => {
      const spec = COURTYARD_PROJECTS[specIndex] ?? COURTYARD_PROJECTS[0];
      const [px, , pz] = spec.position;
      const cy = isCompactViewport ? spec.baseY - 0.16 : spec.baseY;

      if (isPortraitViewport) {
        // Shift look target down on compact portrait so 3D sculpture sits high in upper ~36% above stacked text
        outPos.set(px < 0 ? px + 0.3 : px - 0.3, cy + 0.25, pz + 7.4);
        outLook.set(px, cy - 1.15, pz);
      } else if (px < 0) {
        // Left-side sculptures: camera stands slightly inward-right looking outward-left so dark charcoal
        // wall sits behind left text column while sculpture stays framed at right-center
        outPos.set(px + 0.92, cy + 0.14, pz + 5.75);
        outLook.set(px - 1.05, cy, pz);
      } else {
        // Right-side sculptures: stand left & closer, angling outward-right so Gate moves off toward left edge
        outPos.set(px - 3.25, cy + 0.14, pz + 4.75);
        outLook.set(px - 1.25, cy, pz);
      }
    };

    computeProjectFrame(phase3Anim.flyTargetIndex, projectPosVec.current, projectLookVec.current);
    if (phase3Anim.switchProgress < 1) {
      computeProjectFrame(
        phase3Anim.prevTargetIndex,
        prevProjectPosVec.current,
        prevProjectLookVec.current,
      );
      projectPosVec.current.lerpVectors(
        prevProjectPosVec.current,
        projectPosVec.current,
        phase3Anim.switchProgress,
      );
      projectLookVec.current.lerpVectors(
        prevProjectLookVec.current,
        projectLookVec.current,
        phase3Anim.switchProgress,
      );
    }

    const flyMix = phase3Anim.flyProgress;
    basePosVec.current.copy(overviewPosVec.current).lerp(projectPosVec.current, flyMix);
    lookVecRef.current.copy(overviewLookVec.current).lerp(projectLookVec.current, flyMix);

    // Phase 5 About Orbit blend: smoothly orbits the courtyard while keeping left side open for About text
    const orbitTarget = stage === 'about' ? 1 : 0;
    phase5Anim.aboutOrbitMix = THREE.MathUtils.lerp(
      phase5Anim.aboutOrbitMix,
      orbitTarget,
      1 - Math.exp(-delta * 2.4),
    );
    if (phase5Anim.aboutOrbitMix > 0.002) {
      const orbitAngle = reducedMotion ? 0.24 : Math.sin(t * 0.14) * 0.34;
      const dist = isCompactViewport ? 24.5 : 14.8;
      const anchorZ = -5.5;
      orbitPosVec.current.set(
        Math.sin(orbitAngle) * dist,
        (isCompactViewport ? 4.0 : 1.88) + (reducedMotion ? 0 : Math.cos(orbitAngle * 2) * 0.18),
        anchorZ + Math.cos(orbitAngle) * dist,
      );
      orbitLookVec.current.set(
        Math.sin(orbitAngle) * 1.1 - (isCompactViewport ? 0 : 1.45),
        1.55,
        anchorZ - 2.2,
      );
      basePosVec.current.lerp(orbitPosVec.current, phase5Anim.aboutOrbitMix);
      lookVecRef.current.lerp(orbitLookVec.current, phase5Anim.aboutOrbitMix);
    }

    // Phase 5 Contact Space blend: flies cleanly from Courtyard/Project to remote empty Particle Tree space
    const cMix = phase5Anim.contactMix;
    if (cMix > 0.001) {
      if (isPortraitViewport) {
        contactPosVec.current.set(
          CONTACT_TREE_WORLD_POS.x,
          2.35,
          CONTACT_TREE_WORLD_POS.z + 7.8,
        );
        contactLookVec.current.set(
          CONTACT_TREE_WORLD_POS.x,
          0.85,
          CONTACT_TREE_WORLD_POS.z,
        );
      } else {
        contactPosVec.current.set(
          CONTACT_TREE_WORLD_POS.x + 2.25,
          2.15,
          CONTACT_TREE_WORLD_POS.z + 7.4,
        );
        contactLookVec.current.set(
          CONTACT_TREE_WORLD_POS.x + 2.05,
          1.95,
          CONTACT_TREE_WORLD_POS.z,
        );
      }
      basePosVec.current.lerp(contactPosVec.current, cMix);
      lookVecRef.current.lerp(contactLookVec.current, cMix);
    }

    if (reducedMotion) {
      camera.position.copy(basePosVec.current);
      camera.lookAt(lookVecRef.current);
      phase4Anim.parallaxX = 0;
      phase4Anim.parallaxY = 0;
      return;
    }

    // Parallax disabled while flying; 4 deg in overview/about; 2 deg in project/contact view
    const isFlying = stage === 'flying';
    const isProjectOrContact = stage === 'project' || stage === 'contact';
    const maxParallax = isFlying
      ? 0
      : isProjectOrContact
        ? PROJECT_PARALLAX
        : COURTYARD_PARALLAX;

    const alpha = 1 - Math.exp(-delta * 4.5);
    const targetYaw = isFlying ? 0 : pointerOffset.current.x * maxParallax;
    const targetPitch = isFlying ? 0 : pointerOffset.current.y * (maxParallax * 0.65);

    dampedYaw.current = THREE.MathUtils.lerp(dampedYaw.current, targetYaw, alpha);
    dampedPitch.current = THREE.MathUtils.lerp(dampedPitch.current, targetPitch, alpha);

    // Subtle slow drift reduced during close project framing / contact / about orbit
    const driftScale = Math.max(0.2, 1 - flyMix * 0.75 - phase5Anim.aboutOrbitMix * 0.6 - cMix * 0.65);
    const driftX = Math.sin(t * 0.22) * 0.13 * driftScale;
    const driftY = Math.cos(t * 0.17) * 0.045 * driftScale;
    const driftZ = Math.sin(t * 0.14) * 0.16 * driftScale;

    offsetVecRef.current.copy(basePosVec.current).sub(lookVecRef.current);
    const radius = offsetVecRef.current.length();

    const offsetX = Math.sin(dampedYaw.current) * radius * (isProjectOrContact ? 0.62 : 0.42);
    const offsetY = Math.sin(dampedPitch.current) * radius * (isProjectOrContact ? 0.45 : 0.28);

    camera.position.set(
      basePosVec.current.x + offsetX + driftX,
      Math.max(0.75, basePosVec.current.y + offsetY + driftY),
      basePosVec.current.z + driftZ,
    );
    camera.lookAt(lookVecRef.current);

    // Expose live damped camera parallax displacement coordinates for Phase 4 bottom-right readout
    phase4Anim.parallaxX = offsetX;
    phase4Anim.parallaxY = offsetY;
  });

  return null;
}
