import { SITE_CONFIG } from '@/config/siteConfig';

export type HotspotDirection = 'left' | 'right' | 'top';

export interface ProjectScrollBlock {
  label: string;
  body: string;
}

export interface CourtyardProjectSpec {
  index: number;
  code: string;
  slug: 'skill-arena' | 'learnova-ai' | 'gamehub' | 'n-queens';
  configKey: keyof typeof SITE_CONFIG.projects;
  name: string;
  indexName: string;
  hotspotLabel: string;
  position: readonly [number, number, number];
  /** Center Y height of the floating particle sculpture */
  baseY: number;
  /** Desktop leader direction extending outward from projected Box3 edge */
  desktopLabelDir: HotspotDirection;
  tagline: string;
  headline: string;
  body: string;
  stackText: string;
  stackChips: readonly string[];
  role: string;
  note?: string;
  scrollBlocks: readonly [ProjectScrollBlock, ProjectScrollBlock, ProjectScrollBlock];
}

/**
 * Staggered arc positioned so:
 * - Inner rear pair (02/03) sits >= 120px clear of the slatted white gate at 1920x1080
 *   while staying strictly between the front (z=-1.6) and rear (z=-7.5) planter beds
 * - Outer front pair (01/04) sits forward of front planters; 01 at y=2.16 and 02/03/04 raised to y=1.96 above foliage
 * - None of the 4 sculptures or their projected labels overlap on desktop or mobile
 */
