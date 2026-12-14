import { useCallback, useRef, useState } from 'react';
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
import { cn } from '@/lib/utils/cn';
import { buildTechnologyMotion } from '../animations/technologyMotion';
import { TECHNOLOGY_DATA, type TechDomainId } from '../data/skills';
import { TechConstellation } from './TechConstellation';

export function TechnologySection() {
  const { reducedMotion } = useUniverse();
  const [selectedId, setSelectedId] = useState<TechDomainId | 'all'>('all');
  const rootRef = useRef<HTMLElement>(null);

  const handleBuild = useCallback((ctx: SectionTimelineContext) => {
    buildTechnologyMotion(ctx);
  }, []);

  useScrollChoreography({
    rootRef,
    reducedMotion,
    onBuild: handleBuild,
  });

  return (
    <SectionShell ref={rootRef} id="technology" aria-label="Act 04 — Technology">
      <Container size="wide">
        <div className="space-y-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-4">
              <div data-motion="header">
                <SectionLabel
                  index="ACT 04"
                  label={TECHNOLOGY_DATA.eyebrow.replace(/^04 \/ /, '')}
                />
              </div>
              <div data-motion="header">
                <DisplayHeading as="h2" scale="h1">
                  {TECHNOLOGY_DATA.title}
                </DisplayHeading>
              </div>
            </div>
            <div data-motion="header">
              <BodyText size="sm" measure="narrow">
                {TECHNOLOGY_DATA.subtitle}
              </BodyText>
            </div>
          </div>

          <div data-motion="divider">
            <Divider />
          </div>

          {/* Domain Filter Bar */}
          <div
            data-motion="filters"
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter technology clusters"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedId === 'all'}
              onClick={() => setSelectedId('all')}
              className={cn(
                'min-h-[38px] cursor-pointer rounded-sm border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.97]',
                selectedId === 'all'
                  ? 'border-[#3b82f6]/60 bg-[#3b82f6]/14 text-[#f4f6fa]'
                  : 'border-[var(--jdds-border-hairline)] bg-[#0f1522]/60 text-[var(--jdds-text-muted)] hover:border-[var(--jdds-border-subtle)] hover:text-[var(--jdds-text-secondary)]',
              )}
            >
              All Domains
            </button>
            {TECHNOLOGY_DATA.categories.map((cat) => {
              const isSelected = selectedId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(isSelected ? 'all' : cat.id)}
                  className={cn(
                    'min-h-[38px] cursor-pointer rounded-sm border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.97]',
                    isSelected
                      ? 'border-[#3b82f6]/60 bg-[#3b82f6]/14 text-[#f4f6fa]'
                      : 'border-[var(--jdds-border-hairline)] bg-[#0f1522]/60 text-[var(--jdds-text-muted)] hover:border-[var(--jdds-border-subtle)] hover:text-[var(--jdds-text-secondary)]',
                  )}
                >
                  {cat.index} · {cat.title}
                </button>
              );
            })}
          </div>

          {/* Ecosystem Grid + Constellation */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <TechConstellation selectedId={selectedId} onSelect={setSelectedId} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {TECHNOLOGY_DATA.categories.map((cat) => {
                const isActive = selectedId === 'all' || selectedId === cat.id;
                const isFocused = selectedId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-motion="cluster"
                    onClick={() => setSelectedId(isFocused ? 'all' : cat.id)}
                    className={cn(
                      'jdds-panel cursor-pointer rounded-sm p-5 text-left transition-all duration-300 active:scale-[0.985]',
                      isFocused
                        ? 'border-[#3b82f6]/60 bg-[#141c2d]/85'
                        : isActive
                          ? 'hover:-translate-y-0.5 hover:border-[var(--jdds-border-subtle)]'
                          : 'opacity-40 hover:opacity-75',
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-2 border-b border-[var(--jdds-border-hairline)] pb-3">
                      <h3 className="font-display text-lg font-medium text-[var(--jdds-text-primary)]">
                        {cat.title}
                      </h3>
                      <span className="font-mono text-[10px] text-[#60a5fa]">{cat.index}</span>
                    </div>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--jdds-text-muted)]">
                      {cat.subtitle}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {cat.items.map((item) => (
                        <TechBadge key={item} active={isFocused}>
                          {item}
                        </TechBadge>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </SectionShell>
  );
}
