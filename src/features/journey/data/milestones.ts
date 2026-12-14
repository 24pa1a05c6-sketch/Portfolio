export type MilestoneType = 'education' | 'internship' | 'achievement';

export interface JourneyMilestone {
  id: string;
  period: string;
  type: MilestoneType;
  title: string;
  organization: string;
  location?: string;
  badge?: string;
  highlights: readonly string[];
}

export const JOURNEY_DATA = {
  eyebrow: '05 / THE JOURNEY',
  title: 'EVERY STEP BUILDS THE NEXT.',
  subtitle:
    'Academic progression and verified hands-on engineering experience shaping a strong computer science foundation.',
  milestones: [
    {
      id: 'btech-vit',
      period: '2024 – 2028',
      type: 'education',
      title: 'B.Tech, Computer Science and Engineering',
      organization: 'Vishnu Institute of Technology',
      location: 'Bhimavaram, Andhra Pradesh',
      badge: 'CGPA: 9.2/10',
      highlights: [
        'Core computer science coursework in data structures, algorithms, object-oriented programming, and databases.',
        'Applying classroom principles directly to full-stack web, mobile, and AI-assisted projects.',
      ],
    },
    {
      id: 'shadowfox-internship',
      period: 'February 2026',
      type: 'internship',
      title: 'Java Development Intern',
      organization: 'ShadowFox',
      badge: 'Internship',
      highlights: [
        'Developed a console-based calculator using Core Java.',
        'Developed a contact management system.',
        'Applied Java fundamentals to implement application logic.',
      ],
    },
  ] satisfies readonly JourneyMilestone[],
} as const;