export const COURTYARD_PROJECTS: readonly CourtyardProjectSpec[] = [
  {
    index: 0,
    code: '01',
    slug: 'skill-arena',
    configKey: 'skill-arena',
    name: 'SKILL ARENA',
    indexName: 'SKILL ARENA',
    hotspotLabel: '01 SKILL ARENA',
    position: [-3.48, 0, 0.55],
    baseY: 2.16,
    desktopLabelDir: 'left',
    tagline: 'Skill Learning & Competition Platform',
    headline: 'A competitive arena built for every skill.',
    body: 'A skill-development platform combining structured learning modules, competitive tournaments, personalized profiles and achievement tracking. Features an 11-stage tournament lifecycle, multiple match formats, ELO-based rankings and real-time leaderboards. Integrates Firebase authentication, database, cloud storage and notifications, built with Riverpod and Clean Architecture with offline data persistence and caching.',
    stackText: 'Flutter, Dart, Firebase, Cloud Firestore, Riverpod, GoRouter',
    stackChips: ['Flutter', 'Dart', 'Firebase', 'Cloud Firestore', 'Riverpod', 'GoRouter'],
    role: 'Solo developer',
    note: 'Engineering build. No real-money tournaments.',
    scrollBlocks: [
      {
        label: '01 / OVERVIEW',
        body: 'Combines structured learning modules, competitive tournaments, personalized profiles and achievement tracking across an 11-stage tournament lifecycle and multiple match formats.',
      },
      {
        label: '02 / ARCHITECTURE',
        body: 'Built with Flutter, Dart, Riverpod, GoRouter and Clean Architecture with offline data persistence and caching, integrating Firebase authentication, Cloud Firestore database, cloud storage and notifications.',
      },
      {
        label: '03 / OUTCOME',
        body: 'Unifies structured learning, multi-format tournament progression, ELO-based rankings and real-time leaderboards within an engineering build with no real-money tournaments.',
      },
    ],
  },
  {
    index: 1,
    code: '02',
    slug: 'learnova-ai',
    configKey: 'learnova-ai',
    name: 'LEARNOVA AI',
    indexName: 'LEARNOVA AI',
    hotspotLabel: '02 LEARNOVA AI',
    position: [-3.65, 0, -5.35],
    baseY: 1.96,
    desktopLabelDir: 'top',
    tagline: 'AI-Powered PDF Learning Platform',
    headline: 'Turn any PDF into a lesson.',
    body: 'A full-stack learning platform that converts uploaded PDFs into topic-wise lessons and personalized explanations. The Gemini API tailors content to Beginner, Undergraduate and Advanced levels, with English and Hinglish support. PDF upload and text extraction use Multer and pdf-parse, with teacher-style lessons, KaTeX rendering and text-to-speech.',
    stackText: 'React.js, Node.js, Express.js, MongoDB, Google Gemini API, Multer, pdf-parse, KaTeX',
    stackChips: [
      'React.js',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Google Gemini API',
      'Multer',
      'pdf-parse',
      'KaTeX',
    ],
    role: 'Solo developer',
    scrollBlocks: [
      {
        label: '01 / OVERVIEW',
        body: 'Converts uploaded PDFs into topic-wise lessons and personalized teacher-style explanations tailored by the Gemini API for Beginner, Undergraduate and Advanced levels with English and Hinglish support.',
      },
      {
        label: '02 / ARCHITECTURE',
        body: 'Full-stack platform combining React.js, Node.js, Express.js and MongoDB, using Multer and pdf-parse for PDF upload and text extraction alongside the Google Gemini API and KaTeX rendering.',
      },
      {
        label: '03 / OUTCOME',
        body: 'Connects PDF upload and extraction directly to structured topic-wise lessons, level-tailored explanations, KaTeX math rendering and text-to-speech support.',
      },
    ],
  },
  {
    index: 2,
    code: '03',
    slug: 'gamehub',
    configKey: 'gamehub',
    name: 'GAMEHUB',
    indexName: 'GAMEHUB',
    hotspotLabel: '03 GAMEHUB',
    position: [4.22, 0, -5.45],
    baseY: 1.96,
    desktopLabelDir: 'top',
    tagline: 'Digital Game Storefront & Library',
    headline: 'A game storefront, no frameworks.',
    body: 'A front-end game storefront and personal library with a curated 50-title catalog and a dark, responsive launcher-style interface. Includes live search, genre filters, game details and sorting modes for top sellers, new and trending titles, and deals. Adds a shopping cart, wishlist, demo checkout (demonstration only), an owned-game library and recently viewed titles, with application state persisted in localStorage.',
    stackText: 'HTML5, CSS3, Vanilla JavaScript, Browser localStorage',
    stackChips: ['HTML5', 'CSS3', 'Vanilla JavaScript', 'Browser localStorage'],
    role: 'Solo developer',
    scrollBlocks: [
      {
        label: '01 / OVERVIEW',
        body: 'Front-end game storefront and personal library featuring a curated 50-title catalog, live search, genre filters, game details and sorting modes for top sellers, new and trending titles, and deals.',
      },
      {
        label: '02 / ARCHITECTURE',
        body: 'Built in HTML5, CSS3 and Vanilla JavaScript with a dark, responsive launcher-style interface and client-side application state persisted in Browser localStorage.',
      },
      {
        label: '03 / OUTCOME',
        body: 'Supports shopping cart and wishlist workflows, demonstration-only demo checkout, an owned-game library and recently viewed title history.',
      },
    ],
  },
  {
    index: 3,
    code: '04',
    slug: 'n-queens',
    configKey: 'n-queens-visualizer',
    name: 'N-QUEENS',
    indexName: 'N-QUEENS VISUALIZER',
    hotspotLabel: '04 N-QUEENS',
    position: [4.18, 0, 0.35],
    baseY: 1.96,
    desktopLabelDir: 'right',
    tagline: 'Backtracking Algorithm',
    headline: 'Watch backtracking think.',
    body: 'An interactive N-Queens visualizer with configurable board sizes and step-by-step backtracking animation. Controls include play, pause, step navigation, fast-solve and reset, with live row, column, attempt and solution status.',
    stackText: 'HTML5, CSS3, JavaScript, Backtracking, Recursion',
    stackChips: ['HTML5', 'CSS3', 'JavaScript', 'Backtracking', 'Recursion'],
    role: 'Solo developer',
    scrollBlocks: [
      {
        label: '01 / OVERVIEW',
        body: 'Interactive N-Queens visualizer providing configurable board sizes alongside step-by-step backtracking animation.',
      },
      {
        label: '02 / ARCHITECTURE',
        body: 'Implemented with HTML5, CSS3 and JavaScript using recursive backtracking state progression exposed directly through interactive board controls.',
      },
      {
        label: '03 / OUTCOME',
        body: 'Pairs play, pause, step navigation, fast-solve and reset controls with live row, column, attempt and solution status feedback.',
      },
    ],
  },
] as const;

export function findProjectIndexBySlug(slug: string | null): number | null {
  if (!slug) return null;
  const match = COURTYARD_PROJECTS.find((p) => p.slug === slug);
  return match ? match.index : null;
}
