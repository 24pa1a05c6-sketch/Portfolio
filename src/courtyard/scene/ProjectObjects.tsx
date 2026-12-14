import type { MutableRefObject } from 'react';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { COURTYARD_PROJECTS } from '../data/projectsMeta';
import {
  phase3Anim,
  phase4Anim,
  phase5Anim,
  usePortfolioStore,
} from '../state/usePortfolioStore';

interface ProjectObjectsProps {
  isCompactViewport: boolean;
  particleScale: number;
  reducedMotion: boolean;
  hotspotRefs: MutableRefObject<(HTMLButtonElement | null)[]>;
  onSelectProject: (index: number) => void;
}

const PARTICLE_VERT = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  attribute float aWeight;
  attribute float aRole;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSpread;
  uniform float uSpeed;
  uniform float uProjectType;
  uniform float uSpinDir;
  uniform vec3 uMouseLocal;
  uniform float uMouseActive;

  varying float vAlpha;
  varying float vWeight;

  float hash1(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  vec3 rotY(vec3 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(v.x * c - v.z * s, v.y, v.x * s + v.z * c);
  }

  vec3 rotAxis(vec3 p, vec3 axis, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
  }

  void main() {
    vec3 pos = position;

    // Project-specific continuous particle behavior in vertex shader (0 React overhead)
    if (uProjectType < 0.5) {
      // 01 SKILL ARENA: counter-rotating tilted orbital rings (role 1 & 2) around dense sphere core (role 0)
      if (aRole > 0.5 && aRole < 1.5) {
        pos = rotAxis(pos, normalize(vec3(0.18, 0.95, 0.25)), uTime * 0.38 * uSpeed);
      } else if (aRole >= 1.5) {
        pos = rotAxis(pos, normalize(vec3(-0.22, 0.92, 0.3)), -uTime * 0.44 * uSpeed);
      } else {
        pos = rotY(pos, uTime * 0.16 * uSpeed);
      }
    } else if (uProjectType < 1.5) {
      // 02 LEARNOVA AI: falling stream (role 1) flowing smoothly from document bottom into stacked planes
      if (aRole > 0.5 && aRole < 1.5) {
        float cycle = fract(aPhase / 6.28318 + uTime * 0.18 * uSpeed);
        pos.y = mix(0.32, -0.82, cycle);
        pos.x += sin(cycle * 6.283 + aPhase) * 0.06;
        pos.z += cos(cycle * 5.0 + aPhase) * 0.05;
      }
    } else if (uProjectType < 2.5) {
      // 03 GAMEHUB: stacked voxel lattice cubes slowly shifting independently by role tier
      float layerSpin = (aRole - 1.5) * 0.14 * uSpeed;
      pos = rotY(pos, uTime * layerSpin);
      pos.x += sin(uTime * 0.4 + aRole * 1.7) * 0.035;
    }

    // Hover tightens outer smoky spread cleanly toward core
    pos *= mix(1.0, uSpread, aWeight);

    // Subtle organic volumetric drift/shimmer
    pos.x += sin(uTime * 0.75 + aPhase) * 0.024 * (0.35 + aWeight);
    pos.y += cos(uTime * 0.65 + aPhase * 1.3) * 0.026 * (0.35 + aWeight);
    pos.z += sin(uTime * 0.7 + aPhase * 0.8) * 0.024 * (0.35 + aWeight);

    // Gentle cursor dispersion & recovery
    if (uMouseActive > 0.01) {
      vec3 delta = pos - uMouseLocal;
      float d = length(delta);
      float pushRadius = 0.82;
      if (d < pushRadius && d > 0.001) {
        float force = pow(1.0 - d / pushRadius, 2.0) * 0.34 * uMouseActive;
        pos += normalize(delta) * force;
      }
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(-mvPos.z, 0.8);
    float shimmer = 0.84 + 0.16 * sin(uTime * 1.9 + aPhase * 2.0);
    gl_PointSize = aSize * uPixelRatio * (30.0 / dist) * shimmer;

    vWeight = aWeight;
    // Balanced additive alpha prevents core accumulation overflow while remaining smoky
    vAlpha = mix(0.18, 0.06, aWeight) * shimmer;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  uniform sampler2D uSprite;
  uniform float uBrightness;
  varying float vAlpha;
  varying float vWeight;

  void main() {
    vec4 tex = texture2D(uSprite, gl_PointCoord);
    if (tex.a < 0.02) discard;

    // Clamped luminance prevents any dense sphere core HDR > 65504 NaN black dots in Bloom
    vec3 pureWhite = vec3(0.95, 0.96, 1.0);
    vec3 coldTint = vec3(0.82, 0.90, 1.0);
    vec3 col = mix(pureWhite, coldTint, vWeight * 0.85) * (0.58 * uBrightness);

    gl_FragColor = vec4(col, clamp(tex.a * vAlpha * uBrightness, 0.0, 0.38));
  }
`;

/**
 * Generates a soft radial-gradient circular sprite texture in memory (zero external images).
 */
function createSoftGlowSprite(): THREE.CanvasTexture | null {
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
  grad.addColorStop(0.28, 'rgba(244, 248, 255, 0.72)');
  grad.addColorStop(0.62, 'rgba(218, 232, 255, 0.18)');
  grad.addColorStop(1, 'rgba(210, 228, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hashDeterministic(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Builds dense volumetric BufferGeometries (6k–9k desktop points, 40% fewer on mobile)
 * for each of the 4 unique particle sculptures (each ~2.4 to 3.0 world units tall).
 */
function buildProjectParticleGeometry(
  projectIndex: number,
  pointCount: number,
): THREE.BufferGeometry {
  const positions = new Float32Array(pointCount * 3);
  const phases = new Float32Array(pointCount);
  const sizes = new Float32Array(pointCount);
  const weights = new Float32Array(pointCount);
  const roles = new Float32Array(pointCount);

  for (let i = 0; i < pointCount; i += 1) {
    const r1 = hashDeterministic(i * 3.17 + projectIndex * 91);
    const r2 = hashDeterministic(i * 7.91 + projectIndex * 43);
    const r3 = hashDeterministic(i * 11.43 + projectIndex * 17);
    const r4 = hashDeterministic(i * 19.27 + projectIndex * 61);

    let x = 0;
    let y = 0;
    let z = 0;
    let w = r3;
    let role = 0;
    let sz = 1.0 + r4 * 1.35;

    if (projectIndex === 0) {
      // 01 SKILL ARENA (~2.6m span): dense luminous sphere core + 2 counter-rotating tilted orbital rings
      if (i < pointCount * 0.56) {
        // Volumetric Gaussian-weighted core sphere (minimum radius 0.09 avoids pinpoint HDR overflow at origin)
        const theta = r1 * Math.PI * 2;
        const phi = Math.acos(2 * r2 - 1);
        const rad = 0.09 + Math.pow(r3, 0.78) * 0.56;
        x = rad * Math.sin(phi) * Math.cos(theta);
        y = rad * Math.cos(phi);
        z = rad * Math.sin(phi) * Math.sin(theta);
        w = (rad - 0.09) / 0.56;
        role = 0;
        sz = (0.95 + r4 * 1.4) * (1.1 - w * 0.45);
      } else if (i < pointCount * 0.78) {
        // Outer orbital ring 1 (tilted)
        const ang = r1 * Math.PI * 2;
        const tubeR = (r2 - 0.5) * 0.11;
        const ringR = 0.94 + (r3 - 0.5) * 0.08;
        const rx = Math.cos(ang) * ringR;
        const ry = tubeR;
        const rz = Math.sin(ang) * ringR;
        // Tilt around X/Z
        const tilt = 0.52;
        x = rx;
        y = ry * Math.cos(tilt) - rz * Math.sin(tilt);
        z = ry * Math.sin(tilt) + rz * Math.cos(tilt);
        w = 0.45 + r3 * 0.45;
        role = 1;
        sz = 0.95 + r4 * 1.1;
      } else {
        // Counter-tilted orbital ring 2
        const ang = r1 * Math.PI * 2;
        const tubeR = (r2 - 0.5) * 0.095;
        const ringR = 0.78 + (r3 - 0.5) * 0.07;
        const rx = Math.cos(ang) * ringR;
        const ry = tubeR;
        const rz = Math.sin(ang) * ringR;
        const tiltX = -0.62;
        const tiltZ = 0.48;
        const ty = ry * Math.cos(tiltX) - rz * Math.sin(tiltX);
        const tz = ry * Math.sin(tiltX) + rz * Math.cos(tiltX);
        x = rx * Math.cos(tiltZ) - ty * Math.sin(tiltZ);
        y = rx * Math.sin(tiltZ) + ty * Math.cos(tiltZ);
        z = tz;
        w = 0.35 + r3 * 0.5;
        role = 2;
        sz = 0.9 + r4 * 1.1;
      }
    } else if (projectIndex === 1) {
      // 02 LEARNOVA AI (~2.6m tall): vertical document with text lines dissolving downward into 3 stacked lesson planes
      if (i < pointCount * 0.42) {
        // Tall upright particle document sheet + horizontal text streaks in upper region (y: 0.25 .. 1.32)
        const isLine = r4 > 0.38;
        if (isLine) {
          const lineIdx = Math.floor(r2 * 8);
          x = (r1 - 0.5) * (lineIdx % 3 === 0 ? 0.65 : 0.86);
          y = 0.35 + lineIdx * 0.125 + (r3 - 0.5) * 0.025;
          z = (r3 - 0.5) * 0.06;
          w = 0.15 + Math.abs(x) * 0.5;
          sz = 1.15 + r4 * 1.1;
        } else {
          // Outer sheet perimeter & subtle translucent fill
          const perimeter = r1 < 0.5;
          if (perimeter) {
            const side = Math.floor(r2 * 4);
            const tPos = r3 - 0.5;
            if (side === 0) {
              x = -0.52;
              y = 0.82 + tPos * 1.05;
            } else if (side === 1) {
              x = 0.52;
              y = 0.82 + tPos * 1.05;
            } else if (side === 2) {
              x = tPos * 1.04;
              y = 1.34;
            } else {
              x = tPos * 1.04;
              y = 0.3;
            }
          } else {
            x = (r2 - 0.5) * 1.02;
            y = 0.32 + r3 * 1.0;
          }
          z = (r4 - 0.5) * 0.07;
          w = 0.45 + r3 * 0.45;
          sz = 0.9 + r4 * 0.9;
        }
        role = 0;
      } else if (i < pointCount * 0.64) {
        // Dissolving falling particle cascade (role 1 animated in vertex shader)
        x = (r1 - 0.5) * 0.82;
        y = -0.75 + r2 * 1.08;
        z = (r3 - 0.5) * 0.42;
        w = 0.35 + r4 * 0.55;
        role = 1;
        sz = 0.95 + r4 * 1.25;
      } else {
        // 3 stacked horizontal lesson planes (Beginner, Undergraduate, Advanced) below
        const planeIdx = i % 3;
        const planeYs = [-1.05, -0.78, -0.52];
        const planeScale = 0.78 + (2 - planeIdx) * 0.14;
        x = (r1 - 0.5) * planeScale * 1.15;
        y = planeYs[planeIdx] + (r3 - 0.5) * 0.025;
        z = (r2 - 0.5) * planeScale * 0.78;
        w = 0.25 + (Math.abs(x) + Math.abs(z)) * 0.45;
        role = 2;
        sz = 1.0 + r4 * 1.1;
      }
    } else if (projectIndex === 2) {
      // 03 GAMEHUB (~2.65m tall): 4 stepped rotated particle cubes (voxel lattices) tower
      const layer = Math.floor(r4 * 4);
      const layerY = [-0.88, -0.26, 0.36, 0.94][layer];
      const halfSize = [0.56, 0.44, 0.34, 0.24][layer];
      const rotAng = [0.22, -0.45, 0.65, -0.28][layer];

      let cx = 0;
      let cy = 0;
      let cz = 0;
      // Concentrate points onto voxel cube edges + interior lattice grid
      const edgeMode = r1 < 0.64;
      if (edgeMode) {
        const edgeAxis = Math.floor(r2 * 3);
        const sA = r3 < 0.5 ? -halfSize : halfSize;
        const sB = hashDeterministic(i * 23.1) < 0.5 ? -halfSize : halfSize;
        const along = (hashDeterministic(i * 31.7) - 0.5) * 2 * halfSize;
        if (edgeAxis === 0) {
          cx = along;
          cy = sA;
          cz = sB;
        } else if (edgeAxis === 1) {
          cx = sA;
          cy = along;
          cz = sB;
        } else {
          cx = sA;
          cy = sB;
          cz = along;
        }
        w = 0.15 + r3 * 0.4;
      } else {
        cx = (r2 - 0.5) * 2 * halfSize;
        cy = (r3 - 0.5) * 2 * halfSize;
        cz = (hashDeterministic(i * 41.3) - 0.5) * 2 * halfSize;
        w = 0.55 + r1 * 0.4;
      }

      x = cx * Math.cos(rotAng) - cz * Math.sin(rotAng);
      y = layerY + cy;
      z = cx * Math.sin(rotAng) + cz * Math.cos(rotAng);
      role = layer;
      sz = 1.05 + r4 * 1.25;
    } else {
      // 04 N-QUEENS (~2.6m tall): tilted 4x4 dotted chessboard particle grid + 4 tall particle columns topped by orbs
      const tilt = 0.32;
      const yaw = -0.36;
      const queens: readonly [number, number][] = [
        [-0.54, -0.18],
        [-0.18, 0.54],
        [0.18, -0.54],
        [0.54, 0.18],
      ];

      let lx = 0;
      let ly = 0;
      let lz = 0;

      if (i < pointCount * 0.42) {
        // Tilted 4x4 dotted chessboard base
        const isLine = r4 > 0.3;
        if (isLine) {
          const gridLine = Math.floor(r1 * 5);
          const coord = -0.72 + gridLine * 0.36;
          const span = (r2 - 0.5) * 1.44;
          if (r3 < 0.5) {
            lx = coord;
            lz = span;
          } else {
            lx = span;
            lz = coord;
          }
          w = 0.32 + Math.abs(span) * 0.3;
        } else {
          lx = (r1 - 0.5) * 1.44;
          lz = (r2 - 0.5) * 1.44;
          w = 0.65 + r3 * 0.3;
        }
        ly = -0.82 + (r3 - 0.5) * 0.025;
        sz = 0.95 + r4 * 0.85;
      } else {
        const qIdx = i % 4;
        const [qx, qz] = queens[qIdx];
        const colHeights = [1.45, 1.85, 1.62, 1.72];
        const topY = -0.82 + colHeights[qIdx];

        if (r4 < 0.34) {
          // Glowing particle orb crowning each queen column
          const theta = r1 * Math.PI * 2;
          const phi = Math.acos(2 * r2 - 1);
          const rad = Math.pow(r3, 1.4) * 0.16;
          lx = qx + rad * Math.sin(phi) * Math.cos(theta);
          ly = topY + rad * Math.cos(phi);
          lz = qz + rad * Math.sin(phi) * Math.sin(theta);
          w = rad / 0.18;
          sz = 1.45 + r3 * 1.3;
        } else {
          // Tall thin particle column rising from valid queen cell
          const ang = r1 * Math.PI * 2;
          const rad = Math.pow(r2, 1.6) * 0.075;
          lx = qx + Math.cos(ang) * rad;
          ly = -0.8 + r3 * (topY - 0.06 + 0.8);
          lz = qz + Math.sin(ang) * rad;
          w = 0.25 + (1 - r3) * 0.45;
          sz = 0.95 + r4 * 1.05;
        }
      }

      // Apply board pitch + yaw tilt uniformly to board & columns
      const ty = ly * Math.cos(tilt) - lz * Math.sin(tilt);
      const tz = ly * Math.sin(tilt) + lz * Math.cos(tilt);
      x = lx * Math.cos(yaw) - tz * Math.sin(yaw);
      y = ty + 0.15;
      z = lx * Math.sin(yaw) + tz * Math.cos(yaw);
      role = 0;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    phases[i] = r1 * Math.PI * 2;
    sizes[i] = sz;
    weights[i] = Math.min(1, Math.max(0, w));
    roles[i] = role;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aWeight', new THREE.BufferAttribute(weights, 1));
  geo.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));
  geo.computeBoundingSphere();
  geo.computeBoundingBox();

  // Compute tight slice bounding box matched to where each sculpture's leader line attaches,
  // so projecting the Box3 places the dot directly on the silhouette edge (never floating).
  const sliceBox = new THREE.Box3();
  const vTmp = new THREE.Vector3();
  for (let i = 0; i < pointCount; i += 1) {
    const px = positions[i * 3];
    const py = positions[i * 3 + 1];
    const pz = positions[i * 3 + 2];
    const include =
      projectIndex === 0
        ? true
        : projectIndex === 1
          ? py >= 0.25 // upper document edge
          : projectIndex === 2
            ? py >= 0.65 // top voxel cube edge
            : py >= -0.75 && py <= 0.85; // N-Queens mid-right silhouette
    if (include) {
      vTmp.set(px, py, pz);
      sliceBox.expandByPoint(vTmp);
    }
  }
  if (sliceBox.isEmpty() && geo.boundingBox) {
    sliceBox.copy(geo.boundingBox);
  }
  geo.userData.labelBox = sliceBox;

  // Store lightweight column vertex sample on N-Queens so leader dot locks directly onto its outer column particle
  if (projectIndex === 3) {
    const samples: number[] = [];
    const stride = Math.max(1, Math.floor(pointCount / 260));
    for (let i = 0; i < pointCount && samples.length < 220 * 3; i += stride) {
      const py = positions[i * 3 + 1];
      if (py >= -0.35 && py <= 0.95) {
        samples.push(positions[i * 3], py, positions[i * 3 + 2]);
      }
    }
    geo.userData.edgeSamplePts = new Float32Array(samples);
  }

  return geo;
}

/**
 * Four LARGE luminous volumetric THREE.Points particle sculptures (~2.4–3.0 units tall),
 * hovering above low dark concrete slabs (0.15 high) with soft elliptical ground glow,
 * inner glow sprite, hover spread tightening + cursor dispersion.
 */
export function ProjectObjects({
  isCompactViewport,
  particleScale,
  reducedMotion,
  hotspotRefs,
  onSelectProject,
}: ProjectObjectsProps) {
  const { camera, size } = useThree();
  const setHoveredProject = usePortfolioStore((s) => s.setHoveredProject);

  const sculptureRefs = useRef<(THREE.Group | null)[]>([null, null, null, null]);
  const spriteRefs = useRef<(THREE.Sprite | null)[]>([null, null, null, null]);
  const glowDiscRefs = useRef<(THREE.Mesh | null)[]>([null, null, null, null]);
  const idleSpinRefs = useRef<number[]>([0, 0, 0, 0]);
  const scrollSpinRefs = useRef<number[]>([0, 0, 0, 0]);

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointerNdc = useMemo(() => new THREE.Vector2(99, 99), []);
  const hitPlane = useMemo(() => new THREE.Plane(), []);
  const hitPoint = useMemo(() => new THREE.Vector3(), []);
  const camDir = useMemo(() => new THREE.Vector3(), []);
  const cornerVec = useMemo(() => new THREE.Vector3(), []);

  // 7,200 points on high tier -> 60% on medium mobile -> 50% (3,600) on low tier
  const pointsPerSculpture = Math.round(7200 * particleScale);

  const spriteTex = useMemo(() => createSoftGlowSprite(), []);

  const plinthGeo = useMemo(() => new THREE.BoxGeometry(1.42, 0.15, 1.42), []);
  const groundGlowGeo = useMemo(() => new THREE.PlaneGeometry(2.4, 1.9), []);
  const hitSphereGeo = useMemo(() => new THREE.SphereGeometry(1.18, 12, 10), []);

  const plinthMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111318',
        roughness: 0.72,
        metalness: 0.25,
      }),
    [],
  );

  const invisibleHitMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );

  const particleGeometries = useMemo(
    () =>
      COURTYARD_PROJECTS.map((_, idx) =>
        buildProjectParticleGeometry(idx, pointsPerSculpture),
      ),
    [pointsPerSculpture],
  );

  const perProjectResources = useMemo(() => {
    const pixelRatio =
      typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.75) : 1;

    return COURTYARD_PROJECTS.map((_, idx) => {
      const shaderMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: pixelRatio },
          uSpread: { value: 1.0 },
          uSpeed: { value: 1.0 },
          uBrightness: { value: 1.0 },
          uProjectType: { value: idx },
          uSpinDir: { value: idx % 2 === 0 ? 1 : -1 },
          uMouseLocal: { value: new THREE.Vector3(99, 99, 99) },
          uMouseActive: { value: 0 },
          uSprite: { value: spriteTex },
        },
        vertexShader: PARTICLE_VERT,
        fragmentShader: PARTICLE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });

      const coreSpriteMat = new THREE.SpriteMaterial({
        map: spriteTex ?? undefined,
        color: '#DCE9FA',
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const groundGlowMat = new THREE.MeshBasicMaterial({
        map: spriteTex ?? undefined,
        color: '#E6F0FF',
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      return { shaderMat, coreSpriteMat, groundGlowMat };
    });
  }, [spriteTex]);

  // Track mouse NDC smoothly for cursor particle repulsion without React re-renders
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [pointerNdc]);

  // Isolated disposal hooks so breakpoint resize (pointsPerSculpture change) never disposes shared materials
  useEffect(() => {
    return () => {
      particleGeometries.forEach((g) => g.dispose());
    };
  }, [particleGeometries]);

  useEffect(() => {
    return () => {
      perProjectResources.forEach((r) => {
        r.shaderMat.dispose();
        r.coreSpriteMat.dispose();
        r.groundGlowMat.dispose();
      });
    };
  }, [perProjectResources]);

  useEffect(() => {
    return () => {
      spriteTex?.dispose();
      plinthGeo.dispose();
      groundGlowGeo.dispose();
      hitSphereGeo.dispose();
      plinthMat.dispose();
      invisibleHitMat.dispose();
    };
  }, [groundGlowGeo, hitSphereGeo, invisibleHitMat, plinthGeo, plinthMat, spriteTex]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const {
      stage,
      courtyardVisible,
      hoveredProject,
      highlightedTouchProject,
      activeProject,
    } = usePortfolioStore.getState();

    if (!courtyardVisible) return;

    const focusIdx =
      activeProject !== null
        ? activeProject
        : hoveredProject !== null
          ? hoveredProject
          : highlightedTouchProject;

    const damp = 1 - Math.exp(-delta * 6.5);
    camera.getWorldDirection(camDir);
    raycaster.setFromCamera(pointerNdc, camera);

    COURTYARD_PROJECTS.forEach((proj, idx) => {
      const isSelected = activeProject === idx;
      const isHovered = hoveredProject === idx || highlightedTouchProject === idx;

      // Brightness: active = 1.2, sibling during fly/project = 0.25, hovered = 1.32, non-hovered = 0.55
      let targetBright = 1.0;
      if (activeProject !== null) {
        targetBright = isSelected ? 1.2 : 0.25;
      } else if (focusIdx !== null) {
        targetBright = isHovered ? 1.32 : 0.55;
      }

      phase3Anim.objectBrightness[idx] = THREE.MathUtils.lerp(
        phase3Anim.objectBrightness[idx],
        targetBright,
        damp,
      );
      const b = phase3Anim.objectBrightness[idx];

      // Scale target: on compact mobile overview keep slightly lighter (0.76x) so all 4 fit cleanly inside 390px
      const overviewScale = isCompactViewport ? 0.76 : 1.0;
      const projectTargetScale = isCompactViewport ? 0.95 : 1.12;
      const targetScale =
        isSelected && phase3Anim.flyProgress > 0
          ? THREE.MathUtils.lerp(overviewScale, projectTargetScale, phase3Anim.flyProgress)
          : overviewScale;

      phase3Anim.objectScales[idx] = THREE.MathUtils.lerp(
        phase3Anim.objectScales[idx],
        targetScale,
        damp,
      );

      const scGroup = sculptureRefs.current[idx];
      const baseHeight = isCompactViewport ? proj.baseY - 0.16 : proj.baseY;
      if (scGroup) {
        scGroup.scale.setScalar(phase3Anim.objectScales[idx]);
        if (!reducedMotion) {
          const speedMult = isHovered && activeProject === null ? 1.65 : 1.0;
          if (idx === 1) {
            // Learnova AI oscillates facing camera gently so document sheet + falling stream never flip edge-on
            idleSpinRefs.current[idx] = Math.sin(t * 0.32 * speedMult) * 0.42;
          } else {
            idleSpinRefs.current[idx] += delta * 0.18 * speedMult;
          }
          const targetScrollSpin = isSelected ? phase4Anim.scrollProgress * Math.PI * 0.85 : 0;
          scrollSpinRefs.current[idx] = THREE.MathUtils.lerp(
            scrollSpinRefs.current[idx],
            targetScrollSpin,
            damp,
          );
          scGroup.rotation.y = idleSpinRefs.current[idx] + scrollSpinRefs.current[idx];
          scGroup.position.y = baseHeight + Math.sin(t * 0.72 + idx * 1.3) * 0.04;
        } else {
          scGroup.position.y = baseHeight;
        }
        scGroup.updateWorldMatrix(true, false);
      }

      const res = perProjectResources[idx];
      const u = res.shaderMat.uniforms;
      if (!reducedMotion) {
        u.uTime.value = t;
      }
      u.uBrightness.value = b;
      u.uSpread.value = THREE.MathUtils.lerp(
        u.uSpread.value,
        isHovered ? 0.82 : 1.0,
        damp,
      );
      u.uSpeed.value = THREE.MathUtils.lerp(
        u.uSpeed.value,
        isHovered ? 1.55 : 1.0,
        damp,
      );

      // Compute ray-plane cursor coordinates in sculpture local space for gentle particle dispersion
      if (!reducedMotion && scGroup && (isHovered || isSelected)) {
        hitPlane.setFromNormalAndCoplanarPoint(camDir, scGroup.position);
        if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
          scGroup.worldToLocal(hitPoint);
          (u.uMouseLocal.value as THREE.Vector3).copy(hitPoint);
          u.uMouseActive.value = THREE.MathUtils.lerp(u.uMouseActive.value, 1.0, damp);
        }
      } else {
        u.uMouseActive.value = THREE.MathUtils.lerp(u.uMouseActive.value, 0.0, damp);
      }

      res.coreSpriteMat.opacity = Math.min(0.36, 0.2 * b);
      res.groundGlowMat.opacity = Math.min(0.42, (isHovered ? 0.34 : 0.18) * b);

      // Project sculpture bounding box into screen space so every leader dot ends on the silhouette edge
      const btn = hotspotRefs.current[idx];
      if (btn && scGroup) {
        const showHotspots =
          courtyardVisible &&
          phase5Anim.contactMix <= 0.05 &&
          (stage === 'courtyard' || (stage === 'flying' && activeProject === null));

        if (!showHotspots || phase3Anim.flyProgress > 0.2) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
        } else {
          const geo = particleGeometries[idx];
          const fullBox = geo.boundingBox ?? new THREE.Box3();
          const sliceBox = (geo.userData.labelBox as THREE.Box3 | undefined) ?? fullBox;

          let minX = Infinity;
          let maxX = -Infinity;
          let minY = Infinity;
          let maxY = -Infinity;
          let sMinX = Infinity;
          let sMaxX = -Infinity;
          let sMinY = Infinity;
          let sMaxY = -Infinity;
          let maxNdcZ = -1;

          // Project full Box3 corners for true overall bounds
          for (let ci = 0; ci < 8; ci += 1) {
            cornerVec
              .set(
                ci & 1 ? fullBox.max.x : fullBox.min.x,
                ci & 2 ? fullBox.max.y : fullBox.min.y,
                ci & 4 ? fullBox.max.z : fullBox.min.z,
              )
              .applyMatrix4(scGroup.matrixWorld)
              .project(camera);
            maxNdcZ = Math.max(maxNdcZ, cornerVec.z);
            const px = (cornerVec.x * 0.5 + 0.5) * size.width;
            const py = (-cornerVec.y * 0.5 + 0.5) * size.height;
            if (px < minX) minX = px;
            if (px > maxX) maxX = px;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }

          // Project tight slice Box3 corners matched to the attachment side/height
          for (let ci = 0; ci < 8; ci += 1) {
            cornerVec
              .set(
                ci & 1 ? sliceBox.max.x : sliceBox.min.x,
                ci & 2 ? sliceBox.max.y : sliceBox.min.y,
                ci & 4 ? sliceBox.max.z : sliceBox.min.z,
              )
              .applyMatrix4(scGroup.matrixWorld)
              .project(camera);
            const px = (cornerVec.x * 0.5 + 0.5) * size.width;
            const py = (-cornerVec.y * 0.5 + 0.5) * size.height;
            if (px < sMinX) sMinX = px;
            if (px > sMaxX) sMaxX = px;
            if (py < sMinY) sMinY = py;
            if (py > sMaxY) sMaxY = py;
          }

          btn.dataset.bbox = `${Math.round(minX)},${Math.round(minY)},${Math.round(maxX)},${Math.round(maxY)}`;

          let dotX = (sMinX + sMaxX) * 0.5;
          let dotY = (sMinY + sMaxY) * 0.5;
          let alignTransform = 'translate(-50%, -100%)';

          const isPortrait = size.width / Math.max(1, size.height) < 1.0;

          if (isPortrait) {
            // Mobile: 02/03 labels sit above top edge; 01/04 sit below bottom edge (nudged slightly inward from edge)
            const isTopMobile = idx === 1 || idx === 2;
            if (isTopMobile) {
              dotX = (sMinX + sMaxX) * 0.5;
              dotY = sMinY + 2;
              alignTransform = 'translate(-50%, -100%)';
            } else {
              dotX =
                idx === 0
                  ? THREE.MathUtils.lerp(minX, maxX, 0.62)
                  : THREE.MathUtils.lerp(minX, maxX, 0.42);
              dotY = maxY - 2;
              alignTransform = 'translate(-50%, 0%)';
            }
          } else if (proj.desktopLabelDir === 'left') {
            // Dot attaches to left bounding-box edge, leader extends outward LEFT
            dotX = minX + 2;
            dotY = (minY + maxY) * 0.5;
            alignTransform = 'translate(-100%, -50%)';
          } else if (proj.desktopLabelDir === 'right') {
            // Lock dot onto actual rightmost rendered column particle at mid-column height (prevents floating gap)
            const targetY = (sMinY + sMaxY) * 0.48;
            const samples = geo.userData.edgeSamplePts as Float32Array | undefined;
            let bestX = sMaxX;
            let bestY = targetY;

            if (samples && samples.length >= 3) {
              let foundInBand = false;
              let maxBandX = -Infinity;
              for (let si = 0; si < samples.length; si += 3) {
                cornerVec
                  .set(samples[si], samples[si + 1], samples[si + 2])
                  .applyMatrix4(scGroup.matrixWorld)
                  .project(camera);
                const px = (cornerVec.x * 0.5 + 0.5) * size.width;
                const py = (-cornerVec.y * 0.5 + 0.5) * size.height;
                if (Math.abs(py - targetY) <= 28 && px > maxBandX) {
                  maxBandX = px;
                  bestX = px;
                  bestY = py;
                  foundInBand = true;
                }
              }
              if (!foundInBand) {
                bestX = sMaxX;
                bestY = targetY;
              }
            }

            dotX = bestX - 2;
            dotY = bestY;
            alignTransform = 'translate(0, -50%)';
          } else {
            // Top attachment (02 Learnova top document / 03 GameHub top voxel cube)
            // Biased slightly inward on 02 (away from 01 outer ring) and left-center on 03 (away from N-Queens)
            dotX =
              idx === 1
                ? THREE.MathUtils.lerp(sMinX, sMaxX, 0.72)
                : THREE.MathUtils.lerp(sMinX, sMaxX, 0.25);
            dotY = sMinY + 2;
            alignTransform = 'translate(-50%, -100%)';
          }

          btn.dataset.dot = `${Math.round(dotX)},${Math.round(dotY)}`;
          btn.style.transform = `translate3d(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px, 0) ${alignTransform}`;
          btn.style.opacity = String(
            maxNdcZ < 1 ? Math.min(1, 0.96 * b * (1 - phase3Anim.flyProgress * 3)) : 0,
          );
          btn.style.pointerEvents = 'auto';
        }
      }
    });
  });

  return (
    <group>
      {COURTYARD_PROJECTS.map((proj, idx) => {
        const res = perProjectResources[idx];
        return (
          <group
            key={proj.slug}
            position={[proj.position[0], 0, proj.position[2]]}
          >
            {/* Low Dark Concrete Slab Plinth (0.15 high, no dashed outline ring) */}
            <mesh
              position={[0, 0.075, 0]}
              geometry={plinthGeo}
              material={plinthMat}
            />

            {/* Faint Elliptical Ground Glow Around Plinth Base */}
            <mesh
              ref={(el) => {
                glowDiscRefs.current[idx] = el;
              }}
              position={[0, 0.015, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              geometry={groundGlowGeo}
              material={res.groundGlowMat}
            />

            {/* Large Volumetric Particle Sculpture (~2.4 to 3.0 units tall) */}
            <group
              ref={(el) => {
                sculptureRefs.current[idx] = el;
              }}
              position={[0, proj.baseY, 0]}
            >
              {/* Soft Inner Glow Sprite at Core */}
              <sprite
                ref={(el) => {
                  spriteRefs.current[idx] = el;
                }}
                scale={[2.2, 2.2, 1]}
                material={res.coreSpriteMat}
              />

              {/* Volumetric Additive Particle Cloud */}
              <points
                geometry={particleGeometries[idx]}
                material={res.shaderMat}
                frustumCulled={false}
              />

              {/* Invisible Raycast Bounding Hitbox for Reliable Hover & Click */}
              <mesh
                geometry={hitSphereGeo}
                material={invisibleHitMat}
                onPointerOver={(e) => {
                  if (usePortfolioStore.getState().stage !== 'courtyard') return;
                  e.stopPropagation();
                  setHoveredProject(idx);
                }}
                onPointerOut={() => {
                  if (usePortfolioStore.getState().hoveredProject === idx) {
                    setHoveredProject(null);
                  }
                }}
                onClick={(e) => {
                  if (usePortfolioStore.getState().stage !== 'courtyard') return;
                  e.stopPropagation();
                  onSelectProject(idx);
                }}
              />
            </group>
          </group>
        );
      })}
    </group>
  );
}
