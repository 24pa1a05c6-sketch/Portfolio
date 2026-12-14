import { createContext, useContext } from 'react';
import type { PerformanceProfile } from '@/lib/performance/deviceTier';
import type { ActId } from '@/types/navigation';

export interface UniverseContextValue {
  activeAct: ActId;
  reducedMotion: boolean;
  webglSupported: boolean;
  isPageVisible: boolean;
  performance: PerformanceProfile;
  scrollToAct: (id: ActId) => void;
}

export const UniverseContext = createContext<UniverseContextValue | null>(null);

export function useUniverse(): UniverseContextValue {
  const ctx = useContext(UniverseContext);
  if (!ctx) {
    throw new Error('useUniverse must be used within a UniverseProvider');
  }
  return ctx;
}
