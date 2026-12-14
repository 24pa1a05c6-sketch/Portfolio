# JASWANTH® — THE DIGITAL UNIVERSE
## Stage 0 — Creative Direction & Spatial Architecture Plan

**Workspace:** `C:\Users\jaswa\OneDrive\Documents\portfolio`  
**Owner:** Kota Jaswanth (`24pa1a05c6@vishnu.edu.in`)  
**Palette:** Void Obsidian (`#05070B`), Deep Graphite (`#0E131D`), Midnight (`#0A0F1A`), Platinum (`#F4F6FA`), Silver (`#B6C2D4`), Controlled Electric Blue (`#3B82F6` / `#60A5FA`)

---

## 1. Visual Reference Synthesis

References stored cleanly outside `public/` under `design-references/`:

### Architecture (`design-references/architecture/`)
- **`monolith-canyon.jpg`**: Towering ribbed brutalist canyon walls, overhead structural trusses/bridges, ground mist, high-contrast chiaroscuro rim lighting, and solitary human scale anchor.
- **`brutalist-pylons.jpg`**: Repeating vertical concrete pylons with tension rigging cables receding into atmospheric horizon fog.
- **`fractured-portal-wall.jpg`**: Sculpted brutalist aperture embedded in dark monolithic masonry with crisp specular rim highlights.
- **`twin-piers-gateway.jpg`**: Symmetrical twin U-bracketed piers framing a receding colonnade corridor, vertical sky aperture, and wet dark deck reflections.

### Lighting & Atmosphere (`design-references/lighting/`)
- **`megacity-volumetric-haze.jpg`**: Expansive distant skyline silhouettes, layered horizon fog gradients, hovering focal craft, and elevated curved transit spans establishing extreme depth.
- **`diagonal-light-shafts.jpg`**: Diagonal volumetric light shafts slicing across vertical silhouettes toward an illuminated center plinth shrouded in low mist.
- **`ribbed-vault-slit-portal.jpg`**: Subterranean vaulted ribs converging on a razor-sharp glowing central slit portal over a wet dark reflective floor.
- **`concentric-cathedral-portal.jpg`**: Concentric arched ribbed sanctuary framing a monumental focal gateway and luminous central floor spine.

### Motion & HUD Reference (`design-references/videos/portfolio.mp4`)
- **Opening Cube Threshold (`00:05`)**: Wireframe pedestal cube floating in obsidian void with hair-thin structural coordinates and minimal top-corner controls (`NEXT`, `INDEX`).
- **Corridor Dolly & Illuminated Plinths (`00:06–00:12`)**: Smooth camera glides along a dark architectural hall where spotlight beams illuminate minimalist project pedestals, paired with 1px HUD reticles and right-aligned editorial typography.
- **Project Inspection Split (`00:13–00:14`)**: Focused zoom into a clean dark split view housing interactive preview on one side and structured engineering details + action controls on the other.
- **Particle Nebula Chamber (`00:15–00:21`)**: Architectural border frame overlooking a structured cosmic particle field paired with crisp index markers (`01`, `02`, `03`) and editorial stack summary.

### Palette Translation Rule
Although some references contain warm amber lighting, this portfolio unifies those monumental brutalist forms, ribbed sanctuaries, wet reflective floors, diagonal light shafts, and volumetric portals strictly within **Deep Graphite + Silver/Platinum + Controlled Electric Blue** (with subtle single-hue accents inside individual Project Worlds).

---

## 2. Connected 3D World Architecture

Instead of conventional vertically scrolled 2D sections, the portfolio is a **continuous spatial corridor** along the Z-axis (`WorldScene`) coordinated by **GSAP (`CameraController`)**, **`NavigationController`**, and **`UIOverlayManager`**:

