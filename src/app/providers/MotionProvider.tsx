import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { ensureGsapRegistered } from '@/lib/animation/gsapConfig';

interface MotionProviderProps {
  children: ReactNode;
}

export function MotionProvider({ children }: MotionProviderProps) {
  useEffect(() => {
    ensureGsapRegistered();
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
