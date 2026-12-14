/**
 * Concept Preview Artwork for Project 01 — Skill Arena.
 * Architectural tournament bracket & ELO lifecycle schematic (not a real product screenshot).
 */
export function SkillArenaVisual() {
  const stages = [
    '01 Registration',
    '02 Seeding',
    '03 Bracket Gen',
    '04 Match Lobby',
    '05 Live Scoring',
    '06 ELO Delta',
    '07 Leaderboard',
  ];

  return (
    <div className="relative flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-sm border border-[var(--jdds-border-hairline)] bg-[#070b14] p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-[var(--jdds-border-hairline)] pb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
          CONCEPT PREVIEW // TOURNAMENT ENGINE
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--jdds-text-muted)]">
          11-Stage Architecture
        </span>
      </div>

      {/* Geometric Bracket Schematic */}
      <div className="my-5 flex items-center justify-center">
        <svg
          viewBox="0 0 380 180"
          className="h-auto w-full max-w-[380px]"
          role="img"
          aria-label="Conceptual tournament bracket and ELO progression diagram"
        >
          {/* Round 1 Nodes */}
          {[22, 62, 114, 154].map((y, idx) => (
            <g key={`r1-${idx}`}>
              <rect
                x="14"
                y={y - 11}
                width="74"
                height="22"
                rx="2"
                fill="#0f172a"
                stroke="rgba(148, 163, 184, 0.28)"
              />
              <line
                x1="88"
                y1={y}
                x2="128"
                y2={y}
                stroke="rgba(59, 130, 246, 0.45)"
                strokeWidth="1.2"
              />
            </g>
          ))}

          {/* Bracket Joiners R1 -> R2 */}
          <line x1="128" y1="22" x2="128" y2="62" stroke="rgba(59, 130, 246, 0.45)" strokeWidth="1.2" />
          <line x1="128" y1="114" x2="128" y2="154" stroke="rgba(59, 130, 246, 0.45)" strokeWidth="1.2" />
          <line x1="128" y1="42" x2="156" y2="42" stroke="#3b82f6" strokeWidth="1.4" />
          <line x1="128" y1="134" x2="156" y2="134" stroke="#3b82f6" strokeWidth="1.4" />

          {/* Semifinal Nodes */}
          {[42, 134].map((y, idx) => (
            <g key={`r2-${idx}`}>
              <rect
                x="156"
                y={y - 13}
                width="78"
                height="26"
                rx="2"
                fill="#111c33"
                stroke="rgba(96, 165, 250, 0.55)"
              />
              <line x1="234" y1={y} x2="262" y2={y} stroke="#60a5fa" strokeWidth="1.4" />
            </g>
          ))}

          {/* Finalist Joiner */}
          <line x1="262" y1="42" x2="262" y2="134" stroke="#60a5fa" strokeWidth="1.4" />
          <line x1="262" y1="88" x2="288" y2="88" stroke="#60a5fa" strokeWidth="1.6" />

          {/* Apex ELO Node */}
          <rect
            x="288"
            y="68"
            width="80"
            height="40"
            rx="2"
            fill="rgba(59, 130, 246, 0.16)"
            stroke="#60a5fa"
            strokeWidth="1.5"
          />
          <text
            x="328"
            y="85"
            textAnchor="middle"
            fill="#f4f6fa"
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
          >
            APEX ELO
          </text>
          <text
            x="328"
            y="99"
            textAnchor="middle"
            fill="#93c5fd"
            fontSize="7.5"
            fontFamily="JetBrains Mono, monospace"
          >
            REAL-TIME
          </text>
        </svg>
      </div>

      {/* Pipeline Stage Strip */}
      <div className="flex flex-wrap gap-1.5 border-t border-[var(--jdds-border-hairline)] pt-3">
        {stages.map((stage) => (
          <span
            key={stage}
            className="rounded-xs border border-[var(--jdds-border-hairline)] bg-[#0f1522] px-2 py-0.5 font-mono text-[9px] text-[var(--jdds-text-secondary)]"
          >
            {stage}
          </span>
        ))}
      </div>
    </div>
  );
}
