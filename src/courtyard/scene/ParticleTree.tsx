import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { phase5Anim, usePortfolioStore } from '../state/usePortfolioStore';

interface ParticleTreeProps {
  isCompactViewport: boolean;
  particleScale: number;
  reducedMotion: boolean;
}

/** World anchor for the remote Contact void (far away from courtyard corridor) */
export const CONTACT_TREE_WORLD_POS = new THREE.Vector3(34, 0, -28);

interface BranchSegment {
  start: THREE.Vector3;
  end: THREE.Vector3;
  level: number;
  baseRadius: number;
  tipRadius: number;
  weight: number;
}

const TREE_VERT = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  attribute float aWeight;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform vec3 uMouseLocal;
  uniform float uMouseActive;

  varying float vAlpha;
  varying float vWeight;

  void main() {
    vec3 pos = position;

    // Gentle breeze sway stronger near crown tips while trunk base remains rooted
    float heightMask = clamp((pos.y + 1.8) / 4.2, 0.0, 1.0);
    float sway = pow(heightMask, 1.35);
    pos.x += sin(uTime * 0.48 + aPhase * 0.6 + pos.y * 0.65) * 0.055 * sway;
    pos.z += cos(uTime * 0.42 + aPhase * 0.7 + pos.x * 0.75) * 0.048 * sway;

    // Subtle lightning micro-drift & shimmer
    pos.x += sin(uTime * 0.9 + aPhase) * 0.015 * (0.3 + aWeight);
    pos.y += cos(uTime * 0.8 + aPhase * 1.4) * 0.014 * (0.3 + aWeight);

    // Interactive cursor repulsion with smooth spring recovery
    if (uMouseActive > 0.01) {
      vec3 delta = pos - uMouseLocal;
      float d = length(delta);
      float pushRadius = 1.08;
      if (d < pushRadius && d > 0.001) {
        float force = pow(1.0 - d / pushRadius, 2.0) * 0.45 * uMouseActive;
        pos += normalize(delta) * force;
      }
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(-mvPos.z, 0.8);
    float shimmer = 0.82 + 0.18 * sin(uTime * 1.8 + aPhase * 2.2);
    gl_PointSize = aSize * uPixelRatio * (31.0 / dist) * shimmer;

    vWeight = aWeight;
    vAlpha = mix(0.24, 0.09, aWeight) * shimmer * uOpacity;
  }
`;

const TREE_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  varying float vAlpha;
  varying float vWeight;

  void main() {
    vec4 tex = texture2D(uSprite, gl_PointCoord);
    if (tex.a < 0.02) discard;

    // White at trunk spine fading subtly into pale cold ice-blue at fine outer tips (clamped HDR)
    vec3 whiteCore = vec3(0.95, 0.97, 1.0);
    vec3 coldIce = vec3(0.76, 0.88, 1.0);
    vec3 col = mix(whiteCore, coldIce, vWeight * 0.85) * 0.62;

    gl_FragColor = vec4(col, clamp(tex.a * vAlpha, 0.0, 0.36));
  }
`;

function hashDet(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function createGlowSprite(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(240, 246, 255, 0.72)');
  grad.addColorStop(0.65, 'rgba(204, 224, 255, 0.16)');
  grad.addColorStop(1, 'rgba(196, 220, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a deterministic recursive lightning-like particle tree (trunk + 4 branch levels)
 * denser at trunk/primary limbs and delicately wispy at tips (~14,400 desktop / ~8,640 mobile).
 */
function buildParticleTreeGeometry(pointCount: number): THREE.BufferGeometry {
  const segments: BranchSegment[] = [];
  let seedCounter = 1;
  const nextRand = () => {
    seedCounter += 1;
    return hashDet(seedCounter * 1.37);
  };

  // Recursive kinked lightning-branch builder (up to level 4 twigs)
  const addKinkedBranch = (
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    totalLen: number,
    level: number,
    baseRad: number,
    tipRad: number,
  ) => {
    const steps = level === 0 ? 5 : level <= 2 ? 3 : 2;
    let cur = origin.clone();
    const curDir = dir.clone().normalize();
    const stepLen = totalLen / steps;

    for (let s = 0; s < steps; s += 1) {
      const kScale = level === 0 ? 0.14 : 0.24 + level * 0.04;
      const jitter = new THREE.Vector3(
        (nextRand() - 0.5) * kScale,
        (nextRand() - 0.25) * kScale * 0.5,
        (nextRand() - 0.5) * kScale,
      );
      const stepDir = curDir.clone().add(jitter).normalize();
      const next = cur.clone().addScaledVector(stepDir, stepLen);

      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      segments.push({
        start: cur,
        end: next,
        level,
        baseRadius: THREE.MathUtils.lerp(baseRad, tipRad, t0),
        tipRadius: THREE.MathUtils.lerp(baseRad, tipRad, t1),
        weight: Math.min(1, level * 0.24),
      });

      cur = next;
      curDir.copy(stepDir);

      // Mid-trunk early primary offshoots for full balanced silhouette
      if (level === 0 && s >= 2 && s <= 3) {
        const az = (s === 2 ? 0.4 : 3.55) + (nextRand() - 0.5) * 0.6;
        const branchDir = new THREE.Vector3(
          Math.cos(az) * 0.72,
          0.68,
          Math.sin(az) * 0.65,
        ).normalize();
        addKinkedBranch(cur, branchDir, 1.35 + nextRand() * 0.3, 1, baseRad * 0.52, 0.032);
      }
    }

    if (level >= 4) return;

    const childCount = level === 0 ? 4 : level === 1 ? 3 : level === 2 ? 2 : 2;
    for (let c = 0; c < childCount; c += 1) {
      const az =
        level === 0
          ? (c / childCount) * Math.PI * 2 + (nextRand() - 0.5) * 0.45
          : (c === 0 ? -1 : c === 1 ? 1 : 0) * (0.48 + nextRand() * 0.35) +
            (nextRand() - 0.5) * 0.4;

      const rotAxis = new THREE.Vector3(
        nextRand() - 0.5,
        0.15,
        nextRand() - 0.5,
      ).normalize();

      let childDir: THREE.Vector3;
      if (level === 0) {
        childDir = new THREE.Vector3(
          Math.cos(az) * 0.68,
          0.74 + nextRand() * 0.22,
          Math.sin(az) * 0.62,
        ).normalize();
      } else {
        childDir = curDir
          .clone()
          .applyAxisAngle(rotAxis, az * 0.85)
          .add(new THREE.Vector3((nextRand() - 0.5) * 0.28, 0.28, (nextRand() - 0.5) * 0.28))
          .normalize();
      }

      const lenScale = level === 0 ? 0.62 : 0.66 + nextRand() * 0.14;
      addKinkedBranch(
        cur,
        childDir,
        totalLen * lenScale,
        level + 1,
        tipRad * 0.92,
        Math.max(0.008, tipRad * 0.48),
      );
    }
  };

  // Root anchor up through primary trunk
  addKinkedBranch(
    new THREE.Vector3(0, -1.72, 0),
    new THREE.Vector3(0.02, 1, 0),
    2.2,
    0,
    0.18,
    0.075,
  );

  // Subtle surface root tendrils at tree base
  for (let r = 0; r < 5; r += 1) {
    const az = (r / 5) * Math.PI * 2 + 0.3;
    const rootDir = new THREE.Vector3(Math.cos(az) * 0.88, -0.32, Math.sin(az) * 0.78).normalize();
    segments.push({
      start: new THREE.Vector3(0, -1.62, 0),
      end: new THREE.Vector3(0, -1.62, 0).addScaledVector(rootDir, 0.95),
      level: 1,
      baseRadius: 0.085,
      tipRadius: 0.014,
      weight: 0.22,
    });
  }

  // Weight point allocation heavily toward trunk & main branches, keeping fine tips wispy
  const weightsPerSeg = segments.map((seg) => {
    const len = seg.start.distanceTo(seg.end);
    const levelBias = seg.level === 0 ? 3.2 : seg.level === 1 ? 1.7 : seg.level === 2 ? 0.95 : 0.42;
    return len * levelBias;
  });
  const totalSegWeight = weightsPerSeg.reduce((acc, w) => acc + w, 0);

  const positions = new Float32Array(pointCount * 3);
  const phases = new Float32Array(pointCount);
  const sizes = new Float32Array(pointCount);
  const weights = new Float32Array(pointCount);

  let ptIdx = 0;
  const dirVec = new THREE.Vector3();
  const orthoA = new THREE.Vector3();
  const orthoB = new THREE.Vector3();
  const upRef = new THREE.Vector3(0, 1, 0);

  // Reserve ~10% points as subtle drifting crown motes around outer branches
  const branchBudget = Math.floor(pointCount * 0.9);

  segments.forEach((seg, sIdx) => {
    const share = Math.max(
      4,
      Math.round((weightsPerSeg[sIdx] / totalSegWeight) * branchBudget),
    );
    dirVec.subVectors(seg.end, seg.start);
    const axis = dirVec.clone().normalize();
    if (Math.abs(axis.dot(upRef)) > 0.96) {
      orthoA.set(1, 0, 0).cross(axis).normalize();
    } else {
      orthoA.copy(upRef).cross(axis).normalize();
    }
    orthoB.copy(axis).cross(orthoA).normalize();

    for (let j = 0; j < share && ptIdx < branchBudget; j += 1) {
      const r1 = hashDet((ptIdx + 1) * 3.71);
      const r2 = hashDet((ptIdx + 1) * 7.13);
      const r3 = hashDet((ptIdx + 1) * 13.43);
      const r4 = hashDet((ptIdx + 1) * 29.17);

      const tAlong = r1;
      const rad = THREE.MathUtils.lerp(seg.baseRadius, seg.tipRadius, tAlong);
      // Gaussian-like concentration near limb center + soft wispy aura
      const radialOffset = rad * (0.25 + Math.pow(r2, 1.45) * 1.45);
      const ang = r3 * Math.PI * 2;

      const x =
        THREE.MathUtils.lerp(seg.start.x, seg.end.x, tAlong) +
        (orthoA.x * Math.cos(ang) + orthoB.x * Math.sin(ang)) * radialOffset +
        (r4 - 0.5) * 0.02;
      const y =
        THREE.MathUtils.lerp(seg.start.y, seg.end.y, tAlong) +
        (orthoA.y * Math.cos(ang) + orthoB.y * Math.sin(ang)) * radialOffset +
        (r2 - 0.5) * 0.02;
      const z =
        THREE.MathUtils.lerp(seg.start.z, seg.end.z, tAlong) +
        (orthoA.z * Math.cos(ang) + orthoB.z * Math.sin(ang)) * radialOffset +
        (r3 - 0.5) * 0.02;

      positions[ptIdx * 3] = x;
      positions[ptIdx * 3 + 1] = y;
      positions[ptIdx * 3 + 2] = z;
      phases[ptIdx] = r1 * Math.PI * 2;
      sizes[ptIdx] = seg.level === 0 ? 1.15 + r4 * 1.25 : 0.8 + r4 * 1.1;
      weights[ptIdx] = Math.min(1, seg.weight + (radialOffset / Math.max(0.01, rad)) * 0.25);
      ptIdx += 1;
    }
  });

  // Remaining points form faint cold-light ambient motes around the upper canopy
  while (ptIdx < pointCount) {
    const seg = segments[ptIdx % segments.length];
    const r1 = hashDet((ptIdx + 1) * 5.19);
    const r2 = hashDet((ptIdx + 1) * 11.83);
    const r3 = hashDet((ptIdx + 1) * 17.61);
    const r4 = hashDet((ptIdx + 1) * 23.09);

    positions[ptIdx * 3] = seg.end.x + (r1 - 0.5) * 0.65;
    positions[ptIdx * 3 + 1] = seg.end.y + (r2 - 0.35) * 0.55;
    positions[ptIdx * 3 + 2] = seg.end.z + (r3 - 0.5) * 0.65;
    phases[ptIdx] = r1 * Math.PI * 2;
    sizes[ptIdx] = 0.72 + r4 * 0.95;
    weights[ptIdx] = 0.85 + r2 * 0.15;
    ptIdx += 1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aWeight', new THREE.BufferAttribute(weights, 1));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Contact Scene 3D Particle Tree:
 * 14,400 additive points on desktop (40% reduced to 8,640 on mobile) forming a
 * lightning-branched silhouette with slow wind sway, soft cold light haze,
 * and recovering cursor repulsion.
 */
export function ParticleTree({
  isCompactViewport,
  particleScale,
  reducedMotion,
}: ParticleTreeProps) {
  const { camera } = useThree();
  const stage = usePortfolioStore((s) => s.stage);

  const groupRef = useRef<THREE.Group | null>(null);
  const pointerNdc = useMemo(() => new THREE.Vector2(99, 99), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const hitPlane = useMemo(() => new THREE.Plane(), []);
  const hitPoint = useMemo(() => new THREE.Vector3(), []);
  const camDir = useMemo(() => new THREE.Vector3(), []);

  // 14,400 points high tier, 8,640 mobile (-40%), 7,200 low tier (-50%)
  const pointCount = Math.round(14400 * particleScale);

  const spriteTex = useMemo(() => createGlowSprite(), []);
  const treeGeo = useMemo(() => buildParticleTreeGeometry(pointCount), [pointCount]);

  const treeMat = useMemo(() => {
    const pixelRatio =
      typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.75) : 1;
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uOpacity: { value: 0 },
        uMouseLocal: { value: new THREE.Vector3(99, 99, 99) },
        uMouseActive: { value: 0 },
        uSprite: { value: spriteTex },
      },
      vertexShader: TREE_VERT,
      fragmentShader: TREE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
  }, [spriteTex]);

  const hazeMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: spriteTex ?? undefined,
        color: '#b8d4ff',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [spriteTex],
  );

  // Isolated cleanup hooks
  useEffect(() => {
    return () => {
      treeGeo.dispose();
    };
  }, [treeGeo]);

  useEffect(() => {
    return () => {
      treeMat.dispose();
    };
  }, [treeMat]);

  useEffect(() => {
    return () => {
      hazeMat.dispose();
      spriteTex?.dispose();
    };
  }, [hazeMat, spriteTex]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [pointerNdc]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const mix = phase5Anim.contactMix;
    const isActive = mix > 0.02 || stage === 'contact';
    group.visible = isActive;
    if (!isActive) return;

    const t = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-delta * 6.0);

    // Smooth opacity ramp as camera arrives into Contact space
    const alpha = THREE.MathUtils.smoothstep(mix, 0.18, 0.92);
    treeMat.uniforms.uOpacity.value = alpha;
    hazeMat.opacity = alpha * 0.085;

    if (!reducedMotion) {
      treeMat.uniforms.uTime.value = t;
      group.rotation.y = Math.sin(t * 0.14) * 0.12;
    }

    group.scale.setScalar(isCompactViewport ? 0.68 : 1.0);

    // Cursor repulsion & smooth recovery while active in Contact scene
    if (!reducedMotion && stage === 'contact' && pointerNdc.x <= 1.2) {
      camera.getWorldDirection(camDir);
      raycaster.setFromCamera(pointerNdc, camera);
      hitPlane.setFromNormalAndCoplanarPoint(camDir, group.position);
      if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
        group.worldToLocal(hitPoint);
        (treeMat.uniforms.uMouseLocal.value as THREE.Vector3).copy(hitPoint);
        treeMat.uniforms.uMouseActive.value = THREE.MathUtils.lerp(
          treeMat.uniforms.uMouseActive.value,
          1.0,
          damp,
        );
      }
    } else {
      treeMat.uniforms.uMouseActive.value = THREE.MathUtils.lerp(
        treeMat.uniforms.uMouseActive.value,
        0.0,
        damp,
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={[
        CONTACT_TREE_WORLD_POS.x,
        CONTACT_TREE_WORLD_POS.y + (isCompactViewport ? 2.15 : 1.95),
        CONTACT_TREE_WORLD_POS.z,
      ]}
      visible={false}
    >
      {/* Subtle pale-cold radial light haze behind canopy */}
      <sprite position={[0, 0.3, -1.0]} scale={[9.2, 7.8, 1]} material={hazeMat} />
      <sprite position={[0, -0.8, -0.5]} scale={[5.4, 3.6, 1]} material={hazeMat} />

      {/* Additive Particle Cloud Tree */}
      <points geometry={treeGeo} material={treeMat} frustumCulled={false} />
    </group>
  );
}
