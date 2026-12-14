/**
 * Designed static architectural gateway composition rendered while the 3D scene
 * lazy-loads or when WebGL is unavailable / context is lost.
 */
export function GatewayFallbackBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#05070b]"
    >
      {/* Controlled electric-blue portal horizon aura */}
      <div
        className="absolute left-1/2 top-[22%] h-[340px] w-[340px] -translate-x-1/2 rounded-full opacity-75 blur-3xl lg:left-[70%] lg:top-1/2 lg:h-[520px] lg:w-[520px] lg:-translate-y-1/2"
        style={{
          background:
            'radial-gradient(circle, rgba(59,130,246,0.24) 0%, rgba(29,78,216,0.10) 45%, rgba(5,7,11,0) 75%)',
        }}
      />

      {/* Architectural Gateway Silhouette */}
      <svg
        viewBox="0 0 600 600"
        className="absolute left-1/2 top-[8%] h-[340px] w-[340px] -translate-x-1/2 opacity-55 lg:left-[70%] lg:top-1/2 lg:h-[560px] lg:w-[560px] lg:-translate-y-1/2"
        fill="none"
      >
        {/* Outer monolith piers & lintel */}
        <rect
          x="130"
          y="95"
          width="340"
          height="24"
          stroke="rgba(182, 194, 212, 0.22)"
          strokeWidth="1"
        />
        <rect
          x="148"
          y="119"
          width="34"
          height="360"
          stroke="rgba(182, 194, 212, 0.16)"
          strokeWidth="1"
        />
        <rect
          x="418"
          y="119"
          width="34"
          height="360"
          stroke="rgba(182, 194, 212, 0.16)"
          strokeWidth="1"
        />
        <rect
          x="110"
          y="479"
          width="380"
          height="22"
          stroke="rgba(182, 194, 212, 0.20)"
          strokeWidth="1"
        />

        {/* Concentric Aperture Rings */}
        <circle
          cx="300"
          cy="298"
          r="118"
          stroke="rgba(182, 194, 212, 0.22)"
          strokeWidth="1.25"
        />
        <circle
          cx="300"
          cy="298"
          r="94"
          stroke="rgba(96, 165, 250, 0.35)"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <polygon
          points="300,224 352,246 374,298 352,350 300,372 248,350 226,298 248,246"
          stroke="rgba(59, 130, 246, 0.55)"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}
