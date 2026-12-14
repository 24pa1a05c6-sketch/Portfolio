import { useCallback, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, FileText, Mail, MapPin } from 'lucide-react';
import { useUniverse } from '@/app/providers/universeContext';
import { Container } from '@/components/layout/Container';
import { Divider } from '@/components/layout/Divider';
import { SectionShell } from '@/components/layout/SectionShell';
import { BodyText } from '@/components/typography/BodyText';
import { DisplayHeading } from '@/components/typography/DisplayHeading';
import { EditorialText } from '@/components/typography/EditorialText';
import { SectionLabel } from '@/components/typography/SectionLabel';
import { Button } from '@/components/ui/Button';
import { useScrollChoreography } from '@/hooks/useScrollChoreography';
import type { SectionTimelineContext } from '@/lib/animation/scrollMotion';
import { buildConnectionMotion } from '../animations/connectionMotion';
import { CONNECTION_DATA } from '../data/contactData';

export function ConnectionSection() {
  const { scrollToAct, reducedMotion } = useUniverse();
  const [copied, setCopied] = useState(false);
  const sectionContainerRef = useRef<HTMLDivElement>(null);

  const { owner, links } = CONNECTION_DATA;
  const currentYear = new Date().getFullYear();

  const handleBuild = useCallback((ctx: SectionTimelineContext) => {
    buildConnectionMotion(ctx);
  }, []);

  useScrollChoreography({
    rootRef: sectionContainerRef,
    reducedMotion,
    onBuild: handleBuild,
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(owner.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; mailto link remains primary
    }
  };

  return (
    <div ref={sectionContainerRef}>
      <SectionShell id="connection" aria-label="Act 06 — Connection" className="pb-16">
        <Container size="wide">
          <div className="space-y-12">
            <div className="max-w-4xl space-y-4">
              <div data-motion="header">
                <SectionLabel
                  index="ACT 06"
                  label={CONNECTION_DATA.eyebrow.replace(/^06 \/ /, '')}
                />
              </div>
              <div data-motion="header">
                <DisplayHeading as="h2" scale="h1">
                  {CONNECTION_DATA.title}
                </DisplayHeading>
              </div>
            </div>

            <div data-motion="divider">
              <Divider accent />
            </div>

            <div
              data-motion="connection-panel"
              className="jdds-panel relative overflow-hidden rounded-sm p-6 sm:p-10 lg:p-14"
            >
              {/* Subtle radial atmospheric highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-40 blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(59,130,246,0.28) 0%, rgba(5,7,11,0) 70%)',
                }}
              />

              <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
                <div className="space-y-6 lg:col-span-7">
                  <div data-motion="closing-item">
                    <EditorialText as="p" italic size="xl" className="text-[#93c5fd]">
                      {CONNECTION_DATA.closingHeadline}
                    </EditorialText>
                  </div>

                  <div data-motion="closing-item">
                    <BodyText size="lg" measure="editorial">
                      {CONNECTION_DATA.supportingCopy}
                    </BodyText>
                  </div>

                  {/* Primary Email Actions */}
                  <div data-motion="closing-item" className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <a
                      href={`mailto:${owner.email}`}
                      className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-sm bg-[#f4f6fa] px-6 py-3 font-mono text-xs uppercase tracking-[0.14em] text-[#05070b] transition-all duration-300 ease-[var(--jdds-ease-expo)] hover:bg-white hover:shadow-[0_0_28px_-8px_rgba(96,165,250,0.55)] active:scale-[0.98] sm:w-auto sm:px-7 sm:tracking-[0.16em]"
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                      <span>Send Email</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>

                    <Button
                      variant="secondary"
                      size="lg"
                      className="w-full max-w-full px-3 text-[10.5px] tracking-[0.04em] sm:w-auto sm:px-7 sm:text-xs sm:tracking-[0.16em]"
                      leftIcon={
                        copied ? (
                          <Check className="h-4 w-4 text-[#34d399]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )
                      }
                      onClick={handleCopyEmail}
                    >
                      <span className="truncate">{copied ? 'Email Copied' : owner.email}</span>
                    </Button>
                  </div>
                </div>

                {/* Verified Identity & Configurable External Channels */}
                <div className="space-y-5 border-t border-[var(--jdds-border-hairline)] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                  <div data-motion="channel" className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                      Engineer
                    </span>
                    <p className="font-display text-xl font-medium text-[var(--jdds-text-primary)]">
                      {owner.name}
                    </p>
                    <p className="font-sans text-sm text-[var(--jdds-text-secondary)]">
                      {owner.role}
                    </p>
                    <p className="flex items-center gap-2 pt-1 font-mono text-[11px] text-[var(--jdds-text-muted)]">
                      <MapPin className="h-3.5 w-3.5 text-[#60a5fa]" />
                      <span>{owner.location}</span>
                    </p>
                  </div>

                  {/* Configurable Social & Resume Links */}
                  <div className="space-y-2.5 border-t border-[var(--jdds-border-hairline)] pt-5">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
                      External Channels
                    </span>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                      <div data-motion="channel">
                        {links.linkedinUrl ? (
                          <a
                            href={links.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-[42px] items-center justify-between rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0a0f1a] px-3.5 py-2 font-mono text-xs text-[var(--jdds-text-primary)] transition-all duration-200 hover:border-[#3b82f6] active:scale-[0.99]"
                          >
                            <span>LinkedIn</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#60a5fa]" />
                          </a>
                        ) : (
                          <div className="flex min-h-[42px] items-center justify-between rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/50 px-3.5 py-2 font-mono text-[11px] text-[var(--jdds-text-muted)]">
                            <span>LinkedIn</span>
                            <span>URL Pending Config</span>
                          </div>
                        )}
                      </div>

                      <div data-motion="channel">
                        {links.githubUrl ? (
                          <a
                            href={links.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-[42px] items-center justify-between rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0a0f1a] px-3.5 py-2 font-mono text-xs text-[var(--jdds-text-primary)] transition-all duration-200 hover:border-[#3b82f6] active:scale-[0.99]"
                          >
                            <span>GitHub</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#60a5fa]" />
                          </a>
                        ) : (
                          <div className="flex min-h-[42px] items-center justify-between rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/50 px-3.5 py-2 font-mono text-[11px] text-[var(--jdds-text-muted)]">
                            <span>GitHub</span>
                            <span>URL Pending Config</span>
                          </div>
                        )}
                      </div>

                      <div data-motion="channel">
                        {links.resumeUrl ? (
                          <a
                            href={links.resumeUrl}
                            download
                            className="flex min-h-[42px] items-center justify-between rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0a0f1a] px-3.5 py-2 font-mono text-xs text-[var(--jdds-text-primary)] transition-all duration-200 hover:border-[#3b82f6] active:scale-[0.99]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <FileText className="h-3.5 w-3.5 text-[#60a5fa]" />
                              <span>Download Resume</span>
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#60a5fa]" />
                          </a>
                        ) : (
                          <div className="flex min-h-[42px] items-center justify-between rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0a0f1a]/50 px-3.5 py-2 font-mono text-[11px] text-[var(--jdds-text-muted)]">
                            <span className="inline-flex items-center gap-2">
                              <FileText className="h-3.5 w-3.5" />
                              <span>Resume PDF</span>
                            </span>
                            <span>Pending Integration</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </SectionShell>

      {/* Tasteful Portfolio Footer */}
      <footer
        data-motion="footer-bar"
        className="relative z-10 border-t border-[var(--jdds-border-hairline)] bg-[#05070b]/90 py-8"
      >
        <Container
          size="wide"
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-display text-sm font-semibold tracking-[0.16em] text-[var(--jdds-text-primary)]">
              JASWANTH®
            </span>
            <span className="font-mono text-[11px] text-[var(--jdds-text-muted)]">
              © {currentYear} {owner.name}. Beyond The Code.
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            rightIcon={<ArrowUp className="h-3.5 w-3.5" />}
            onClick={() => scrollToAct('awakening')}
          >
            Back to Top
          </Button>
        </Container>
      </footer>
    </div>
  );
}
