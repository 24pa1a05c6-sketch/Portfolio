import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { ActId } from '@/types/navigation';
import { HERO_CONTENT } from '../data/heroContent';

interface HeroActionsProps {
  onNavigate: (id: ActId) => void;
}

export function HeroActions({ onNavigate }: HeroActionsProps) {
  return (
    <div
      data-intro="actions"
      data-intro-item
      className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center"
    >
      <Button
        variant="primary"
        size="lg"
        rightIcon={<ArrowDownRight className="h-4 w-4" />}
        onClick={() => onNavigate('identity')}
      >
        {HERO_CONTENT.primaryCta}
      </Button>
      <Button
        variant="secondary"
        size="lg"
        rightIcon={<ArrowUpRight className="h-4 w-4" />}
        onClick={() => onNavigate('works')}
      >
        {HERO_CONTENT.secondaryCta}
      </Button>
    </div>
  );
}
