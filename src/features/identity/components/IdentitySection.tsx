import { useCallback, useRef } from 'react';
import { useUniverse } from '@/app/providers/universeContext';
import { Container } from '@/components/layout/Container';
import { Divider } from '@/components/layout/Divider';
import { SectionShell } from '@/components/layout/SectionShell';
import { BodyText } from '@/components/typography/BodyText';
import { DisplayHeading } from '@/components/typography/DisplayHeading';
import { EditorialText } from '@/components/typography/EditorialText';
import { SectionLabel } from '@/components/typography/SectionLabel';
import { useScrollChoreography } from '@/hooks/useScrollChoreography';
import type { SectionTimelineContext } from '@/lib/animation/scrollMotion';
import { buildIdentityMotion } from '../animations/identityMotion';
import { IDENTITY_DATA } from '../data/identityData';
import { IdentityMatrix } from './IdentityMatrix';

export function IdentitySection() {
  const { reducedMotion } = useUniverse();
  const rootRef = useRef<HTMLElement>(null);
  const { eyebrow, title, introduction, philosophy, academic } = IDENTITY_DATA;

  const handleBuild = useCallback((ctx: SectionTimelineContext) => {
    buildIdentityMotion(ctx);
  }, []);

  useScrollChoreography({
    rootRef,
    reducedMotion,
    onBuild: handleBuild,
  });

  return (
    <SectionShell ref={rootRef} id="identity" aria-label="Act 02 — Identity">
      <Container size="wide">
        <div className="space-y-14">
          {/* Editorial Header */}
          <div className="max-w-4xl space-y-4">
            <div data-motion="header">
              <SectionLabel index="ACT 02" label={eyebrow.replace(/^02 \/ /, '')} />
            </div>
            <div data-motion="header">
              <DisplayHeading as="h2" scale="h1">
                {title}
              </DisplayHeading>
            </div>
          </div>

          <div data-motion="divider">
            <Divider />
          </div>

          {/* Asymmetrical Editorial Grid */}
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-10 lg:col-span-7">
              <div data-motion="intro">
                <BodyText
                  size="lg"
                  measure="editorial"
                  tone="primary"
                  className="text-[clamp(1.125rem,1.6vw,1.375rem)] leading-[1.6]"
                >
                  {introduction}
                </BodyText>
              </div>

              {/* Engineering Philosophy Pull-Quote */}
              <blockquote className="relative pl-6">
                <span
                  data-motion="quote-bar"
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 top-0 w-[2px] bg-[#3b82f6]"
                />
                <div data-motion="quote-text">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--jdds-text-muted)]">
                    Engineering Philosophy
                  </span>
                  <EditorialText as="p" italic size="xl" className="mt-2 text-[#e2e8f0]">
                    “{philosophy}”
                  </EditorialText>
                </div>
              </blockquote>

              {/* Verified Academic Dossier */}
              <div className="grid grid-cols-1 gap-6 border-t border-[var(--jdds-border-hairline)] pt-8 sm:grid-cols-12">
                <div data-motion="dossier" className="space-y-1 sm:col-span-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                    Degree & Focus
                  </span>
                  <p className="font-display text-base font-medium text-[var(--jdds-text-primary)]">
                    {academic.degree}
                  </p>
                  <p className="font-mono text-xs text-[var(--jdds-text-muted)]">
                    {academic.period}
                  </p>
                </div>

                <div data-motion="dossier" className="space-y-1 sm:col-span-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                    Institution
                  </span>
                  <p className="font-sans text-sm font-medium text-[var(--jdds-text-secondary)]">
                    {academic.institution}
                  </p>
                </div>

                <div data-motion="dossier" className="space-y-1 sm:col-span-3 sm:text-right">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                    Academic Standing
                  </span>
                  <p className="font-display text-3xl font-semibold tracking-tight text-[#60a5fa]">
                    {academic.cgpa}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-muted)]">
                    CGPA
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <IdentityMatrix />
            </div>
          </div>
        </div>
      </Container>
    </SectionShell>
  );
}
