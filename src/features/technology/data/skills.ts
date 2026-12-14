export type TechDomainId =
  | 'programming'
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'databases'
  | 'ai-libraries';

export interface TechCategory {
  id: TechDomainId;
  index: string;
  title: string;
  subtitle: string;
  items: readonly string[];
}

export const TECHNOLOGY_DATA = {
  eyebrow: '04 / TECHNOLOGY',
  title: 'THE TOOLS OF CREATION.',
  subtitle:
    'Verified languages, frameworks, databases, and applied AI libraries used across academic engineering and project builds.',
  categories: [
    {
      id: 'programming',
      index: '01',
      title: 'Programming',
      subtitle: 'Core languages & problem solving',
      items: ['Java', 'C', 'Python', 'Dart', 'JavaScript'],
    },
    {
      id: 'frontend',
      index: '02',
      title: 'Frontend',
      subtitle: 'Semantic web & component UI',
      items: ['HTML5', 'CSS3', 'React.js'],
    },
    {
      id: 'backend',
      index: '03',
      title: 'Backend',
      subtitle: 'APIs & server runtime',
      items: ['Node.js', 'Express.js'],
    },
    {
      id: 'mobile',
      index: '04',
      title: 'Mobile Development',
      subtitle: 'Cross-platform architecture',
      items: ['Flutter', 'Riverpod', 'GoRouter'],
    },
    {
      id: 'databases',
      index: '05',
      title: 'Databases & Cloud',
      subtitle: 'Relational & real-time storage',
      items: ['SQL', 'MongoDB', 'MongoDB Atlas', 'Firebase', 'Cloud Firestore'],
    },
    {
      id: 'ai-libraries',
      index: '06',
      title: 'AI & Libraries',
      subtitle: 'Intelligent synthesis & parsing',
      items: ['Google Gemini API', 'Multer', 'pdf-parse', 'KaTeX'],
    },
  ] satisfies readonly TechCategory[],
} as const;
