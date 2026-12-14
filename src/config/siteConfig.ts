/**
 * Centralized verified identity & configurable external link registry.
 * Unconfigured social/project/resume URLs remain undefined so UI never renders dead links.
 */
const normalizeOptionalUrl = (
  value: string | undefined,
  fallback?: string,
): string | undefined => {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
};

export const SITE_CONFIG = {
  brand: 'JASWANTH®',
  siteUrl: normalizeOptionalUrl(import.meta.env.VITE_SITE_URL),
  defaultTitle: 'Kota Jaswanth | Computer Science Undergraduate & Aspiring Software Engineer',
  defaultDescription:
    'Computer Science and Engineering undergraduate at Vishnu Institute of Technology, Bhimavaram (2024-2028, CGPA 9.2/10) with Core Java internship experience at ShadowFox, building Flutter, AI-enabled full-stack and JavaScript projects.',
  owner: {
    name: 'Kota Jaswanth',
    role: 'Computer Science and Engineering Undergraduate',
    email: '24pa1a05c6@vishnu.edu.in',
    location: 'Bhimavaram, Andhra Pradesh, India',
    institution: 'Vishnu Institute of Technology, Bhimavaram',
    degree: 'B.Tech, Computer Science and Engineering',
    studyPeriod: '2024-2028',
    cgpa: '9.2/10',
  },
  links: {
    githubUrl: normalizeOptionalUrl(
      import.meta.env.VITE_GITHUB_URL,
      'https://github.com/24pa1a05c6-sketch',
    ),
    linkedinUrl: normalizeOptionalUrl(
      import.meta.env.VITE_LINKEDIN_URL,
      'https://www.linkedin.com/in/kota-jaswanth-30b680378',
    ),
    resumeUrl: normalizeOptionalUrl(import.meta.env.VITE_RESUME_URL),
  },
  projects: {
    'skill-arena': {
      githubUrl: normalizeOptionalUrl(
        import.meta.env.VITE_SKILL_ARENA_GITHUB,
        'https://github.com/24pa1a05c6-sketch/Skill-arena',
      ),
      liveUrl: normalizeOptionalUrl(import.meta.env.VITE_SKILL_ARENA_DEMO),
    },
    'learnova-ai': {
      githubUrl: normalizeOptionalUrl(
        import.meta.env.VITE_LEARNOVA_GITHUB,
        'https://github.com/24pa1a05c6-sketch/Learnova',
      ),
      liveUrl: normalizeOptionalUrl(import.meta.env.VITE_LEARNOVA_DEMO),
    },
    gamehub: {
      githubUrl: normalizeOptionalUrl(
        import.meta.env.VITE_GAMEHUB_GITHUB,
        'https://github.com/24pa1a05c6-sketch/Game_hub',
      ),
      liveUrl: normalizeOptionalUrl(import.meta.env.VITE_GAMEHUB_DEMO),
    },
    'n-queens-visualizer': {
      githubUrl: normalizeOptionalUrl(
        import.meta.env.VITE_NQUEENS_GITHUB,
        'https://github.com/24pa1a05c6-sketch/n-queens-visualizer',
      ),
      liveUrl: normalizeOptionalUrl(import.meta.env.VITE_NQUEENS_DEMO),
    },
  },
} as const;
