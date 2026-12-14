import { ArrowDown, ArrowRight } from 'lucide-react';
import type { ArchitectureNode } from '../../data/caseStudies';

interface ArchitectureDiagramProps {
  caption: string;
  nodes: readonly ArchitectureNode[];
  accentColor: string;
}

/**
 * Renders a conceptual system architecture workflow diagram.
 * Clearly labeled as conceptual rather than a production deployment diagram.
 */
export function ArchitectureDiagram({
  caption,
  nodes,
  accentColor,
}: ArchitectureDiagramProps) {
  return (
    <div className="jdds-panel rounded-sm p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jdds-border-hairline)] pb-4">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: accentColor }}>
          CONCEPTUAL ARCHITECTURE DIAGRAM
        </h2>
        <span className="font-mono text-[10px] text-[var(--jdds-text-muted)]">
          {caption}
        </span>
      </div>

      <div className="mt-6 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
        {nodes.map((node, index) => (
          <div key={node.step} className="flex flex-1 flex-col items-center gap-3 lg:flex-row">
            <div className="w-full flex-1 rounded-sm border border-[var(--jdds-border-hairline)] bg-[#070b14] p-4 transition-colors duration-200 hover:border-[var(--jdds-border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: accentColor }}>
                  {node.step} // {node.layer}
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-medium text-[var(--jdds-text-primary)]">
                {node.title}
              </h3>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-[var(--jdds-text-secondary)]">
                {node.detail}
              </p>
            </div>

            {index < nodes.length - 1 ? (
              <span aria-hidden="true" className="shrink-0 text-[var(--jdds-text-muted)]">
                <ArrowDown className="h-4 w-4 lg:hidden" />
                <ArrowRight className="hidden h-4 w-4 lg:block" />
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
