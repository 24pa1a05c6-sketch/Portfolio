import { lazy, Suspense, useCallback, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useUniverse } from '@/app/providers/universeContext';
import { Container } from '@/components/layout/Container';
import { Divider } from '@/components/layout/Divider';
import { SectionShell } from '@/components/layout/SectionShell';
import { BodyText } from '@/components/typography/BodyText';
import { DisplayHeading } from '@/components/typography/DisplayHeading';
import { SectionLabel } from '@/components/typography/SectionLabel';
import { useScrollChoreography } from '@/hooks/useScrollChoreography';
import type { SectionTimelineContext } from '@/lib/animation/scrollMotion';
import { buildWorksHeaderMotion } from '../animations/worksMotion';
import { WORKS_DATA } from '../data/projects';
import { useCaseStudyRoute } from '../hooks/useCaseStudyRoute';
import { ProjectShowcase } from './ProjectShowcase';

const LazyCaseStudyOverlay = lazy(() => import('./case-study/CaseStudyOverlay'));

export function WorksSection() {
  const { reducedMotion } = useUniverse();
  const rootRef = useRef<HTMLElement>(null);
  const { activeProjectId, openProject, closeProject } = useCaseStudyRoute();

  const handleBuild = useCallback((ctx: SectionTimelineContext) => {
    buildWorksHeaderMotion(ctx);
  }, []);

  useScrollChoreography({
    rootRef,
    reducedMotion,
    onBuild: handleBuild,
  });

  return (
    <>
      <SectionShell ref={rootRef} id="works" aria-label="Act 03 — Selected Works">
        <Container size="wide">
          <div className="space-y-14">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-3xl space-y-4">
                <div data-motion="header">
                  <SectionLabel index="ACT 03" label={WORKS_DATA.eyebrow.replace(/^03 \/ /, '')} />
                </div>
                <div data-motion="header">
                  <DisplayHeading as="h2" scale="h1">
                    {WORKS_DATA.title}
                  </DisplayHeading>
                </div>
              </div>
              <div data-motion="header">
                <BodyText size="sm" measure="narrow">
                  {WORKS_DATA.subtitle}
                </BodyText>
              </div>
            </div>

            <div data-motion="divider">
              <Divider />
            </div>

            <div className="space-y-8 lg:space-y-12">
              {WORKS_DATA.projects.map((project, index) => (
                <ProjectShowcase
                  key={project.id}
                  project={project}
                  index={index}
                  onOpenCaseStudy={openProject}
                />
              ))}
            </div>
          </div>
        </Container>
      </SectionShell>

      <AnimatePresence>
        {activeProjectId ? (
          <Suspense fallback={null}>
            <LazyCaseStudyOverlay
              key="case-study-overlay"
              projectId={activeProjectId}
              onSelectProject={openProject}
              onClose={closeProject}
            />
          </Suspense>
        ) : null}
      </AnimatePresence>
    </>
  );
}
