import { create } from 'zustand';

export type PortfolioStage =
  | 'loading'
  | 'threshold'
  | 'bursting'
  | 'courtyard'
  | 'flying'
  | 'project'
  | 'about'
  | 'contact';

/**
 * Shared 60fps mutable animation channels driven directly by GSAP timelines
 * and read inside R3F useFrame without triggering React re-renders.
 */
export const phase2Anim = {
  cubeScale: 1,
  edgeIntensity: 0.72,
  shaftOpacity: 0.14,
  lightningMix: 0,
  lightningScale: 0.6,
  bloomIntensity: 0.42,
  dollyBackOffset: 3.0,
};

export const phase3Anim = {
  /** 0 = courtyard overview, 1 = settled close 3/4 project view */
  flyProgress: 0,
  /** Current camera target object index (0-3) during/after flight */
  flyTargetIndex: 0,
  /** Previous target index + blend progress for smooth project-to-project flight */
  prevTargetIndex: 0,
  switchProgress: 1,
  fogDensity: 0.038,
  bloomIntensity: 0.44,
  objectScales: [1, 1, 1, 1] as [number, number, number, number],
  objectBrightness: [1, 1, 1, 1] as [number, number, number, number],
};

export const phase4Anim = {
  /** Normalized Lenis scroll progress inside project overlay (0..1) */
  scrollProgress: 0,
  /** Live camera parallax offset coordinates written smoothly from CourtyardCameraRig */
  parallaxX: 0,
  parallaxY: 0,
};

export const phase5Anim = {
  /** 0 = courtyard overview/project world, 1 = remote empty Contact particle-tree space */
  contactMix: 0,
  /** 0 = standard overview camera, 1 = gentle continuous courtyard orbit while About is open */
  aboutOrbitMix: 0,
};

export function resetPhase2Anim() {
  phase2Anim.cubeScale = 1;
  phase2Anim.edgeIntensity = 0.72;
  phase2Anim.shaftOpacity = 0.14;
  phase2Anim.lightningMix = 0;
  phase2Anim.lightningScale = 0.6;
  phase2Anim.bloomIntensity = 0.42;
  phase2Anim.dollyBackOffset = 3.0;
}

export function resetPhase3Anim() {
  phase3Anim.flyProgress = 0;
  phase3Anim.flyTargetIndex = 0;
  phase3Anim.prevTargetIndex = 0;
  phase3Anim.switchProgress = 1;
  phase3Anim.fogDensity = 0.038;
  phase3Anim.bloomIntensity = 0.44;
  phase3Anim.objectScales = [1, 1, 1, 1];
  phase3Anim.objectBrightness = [1, 1, 1, 1];
  phase4Anim.scrollProgress = 0;
  phase4Anim.parallaxX = 0;
  phase4Anim.parallaxY = 0;
  phase5Anim.contactMix = 0;
  phase5Anim.aboutOrbitMix = 0;
}

interface PortfolioStoreState {
  stage: PortfolioStage;
  loadProgress: number;
  loaderFading: boolean;
  isDeepLinkEntry: boolean;
  cubeHovered: boolean;
  courtyardVisible: boolean;
  activeProject: number | null;
  hoveredProject: number | null;
  highlightedTouchProject: number | null;
  /** Non-null if Contact was entered from the end of a project scroll, so Esc returns there */
  contactReturnProject: number | null;
  setStage: (stage: PortfolioStage) => void;
  setLoadProgress: (value: number) => void;
  setLoaderFading: (fading: boolean) => void;
  setIsDeepLinkEntry: (isDeepLink: boolean) => void;
  setCubeHovered: (hovered: boolean) => void;
  setCourtyardVisible: (visible: boolean) => void;
  setActiveProject: (index: number | null) => void;
  setHoveredProject: (index: number | null) => void;
  setHighlightedTouchProject: (index: number | null) => void;
  setContactReturnProject: (index: number | null) => void;
}

export const usePortfolioStore = create<PortfolioStoreState>((set) => ({
  stage: 'loading',
  loadProgress: 0,
  loaderFading: false,
  isDeepLinkEntry: false,
  cubeHovered: false,
  courtyardVisible: false,
  activeProject: null,
  hoveredProject: null,
  highlightedTouchProject: null,
  contactReturnProject: null,
  setStage: (stage) => set({ stage }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setLoaderFading: (loaderFading) => set({ loaderFading }),
  setIsDeepLinkEntry: (isDeepLinkEntry) => set({ isDeepLinkEntry }),
  setCubeHovered: (cubeHovered) => set({ cubeHovered }),
  setCourtyardVisible: (courtyardVisible) => set({ courtyardVisible }),
  setActiveProject: (activeProject) => set({ activeProject }),
  setHoveredProject: (hoveredProject) => set({ hoveredProject }),
  setHighlightedTouchProject: (highlightedTouchProject) =>
    set({ highlightedTouchProject }),
  setContactReturnProject: (contactReturnProject) =>
    set({ contactReturnProject }),
}));
