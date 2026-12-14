# COMPONENT CATALOG

## Foundation & Navigation (`src/components/`)
- **Layout:** `Container`, `SectionShell` (forwards `ref` for GSAP choreography), `Grid`, `Divider`
- **Typography:** `DisplayHeading`, `EditorialText`, `BodyText`, `SectionLabel`
- **UI & Effects:** `Button` (forwards `ref`), `IconButton` (forwards `ref`), `LoadingIndicator`, `TechBadge`, `AtmosphericBackdrop` (adaptive grain & per-Act glow), `Reveal`
- **Navigation:** `Navbar` (with `scaleX` scroll progress hairline), `MobileMenu` (safe-area aware with focus management & `inert` background), `NavLink`, `ActIndicator`

## Performance & Motion Hooks (`src/hooks/`, `src/lib/performance/`, `src/lib/animation/`)
- **`deviceTier.ts` & `usePerformanceTier`** — Capability-driven `high` / `balanced` / `low` adaptive rendering profile.
- **`usePageVisibility` & `useInViewport`** — Visibility observers used to pause off-screen/hidden WebGL rendering.
- **`scrollMotion.ts` & `useScrollChoreography`** — Reusable `gsap.context()` ScrollTrigger timeline factory.
- **`scrollController.ts`** — Synchronized Lenis navigation bridge.

## Six-Act Feature Modules (`src/features/`)
- **Act 01 — Awakening (`awakening/`):** `AwakeningHero` (defers WebGL download on `?project=` deep links), `HeroContent`, `HeroActions`, `ScrollIndicator`, `GatewayFallbackBackdrop`, and lazy `AwakeningScene` (`CentralGateway`, `EnvironmentArchitecture`, `ParticleField`, `SceneLighting`, `HeroCameraRig`).
- **Act 02 — Identity (`identity/`):** `IdentitySection`, `IdentityMatrix`, `identityMotion.ts`
- **Act 03 — Works & Lazy Case Studies (`works/`):** `WorksSection`, `ProjectShowcase`, lazy `CaseStudyOverlay`, `ArchitectureDiagram`, `ProjectMediaGallery`, `useCaseStudyRoute`
- **Act 04 — Technology (`technology/`):** `TechnologySection`, `TechConstellation`, `technologyMotion.ts`
- **Act 05 — Journey (`journey/`):** `JourneySection`, `journeyMotion.ts`
- **Act 06 — Connection (`connection/`):** `ConnectionSection`, `connectionMotion.ts`, dynamic-year footer with `Back to Top`
