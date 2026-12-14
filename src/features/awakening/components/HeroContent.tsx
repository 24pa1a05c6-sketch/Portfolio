import { BodyText } from '@/components/typography/BodyText';
import { DisplayHeading } from '@/components/typography/DisplayHeading';
import { EditorialText } from '@/components/typography/EditorialText';
import { SectionLabel } from '@/components/typography/SectionLabel';
import { HERO_CONTENT } from '../data/heroContent';

export function HeroContent() {
  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Stage 03: Eyebrow & Brand Wordmark */}
      <div className="space-y-3">
        <div data-intro="eyebrow" data-intro-item>
          <SectionLabel index="ACT 01" label={HERO_CONTENT.eyebrow} />
        </div>

        <div data-intro="brand" data-intro-item className="flex flex-wrap items-center gap-3">
          <span className="font-display text-sm font-semibold tracking-[0.22em] text-[var(--jdds-text-primary)] sm:text-base">
            {HERO_CONTENT.brand}
          </span>
          <span
            aria-hidden="true"
            className="hidden h-px w-8 bg-[var(--jdds-border-strong)] sm:inline-block"
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#60a5fa]">
            {HERO_CONTENT.availability}
          </span>
        </div>
      </div>

      {/* Stage 04: Primary Headline Statement */}
      <div className="space-y-2 sm:space-y-3">
        <div data-intro="headline-primary" data-intro-item>
          <DisplayHeading
            as="h1"
            scale="hero"
            className="text-[clamp(2.35rem,6.4vw,6rem)] leading-[0.95] tracking-[-0.035em]"
          >
            {HERO_CONTENT.headlinePrimary}
          </DisplayHeading>
        </div>

        <div data-intro="headline-secondary" data-intro-item>
          <EditorialText
            as="p"
            italic
            className="text-[clamp(2rem,5.2vw,4.75rem)] leading-[0.98] text-[#93c5fd]"
          >
            {HERO_CONTENT.headlineSecondary}
          </EditorialText>
        </div>
      </div>

      {/* Stage 05: Supporting Introduction */}
      <div data-intro="bio" data-intro-item>
        <BodyText
          size="lg"
          measure="editorial"
          className="max-w-[54ch] text-[var(--jdds-text-secondary)]"
        >
          {HERO_CONTENT.introduction}
        </BodyText>
      </div>

      {/* Verified Academic Origin */}
      <div
        data-intro="meta"
        data-intro-item
        className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--jdds-border-hairline)] pt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]"
      >
        <span className="text-[var(--jdds-text-secondary)]">{HERO_CONTENT.institution}</span>
        <span aria-hidden="true" className="text-[var(--jdds-border-strong)]">
          /
        </span>
        <span>{HERO_CONTENT.location}</span>
      </div>
    </div>
  );
}
