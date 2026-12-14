/**
 * JASWANTH DIGITAL DESIGN SYSTEM (JDDS) — Color Tokens
 * Near-black obsidian depths, midnight surfaces, platinum/silver ink,
 * and controlled electric-blue volumetric lighting accents.
 */
export const colors = {
  background: {
    primary: '#05070B',     // Void Obsidian
    secondary: '#0A0F1A',   // Deep Midnight
    surface: '#0F1522',     // Architectural Charcoal
    elevated: '#141C2D',    // Elevated Panel
    glass: 'rgba(10, 15, 26, 0.72)',
  },
  text: {
    primary: '#F4F6FA',     // Soft Platinum White
    secondary: '#B6C2D4',   // Cool Silver
    muted: '#8494AD',       // Accessible Technical Slate (>= 4.5:1 on surfaces)
    inverse: '#05070B',
  },
  border: {
    hairline: 'rgba(226, 232, 240, 0.09)',
    subtle: 'rgba(226, 232, 240, 0.16)',
    strong: 'rgba(226, 232, 240, 0.28)',
    accent: 'rgba(59, 130, 246, 0.45)',
  },
  accent: {
    electric: '#3B82F6',    // Primary Controlled Light
    glow: '#60A5FA',        // Highlight Rim
    deep: '#1D4ED8',        // Deep Atmospheric Blue
    ambient: 'rgba(59, 130, 246, 0.14)',
    subtle: 'rgba(59, 130, 246, 0.07)',
  },
  interactive: {
    hoverSurface: 'rgba(20, 28, 45, 0.9)',
    activeSurface: 'rgba(59, 130, 246, 0.12)',
    focusRing: 'rgba(96, 165, 250, 0.6)',
  },
  projects: {
    skillArena: '#3B82F6',
    learnovaAi: '#22D3EE',
    gameHub: '#818CF8',
    smartComplaint: '#F59E0B',
    nQueens: '#34D399',
  },
} as const;

export type JDDSColors = typeof colors;
