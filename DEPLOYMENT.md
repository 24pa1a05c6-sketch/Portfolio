# DEPLOYMENT GUIDE — JASWANTH® (`DIGITAL UNIVERSE`)

## 1. Prerequisites
- **Node.js:** `v20.19+` or `v22.x` (verified with `v22.17.1`)
- **npm:** `10.x` (verified with `10.9.2`)
- **Hosting Account:** Vercel (recommended) or any static SPA host (Netlify, Cloudflare Pages, GitHub Pages)

---

## 2. Installation
```bash
npm install
```

---

## 3. Environment Variable Setup
Copy `.env.example` to `.env.local` (for local builds) or configure the variables in your hosting provider's dashboard. Never commit `.env.local` or secrets.

| Variable | Purpose | Required |
| :--- | :--- | :--- |
| `VITE_SITE_URL` | Production origin (enables dynamic `<link rel="canonical">` and `og:url`) | Optional |
| `VITE_CONTACT_EMAIL` | Public contact address (`24pa1a05c6@vishnu.edu.in`) | Optional |
| `VITE_GITHUB_URL` | GitHub profile URL (shown in Act 06 when set) | Optional |
| `VITE_LINKEDIN_URL` | LinkedIn profile URL (shown in Act 06 when set) | Optional |
| `VITE_RESUME_URL` | Path or URL to downloadable Resume PDF (e.g., `/resume/Kota_Jaswanth_Resume.pdf` placed in `public/resume/`) | Optional |
| `VITE_SKILL_ARENA_GITHUB` / `VITE_SKILL_ARENA_DEMO` | Verified Skill Arena repo & live demo URLs | Optional |
| `VITE_LEARNOVA_GITHUB` / `VITE_LEARNOVA_DEMO` | Verified Learnova AI repo & live demo URLs | Optional |
| `VITE_GAMEHUB_GITHUB` / `VITE_GAMEHUB_DEMO` | Verified GameHub repo & live demo URLs | Optional |
| `VITE_NQUEENS_GITHUB` / `VITE_NQUEENS_DEMO` | Verified N-Queens Visualizer repo & live demo URLs | Optional |

> **Note:** Any omitted external URL cleanly renders a non-clickable pending status rather than a broken `#` link.

---

## 4. Local Development & Verification
```bash
npm run dev          # Start Vite dev server (http://localhost:5173)
npm run typecheck    # Strict TypeScript check
npm run lint         # ESLint check
```

---

## 5. Production Build & Local Preview
```bash
npm run build        # Runs tsc -b && vite build -> outputs to dist/
npm run preview      # Serves dist/ locally at http://localhost:4173
```

---

## 6. Vercel Deployment Procedure

### Option A — Git Integration (Recommended)
1. Push the repository to GitHub (confirm `.env.local` is ignored by `.gitignore`).
2. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
3. Import your GitHub repository. Vercel automatically detects `vercel.json` (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`).
4. Add any ready `VITE_*` environment variables under **Project Settings → Environment Variables**.
5. Click **Deploy**.

### Option B — Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## 7. Deep-Link Configuration (`?project=<id>`)
Case studies use query-parameter History API routing (`/?project=skill-arena`, `/?project=learnova-ai`, `/?project=gamehub`, `/?project=n-queens-visualizer`).
- `vercel.json` routes fallback paths to `/index.html`, and query parameters resolve directly to `index.html` across all static hosts without extra rewrite rules.
- When `VITE_SITE_URL` is configured, `useCaseStudyRoute.ts` updates `<link rel="canonical">` and `og:url` dynamically per project, and once your domain is live you can optionally add `public/sitemap.xml` referencing `VITE_SITE_URL` and `/?project=...` URLs.

---

## 8. Post-Deployment Verification Checklist
- [ ] Load root `/` and confirm Act 01 3D Gateway renders smoothly (`0` console errors).
- [ ] Open `/?project=skill-arena`, `/?project=learnova-ai`, `/?project=gamehub`, `/?project=n-queens-visualizer` directly and refresh (`F5`) to confirm HTTP `200` and clean hydration.
- [ ] Verify `Back` / `Forward` browser navigation between case studies and `#works`.
- [ ] Verify `/favicon.svg`, `/og-preview.svg`, and `/robots.txt` return HTTP `200`.
- [ ] Test email `mailto:` and clipboard copy in Act 06, plus any configured GitHub, LinkedIn, or Resume PDF links.
- [ ] Test desktop (`1440×900`) and mobile (`390×844`) layouts for zero horizontal overflow.
