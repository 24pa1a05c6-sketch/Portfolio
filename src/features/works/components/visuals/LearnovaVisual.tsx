import { useState } from 'react';
import { cn } from '@/lib/utils/cn';

const LEARNING_MODES = [
  {
    id: 'beginner',
    label: 'Beginner',
    output: 'Intuitive step-by-step explanation with analogies.',
  },
  {
    id: 'undergrad',
    label: 'Undergraduate',
    output: 'Structured lecture breakdown + KaTeX equations.',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    output: 'Formal derivations, edge cases & audio synthesis.',
  },
] as const;

/**
 * Concept Preview Artwork for Project 02 — Learnova AI.
 * Illustrates PDF extraction -> Gemini synthesis -> multi-level rendering.
 */
export function LearnovaVisual() {
  const [modeId, setModeId] = useState<(typeof LEARNING_MODES)[number]['id']>('undergrad');
  const activeMode =
    LEARNING_MODES.find((item) => item.id === modeId) ?? LEARNING_MODES[1];

  return (
    <div className="relative flex h-full min-h-[290px] flex-col justify-between overflow-hidden rounded-sm border border-[var(--jdds-border-hairline)] bg-[#070c14] p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-[var(--jdds-border-hairline)] pb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#22d3ee]">
          CONCEPT PREVIEW // PDF KNOWLEDGE PIPELINE
        </span>
        <span className="font-mono text-[10px] text-[var(--jdds-text-muted)]">
          EN / HINGLISH
        </span>
      </div>

      {/* Pipeline Nodes */}
      <div className="my-5 space-y-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0c1422] p-3">
            <span className="block font-mono text-[9px] text-[var(--jdds-text-muted)]">01 INGEST</span>
            <span className="mt-1 block font-mono text-[11px] text-[#f4f6fa]">Multer + pdf-parse</span>
          </div>
          <div className="rounded-xs border border-[#22d3ee]/40 bg-[#22d3ee]/8 p-3">
            <span className="block font-mono text-[9px] text-[#22d3ee]">02 SYNTHESIS</span>
            <span className="mt-1 block font-mono text-[11px] text-[#f4f6fa]">Gemini API</span>
          </div>
          <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0c1422] p-3">
            <span className="block font-mono text-[9px] text-[var(--jdds-text-muted)]">03 RENDER</span>
            <span className="mt-1 block font-mono text-[11px] text-[#f4f6fa]">KaTeX + TTS</span>
          </div>
        </div>

        {/* Depth Level Selector */}
        <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0a101b] p-3.5">
          <div className="flex flex-wrap gap-1.5">
            {LEARNING_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setModeId(mode.id)}
                className={cn(
                  'cursor-pointer rounded-xs border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-all duration-200 active:scale-[0.96]',
                  modeId === mode.id
                    ? 'border-[#22d3ee]/60 bg-[#22d3ee]/14 text-[#f4f6fa]'
                    : 'border-transparent bg-[#111927] text-[var(--jdds-text-muted)] hover:text-[var(--jdds-text-secondary)]',
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <p className="mt-3 font-sans text-xs text-[var(--jdds-text-secondary)]">
            {activeMode.output}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] text-[var(--jdds-text-muted)]">
        <span>Topic-wise Teacher Mode</span>
        <span className="text-[#22d3ee]">LaTeX / Speech Ready</span>
      </div>
    </div>
  );
}
