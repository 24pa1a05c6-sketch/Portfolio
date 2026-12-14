import { useState } from 'react';
import { cn } from '@/lib/utils/cn';

const SOLUTIONS_4X4: readonly (readonly number[])[] = [
  [1, 3, 0, 2],
  [2, 0, 3, 1],
];

/**
 * Concept Preview Artwork for Project 04 — N-Queens Visualizer.
 * Interactive 4×4 backtracking solution state preview (not a full game screenshot).
 */
export function NQueensVisual() {
  const [solutionIdx, setSolutionIdx] = useState(0);
  const queens = SOLUTIONS_4X4[solutionIdx];

  return (
    <div className="relative flex h-full min-h-[290px] flex-col justify-between overflow-hidden rounded-sm border border-[var(--jdds-border-hairline)] bg-[#060c11] p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-[var(--jdds-border-hairline)] pb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#34d399]">
          CONCEPT PREVIEW // BACKTRACKING SOLVER
        </span>
        <button
          type="button"
          onClick={() => setSolutionIdx((prev) => (prev === 0 ? 1 : 0))}
          className="cursor-pointer rounded-xs border border-[#34d399]/40 bg-[#34d399]/10 px-2 py-0.5 font-mono text-[10px] text-[#34d399] transition-all duration-200 hover:bg-[#34d399]/20 active:scale-[0.96]"
        >
          Switch State #{solutionIdx + 1}
        </button>
      </div>

      <div className="my-5 flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
        {/* 4x4 Chessboard Grid */}
        <div
          role="img"
          aria-label={`4 by 4 N-Queens solution state ${solutionIdx + 1}`}
          className="grid grid-cols-4 gap-1 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0b131d] p-2"
        >
          {Array.from({ length: 16 }).map((_, cellIdx) => {
            const row = Math.floor(cellIdx / 4);
            const col = cellIdx % 4;
            const isDark = (row + col) % 2 === 1;
            const hasQueen = queens[row] === col;

            return (
              <div
                key={cellIdx}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xs font-mono text-xs transition-colors',
                  isDark ? 'bg-[#0f1926]' : 'bg-[#172334]',
                  hasQueen && 'border border-[#34d399]/70 bg-[#34d399]/18 text-[#34d399]',
                )}
              >
                {hasQueen ? 'Q' : ''}
              </div>
            );
          })}
        </div>

        {/* Live-style Telemetry Readout */}
        <div className="grid w-full grid-cols-2 gap-2 sm:max-w-[190px]">
          <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0b121c] p-2.5">
            <span className="block font-mono text-[9px] text-[var(--jdds-text-muted)]">BOARD</span>
            <span className="mt-0.5 block font-mono text-xs text-[#f4f6fa]">4 × 4 (N=4)</span>
          </div>
          <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0b121c] p-2.5">
            <span className="block font-mono text-[9px] text-[var(--jdds-text-muted)]">STATUS</span>
            <span className="mt-0.5 block font-mono text-xs text-[#34d399]">VALID STATE</span>
          </div>
          <div className="col-span-2 rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0b121c] p-2.5">
            <span className="block font-mono text-[9px] text-[var(--jdds-text-muted)]">CONTROLS</span>
            <span className="mt-0.5 block font-mono text-[10px] text-[var(--jdds-text-secondary)]">
              Play · Pause · Step · Fast Solve · Reset
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] text-[var(--jdds-text-muted)]">
        <span>Recursive Pruning & Diagonal Checks</span>
        <span className="text-[#34d399]">Solution {solutionIdx + 1} / 2</span>
      </div>
    </div>
  );
}
