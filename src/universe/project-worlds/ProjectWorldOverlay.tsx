import { lazy, Suspense, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { CASE_STUDIES } from '@/features/works/data/caseStudies';
import { WORKS_DATA, type ProjectId, type ProjectItem } from '@/features/works/data/projects';
import { ArchitectureDiagram } from '@/features/works/components/case-study/ArchitectureDiagram';
import { cn } from '@/lib/utils/cn';
import { useUniverseState } from '../state/universeStateContext';

const SkillArenaVisual = lazy(() =>
  import('@/features/works/components/visuals/SkillArenaVisual').then((m) => ({
    default: m.SkillArenaVisual,
  })),
);
const LearnovaVisual = lazy(() =>
  import('@/features/works/components/visuals/LearnovaVisual').then((m) => ({
    default: m.LearnovaVisual,
  })),
);
const GameHubVisual = lazy(() =>
  import('@/features/works/components/visuals/GameHubVisual').then((m) => ({
    default: m.GameHubVisual,
  })),
);
const NQueensVisual = lazy(() =>
  import('@/features/works/components/visuals/NQueensVisual').then((m) => ({
    default: m.NQueensVisual,
  })),
);

type ProjectTabId = 'overview' | 'architecture' | 'interactive';

function renderConceptPreview(projectId: ProjectId) {
  switch (projectId) {
    case 'skill-arena':
      return <SkillArenaVisual />;
    case 'learnova-ai':
      return <LearnovaVisual />;
    case 'gamehub':
      return <GameHubVisual />;
    case 'n-queens-visualizer':
      return <NQueensVisual />;
  }
}

/**
 * Dedicated 3D Project World Editorial HUD & Case Study Experience.
 * Allows recruiters to inspect problem, architecture, engineering decisions, and live interactive simulations
 * while viewing the dedicated 3D sculpture behind/beside the layout.
 */
export default function ProjectWorldOverlay({
  projectId,
  reducedMotion,
}: {
  projectId: ProjectId;
  reducedMotion: boolean;
}) {
  const { closeProjectWorld, nextProject, prevProject } = useUniverseState();
  const [activeTab, setActiveTab] = useState<ProjectTabId>('overview');

  const project: ProjectItem =
    WORKS_DATA.projects.find((item) => item.id === projectId) ?? WORKS_DATA.projects[0];
  const study = CASE_STUDIES[project.id];

  return (
    <motion.section
      aria-label={`Project World — ${project.name}`}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col justify-between px-[var(--jdds-gutter)] pt-22 pb-10"
    >
      {/* Top World Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jdds-border-hairline)] pb-4">
        <button
          type="button"
          onClick={closeProjectWorld}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#05070b]/86 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4f6fa] backdrop-blur-md transition-colors hover:border-[#60a5fa]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#60a5fa]" />
          <span>Return to Archive</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevProject}
            aria-label="Previous project world"
            className="inline-flex cursor-pointer items-center gap-1 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#05070b]/86 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-secondary)] backdrop-blur-md hover:border-[#60a5fa] hover:text-[#f4f6fa]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Prev Project</span>
          </button>

          <span className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#05070b]/86 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4f6fa] backdrop-blur-md">
            PROJECT {project.number} / 04
          </span>

          <button
            type="button"
            onClick={nextProject}
            aria-label="Next project world"
            className="inline-flex cursor-pointer items-center gap-1 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#05070b]/86 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-secondary)] backdrop-blur-md hover:border-[#60a5fa] hover:text-[#f4f6fa]"
          >
            <span className="hidden sm:inline">Next Project</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Asymmetric Split: Left space leaves 3D Project Sculpture visible on Desktop */}
      <div className="my-auto grid gap-8 py-6 lg:grid-cols-12 lg:items-center">
        <div className="hidden lg:col-span-4 lg:block" aria-hidden="true" />

        <div className="space-y-5 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#05070b]/84 p-5 backdrop-blur-md sm:p-7 lg:col-span-8">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--jdds-border-hairline)] pb-4">
            <div>
              <span
                className="font-mono text-[10px] uppercase tracking-[0.2em]"
                style={{ color: project.accentColor }}
              >
                {project.number} // {study.personalityLabel}
              </span>
              <h1 className="mt-1.5 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.02] tracking-[-0.025em] text-[#f4f6fa]">
                {project.name}
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-sm leading-relaxed text-[var(--jdds-text-secondary)]">
                {project.description}
              </p>
            </div>

            {/* Real External Links ONLY when configured */}
            <div className="flex flex-wrap gap-2">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1625] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f4f6fa] hover:border-[#60a5fa]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xs border border-[#3b82f6] bg-[#3b82f6]/18 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f4f6fa] hover:bg-[#3b82f6]/30"
                >
                  <span>Live Demo</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          </div>

          {/* World Navigation Tabs */}
          <div role="tablist" aria-label="Project world inspection tabs" className="flex flex-wrap gap-2">
            {(
              [
                { id: 'overview', label: '01 Overview & Stack' },
                { id: 'architecture', label: '02 Architecture & Decisions' },
                { id: 'interactive', label: '03 Interactive Preview' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'cursor-pointer rounded-xs border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors',
                  activeTab === tab.id
                    ? 'border-[var(--jdds-border-strong)] bg-[#101829] text-[#f4f6fa]'
                    : 'border-[var(--jdds-border-hairline)] bg-[#080d18] text-[var(--jdds-text-muted)] hover:text-[#f4f6fa]',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Panel Content */}
          {activeTab === 'overview' ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d18]/90 p-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                    Problem & Motivation
                  </span>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)] sm:text-sm">
                    {study.problemMotivation}
                  </p>
                </div>
                <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d18]/90 p-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                    Technical Implementation
                  </span>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)] sm:text-sm">
                    {study.technicalImplementation}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d18]/90 p-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                    Verified Features
                  </span>
                  <ul className="mt-2.5 space-y-1.5">
                    {project.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 font-sans text-xs text-[var(--jdds-text-secondary)]"
                      >
                        <span
                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                          style={{ backgroundColor: project.accentColor }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d18]/90 p-4">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                      Technology Stack
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0f1727] px-2.5 py-1 font-mono text-[10px] text-[#f4f6fa]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] leading-relaxed text-[var(--jdds-text-muted)]">
                    {study.scopeNote}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === 'architecture' ? (
            <div className="space-y-4">
              <ArchitectureDiagram
                caption={study.architecture.caption}
                nodes={study.architecture.nodes}
                accentColor={project.accentColor}
              />

              <div className="grid gap-3 sm:grid-cols-3">
                {study.engineeringDecisions.map((item) => (
                  <div
                    key={item.decision}
                    className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d18]/90 p-3.5"
                  >
                    <h3 className="font-display text-sm font-medium text-[#f4f6fa]">
                      {item.decision}
                    </h3>
                    <p className="mt-1.5 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)]">
                      {item.rationale}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === 'interactive' ? (
            <div className="space-y-3">
              <Suspense
                fallback={
                  <div className="flex min-h-[260px] items-center justify-center rounded-sm border border-[var(--jdds-border-hairline)] bg-[#080d18] font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                    Loading Interactive Conceptual Lab...
                  </div>
                }
              >
                {renderConceptPreview(project.id)}
              </Suspense>

              {project.screenshots && project.screenshots.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {project.screenshots.map((shot) => (
                    <figure
                      key={shot.src}
                      className="overflow-hidden rounded-xs border border-[var(--jdds-border-hairline)] bg-[#080d18]"
                    >
                      <img
                        src={shot.src}
                        alt={shot.alt}
                        loading="lazy"
                        className="h-auto w-full object-cover"
                      />
                      <figcaption className="p-2 font-mono text-[10px] text-[var(--jdds-text-muted)]">
                        {shot.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div aria-hidden="true" className="h-2" />
    </motion.section>
  );
}