| Zone | Corridor Z | Architectural Language | Interactive Spatial Focus |
| :--- | :--- | :--- | :--- |
| **Opening Threshold** | `z = +42` (Camera `54 → 42`) | Twin brutalist threshold piers, floating wireframe hologram plinth, distant concentric sanctuary | `ENTER THE UNIVERSE`, `EXPLORE PROJECTS`, `Skip Intro`, reduced-motion safe bypass |
| **01 / IDENTITY** | `z = +10` | Brutalist chamber with diagonal light shafts & central rotating architectural prism core | Kota Jaswanth, B.Tech CSE (2024–2028), Vishnu Institute of Technology, CGPA 9.2/10, Explore/Learn/Build triad |
| **02 / PROJECT ARCHIVE** | `z = -28` | Semi-circular colonnade around a reflective deck holding **4 distinct 3D architectural portal plinths** | Interactive spotlight targeting for Skill Arena, Learnova AI, GameHub, and N-Queens Visualizer + Enter Project World |
| **03 / TECHNOLOGY** | `z = -66` | Cosmic particle foundry & intersecting platinum/blue orbital rings with suspended cluster nodes | Filterable verified categories (`Programming`, `Frontend`, `Backend`, `Mobile`, `Databases & Cloud`, `AI & Libraries`), zero fake bars |
| **04 / THE JOURNEY** | `z = -104` | Monumental brutalist viaduct with illuminated chronological pylon arches | `2024–2028` B.Tech CSE milestone & `February 2026` ShadowFox Java Development Intern milestone |
| **05 / CONNECTION** | `z = -142` | Concentric cathedral ribbed portal with luminous central horizon slit & floor spine | `LET'S BUILD WHAT'S NEXT.`, verified email (`24pa1a05c6@vishnu.edu.in`) copy/mailto, Bhimavaram location, conditional real links only |

---

## 3. Dedicated 3D Project Worlds (`ProjectExperienceManager`)

All four projects launch from `02 / PROJECT ARCHIVE` (or via `?project=<id>`) into lazy-loaded dedicated 3D environments:
1. **Skill Arena (`#3B82F6`)**: Competitive arena colonnade with dual turbine rings, ELO crystal beacon, 11-stage tournament & Clean Architecture case study, plus interactive concept simulator.
2. **Learnova AI (`#22D3EE`)**: Document-to-knowledge chamber with suspended PDF slab geometry refracting through an AI prism into structured topic planes, KaTeX + Gemini + TTS case study.
3. **GameHub (`#818CF8`)**: Stepped dark storefront monolith gallery with floating cartridge totems, 50-title localStorage storefront case study + demo storefront simulator.
4. **N-Queens Visualizer (`#34D399`)**: 3D elevated chessboard sanctuary with crystalline queen obelisks and glowing conflict vectors, backtracking solver case study + live interactive step visualizer.

---

## 4. Core Spatial Modules (`src/universe/`)

- `UniverseStateProvider`: Central navigation state (`opening` | `destination` | `project-world`), active destination (`identity`, `archive`, `technology`, `journey`, `connection`), active project (`ProjectId | null`), intro skipped/completed state, URL query sync (`?dest=...` & `?project=...`), and `popstate` browser history handling.
- `WorldScene` & `EnvironmentManager`: Lazy-loaded WebGL canvas containing the persistent brutalist architectural corridor, procedural normal/roughness grid floor planes, ribbed vault rings, light shafts, atmospheric particles, and all 5 spatial zone sculptures.
- `CameraController`: GSAP-driven smooth spatial flight (`camera.position` & `lookAt` target interpolation), restrained pointer parallax, transition lock protection, and mobile vs. desktop camera framing offsets.
- `NavigationController`: `NEXT`, `PREVIOUS`, Destination Selector dock, Keyboard (`ArrowRight`, `ArrowLeft`, `Enter`, `Escape`), Wheel-intent & Touch swipe thresholds with debounce so visitors never lose control.
- `ProjectWorldCanvas` (`ProjectExperienceManager`): Dedicated lazy-loaded 3D worlds per project + structured Case Study HUD (`Overview`, `Architecture`, `Decisions`, `Interactive Preview`) + `Return to Archive` / `Prev` / `Next` Project controls.
- `AdaptiveRendering` & `AccessibilityController`: Reuses existing `usePerformanceTier`, `useWebGLSupport`, `useReducedMotion`, and `usePageVisibility`; includes rich 2D architectural fallback stage when WebGL is disabled or unavailable, plus full keyboard focus management and zero horizontal overflow across `1920×1080` down to `320×700`.

---

## 5. Strict Content & Link Integrity

- No fabricated URLs, GitHub links, LinkedIn links, live demos, metrics, or user counts.
- Unconfigured external URLs (`VITE_GITHUB_URL`, `VITE_LINKEDIN_URL`, `VITE_RESUME_URL`, `VITE_*_GITHUB`, `VITE_*_DEMO`) are completely omitted from rendered DOM — never display `"URL Pending Config"` or `"Pending Integration"`.
- Conceptual UI previews remain explicitly labeled as `CONCEPTUAL SIMULATION` / `CONCEPT VISUAL`.
