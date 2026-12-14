import { useState } from 'react';
import { cn } from '@/lib/utils/cn';
import type { ProjectItem } from '../../data/projects';
import { GameHubVisual } from '../visuals/GameHubVisual';
import { LearnovaVisual } from '../visuals/LearnovaVisual';
import { SkillArenaVisual } from '../visuals/SkillArenaVisual';

const ARENA_FORMATS = [
  'Single Elimination',
  'Double Elimination',
  'Round Robin',
  'Swiss System',
  'League Format',
] as const;

const NQUEENS_BOARDS: Record<4 | 5, readonly (readonly number[])[]> = {
  4: [
    [1, 3, 0, 2],
    [2, 0, 3, 1],
  ],
  5: [
    [0, 2, 4, 1, 3],
    [1, 3, 0, 2, 4],
  ],
};

function SkillArenaPersonalityPreview() {
  const [selectedFormat, setSelectedFormat] = useState<(typeof ARENA_FORMATS)[number]>(
    ARENA_FORMATS[0],
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <SkillArenaVisual />
      </div>
      <div className="flex flex-col justify-between rounded-sm border border-[var(--jdds-border-hairline)] bg-[#070b14] p-5 lg:col-span-5">
        <div className="space-y-4">
          <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
            CONCEPTUAL ARENA FORMATS
          </span>
          <div className="flex flex-wrap gap-2">
            {ARENA_FORMATS.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setSelectedFormat(fmt)}
                className={cn(
                  'cursor-pointer rounded-xs border px-2.5 py-1 font-mono text-[10px] transition-colors',
                  selectedFormat === fmt
                    ? 'border-[#3b82f6]/60 bg-[#3b82f6]/15 text-[#f4f6fa]'
                    : 'border-[var(--jdds-border-hairline)] bg-[#0f1522] text-[var(--jdds-text-muted)] hover:text-[var(--jdds-text-secondary)]',
                )}
              >
                {fmt}
              </button>
            ))}
          </div>
          <p className="font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)]">
            Active bracket blueprint: <strong className="text-[#f4f6fa]">{selectedFormat}</strong>{' '}
            coordinated across an 11-stage tournament lifecycle with ELO ranking tiers and
            real-time Firestore leaderboard updates.
          </p>
        </div>

        <div className="mt-5 border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] text-[var(--jdds-text-muted)]">
          CONCEPT PREVIEW // NOT A LIVE PRODUCTION TOURNAMENT
        </div>
      </div>
    </div>
  );
}

function LearnovaPersonalityPreview() {
  const [lang, setLang] = useState<'English' | 'Hinglish'>('English');

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <LearnovaVisual />
      </div>
      <div className="flex flex-col justify-between rounded-sm border border-[var(--jdds-border-hairline)] bg-[#070c14] p-5 lg:col-span-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#22d3ee]">
              CLASSROOM BLACKBOARD PREVIEW
            </span>
            <div className="flex gap-1.5">
              {(['English', 'Hinglish'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setLang(option)}
                  className={cn(
                    'cursor-pointer rounded-xs border px-2 py-0.5 font-mono text-[10px] transition-colors',
                    lang === option
                      ? 'border-[#22d3ee]/60 bg-[#22d3ee]/15 text-[#f4f6fa]'
                      : 'border-[var(--jdds-border-hairline)] text-[var(--jdds-text-muted)]',
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0b131e] p-4 font-mono text-xs text-[var(--jdds-text-secondary)]">
            <p className="text-[10px] text-[#22d3ee]">TOPIC // KATEX + TEACHER MODE ({lang.toUpperCase()})</p>
            <p className="mt-2 font-sans text-xs leading-relaxed text-[#e2e8f0]">
              {lang === 'English'
                ? '“Gradient descent updates weights iteratively along the negative gradient to minimize the loss objective.”'
                : '“Gradient descent har step par negative slope ki direction mein weights update karta hai taaki loss kam ho sake.”'}
            </p>
            <p className="mt-3 rounded-xs bg-[#070b12] px-3 py-2 text-[11px] text-[#93c5fd]">
              θ := θ − α · ∇J(θ)
            </p>
          </div>
        </div>

        <div className="mt-4 border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] text-[var(--jdds-text-muted)]">
          CONCEPT PREVIEW // BILINGUAL LESSON SYNTHESIS
        </div>
      </div>
    </div>
  );
}

function GameHubPersonalityPreview() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <GameHubVisual />
      </div>
      <div className="flex flex-col justify-between rounded-sm border border-[var(--jdds-border-hairline)] bg-[#080b15] p-5 lg:col-span-5">
        <div className="space-y-3">
          <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#818cf8]">
            STOREFRONT WORKFLOW // CLIENT STATE
          </span>
          <ul className="space-y-2 font-sans text-xs text-[var(--jdds-text-secondary)]">
            <li className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0d1221] p-2.5">
              <strong className="text-[#f4f6fa]">Catalog Discovery:</strong> 50 curated titles with
              live search, genre tags, and sorting.
            </li>
            <li className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0d1221] p-2.5">
              <strong className="text-[#f4f6fa]">Cart & Wishlist:</strong> Persistent browser state
              synchronized via localStorage.
            </li>
            <li className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0d1221] p-2.5">
              <strong className="text-[#f4f6fa]">Demo Checkout → Library:</strong> Simulated
              acquisition moves titles directly into the Owned Library.
            </li>
          </ul>
        </div>
        <div className="mt-4 border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] text-[var(--jdds-text-muted)]">
          CONCEPT PREVIEW // DEMO CHECKOUT ONLY (NO REAL PAYMENTS)
        </div>
      </div>
    </div>
  );
}

