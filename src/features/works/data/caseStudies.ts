import type { ProjectId } from './projects';

export interface ArchitectureNode {
  step: string;
  layer: string;
  title: string;
  detail: string;
}

export interface EngineeringDecision {
  decision: string;
  rationale: string;
}

export interface ChallengeSolution {
  challenge: string;
  solution: string;
}

export interface ProjectCaseStudy {
  projectId: ProjectId;
  personalityLabel: string;
  problemMotivation: string;
  objectives: readonly string[];
  technicalImplementation: string;
  engineeringDecisions: readonly EngineeringDecision[];
  challengesAndSolutions: readonly ChallengeSolution[];
  architecture: {
    caption: string;
    nodes: readonly ArchitectureNode[];
  };
  scopeNote: string;
}

export const CASE_STUDIES: Record<ProjectId, ProjectCaseStudy> = {
  'skill-arena': {
    projectId: 'skill-arena',
    personalityLabel: 'COMPETITIVE DIGITAL ARENA',
    problemMotivation:
      'Self-directed technical learning often lacks structured progression, competitive feedback loops, and unified tracking across practice modules and peer challenges.',
    objectives: [
      'Unify structured learning modules, competitive tournament workflows, and achievement tracking inside one cross-platform mobile application.',
      'Support diverse tournament formats and an 11-stage tournament lifecycle with deterministic match progression.',
      'Provide real-time leaderboards and ELO-based ranking tiers backed by cloud synchronization and offline caching.',
    ],
    technicalImplementation:
      'Built with Flutter and Dart following Clean Architecture principles to separate UI presentation, domain logic, and Firebase data services. Riverpod manages reactive application state across tournament brackets, profiles, and leaderboards, while GoRouter handles declarative multi-screen navigation. Firebase Authentication, Cloud Firestore, Cloud Storage, and Notifications power identity, real-time match states, media assets, and event alerts.',
    engineeringDecisions: [
      {
        decision: 'Clean Architecture + Riverpod State Isolation',
        rationale:
          'Separating feature modules from Firebase repositories keeps bracket progression rules testable and prevents UI coupling.',
      },
      {
        decision: 'Declarative Routing via GoRouter',
        rationale:
          'Handles deep navigation flows across learning modules, match lobbies, tournament brackets, and user profiles predictably.',
      },
      {
        decision: 'Cloud Firestore with Offline Persistence',
        rationale:
          'Combines real-time leaderboard and match-status updates with local caching so cached views remain accessible during intermittent connectivity.',
      },
    ],
    challengesAndSolutions: [
      {
        challenge: 'Modeling an 11-stage tournament lifecycle across varied match formats.',
        solution:
          'Structured explicit match statuses and stage transitions supporting Single Elimination, Double Elimination, Round Robin, Swiss, and League brackets within unified tournament state models.',
      },
      {
        challenge: 'Keeping rankings and leaderboards organized across multiple scopes.',
        solution:
          'Implemented ELO-based ranking tiers paired with segmented Firestore leaderboard queries across periods and competitive scopes.',
      },
    ],
    architecture: {
      caption: 'Conceptual Architecture — Client Feature Layers & Firebase Services',
      nodes: [
        {
          step: '01',
          layer: 'Presentation',
          title: 'Flutter UI & GoRouter',
          detail: 'Responsive arena screens, brackets, profiles & declarative navigation',
        },
        {
          step: '02',
          layer: 'State',
          title: 'Riverpod Providers',
          detail: 'Reactive match state, tournament stage controllers & ELO tier selectors',
        },
        {
          step: '03',
          layer: 'Domain & Data',
          title: 'Clean Architecture Layers',
          detail: 'Tournament rules, offline cache & repository abstractions',
        },
        {
          step: '04',
          layer: 'Backend Services',
          title: 'Firebase Suite',
          detail: 'Auth, Cloud Firestore, Cloud Storage & push notifications',
        },
      ],
    },
    scopeNote:
      'Software engineering project focused on mobile architecture and tournament systems; does not involve real-money tournaments or paid entry.',
  },
  'learnova-ai': {
    projectId: 'learnova-ai',
    personalityLabel: 'INTELLIGENT DIGITAL CLASSROOM',
    problemMotivation:
      'Dense academic PDFs and lecture notes are often difficult to digest at different proficiency levels, requiring manual summarization and external tools to understand mathematical notation.',
    objectives: [
      'Convert uploaded educational PDFs into structured, topic-wise lessons automatically.',
      'Adapt explanation depth across Beginner, Undergraduate, and Advanced levels with English and Hinglish language options.',
      'Render technical mathematics cleanly with KaTeX and provide text-to-speech playback for accessible study.',
    ],
    technicalImplementation:
      'Developed as a full-stack web application using React on the frontend and a Node.js + Express.js backend connected to MongoDB. Uploaded PDFs are handled via Multer middleware and parsed into raw text with pdf-parse before being structured into teacher-style lessons through the Google Gemini API. The React client renders structured topics, formats mathematical expressions with KaTeX, and supports browser text-to-speech playback.',
    engineeringDecisions: [
      {
        decision: 'Server-Side PDF Ingestion (Multer + pdf-parse)',
        rationale:
          'Keeps binary upload validation and document text extraction isolated on the Express API before prompt construction.',
      },
      {
        decision: 'Multi-Depth & Bilingual Prompt Structuring',
        rationale:
          'Parameterizes Gemini lesson generation by learner level (Beginner, Undergraduate, Advanced) and language (English or Hinglish) for tailored explanations.',
      },
      {
        decision: 'KaTeX Mathematical Rendering + Text-to-Speech',
        rationale:
          'Ensures crisp inline/display mathematical formulas alongside audio playback for multi-modal review.',
      },
    ],
    challengesAndSolutions: [
      {
        challenge: 'Transforming unstructured raw PDF text into coherent study sections.',
        solution:
          'Normalized extracted pdf-parse text on the server and instructed Gemini to return structured topic-wise breakdowns with teacher-style explanations.',
      },
      {
        challenge: 'Preserving readable mathematical equations inside AI-generated lessons.',
        solution:
          'Integrated KaTeX on the React frontend to render LaTeX-formatted expressions cleanly within lesson views.',
      },
    ],
    architecture: {
      caption: 'Conceptual Architecture — Document Ingestion to Structured Lesson Pipeline',
      nodes: [
        {
          step: '01',
          layer: 'Client UI',
          title: 'React + KaTeX + TTS',
          detail: 'PDF uploader, level/language selector, rendered math & audio playback',
        },
        {
          step: '02',
          layer: 'API & Ingestion',
          title: 'Express + Multer',
          detail: 'Multipart PDF upload handling & request validation',
        },
        {
          step: '03',
          layer: 'Extraction & AI',
          title: 'pdf-parse → Gemini API',
          detail: 'Text extraction & topic-wise teacher-style lesson synthesis',
        },
        {
          step: '04',
          layer: 'Persistence',
          title: 'MongoDB',
          detail: 'Stores generated lessons and user study structures',
        },
      ],
    },
    scopeNote:
      'AI-assisted educational study tool; generated explanations are study aids and do not replace formal academic verification.',
  },
  gamehub: {
    projectId: 'gamehub',
    personalityLabel: 'DIGITAL GAMING STOREFRONT',
    problemMotivation:
      'Build a responsive, zero-framework e-commerce storefront and personal library flow using pure browser primitives to demonstrate DOM state management and client persistence.',
    objectives: [
      'Organize a curated 50-title game catalog with responsive discovery controls.',
      'Provide live search, genre filtering, sorting, and dedicated game detail views.',
      'Implement a persistent shopping cart, wishlist, demonstration checkout, owned games library, and recently viewed tracking without a backend.',
    ],
    technicalImplementation:
      'Constructed purely with semantic HTML5, modern CSS3 responsive layouts, and modular Vanilla JavaScript. All catalog filtering, sorting, cart/wishlist state transitions, demonstration checkout confirmation, and library updates execute on the client and synchronize seamlessly with browser localStorage.',
    engineeringDecisions: [
      {
        decision: 'Zero-Framework Vanilla JavaScript Architecture',
        rationale:
          'Demonstrates clean DOM manipulation, event delegation, and state synchronization without external UI libraries.',
      },
      {
        decision: 'localStorage Persistence Layer',
        rationale:
          'Retains shopping cart items, wishlist selections, owned titles, and recently viewed games across browser reloads.',
      },
      {
        decision: 'Composable Search, Genre & Sort Pipeline',
        rationale:
          'Applies live search queries, genre filters, and sorting comparators over the 50-title catalog dataset in a single predictable render cycle.',
      },
    ],
    challengesAndSolutions: [
      {
        challenge: 'Keeping cart, wishlist, and owned-library states synchronized across views.',
        solution:
          'Centralized state read/write helpers around localStorage keys so adding, purchasing in demo checkout, or removing titles updates every storefront view consistently.',
      },
      {
        challenge: 'Maintaining snappy catalog browsing across 50 titles on mobile and desktop.',
        solution:
          'Built responsive CSS Grid storefront layouts paired with instant client-side filtering and recently-viewed history.',
      },
    ],
    architecture: {
      caption: 'Conceptual Architecture — Browser Storefront & Client Persistence Flow',
      nodes: [
        {
          step: '01',
          layer: 'Storefront UI',
          title: 'HTML5 + CSS3 Views',
          detail: 'Catalog grid, game detail view, cart drawer & personal library',
        },
        {
          step: '02',
          layer: 'Application Logic',
          title: 'Vanilla JS Engine',
          detail: 'Live search, genre filter, sorting, wishlist & demo checkout logic',
        },
        {
          step: '03',
          layer: 'Persistence',
          title: 'Browser localStorage',
          detail: 'Persists cart, wishlist, owned titles & recently viewed history',
        },
      ],
    },
    scopeNote:
      'Browser-based storefront project; the checkout workflow is a client-side demonstration feature with no real payment processing.',
  },
  'n-queens-visualizer': {
    projectId: 'n-queens-visualizer',
    personalityLabel: 'COMPUTATIONAL ALGORITHM LAB',
    problemMotivation:
      'Recursive backtracking algorithms can feel abstract when read solely as code; visualizing queen placement, conflict detection, and backtracking steps makes recursion tangible.',
    objectives: [
      'Visualize the N-Queens backtracking solver across configurable board sizes.',
      'Give learners full playback control: play, pause, single-step execution, fast solve, and reset.',
      'Expose live algorithm state indicators including current row, column, attempt count, and solution status.',
    ],
    technicalImplementation:
      'Implemented with HTML5, CSS3, and JavaScript using recursive backtracking and conflict-checking logic. Execution states are modeled so the interface can animate step-by-step placements, pause mid-search, advance one operation at a time, fast-solve to completion, or reset the board while updating live telemetry.',
    engineeringDecisions: [
      {
        decision: 'Decoupled Solver Steps from Animation Playback',
        rationale:
          'Allows seamless switching between continuous play, pause, single-step inspection, and fast-solve modes without rewriting algorithm logic.',
      },
      {
        decision: 'Explicit Live State Telemetry',
        rationale:
          'Displays row, column, attempt counter, and solution status alongside the chessboard so observers trace every recursive branch.',
      },
      {
        decision: 'Configurable Board Dimensions',
        rationale:
          'Dynamically generates CSS Grid boards for varied N values while preserving crisp square proportions across viewports.',
      },
    ],
    challengesAndSolutions: [
      {
        challenge: 'Allowing users to pause or single-step inside a recursive backtracking search.',
        solution:
          'Structured state transitions and step scheduling so each placement, conflict check, and backtrack step renders observably in the UI.',
      },
      {
        challenge: 'Keeping board squares and queen indicators legible across desktop and small mobile screens.',
        solution:
          'Used responsive grid sizing and high-contrast cell states for active checks and valid queen placements.',
      },
    ],
    architecture: {
      caption: 'Conceptual Architecture — Backtracking State & Board Visualization Loop',
      nodes: [
        {
          step: '01',
          layer: 'Controls & Config',
          title: 'Board Size & Playback',
          detail: 'Configurable N, Play, Pause, Single-Step, Fast Solve & Reset',
        },
        {
          step: '02',
          layer: 'Algorithm Core',
          title: 'Backtracking Recursion',
          detail: 'Row-by-row placement exploration & recursive backtrack',
        },
        {
          step: '03',
          layer: 'Validation',
          title: 'Conflict Checking',
          detail: 'Column & diagonal safety verification per candidate cell',
        },
        {
          step: '04',
          layer: 'Visualization',
          title: 'Board & Live Telemetry',
          detail: 'Cell highlights + live row, column, attempt & solution status',
        },
      ],
    },
    scopeNote:
      'Interactive educational algorithm visualization demonstrating recursive backtracking and constraint checking.',
  },
};
