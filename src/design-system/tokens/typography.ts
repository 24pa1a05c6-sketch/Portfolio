/**
 * JASWANTH DIGITAL DESIGN SYSTEM (JDDS) — Typography Tokens
 */
export const typography = {
  fonts: {
    display: "'Space Grotesk', system-ui, -apple-system, sans-serif",
    editorial: "'Instrument Serif', Georgia, serif",
    body: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  },
  scale: {
    hero: {
      size: 'clamp(2.75rem, 7.2vw, 6.75rem)',
      lineHeight: '0.96',
      letterSpacing: '-0.035em',
      weight: '600',
    },
    h1: {
      size: 'clamp(2.25rem, 5vw, 4.5rem)',
      lineHeight: '1.02',
      letterSpacing: '-0.03em',
      weight: '600',
    },
    h2: {
      size: 'clamp(1.75rem, 3.4vw, 3rem)',
      lineHeight: '1.1',
      letterSpacing: '-0.025em',
      weight: '500',
    },
    h3: {
      size: 'clamp(1.25rem, 2vw, 1.75rem)',
      lineHeight: '1.22',
      letterSpacing: '-0.015em',
      weight: '500',
    },
    editorial: {
      size: 'clamp(1.5rem, 3vw, 2.5rem)',
      lineHeight: '1.2',
      letterSpacing: '-0.01em',
      weight: '400',
    },
    bodyLg: {
      size: 'clamp(1.0625rem, 1.35vw, 1.25rem)',
      lineHeight: '1.65',
      letterSpacing: '-0.005em',
      weight: '400',
    },
    body: {
      size: '1rem',
      lineHeight: '1.65',
      letterSpacing: '0em',
      weight: '400',
    },
    bodySm: {
      size: '0.875rem',
      lineHeight: '1.55',
      letterSpacing: '0.005em',
      weight: '400',
    },
    label: {
      size: '0.75rem',
      lineHeight: '1.4',
      letterSpacing: '0.18em',
      weight: '500',
    },
    micro: {
      size: '0.6875rem',
      lineHeight: '1.3',
      letterSpacing: '0.14em',
      weight: '500',
    },
  },
  measure: {
    narrow: '44ch',
    editorial: '62ch',
    wide: '74ch',
  },
} as const;

export type JDDSTypography = typeof typography;
