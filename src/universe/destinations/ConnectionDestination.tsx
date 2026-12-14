import { useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, Mail, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { CONNECTION_DATA } from '@/features/connection/data/contactData';

/**
 * Destination 05 — Connection:
 * Positioned cleanly in the lower-third so the Terminus Concentric Cathedral Gateway & Radiant Slit
 * tower unmistakably above the typography.
 * Strictly omits unconfigured external links.
 */
export function ConnectionDestination({ reducedMotion }: { reducedMotion: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONNECTION_DATA.owner.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${CONNECTION_DATA.owner.email}`;
    }
  };

  const { githubUrl, linkedinUrl, resumeUrl } = CONNECTION_DATA.links;

  return (
    <motion.section
      aria-label="Destination 05 — Connection"
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col justify-end px-[var(--jdds-gutter)] pt-24 pb-20 sm:pb-24"
    >
      {/* Clear top viewport window showing Concentric Cathedral Portal */}
      <div aria-hidden="true" className="min-h-[160px] flex-1" />

      <div className="mx-auto w-full max-w-[880px] rounded-sm border border-[var(--jdds-border-hairline)] bg-[#05070b]/84 p-5 backdrop-blur-md sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jdds-border-hairline)] pb-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#60a5fa]">
            05 // TERMINUS GATEWAY · CONNECTION
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-muted)]">
            <MapPin className="h-3 w-3 text-[#60a5fa]" />
            <span>{CONNECTION_DATA.owner.location}</span>
          </span>
        </div>

        <h1 className="mt-4 font-display text-[clamp(1.6rem,3.6vw,2.65rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#f4f6fa]">
          THE NEXT GREAT THING STARTS WITH A CONVERSATION.
        </h1>

        <p className="mt-2.5 max-w-2xl font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)] sm:text-sm">
          Have an interesting problem, an ambitious idea or an opportunity to collaborate?{' '}
          {CONNECTION_DATA.supportingCopy}
        </p>

        {/* Direct Email & Verified Channels */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <a
            href={`mailto:${CONNECTION_DATA.owner.email}`}
            className="inline-flex items-center gap-2 rounded-xs border border-[#3b82f6] bg-[#3b82f6]/18 px-3.5 py-2 font-mono text-xs tracking-[0.04em] text-[#f4f6fa] transition-colors hover:bg-[#3b82f6]/28"
          >
            <Mail className="h-3.5 w-3.5 text-[#60a5fa]" />
            <span>{CONNECTION_DATA.owner.email}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0a101d] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-secondary)] transition-colors hover:border-[#60a5fa] hover:text-[#f4f6fa]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#34d399]" />
                <span className="text-[#34d399]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Email</span>
              </>
            )}
          </button>

          {linkedinUrl ? (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0a101d] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4f6fa] transition-colors hover:border-[#60a5fa]"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}

          {githubUrl ? (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0a101d] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4f6fa] transition-colors hover:border-[#60a5fa]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}

          {resumeUrl ? (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xs border border-[var(--jdds-border-subtle)] bg-[#0a101d] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f4f6fa] transition-colors hover:border-[#60a5fa]"
            >
              <FileText className="h-3.5 w-3.5 text-[#60a5fa]" />
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>

        {/* Footer Signature */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--jdds-border-hairline)] pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--jdds-text-muted)]">
          <span>
            {CONNECTION_DATA.owner.name} — {CONNECTION_DATA.owner.role}
          </span>
          <span>JASWANTH® DIGITAL UNIVERSE</span>
        </div>
      </div>
    </motion.section>
  );
}
