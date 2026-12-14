import { SITE_CONFIG } from '@/config/siteConfig';

export type ProjectVisualKey = 'skill-arena' | 'learnova' | 'gamehub' | 'n-queens';
export type ProjectId = 'skill-arena' | 'learnova-ai' | 'gamehub' | 'n-queens-visualizer';

export interface ProjectMediaItem {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectItem {
  id: ProjectId;
  number: string;
  name: string;
  category: string;
  description: string;
  technologies: readonly string[];
  highlights: readonly string[];
  accentColor: string;
  visualKey: ProjectVisualKey;
  featured?: boolean;
  /** Optional real screenshot path for the Act 03 showcase preview */
  screenshotUrl?: string;
  /** Optional gallery of verified project screenshots for the Case Study view */
  screenshots?: readonly ProjectMediaItem[];
  /** Optional verified repository URL — link only renders when configured */
  githubUrl?: string;
  /** Optional verified live deployment URL — link only renders when configured */
  liveUrl?: string;
}

export const WORKS_DATA = {
  eyebrow: '03 / SELECTED WORKS',
  title: 'IDEAS INTO ENGINEERED REALITY.',
  subtitle:
    'Selected engineering builds spanning mobile architecture, applied AI pipelines, interactive web storefronts, and algorithmic visualization.',
  projects: [
    {
      id: 'skill-arena',
      number: '01',
      name: 'SKILL ARENA',
      category: 'Skill Learning & Competition Platform',
      description:
        'A skill-development and competition platform designed around learning, competing, proving skills, and showcasing achievements.',
      technologies: [
        'Flutter',
        'Dart',
        'Firebase',
        'Cloud Firestore',
        'Riverpod',
        'GoRouter',
      ],
      highlights: [
        '11-stage tournament lifecycle',
        'Single & Double Elimination, Round Robin, Swiss, and League formats',
        'ELO-based ranking tiers & real-time leaderboards',
        'Firebase authentication, Firestore, cloud storage, and notifications',
        'Clean Architecture and offline persistence/caching',
      ],
      accentColor: '#3b82f6',
      visualKey: 'skill-arena',
      featured: true,
      githubUrl: SITE_CONFIG.projects['skill-arena'].githubUrl,
      liveUrl: SITE_CONFIG.projects['skill-arena'].liveUrl,
    },
    {
      id: 'learnova-ai',
      number: '02',
      name: 'LEARNOVA AI',
      category: 'AI-Powered PDF Learning Platform',
      description:
        'An AI-assisted learning platform that transforms uploaded educational PDFs into structured, topic-wise lessons.',
      technologies: [
        'React.js',
        'Node.js',
        'Express.js',
        'MongoDB',
        'Google Gemini API',
        'Multer',
        'pdf-parse',
        'KaTeX',
      ],
      highlights: [
        'Beginner, Undergraduate, and Advanced learning levels',
        'English and Hinglish language options',
        'PDF upload and extraction with Multer and pdf-parse',
        'Teacher-style explanations & topic-wise content',
        'KaTeX mathematical formatting',
        'Text-to-speech capabilities',
      ],
      accentColor: '#22d3ee',
      visualKey: 'learnova',
      githubUrl: SITE_CONFIG.projects['learnova-ai'].githubUrl,
      liveUrl: SITE_CONFIG.projects['learnova-ai'].liveUrl,
    },
    {
      id: 'gamehub',
      number: '03',
      name: 'GAMEHUB',
      category: 'Digital Game Storefront & Library',
      description:
        'A browser-based gaming discovery and storefront experience with a curated 50-title catalog.',
      technologies: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'localStorage'],
      highlights: [
        'Curated 50-title catalog with live search, genre filtering, and sorting',
        'Game detail views, shopping cart, and wishlist',
        'Demo checkout flow (demonstration only)',
        'Owned-game library & recently viewed titles',
        'localStorage-based client persistence',
      ],
      accentColor: '#818cf8',
      visualKey: 'gamehub',
      githubUrl: SITE_CONFIG.projects.gamehub.githubUrl,
      liveUrl: SITE_CONFIG.projects.gamehub.liveUrl,
    },
    {
      id: 'n-queens-visualizer',
      number: '04',
      name: 'N-QUEENS VISUALIZER',
      category: 'Backtracking Algorithm Visualization',
      description:
        'An interactive visualization of the N-Queens problem using a backtracking algorithm with configurable board sizes.',
      technologies: [
        'HTML5',
        'CSS3',
        'JavaScript',
        'Backtracking',
        'Recursion',
      ],
      highlights: [
        'Configurable board sizes with step-by-step animation',
        'Play, pause, and single-step execution',
        'Fast solve and reset controls',
        'Live row, column, attempt, and solution status',
      ],
      accentColor: '#34d399',
      visualKey: 'n-queens',
      githubUrl: SITE_CONFIG.projects['n-queens-visualizer'].githubUrl,
      liveUrl: SITE_CONFIG.projects['n-queens-visualizer'].liveUrl,
    },
  ] satisfies readonly ProjectItem[],
} as const;
