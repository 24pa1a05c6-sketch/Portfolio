import type { DestinationId, DestinationSpec } from '../types';
import type { ProjectId } from '@/features/works/data/projects';

export const OPENING_CAMERA = {
  introStartPos: [0, 5.4, 62] as readonly [number, number, number],
  introStartLookAt: [0, 2.2, 22] as readonly [number, number, number],
  desktopPos: [0, 2.45, 46] as readonly [number, number, number],
  desktopLookAt: [0, 1.9, 10] as readonly [number, number, number],
  mobilePos: [0, 2.8, 50] as readonly [number, number, number],
  mobileLookAt: [0, 1.8, 12] as readonly [number, number, number],
} as const;

export const UNIVERSE_DESTINATIONS: readonly DestinationSpec[] = [
  {
    id: 'identity',
    index: '01',
    label: 'Identity',
    shortLabel: '01 // IDENTITY',
    eyebrow: 'DESTINATION 01 // IDENTITY',
    title: 'THE MIND BEHIND THE MACHINE.',
    zoneZ: 10,
    cameraPos: [3.4, 2.15, 22.5],
    cameraLookAt: [-1.4, 1.85, 8.5],
    mobileCameraPos: [0, 2.6, 25],
    mobileCameraLookAt: [0, 1.85, 9.5],
    accentHex: '#3B82F6',
  },
  {
    id: 'archive',
    index: '02',
    label: 'Project Archive',
    shortLabel: '02 // ARCHIVE',
    eyebrow: 'DESTINATION 02 // PROJECT ARCHIVE',
    title: 'IDEAS INTO ENGINEERED REALITY.',
    zoneZ: -28,
    cameraPos: [0, 2.85, -13.5],
    cameraLookAt: [0, 1.75, -31],
    mobileCameraPos: [0, 3.1, -11.5],
    mobileCameraLookAt: [0, 1.6, -29.5],
    accentHex: '#60A5FA',
  },
  {
    id: 'technology',
    index: '03',
    label: 'Technology',
    shortLabel: '03 // TECH',
    eyebrow: 'DESTINATION 03 // TECHNICAL UNIVERSE',
    title: 'THE TOOLS OF CREATION.',
    zoneZ: -66,
    cameraPos: [-3.2, 2.4, -52.5],
    cameraLookAt: [1.1, 1.85, -67.5],
    mobileCameraPos: [0, 2.75, -50.5],
    mobileCameraLookAt: [0, 1.85, -66.5],
    accentHex: '#3B82F6',
  },
  {
    id: 'journey',
    index: '04',
    label: 'The Journey',
    shortLabel: '04 // JOURNEY',
    eyebrow: 'DESTINATION 04 // THE JOURNEY',
    title: 'EVERY STEP BUILDS THE NEXT.',
    zoneZ: -104,
    cameraPos: [3.1, 2.35, -90.5],
    cameraLookAt: [-1.1, 1.85, -105.5],
    mobileCameraPos: [0, 2.65, -88.5],
    mobileCameraLookAt: [0, 1.8, -104.5],
    accentHex: '#60A5FA',
  },
  {
    id: 'connection',
    index: '05',
    label: 'Connection',
    shortLabel: '05 // CONNECT',
    eyebrow: 'DESTINATION 05 // CONNECTION',
    title: "LET'S BUILD WHAT'S NEXT.",
    zoneZ: -142,
    cameraPos: [0, 2.25, -126.5],
    cameraLookAt: [0, 2.1, -150],
    mobileCameraPos: [0, 2.5, -124],
    mobileCameraLookAt: [0, 2.0, -148],
    accentHex: '#3B82F6',
  },
] as const;

export const DESTINATION_INDEX: Record<DestinationId, DestinationSpec> = {
  identity: UNIVERSE_DESTINATIONS[0],
  archive: UNIVERSE_DESTINATIONS[1],
  technology: UNIVERSE_DESTINATIONS[2],
  journey: UNIVERSE_DESTINATIONS[3],
  connection: UNIVERSE_DESTINATIONS[4],
};

export const PROJECT_PORTAL_ORDER: readonly ProjectId[] = [
  'skill-arena',
  'learnova-ai',
  'gamehub',
  'n-queens-visualizer',
] as const;

export const PROJECT_PORTAL_POSITIONS: Record<
  ProjectId,
  { position: readonly [number, number, number]; accent: string; index: string }
> = {
  'skill-arena': {
    position: [-5.1, 0, -26.5],
    accent: '#3B82F6',
    index: '01',
  },
  'learnova-ai': {
    position: [-1.75, 0, -30.5],
    accent: '#22D3EE',
    index: '02',
  },
  gamehub: {
    position: [1.75, 0, -30.5],
    accent: '#818CF8',
    index: '03',
  },
  'n-queens-visualizer': {
    position: [5.1, 0, -26.5],
    accent: '#34D399',
    index: '04',
  },
};

export function isValidDestination(value: string | null): value is DestinationId {
  return (
    value === 'identity' ||
    value === 'archive' ||
    value === 'technology' ||
    value === 'journey' ||
    value === 'connection'
  );
}

export function isValidProjectId(value: string | null): value is ProjectId {
  return (
    value === 'skill-arena' ||
    value === 'learnova-ai' ||
    value === 'gamehub' ||
    value === 'n-queens-visualizer'
  );
}
