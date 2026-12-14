import { SITE_CONFIG } from '@/config/siteConfig';

export interface IdentityPillar {
  id: 'explore' | 'learn' | 'build';
  index: string;
  title: string;
  summary: string;
  focus: string;
}

export const IDENTITY_DATA = {
  eyebrow: '02 / IDENTITY',
  title: 'THE MIND BEHIND THE MACHINE.',
  introduction:
    "I'm Kota Jaswanth, a Computer Science undergraduate interested in building meaningful software experiences. I enjoy exploring application development, problem-solving, full-stack engineering, and intelligent technologies.",
  philosophy: 'Think deeply. Build deliberately. Keep exploring.',
  academic: {
    name: SITE_CONFIG.owner.name,
    degree: SITE_CONFIG.owner.degree,
    institution: SITE_CONFIG.owner.institution,
    period: SITE_CONFIG.owner.studyPeriod,
    cgpa: SITE_CONFIG.owner.cgpa,
  },
  pillars: [
    {
      id: 'explore',
      index: '01',
      title: 'Explore',
      summary: 'Investigating new architectures across mobile, full-stack web, and AI systems.',
      focus: 'Curiosity-driven engineering & systems thinking',
    },
    {
      id: 'learn',
      index: '02',
      title: 'Learn',
      summary: 'Grounding software craft in core computer science, algorithms, and clean design.',
      focus: 'B.Tech CSE Foundations · 9.2/10 CGPA',
    },
    {
      id: 'build',
      index: '03',
      title: 'Build',
      summary: 'Translating technical concepts into structured, maintainable applications.',
      focus: 'Flutter, React, Node.js & Applied AI',
    },
  ] satisfies readonly IdentityPillar[],
} as const;
