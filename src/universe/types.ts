import type { ProjectId } from '@/features/works/data/projects';

export type DestinationId =
  | 'identity'
  | 'archive'
  | 'technology'
  | 'journey'
  | 'connection';

export type UniverseMode = 'opening' | 'destination' | 'project';

export interface DestinationSpec {
  id: DestinationId;
  index: string;
  label: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  zoneZ: number;
  cameraPos: readonly [number, number, number];
  cameraLookAt: readonly [number, number, number];
  mobileCameraPos: readonly [number, number, number];
  mobileCameraLookAt: readonly [number, number, number];
  accentHex: string;
}

export interface UniverseExperienceState {
  mode: UniverseMode;
  activeDestination: DestinationId;
  activeProject: ProjectId | null;
  focusedProject: ProjectId;
  introComplete: boolean;
  isTransitioning: boolean;
  enterUniverse: (destination?: DestinationId) => void;
  skipIntro: () => void;
  returnToOpening: () => void;
  goToDestination: (destination: DestinationId) => void;
  nextDestination: () => void;
  prevDestination: () => void;
  setFocusedProject: (projectId: ProjectId) => void;
  openProjectWorld: (projectId: ProjectId) => void;
  closeProjectWorld: () => void;
  nextProject: () => void;
  prevProject: () => void;
}