function NQueensLaboratoryPreview() {
  const [boardSize, setBoardSize] = useState<4 | 5>(4);
  const [solIdx, setSolIdx] = useState(0);
  const queens = NQUEENS_BOARDS[boardSize][solIdx];

  return (
    <div className="flex flex-col justify-between rounded-sm border border-[var(--jdds-border-hairline)] bg-[#060c11] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jdds-border-hairline)] pb-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#34d399]">
          CONCEPTUAL COMPUTATIONAL LAB // BACKTRACKING PREVIEW
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {([4, 5] as const).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => {
                setBoardSize(size);
                setSolIdx(0);
              }}
              className={cn(
                'cursor-pointer rounded-xs border px-2.5 py-1 font-mono text-[10px] transition-colors',
                boardSize === size
                  ? 'border-[#34d399]/60 bg-[#34d399]/15 text-[#f4f6fa]'
                  : 'border-[var(--jdds-border-hairline)] text-[var(--jdds-text-muted)]',
              )}
            >
              N = {size}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSolIdx((prev) => (prev === 0 ? 1 : 0))}
            className="cursor-pointer rounded-xs border border-[#34d399]/40 bg-[#34d399]/10 px-2.5 py-1 font-mono text-[10px] text-[#34d399] hover:bg-[#34d399]/20"
          >
            Next Solution
          </button>
        </div>
      </div>

      <div className="my-6 flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div
          role="img"
          aria-label={`${boardSize} by ${boardSize} N-Queens conceptual solution board`}
          className="grid gap-1 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0b131d] p-2.5"
          style={{ gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: boardSize * boardSize }).map((_, idx) => {
            const row = Math.floor(idx / boardSize);
            const col = idx % boardSize;
            const isDark = (row + col) % 2 === 1;
            const hasQueen = queens[row] === col;
            return (
              <div
                key={idx}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xs font-mono text-xs sm:h-10 sm:w-10',
                  isDark ? 'bg-[#0f1926]' : 'bg-[#172334]',
                  hasQueen && 'border border-[#34d399]/70 bg-[#34d399]/18 text-[#34d399]',
                )}
              >
                {hasQueen ? 'Q' : ''}
              </div>
            );
          })}
        </div>

        <div className="w-full flex-1 space-y-3 sm:max-w-sm">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0b121c] p-3">
              <span className="block font-mono text-[9px] text-[var(--jdds-text-muted)]">BOARD</span>
              <span className="mt-1 block font-mono text-xs text-[#f4f6fa]">
                {boardSize} × {boardSize}
              </span>
            </div>
            <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0b121c] p-3">
              <span className="block font-mono text-[9px] text-[var(--jdds-text-muted)]">SOLUTION</span>
              <span className="mt-1 block font-mono text-xs text-[#34d399]">
                #{solIdx + 1} Valid
              </span>
            </div>
          </div>
          <p className="font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)]">
            Interactive conceptual preview illustrating valid non-attacking queen placements. The
            standalone application adds Play, Pause, Single-Step, Fast Solve, and Reset controls
            with live row, column, and attempt counters.
          </p>
        </div>
      </div>

      <div className="border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] text-[var(--jdds-text-muted)]">
        CONCEPT PREVIEW // ALGORITHM STATE SCHEMATIC
      </div>
    </div>
  );
}

/**
 * Displays verified project screenshots when configured, or falls back to
 * clearly labeled conceptual personality previews.
 */
export function ProjectMediaGallery({ project }: { project: ProjectItem }) {
  if (project.screenshots && project.screenshots.length > 0) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {project.screenshots.map((media) => (
          <figure
            key={media.src}
            className="jdds-panel overflow-hidden rounded-sm border border-[var(--jdds-border-hairline)]"
          >
            <img
              src={media.src}
              alt={media.alt}
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
            <figcaption className="border-t border-[var(--jdds-border-hairline)] px-4 py-3 font-mono text-[11px] text-[var(--jdds-text-secondary)]">
              {media.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    );
  }

  switch (project.visualKey) {
    case 'skill-arena':
      return <SkillArenaPersonalityPreview />;
    case 'learnova':
      return <LearnovaPersonalityPreview />;
    case 'gamehub':
      return <GameHubPersonalityPreview />;
    case 'n-queens':
      return <NQueensLaboratoryPreview />;
  }
}
