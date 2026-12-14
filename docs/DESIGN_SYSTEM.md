# JASWANTH DIGITAL DESIGN SYSTEM (JDDS)

**Version:** 1.0.0  
**Codename:** `DIGITAL UNIVERSE`  
**Creative Direction:** Near-black obsidian depths, deep midnight surfaces, platinum/silver ink, and controlled electric-blue volumetric lighting accents.

---

## 1. Color Tokens (`src/design-system/tokens/colors.ts` & `src/design-system/theme/jdds.css`)

| Semantic Role | CSS Variable | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| Primary Background | `--jdds-bg-primary` | `#05070B` | Root canvas & void backdrop |
| Secondary Background | `--jdds-bg-secondary` | `#0A0F1A` | Deep midnight atmospheric plane |
| Surface Background | `--jdds-bg-surface` | `#0F1522` | Charcoal structural containers |
| Elevated Surface | `--jdds-bg-elevated` | `#141C2D` | Hover & layered panel surfaces |
| Primary Text | `--jdds-text-primary` | `#F4F6FA` | Headlines & high-contrast ink |
| Secondary Text | `--jdds-text-secondary` | `#B6C2D4` | Supporting editorial body copy |
| Muted Text | `--jdds-text-muted` | `#6E7E96` | Technical indices & annotations |
| Hairline Border | `--jdds-border-hairline` | `rgba(226, 232, 240, 0.09)` | Precision 1px dividers & cards |
| Accent Lighting | `--jdds-accent-electric` | `#3B82F6` | Controlled focal light & active bars |
| Glow Rim | `--jdds-accent-glow` | `#60A5FA` | Interactive highlights & focus rings |

---

## 2. Typography System (`src/design-system/tokens/typography.ts`)

Four self-hosted (`@fontsource/*`, SIL OFL) font families ensure reliable offline and cross-platform rendering:

| Voice | Family | Fluid Scale / Usage |
| :--- | :--- | :--- |
| **Display** | `Space Grotesk` | Hero (`clamp(2.75rem, 7.2vw, 6.75rem)`), `h1`–`h3` architectural headings |
| **Editorial** | `Instrument Serif` | Poetic italic/regular contrast phrases & pull quotes |
| **Body** | `Plus Jakarta Sans` | Long-form copy constrained to `44ch`–`74ch` measures |
| **Technical Mono** | `JetBrains Mono` | Act markers (`01`–`06`), telemetry, badges, buttons |

---

## 3. Spacing & Layout (`src/design-system/tokens/spacing.ts`)

- **Fluid Page Gutters:** `--jdds-gutter: clamp(1.25rem, 4vw, 3.5rem)`
- **Section Vertical Rhythm:** `--jdds-section-y: clamp(4.5rem, 10vw, 9rem)`
- **Container Max Widths:** `narrow` (`780px`), `default` (`1280px`), `wide` (`1440px`), `full` (`100%`)

---

## 4. Motion System (`src/design-system/tokens/motion.ts`)

- **Durations:** `instant` (`0.16s`), `fast` (`0.28s`), `base` (`0.52s`), `cinematic` (`0.85s`), `atmospheric` (`1.35s`)
- **Easing:** Exponential out (`[0.16, 1, 0.3, 1]` / `expo.out`) and cinematic (`[0.22, 1, 0.36, 1]`)
- **Accessibility:** Global CSS `@media (prefers-reduced-motion: reduce)` rule + JS `useReducedMotion()` hook + `<MotionConfig reducedMotion="user">` disable non-essential parallax, smooth scroll, and 3D continuous motion.

---

## 5. Visual Details

- **Atmospheric Backdrop (`AtmosphericBackdrop.tsx`):** Fixed radial ambient electric-blue glow, `72px` subtle architectural grid, and SVG fractal noise film grain (`opacity: 0.028`).
- **Hairline Surfaces (`.jdds-panel`):** Subtle linear gradient charcoal panels with `1px` hairline borders and restrained depth shadows—avoiding excessive neon or overused glassmorphism.
