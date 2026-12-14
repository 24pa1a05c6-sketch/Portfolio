import type { NavItem } from '@/types/navigation';

export const PORTFOLIO_ACTS: readonly NavItem[] = [
  {
    id: 'awakening',
    actNumber: '01',
    label: 'Awakening',
    href: '#awakening',
    subtitle: 'Digital Universe Threshold',
  },
  {
    id: 'identity',
    actNumber: '02',
    label: 'Identity',
    href: '#identity',
    subtitle: 'Engineer & Vision',
  },
  {
    id: 'works',
    actNumber: '03',
    label: 'Works',
    href: '#works',
    subtitle: 'Selected Systems',
  },
  {
    id: 'technology',
    actNumber: '04',
    label: 'Technology',
    href: '#technology',
    subtitle: 'Technical Universe',
  },
  {
    id: 'journey',
    actNumber: '05',
    label: 'Journey',
    href: '#journey',
    subtitle: 'Timeline & Milestones',
  },
  {
    id: 'connection',
    actNumber: '06',
    label: 'Connection',
    href: '#connection',
    subtitle: 'Initiate Dialogue',
  },
] as const;
