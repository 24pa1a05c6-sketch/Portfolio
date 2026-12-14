import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { motion as motionTokens } from '@/design-system/tokens';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils/cn';
import type { RevealDirection } from '@/types/design-system';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  direction?: RevealDirection;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  direction = 'up',
  className,
}: RevealProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const yOffset =
    direction === 'up'
      ? motionTokens.distance.revealY
      : direction === 'down'
        ? -motionTokens.distance.revealY
        : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: motionTokens.duration.base,
        delay,
        ease: motionTokens.ease.expoOut,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
