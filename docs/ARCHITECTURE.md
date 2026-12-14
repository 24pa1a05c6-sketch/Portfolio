# ARCHITECTURE — JASWANTH® BEYOND THE CODE

## 1. Technical Stack

- **Framework:** React 19 + TypeScript (strict mode) + Vite 7
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + JDDS CSS Custom Properties
- **3D / WebGL:** `three` + `@react-three/fiber` v9 (strictly lazy-loaded)
- **Motion:** `gsap` (`ScrollTrigger`), `lenis`, `framer-motion` (discrete UI transitions)
- **Icons:** `lucide-react`

---

## 2. Directory Structure

```text
src/
├── app/
│   ├── App.tsx                       # Root 6-Act shell (#awakening -> #connection)
│   └── providers/                    # MotionProvider, SmoothScrollProvider, UniverseProvider, universeContext
├── components/                       # Reusable JDDS layout, typography, UI, effects & navigation
├── config/
│   └── siteConfig.ts                 # Centralized verified identity & configurable external/project/resume URLs
├── design-system/                    # JDDS tokens & CSS variables (jdds.css)
├── features/
│   ├── awakening/                    # Act 01: Lazy-loaded 3D Gateway + introTimeline + heroExitTransition
│   ├── identity/                     # Act 02: IdentitySection + IdentityMatrix + identityMotion
│   ├── works/                        # Act 03: WorksSection + ProjectShowcase + lazy CaseStudyOverlay
│   ├── technology/                   # Act 04: TechnologySection + TechConstellation + technologyMotion
│   ├── journey/                      # Act 05: JourneySection + journeyMotion
│   └── connection/                   # Act 06: ConnectionSection + connectionMotion + Footer
├── hooks/                            # useActiveSection, useScrollChoreography, usePerformanceTier, usePageVisibility, useInViewport, useMediaQuery, useReducedMotion, useWebGLSupport
├── lib/
│   ├── animation/                    # gsapConfig, scrollMotion, scrollController
│   ├── performance/                  # deviceTier.ts (HIGH / BALANCED / LOW capability matrix)
│   ├── constants/acts.ts
│   ├── three/
│   └── utils/cn.ts
├── styles/index.css                  # Tailwind + Latin-only @fontsource imports + JDDS entry
└── types/
```

---

## 3. Performance & Optimization Architecture (Phase 6)

1. **Bundle Splitting & Strict Lazy Loading:**
   - `AwakeningScene` (`three-vendor` chunk: `three` + `@react-three/fiber`, removing unused `@react-three/drei` wrapper overhead) is dynamically imported and deferred whenever the user opens a direct `?project=` deep link until they return to the portfolio.
   - `CaseStudyOverlay` (including `caseStudies.ts`, `ArchitectureDiagram`, and `ProjectMediaGallery`) is lazy-loaded on demand via `React.lazy` so initial page loads never parse case-study content unnecessarily.
   - Font imports in `src/styles/index.css` target only Latin `@fontsource` weights (`400`–`600`) instead of multi-script bundles.
2. **Adaptive Rendering Tiers (`src/lib/performance/deviceTier.ts`):**
   - Computes `high`, `balanced`, or `low` tiers from viewport width, `navigator.hardwareConcurrency`, `navigator.deviceMemory`, `prefers-reduced-motion`, and WebGL support (no brittle user-agent sniffing).
   - Scales DPR (`[1, 1.75]` / `[1, 1.35]` / `[1, 1.15]`), particle count (`220` / `140` or `110` / `65`), monolith count (`8` / `6` or `4`), antialiasing, floating shard animation, hero exit blur, and backdrop SVG noise grain.
3. **Idle GPU Pausing & Resource Disposal:**
   - `AwakeningScene` switches `<Canvas frameloop>` between `'always'` and `'demand'` using `useInViewport` + `usePageVisibility` + `reducedMotion`, halting idle frame rendering when Act 01 is off-screen or the browser tab is hidden.
   - Shared `BoxGeometry`, `OctahedronGeometry`, `CircleGeometry`, `RingGeometry`, and materials are memoized and explicitly `.dispose()`d on unmount.
4. **Reduced-Motion & Mobile Safe Areas:**
   - Reduced-motion mode bypasses Lenis, disables parallax/blur/oscillation, renders WebGL in static `'demand'` mode, and immediately settles all `[data-motion]` GSAP targets at `opacity: 1`.
   - Mobile layouts adapt cleanly down to `320×700` with `env(safe-area-inset-bottom)` padding on full-screen overlays.
5. **Accessibility, SEO & Deployment Readiness (Phase 7):**
   - Root includes a skip-to-content link, modal overlays (`CaseStudyOverlay`, `MobileMenu`) manage `inert` background locking and focus capture/restoration, and `useCaseStudyRoute.ts` updates dynamic title, description, and optional `VITE_SITE_URL` canonical/`og:url` tags.
   - `vercel.json`, `public/robots.txt`, `public/favicon.svg`, `public/og-preview.svg`, and `DEPLOYMENT.md` prepare static/Vercel SPA hosting with `?project=` deep-link support.
