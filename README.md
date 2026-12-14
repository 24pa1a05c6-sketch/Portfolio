# JASWANTH® — Beyond the Code

Interactive monochrome 3D developer portfolio for **Kota Jaswanth** (`B.Tech, Computer Science and Engineering`, Vishnu Institute of Technology, Bhimavaram).

Built with React, TypeScript, Vite, Tailwind CSS, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), GSAP, and Lenis inside a single lazy-loaded WebGL canvas with a complete static accessible fallback.

---

## Local Development

```bash
npm install
npm run dev
```

Verification scripts:

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

---

## Optional Environment Variables

Copy `.env.example` to `.env.local` to enable external profile, resume, or project links. Leave variables blank to omit those buttons automatically without rendering placeholders.

| Variable | Purpose |
| --- | --- |
| `VITE_GITHUB_URL` | GitHub profile URL (shown in Contact & static fallback when set) |
| `VITE_LINKEDIN_URL` | LinkedIn profile URL (shown in Contact & static fallback when set) |
| `VITE_RESUME_URL` | Resume / CV URL (shown in Contact & static fallback when set) |
| `VITE_SKILL_ARENA_GITHUB` / `VITE_SKILL_ARENA_DEMO` | Optional Skill Arena links |
| `VITE_LEARNOVA_GITHUB` / `VITE_LEARNOVA_DEMO` | Optional Learnova AI links |
| `VITE_GAMEHUB_GITHUB` / `VITE_GAMEHUB_DEMO` | Optional GameHub links |
| `VITE_NQUEENS_GITHUB` / `VITE_NQUEENS_DEMO` | Optional N-Queens Visualizer links |

---

## Deploying to Vercel

This repository includes [vercel.json](vercel.json) with SPA fallback rewrites (`/(.*) -> /index.html`) so deep links (`/?project=skill-arena`, `/?view=contact`) resolve cleanly on direct navigation and reload.

- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** Configure optional `VITE_GITHUB_URL`, `VITE_LINKEDIN_URL`, `VITE_RESUME_URL`, and project URLs in Vercel Project Settings -> Environment Variables before deploying.
