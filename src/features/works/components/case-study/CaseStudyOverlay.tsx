import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Github, Info, X } from 'lucide-react';
import { useUniverse } from '@/app/providers/universeContext';
import { Container } from '@/components/layout/Container';
import { Divider } from '@/components/layout/Divider';
import { BodyText } from '@/components/typography/BodyText';
import { DisplayHeading } from '@/components/typography/DisplayHeading';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { TechBadge } from '@/components/ui/TechBadge';
import { motion as motionTokens } from '@/design-system/tokens';
import { cn } from '@/lib/utils/cn';
import { CASE_STUDIES } from '../../data/caseStudies';
import { WORKS_DATA, type ProjectId } from '../../data/projects';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { ProjectMediaGallery } from './ProjectMediaGallery';

interface CaseStudyOverlayProps {
  projectId: ProjectId;
  onSelectProject: (id: ProjectId) => void;
  onClose: () => void;
}

export function CaseStudyOverlay({
  projectId,
  onSelectProject,
  onClose,
}: CaseStudyOverlayProps) {
  const { reducedMotion } = useUniverse();
  const scrollRef = useRef<HTMLDivElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const projects = WORKS_DATA.projects;
  const currentIndex = projects.findIndex((item) => item.id === projectId);
  const project = projects[currentIndex] ?? projects[0];
  const study = CASE_STUDIES[project.id];

  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  // Scroll case study view cleanly to top when opening or switching projects
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [projectId]);

  // Focus containment, Escape key dismissal, body scroll lock & focus restoration
  useEffect(() => {
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const shell = document.getElementById('portfolio-shell') as
      | (HTMLElement & { inert?: boolean })
      | null;
    if (shell) {
      shell.inert = true;
      shell.setAttribute('aria-hidden', 'true');
    }

    const focusTimer = window.setTimeout(() => {
      backButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (shell) {
        shell.inert = false;
        shell.removeAttribute('aria-hidden');
      }
      prevFocusRef.current?.focus?.();
    };
  }, [onClose]);

  const content = (
    <motion.div
      ref={scrollRef}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} Engineering Case Study`}
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: 8 }}
      transition={{
        duration: reducedMotion ? 0 : motionTokens.duration.fast,
        ease: motionTokens.ease.expoOut,
      }}
      className="fixed inset-0 z-[70] overflow-y-auto bg-[#05070b] text-[var(--jdds-text-primary)]"
    >
      {/* Subtle top project accent bar */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${project.accentColor}, transparent)`,
        }}
      />

      {/* Sticky Case Study Navigation Bar */}
      <header className="sticky top-0 z-20 border-b border-[var(--jdds-border-hairline)] bg-[#05070b]/92 backdrop-blur-md">
        <Container size="wide" className="flex h-[68px] items-center justify-between gap-4">
          <Button
            ref={backButtonRef}
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            onClick={onClose}
          >
            Back to Works
          </Button>

          {/* Direct Project Switcher */}
          <nav aria-label="Switch project case study" className="hidden items-center gap-1.5 md:flex">
            {projects.map((item) => {
              const active = item.id === project.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProject(item.id)}
                  className={cn(
                    'cursor-pointer rounded-xs border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors',
                    active
                      ? 'border-[#3b82f6]/60 bg-[#3b82f6]/12 text-[#f4f6fa]'
                      : 'border-transparent text-[var(--jdds-text-muted)] hover:border-[var(--jdds-border-hairline)] hover:text-[var(--jdds-text-secondary)]',
                  )}
                >
                  {item.number} · {item.name}
                </button>
              );
            })}
          </nav>

          <IconButton aria-label="Close case study" onClick={onClose}>
            <X className="h-4 w-4" />
          </IconButton>
        </Container>

        {/* Mobile Direct Project Switcher */}
        <nav
          aria-label="Mobile case study switcher"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-[var(--jdds-border-hairline)] px-[var(--jdds-gutter)] py-2 md:hidden"
        >
          {projects.map((item) => {
            const active = item.id === project.id;
            return (
              <button
                key={`mobile-${item.id}`}
                type="button"
                onClick={() => onSelectProject(item.id)}
                className={cn(
                  'shrink-0 cursor-pointer rounded-xs border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors',
                  active
                    ? 'border-[#3b82f6]/60 bg-[#3b82f6]/15 text-[#f4f6fa]'
                    : 'border-[var(--jdds-border-hairline)] text-[var(--jdds-text-muted)]',
                )}
              >
                {item.number} · {item.name}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="py-12 pb-[max(3rem,env(safe-area-inset-bottom))] sm:py-16 lg:py-20">
        <Container size="wide" className="space-y-14">
          {/* Distinctive Project Hero */}
          <section className="space-y-8">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="font-mono text-xs font-medium tracking-[0.16em]"
                style={{ color: project.accentColor }}
              >
                PROJECT {project.number}
              </span>
              <span aria-hidden="true" className="text-[var(--jdds-border-strong)]">
                /
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                {study.personalityLabel}
              </span>
              <span aria-hidden="true" className="text-[var(--jdds-border-strong)]">
                /
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--jdds-text-secondary)]">
                {project.category}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="space-y-5 lg:col-span-8">
                <DisplayHeading as="h1" scale="hero" className="text-[clamp(2.4rem,5.5vw,5rem)]">
                  {project.name}
                </DisplayHeading>
                <BodyText size="lg" measure="editorial">
                  {project.description}
                </BodyText>
              </div>

              {/* External Repository / Demo Integrations */}
              <div className="flex flex-col gap-2.5 lg:col-span-4 lg:items-end">
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-between gap-3 rounded-sm border border-[var(--jdds-border-subtle)] bg-[#0f1522] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-[#f4f6fa] transition-colors hover:border-[#3b82f6] lg:w-auto lg:min-w-[240px]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Github className="h-4 w-4 text-[#60a5fa]" />
                      <span>View Repository</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <div className="inline-flex min-h-[44px] w-full items-center justify-between gap-3 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/60 px-4 py-2.5 font-mono text-[11px] text-[var(--jdds-text-muted)] lg:w-auto lg:min-w-[240px]">
                    <span className="inline-flex items-center gap-2">
                      <Github className="h-3.5 w-3.5" />
                      <span>GitHub Repo</span>
                    </span>
                    <span>Pending Config</span>
                  </div>
                )}

                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-between gap-3 rounded-sm bg-[#f4f6fa] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-[#05070b] transition-colors hover:bg-white lg:w-auto lg:min-w-[240px]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ExternalLink className="h-4 w-4" />
                      <span>Launch Live Demo</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <div className="inline-flex min-h-[44px] w-full items-center justify-between gap-3 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/60 px-4 py-2.5 font-mono text-[11px] text-[var(--jdds-text-muted)] lg:w-auto lg:min-w-[240px]">
                    <span className="inline-flex items-center gap-2">
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Live Demo</span>
                    </span>
                    <span>Not Published</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <TechBadge key={tech} active>
                  {tech}
                </TechBadge>
              ))}
            </div>
          </section>

          <Divider accent />

          {/* Conceptual Preview / Verified Screenshots */}
          <section aria-label="Project visual preview" className="space-y-4">
            <ProjectMediaGallery project={project} />
          </section>

          {/* Scannable Problem & Objectives */}
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="jdds-panel space-y-4 rounded-sm p-6 sm:p-8 lg:col-span-6">
              <h2
                className="font-mono text-[10px] uppercase tracking-[0.16em]"
                style={{ color: project.accentColor }}
              >
                01 // PROBLEM & MOTIVATION
              </h2>
              <BodyText size="md" measure="full">
                {study.problemMotivation}
              </BodyText>
            </div>

            <div className="jdds-panel space-y-4 rounded-sm p-6 sm:p-8 lg:col-span-6">
              <h2
                className="font-mono text-[10px] uppercase tracking-[0.16em]"
                style={{ color: project.accentColor }}
              >
                02 // PROJECT OBJECTIVES
              </h2>
              <ul className="space-y-2.5">
                {study.objectives.map((objective) => (
                  <li
                    key={objective}
                    className="flex items-start gap-2.5 font-sans text-sm leading-relaxed text-[var(--jdds-text-secondary)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.accentColor }}
                    />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Main Verified Features & Technical Implementation */}
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="jdds-panel space-y-4 rounded-sm p-6 sm:p-8 lg:col-span-5">
              <h2
                className="font-mono text-[10px] uppercase tracking-[0.16em]"
                style={{ color: project.accentColor }}
              >
                03 // VERIFIED FEATURES
              </h2>
              <ul className="space-y-2.5">
                {project.highlights.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 font-sans text-sm text-[var(--jdds-text-secondary)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: project.accentColor }}
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="jdds-panel space-y-4 rounded-sm p-6 sm:p-8 lg:col-span-7">
              <h2
                className="font-mono text-[10px] uppercase tracking-[0.16em]"
                style={{ color: project.accentColor }}
              >
                04 // TECHNICAL IMPLEMENTATION
              </h2>
              <BodyText size="md" measure="full">
                {study.technicalImplementation}
              </BodyText>
            </div>
          </section>

          {/* Conceptual Architecture Diagram */}
          <section aria-label="Conceptual architecture diagram">
            <ArchitectureDiagram
              caption={study.architecture.caption}
              nodes={study.architecture.nodes}
              accentColor={project.accentColor}
            />
          </section>

          {/* Engineering Decisions & Challenges */}
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="jdds-panel space-y-5 rounded-sm p-6 sm:p-8 lg:col-span-6">
              <h2
                className="font-mono text-[10px] uppercase tracking-[0.16em]"
                style={{ color: project.accentColor }}
              >
                05 // ENGINEERING DECISIONS
              </h2>
              <div className="space-y-4">
                {study.engineeringDecisions.map((item) => (
                  <div
                    key={item.decision}
                    className="border-t border-[var(--jdds-border-hairline)] pt-4 first:border-t-0 first:pt-0"
                  >
                    <h3 className="font-display text-base font-medium text-[#f4f6fa]">
                      {item.decision}
                    </h3>
                    <p className="mt-1 font-sans text-sm leading-relaxed text-[var(--jdds-text-secondary)]">
                      {item.rationale}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="jdds-panel space-y-5 rounded-sm p-6 sm:p-8 lg:col-span-6">
              <h2
                className="font-mono text-[10px] uppercase tracking-[0.16em]"
                style={{ color: project.accentColor }}
              >
                06 // CHALLENGES & SOLUTIONS
              </h2>
              <div className="space-y-4">
                {study.challengesAndSolutions.map((item) => (
                  <div
                    key={item.challenge}
                    className="border-t border-[var(--jdds-border-hairline)] pt-4 first:border-t-0 first:pt-0"
                  >
                    <p className="font-sans text-sm font-medium text-[#f4f6fa]">
                      {item.challenge}
                    </p>
                    <p className="mt-1.5 font-sans text-sm leading-relaxed text-[var(--jdds-text-secondary)]">
                      {item.solution}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Scope Transparency Note */}
          <div className="flex items-start gap-3 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/60 px-5 py-4">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#60a5fa]" />
            <p className="font-mono text-xs leading-relaxed text-[var(--jdds-text-muted)]">
              {study.scopeNote}
            </p>
          </div>

          <Divider />

          {/* Mobile Quick Switcher + Next/Prev Case Study Navigation */}
          <nav
            aria-label="Case study pagination"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => onSelectProject(prevProject.id)}
              className="jdds-panel group flex cursor-pointer items-center justify-between rounded-sm p-5 text-left transition-colors hover:border-[var(--jdds-border-subtle)]"
            >
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-muted)]">
                  Previous Project
                </span>
                <span className="mt-1 block font-display text-lg font-medium text-[#f4f6fa]">
                  {prevProject.number} · {prevProject.name}
                </span>
              </div>
              <ArrowLeft className="h-4 w-4 text-[var(--jdds-text-muted)] transition-transform group-hover:-translate-x-1 group-hover:text-[#60a5fa]" />
            </button>

            <button
              type="button"
              onClick={() => onSelectProject(nextProject.id)}
              className="jdds-panel group flex cursor-pointer items-center justify-between rounded-sm p-5 text-right transition-colors hover:border-[var(--jdds-border-subtle)]"
            >
              <ArrowRight className="h-4 w-4 text-[var(--jdds-text-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[#60a5fa]" />
              <div className="ml-auto">
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-muted)]">
                  Next Project
                </span>
                <span className="mt-1 block font-display text-lg font-medium text-[#f4f6fa]">
                  {nextProject.number} · {nextProject.name}
                </span>
              </div>
            </button>
          </nav>

          <div className="flex justify-center pt-2">
            <Button
              variant="secondary"
              size="lg"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={onClose}
            >
              Return to Selected Works
            </Button>
          </div>
        </Container>
      </main>
    </motion.div>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
}

export default CaseStudyOverlay;
