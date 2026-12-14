import * as THREE from 'three';

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy);
  const b = hash2d(ix + 1, iy);
  const c = hash2d(ix, iy + 1);
  const d = hash2d(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/**
 * Generates deterministic brutalist board-formed concrete color + bump textures,
 * plus a smooth mottled wet-concrete floor roughnessMap (zero external assets).
 */
export function createBrutalistConcreteTextures(): {
  colorMap: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
  floorRoughnessMap: THREE.CanvasTexture | null;
} {
  if (typeof document === 'undefined') {
    return { colorMap: null, bumpMap: null, floorRoughnessMap: null };
  }

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (!cCtx || !bCtx || !rCtx) {
    return { colorMap: null, bumpMap: null, floorRoughnessMap: null };
  }

  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    // Distinct board-formed horizontal shuttering plank seams every ~32px
    const boardIdx = Math.floor(y / 32);
    const boardToneShift = (hash2d(boardIdx, 19) - 0.5) * 18;
    const seamDist = Math.min(y % 32, 32 - (y % 32));
    const seamDarken = seamDist === 0 ? -24 : seamDist === 1 ? -12 : 0;

    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const organic = smoothNoise(x / 18, y / 18);
      const streak = smoothNoise(x / 6, y / 42);
      const grain = hash2d(x, y);
      const pit = grain > 0.97 ? -22 : 0;

      // Visible dark charcoal concrete tone (~46..118)
      const concreteTone = Math.max(
        26,
        Math.min(
          128,
          Math.round(58 + organic * 26 + streak * 14 + boardToneShift + seamDarken + pit),
        ),
      );

      cImg.data[idx] = concreteTone;
      cImg.data[idx + 1] = concreteTone;
      cImg.data[idx + 2] = concreteTone + 2;
      cImg.data[idx + 3] = 255;

      const bumpVal = Math.max(
        0,
        Math.min(
          255,
          Math.round(128 + (organic - 0.5) * 68 + (streak - 0.5) * 42 + seamDarken * 3 + pit * 3),
        ),
      );
      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;

      // Wet concrete puddle roughness map (dark = wet mirror-like, lighter gray = damp satin concrete)
      const puddleNoise =
        smoothNoise(x / 38 + 3.2, y / 26 + 7.1) * 0.65 +
        smoothNoise(x / 16, y / 16) * 0.35;
      const roughVal = Math.max(38, Math.min(205, Math.round(52 + puddleNoise * 140)));
      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 2);
  colorMap.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  const floorRoughnessMap = new THREE.CanvasTexture(roughCanvas);
  floorRoughnessMap.wrapS = THREE.RepeatWrapping;
  floorRoughnessMap.wrapT = THREE.RepeatWrapping;
  floorRoughnessMap.repeat.set(3, 4);

  return { colorMap, bumpMap, floorRoughnessMap };
}
