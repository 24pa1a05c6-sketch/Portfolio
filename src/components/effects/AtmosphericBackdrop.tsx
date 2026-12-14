import { useUniverse } from '@/app/providers/universeContext';
import { cn } from '@/lib/utils/cn';

const ACT_ATMOSPHERE_GLOW: Record<string, string> = {
  awakening:
    'radial-gradient(60% 45% at 50% 0%, rgba(59, 130, 246, 0.14) 0%, rgba(10, 15, 26, 0) 70%)',
  identity:
    'radial-gradient(55% 42% at 75% 15%, rgba(37, 99, 235, 0.12) 0%, rgba(10, 15, 26, 0) 72%)',
  works:
    'radial-gradient(58% 45% at 25% 20%, rgba(34, 211, 238, 0.09) 0%, rgba(10, 15, 26, 0) 72%)',
  technology:
    'radial-gradient(55% 45% at 65% 25%, rgba(129, 140, 248, 0.11) 0%, rgba(10, 15, 26, 0) 72%)',
  journey:
    'radial-gradient(55% 45% at 35% 30%, rgba(59, 130, 246, 0.10) 0%, rgba(10, 15, 26, 0) 72%)',
  connection:
    'radial-gradient(60% 50% at 50% 60%, rgba(56, 189, 248, 0.12) 0%, rgba(10, 15, 26, 0) 74%)',
};

interface AtmosphericBackdropProps {
  showGrid?: boolean;
  className?: string;
}

export function AtmosphericBackdrop({
  showGrid = true,
  className,
}: AtmosphericBackdropProps) {
  const { activeAct, reducedMotion, performance } = useUniverse();

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-0 z-0 overflow-hidden', className)}
    >
      <div className="jdds-atmosphere-radial absolute inset-0" />
      <div
        className={cn(
          'absolute inset-0',
          !reducedMotion &&
            performance.enableBackdropEffects &&
            'transition-all duration-1000 ease-out',
        )}
        style={{ background: ACT_ATMOSPHERE_GLOW[activeAct] ?? ACT_ATMOSPHERE_GLOW.awakening }}
      />
      {showGrid ? <div className="jdds-grid-overlay absolute inset-0 opacity-60" /> : null}
      {performance.enableBackdropEffects ? <div className="jdds-grain absolute inset-0" /> : null}
    </div>
  );
}
