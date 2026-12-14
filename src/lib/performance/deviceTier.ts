export type PerformanceTier = 'low' | 'medium' | 'high';

export interface PerformanceProfile {
  tier: PerformanceTier;
  isCompactViewport: boolean;
  isPortrait: boolean;
  isMobile: boolean;
  dpr: [number, number];
  /** Particle count multiplier (0.5 on low tier, 0.6/0.85 on medium, 1.0 on high) */
  particleScale: number;
  /** MeshReflectorMaterial resolution (128 low, 256 medium, 512 high) */
  reflectorResolution: number;
  enableChromaticAberration: boolean;
  enableNoise: boolean;
  particleCount: number;
  monolithCount: number;
  enableFloatingShards: boolean;
  enableSecondaryLight: boolean;
  enableAntialias: boolean;
  parallaxStrength: number;
  enableHeroBlur: boolean;
  enableBackdropEffects: boolean;
}

interface DeviceSignals {
  viewportWidth: number;
  viewportHeight?: number;
  devicePixelRatio?: number;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  isCoarsePointer?: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;
}

/**
 * Computes low / medium / high adaptive performance tier using viewport,
 * DPR, hardwareConcurrency, deviceMemory, and mobile detection.
 */
export function resolvePerformanceTier(signals: DeviceSignals): PerformanceTier {
  if (!signals.webglSupported || signals.reducedMotion) {
    return 'low';
  }

  const cores = signals.hardwareConcurrency;
  const memory = signals.deviceMemory;
  const dpr = signals.devicePixelRatio ?? 1;
  const isSmallScreen = signals.viewportWidth < 768;
  const isMobile = Boolean(signals.isCoarsePointer) || isSmallScreen;
  const isTabletOrLaptop = signals.viewportWidth < 1280;

  if (
    (memory !== undefined && memory <= 2) ||
    (cores !== undefined && cores <= 2) ||
    (isMobile && (cores === undefined || cores <= 4)) ||
    (isMobile && dpr > 2.5 && cores !== undefined && cores <= 6)
  ) {
    return 'low';
  }

  if (
    isMobile ||
    isTabletOrLaptop ||
    (memory !== undefined && memory <= 4) ||
    (cores !== undefined && cores <= 4)
  ) {
    return 'medium';
  }

  return 'high';
}

export function buildPerformanceProfile(
  tier: PerformanceTier,
  viewportWidth: number,
  isMobile = viewportWidth < 768,
  isPortrait = false,
): PerformanceProfile {
  const isCompactViewport = viewportWidth < 1024;

  switch (tier) {
    case 'high':
      return {
        tier,
        isCompactViewport,
        isPortrait,
        isMobile,
        dpr: [1, 1.75],
        particleScale: 1.0,
        reflectorResolution: 512,
        enableChromaticAberration: true,
        enableNoise: true,
        particleCount: 220,
        monolithCount: 8,
        enableFloatingShards: true,
        enableSecondaryLight: true,
        enableAntialias: true,
        parallaxStrength: 0.32,
        enableHeroBlur: true,
        enableBackdropEffects: true,
      };
    case 'medium':
      return {
        tier,
        isCompactViewport,
        isPortrait,
        isMobile,
        dpr: [1, 1.5],
        particleScale: isMobile ? 0.6 : 0.85,
        reflectorResolution: 256,
        enableChromaticAberration: true,
        enableNoise: true,
        particleCount: isCompactViewport ? 110 : 140,
        monolithCount: isCompactViewport ? 4 : 6,
        enableFloatingShards: !isCompactViewport,
        enableSecondaryLight: false,
        enableAntialias: !isCompactViewport,
        parallaxStrength: isCompactViewport ? 0.14 : 0.22,
        enableHeroBlur: false,
        enableBackdropEffects: true,
      };
    case 'low':
      return {
        tier,
        isCompactViewport,
        isPortrait,
        isMobile,
        dpr: [1, 1.25],
        particleScale: 0.5,
        reflectorResolution: 128,
        enableChromaticAberration: false,
        enableNoise: false,
        particleCount: 65,
        monolithCount: 4,
        enableFloatingShards: false,
        enableSecondaryLight: false,
        enableAntialias: false,
        parallaxStrength: 0.08,
        enableHeroBlur: false,
        enableBackdropEffects: false,
      };
  }
}
