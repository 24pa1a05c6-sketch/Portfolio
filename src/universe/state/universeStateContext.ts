import { createContext, useContext } from 'react';
import type { UniverseExperienceState } from '../types';

export const UniverseStateContext = createContext<UniverseExperienceState | null>(null);

export function useUniverseState(): UniverseExperienceState {
  const ctx = useContext(UniverseStateContext);
  if (!ctx) {
    throw new Error('useUniverseState must be used inside UniverseStateProvider');
  }
  return ctx;
}
