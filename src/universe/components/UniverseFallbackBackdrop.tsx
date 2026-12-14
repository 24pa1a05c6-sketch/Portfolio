/**
 * High-craft architectural CSS/SVG fallback when WebGL is disabled, unsupported,
 * or loses GPU context. Preserves dark obsidian depth and twin-pier symmetry.
 */
export function UniverseFallbackBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#05070b]"
    >
      {/* Atmospheric electric-blue core horizon glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 42%, rgba(59,130,246,0.16) 0%, rgba(10,15,26,0.65) 55%, rgba(5,7,11,1) 100%)',
        }}
      />
      {/* Architectural perspective corridor grid */}
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-30"
      >
        <defs>
          <linearGradient id="slitGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0" />
            <stop offset="48%" stopColor="#60a5fa" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Perspective corridor lines converging to center terminus */}
        <line x1="0" y1="0" x2="585" y2="330" stroke="rgba(182,194,212,0.18)" strokeWidth="1" />
        <line x1="1200" y1="0" x2="615" y2="330" stroke="rgba(182,194,212,0.18)" strokeWidth="1" />
        <line x1="0" y1="720" x2="585" y2="330" stroke="rgba(182,194,212,0.22)" strokeWidth="1" />
        <line x1="1200" y1="720" x2="615" y2="330" stroke="rgba(182,194,212,0.22)" strokeWidth="1" />
        {/* Concentric portal arches */}
        <circle cx="600" cy="330" r="110" fill="none" stroke="rgba(148,163,184,0.18)" />
        <circle cx="600" cy="330" r="190" fill="none" stroke="rgba(148,163,184,0.12)" />
        <circle cx="600" cy="330" r="280" fill="none" stroke="rgba(59,130,246,0.15)" />
        {/* Central light slit */}
        <rect x="598" y="140" width="4" height="360" fill="url(#slitGrad)" />
      </svg>
    </div>
  );
}
