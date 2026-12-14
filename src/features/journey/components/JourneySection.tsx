import { useCallback, useRef } from 'react';
import { useUniverse } from '@/app/providers/universeContext';
import { Container } from '@/components/layout/Container';
import { Divider } from '@/components/layout/Divider';
import { SectionShell } from '@/components/layout/SectionShell';
import { BodyText } from '@/components/typography/BodyText';
import { DisplayHeading } from '@/components/typography/DisplayHeading';
import { SectionLabel } from '@/components/typography/SectionLabel';
import { TechBadge } from '@/components/ui/TechBadge';
import { useScrollChoreography } from '@/hooks/useScrollChoreography';
import type { SectionTimelineContext } from '@/lib/animation/scrollMotion';
import { buildJourneyMotion } from '../animations/journeyMotion';
import { JOURNEY_DATA } from '../data/milestones';

export function JourneySection() {
  const { reducedMotion } = useUniverse();
  const rootRef = useRef<HTMLElement>(null);

  const handleBuild = useCallback((ctx: SectionTimelineContext) => {
    buildJourneyMotion(ctx);
  }, []);

  useScrollChoreography({
    rootRef,
    reducedMotion,
    onBuild: handleBuild,
  });

  return (
    <SectionShell ref={rootRef} id="journey" aria-label="Act 05 — The Journey">
      <Container size="wide">
        <div className="space-y-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-4">
              <div data-motion="header">
                <SectionLabel
                  index="ACT 05"
                  label={JOURNEY_DATA.eyebrow.replace(/^05 \/ /, '')}
                />
              </div>
              <div data-motion="header">
                <DisplayHeading as="h2" scale="h1">
                  {JOURNEY_DATA.title}
                </DisplayHeading>
              </div>
            </div>
            <div data-motion="header">
              <BodyText size="sm" measure="narrow">
                {JOURNEY_DATA.subtitle}
              </BodyText>
            </div>
          </div>

          <div data-motion="divider">
            <Divider />
          </div>

          {/* Architectural Vertical Timeline */}
          <div className="relative pl-6 sm:pl-10">
            {/* Continuous Vertical Axis */}
            <div
              data-motion="timeline-axis"
              aria-hidden="true"
              className="absolute bottom-2 left-2 top-2 w-px bg-gradient-to-b from-[#3b82f6] via-[var(--jdds-border-subtle)] to-transparent sm:left-3"
            />

            <div className="space-y-8">
              {JOURNEY_DATA.milestones.map((milestone) => (
                <article
                  key={milestone.id}
                  data-motion="milestone-card"
                  className="jdds-panel relative rounded-sm p-6 transition-colors duration-300 hover:border-[var(--jdds-border-subtle)] sm:p-8"
                >
                  {/* Timeline Node Marker */}
                  <span
                    data-motion="milestone-dot"
                    aria-hidden="true"
                    className="absolute -left-[22px] top-8 flex h-3 w-3 items-center justify-center rounded-full border border-[#60a5fa] bg-[#05070b] shadow-[0_0_12px_rgba(59,130,246,0.75)] sm:-left-[34px]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
                  </span>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="space-y-2 lg:col-span-4">
                      <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#60a5fa]">
                        {milestone.period}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <TechBadge active>{milestone.type}</TechBadge>
                        {milestone.badge ? <TechBadge>{milestone.badge}</TechBadge> : null}
                      </div>
                    </div>

                    <div className="space-y-4 lg:col-span-8">
                      <div>
                        <DisplayHeading as="h3" scale="h3">
                          {milestone.title}
                        </DisplayHeading>
                        <p className="mt-1 font-sans text-sm text-[var(--jdds-text-secondary)]">
                          {milestone.organization}
                          {milestone.location ? ` · ${milestone.location}` : ''}
                        </p>
                      </div>

                      <ul className="space-y-2 border-t border-[var(--jdds-border-hairline)] pt-4">
                        {milestone.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 font-sans text-sm leading-relaxed text-[var(--jdds-text-secondary)]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#60a5fa]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}

              {/* Extensible Slot for Upcoming Verified Milestones */}
              <div
                data-motion="milestone-card"
                className="relative rounded-sm border border-dashed border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/45 p-5 sm:p-6"
              >
                <span
                  data-motion="milestone-dot"
                  aria-hidden="true"
                  className="absolute -left-[22px] top-7 h-2.5 w-2.5 rounded-full border border-[var(--jdds-border-strong)] bg-[#05070b] sm:-left-[33px]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                    CONTINUING TRAJECTORY // READY FOR VERIFIED MILESTONES
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#60a5fa]">
                    2026+
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </SectionShell>
  );
}
