import { useCallback, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useUniverse } from '@/app/providers/universeContext';
import { BodyText } from '@/components/typography/BodyText';
import { DisplayHeading } from '@/components/typography/DisplayHeading';
import { Button } from '@/components/ui/Button';
import { TechBadge } from '@/components/ui/TechBadge';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useScrollChoreography } from '@/hooks/useScrollChoreography';
import type { SectionTimelineContext } from '@/lib/animation/scrollMotion';
import { cn } from '@/lib/utils/cn';
import { buildProjectShowcaseMotion } from '../animations/worksMotion';
import type { ProjectId, ProjectItem } from '../data/projects';
import { GameHubVisual } from './visuals/GameHubVisual';
import { LearnovaVisual } from './visuals/LearnovaVisual';
import { NQueensVisual } from './visuals/NQueensVisual';
import { SkillArenaVisual } from './visuals/SkillArenaVisual';

function ProjectVisual({ project }: { project: ProjectItem }) {
  if (project.screenshotUrl) {
    return (
      <div className="overflow-hidden rounded-sm border border-[var(--jdds-border-hairline)] bg-[#070b14]">
        <img
          src={project.screenshotUrl}
          alt={`${project.name} screenshot`}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  switch (project.visualKey) {
    case 'skill-arena':
      return <SkillArenaVisual />;
    case 'learnova':
      return <LearnovaVisual />;
    case 'gamehub':
      return <GameHubVisual />;
    case 'n-queens':
      return <NQueensVisual />;
  }
}

interface ProjectShowcaseProps {
  project: ProjectItem;
  index: number;
  onOpenCaseStudy: (id: ProjectId) => void;
}

/**
 * Editorial project showcase with distinct per-project visual identity,
 * ScrollTrigger choreography, and restrained hover/tap micro-interactions.
 */
export function ProjectShowcase({
  project,
  index,
  onOpenCaseStudy,
}: ProjectShowcaseProps) {
  const { reducedMotion } = useUniverse();
  const compactViewport = useMediaQuery('(max-width: 1023px)');
  const cardRef = useRef<HTMLElement>(null);

  const isFeatured = Boolean(project.featured);
  const reverseColumns = !isFeatured && index % 2 === 1;

  const handleBuild = useCallback(
    (ctx: SectionTimelineContext) => {
      buildProjectShowcaseMotion(ctx, {
        featured: isFeatured,
        reverseColumns,
        compactViewport,
      });
    },
    [isFeatured, reverseColumns, compactViewport],
  );

  useScrollChoreography({
    rootRef: cardRef,
    reducedMotion,
    start: 'top 84%',
    onBuild: handleBuild,
  });

  return (
    <article
      ref={cardRef}
      aria-label={`Project ${project.number}: ${project.name}`}
      className={cn(
        'jdds-panel group relative overflow-hidden rounded-sm p-6 transition-all duration-300 ease-[var(--jdds-ease-expo)] hover:-translate-y-0.5 hover:border-[var(--jdds-border-subtle)] sm:p-8 lg:p-10',
        isFeatured && 'border-[var(--jdds-border-subtle)]',
      )}
    >
      {/* Top Accent Hairline */}
      <div
        data-motion="accent-line"
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] opacity-75 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, transparent, ${project.accentColor}, transparent)`,
        }}
      />

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Project Editorial Narrative */}
        <div
          className={cn(
            'space-y-6',
            'lg:col-span-6',
            reverseColumns && 'lg:order-2',
          )}
        >
          <div data-motion="meta" className="flex flex-wrap items-center gap-3">
            <span
              className="font-mono text-xs font-medium tracking-[0.16em]"
              style={{ color: project.accentColor }}
            >
              PROJECT {project.number}
            </span>
            <span aria-hidden="true" className="text-[var(--jdds-border-strong)]">
              /
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--jdds-text-muted)]">
              {project.category}
            </span>
            {isFeatured ? (
              <TechBadge active className="ml-auto">
                Featured Build
              </TechBadge>
            ) : null}
          </div>

          <div data-motion="title">
            <DisplayHeading as="h3" scale={isFeatured ? 'h1' : 'h2'}>
              {project.name}
            </DisplayHeading>
          </div>

          <div data-motion="desc">
            <BodyText size={isFeatured ? 'lg' : 'md'} measure="editorial">
              {project.description}
            </BodyText>
          </div>

          {/* Verified Technical Highlights */}
          <div className="space-y-2.5 border-t border-[var(--jdds-border-hairline)] pt-5">
            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
              Verified Technical Highlights
            </span>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {project.highlights.map((highlight) => (
                <li
                  key={highlight}
                  data-motion="highlight"
                  className="flex items-start gap-2.5 font-sans text-sm text-[var(--jdds-text-secondary)]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: project.accentColor }}
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Technology Stack */}
          <div data-motion="footer" className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <TechBadge key={tech}>{tech}</TechBadge>
            ))}
          </div>

          {/* Actions */}
          <div data-motion="footer" className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              onClick={() => onOpenCaseStudy(project.id)}
            >
              Explore Case Study
            </Button>

            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-[var(--jdds-border-subtle)] px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--jdds-text-primary)] transition-all duration-200 hover:border-[#3b82f6] active:scale-[0.98]"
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
                className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-[var(--jdds-border-subtle)] px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--jdds-text-primary)] transition-all duration-200 hover:border-[#3b82f6] active:scale-[0.98]"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        </div>

        {/* Conceptual Preview / Screenshot Slot */}
        <div
          data-motion="visual"
          className={cn(
            'transition-transform duration-500 ease-[var(--jdds-ease-expo)] group-hover:scale-[1.01]',
            'lg:col-span-6',
            reverseColumns && 'lg:order-1',
          )}
        >
          <ProjectVisual project={project} />
        </div>
      </div>
    </article>
  );
}
