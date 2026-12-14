/**
 * JASWANTH DIGITAL DESIGN SYSTEM (JDDS) — Spacing & Layout Tokens
 */
export const spacing = {
  gutter: 'clamp(1.25rem, 4vw, 3.5rem)',
  sectionY: 'clamp(4.5rem, 10vw, 9rem)',
  sectionCompactY: 'clamp(3rem, 6vw, 5.5rem)',
  container: {
    narrow: '780px',
    default: '1280px',
    wide: '1440px',
  },
  gridGap: {
    tight: '1rem',
    default: '1.5rem',
    spacious: 'clamp(1.5rem, 3vw, 2.75rem)',
  },
  radius: {
    none: '0px',
    xs: '2px',
    sm: '4px',
    md: '8px',
    lg: '12px',
    pill: '9999px',
  },
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  },
} as const;

export type JDDSSpacing = typeof spacing;
