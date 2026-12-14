import type { ReactNode } from 'react';
import { useCallback, useMemo } from 'react';
import { useActiveSection } from '@/hooks/useActiveSection';
import { usePageVisibility } from '@/hooks/usePageVisibility';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { scrollToTargetElement } from '@/lib/animation/scrollController';
import { PORTFOLIO_ACTS } from '@/lib/constants/acts';
import { UniverseContext } from './universeContext';
import type { ActId } from '@/types/navigation';

const ACT_IDS = PORTFOLIO_ACTS.map((item) => item.id);

export function UniverseProvider({ children }: { children: ReactNode }) {
  const activeAct = useActiveSection(ACT_IDS, 'awakening');
  const reducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();
  const isPageVisible = usePageVisibility();
  const performance = usePerformanceTier(reducedMotion, webglSupported);

  const scrollToAct = useCallback(
    (id: ActId) => {
      const target = document.getElementById(id);
      if (!target) return;
      scrollToTargetElement(target, reducedMotion);
    },
    [reducedMotion],
  );

  const value = useMemo(
    () => ({
      activeAct,
      reducedMotion,
      webglSupported,
      isPageVisible,
      performance,
      scrollToAct,
    }),
    [activeAct, reducedMotion, webglSupported, isPageVisible, performance, scrollToAct],
  );

  return <UniverseContext.Provider value={value}>{children}</UniverseContext.Provider>;
}
