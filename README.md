# Muhammad Gamal — DevOps & Cloud Infrastructure Portfolio

> Interactive cloud-native engineering portfolio featuring a macOS Liquid Glass editorial aesthetic, custom Three.js WebGL shaders, interactive Kubernetes/AWS architecture diagrams, a 3D digital business card, technical writing with live simulators, and terminal-native endpoints (`curl /api/cli` & `/llms.txt`).

**Live Site:** [https://mgghatory.vercel.app](https://mgghatory.vercel.app)
**CLI Card:** `curl https://mgghatory.vercel.app/api/cli`
**AI / Agent Index:** [https://mgghatory.vercel.app/llms.txt](https://mgghatory.vercel.app/llms.txt)

---

## Highlights & Interactive Features

- **Audio-Synced Splash Intro & Interactive `zsh` Hero (`SplashIntro`, `HeroSection`, `DevOpsTerminal`):**
  - Liquid-chrome morphing terminal splash (`$ npx start @muhammadgamal`) synced with `/audio/splash-intro.mp3`, featuring skip and sound controls.
  - Multi-tab Hero `AiTerminal` (`start`, `kubectl`, `whoami`, `curl`) with one-click **`Copy $ curl`** pill, global backtick (`` ` ``) interactive DevOps shell, and `⌘K` Command Palette.
- **Three.js Liquid Chromatic Glass Carousels (`LiquidGlassCarousel`, `LiquidGlassCardCarousel`):**
  - Custom GLSL concave lens-warp vertex shader + unified 11-tap directional smear & RGB chromatic dispersion fragment shader built directly on `THREE.WebGLRenderer` and `THREE.OrthographicCamera`.
  - Powers both **Section `01` (`ProjectsGallery`)** and **Verified Credentials (`CertificationsSection`)** with pointer momentum drag physics, `Liquid Canvas | Grid` toggles, auto-advance support, and `prefers-reduced-motion` fallbacks.
- **3D Interactive `KubeOrb` Companion (`components/three/KubeOrb.tsx`):**
  - Iridescent Fresnel chrome sphere paired with distinct per-mode 3D Three.js accessories: **Chrome** (orbiting hex ring), **GitOps** (6-spoke Kubernetes helm wheel), **IaC** (wireframe octahedron cage), and **Ops/Pager** (pulsing dual radar rings).
  - Docked in the Hero, inside the `28px`-rounded Menu modal, in the Closing CTA, and perched beside the top-center floating navbar pills when scrolling past the Hero.
- **Scroll-Driven Pacing & Hardware Telemetry (`ManifestoScrubSection`, `RotaryDevOpsDial`):**
  - Word-by-word scroll-scrubbed Declarative Infrastructure Thesis linking to technical deep-dives.
  - Sticky hardware-inspired circular `RotaryDevOpsDial` with spring needle, Liquid-Metal Chrome Hub Knob, `Career Roles (4) | DevOps Loop (8)` modes, drag/click scrubbing, and desktop `Scroll Sync: On/Off` lock.
- **Interactive System Topologies & Code Inspection (`ArchitectureDiagram`, `AiFileTree`):**
  - Node-selectable cloud/Kubernetes architecture diagrams paired with repository file trees and production blueprints (`DevOpsShowcaseSection`, `SkillCluster`, `ClusterChaosScene`, `DevOpsInfinityScene`, `LatencyGlobeScene`).
- **Monochrome Brand Ecosystem & Live Delivery Reel (`StackMarqueeSection`, `LiveOpsReelSection`):**
  - Edge-faded dual-track infinite marquee showcasing 18 custom `currentColor` monochrome DevOps/CNCF SVG brand marks (`DevOpsBrandIcons.tsx`) with hover tooltips and pause-on-hover.
  - Auto-cycling animated CI/CD -> Terraform -> ArgoCD delivery console (`LiveOpsReelSection`) with SVG reconciliation telemetry curve and floating frosted commentary pill.
- **3D Animated Digital Business Card (`/card` & Navbar Modal):**
  - Interactive 3D tilt/drag/360° flip badge (`PlayfulBusinessCard`) with mint (`#C7EBD1`) & forest-green (`#134E2E`) themes, `"Jimmy"` SVG signature back, `qrcode.react` pass, high-DPI `3×` PNG export (`html-to-image`), `.vcf` vCard download, and `/api/wallet/apple` + `/api/wallet/google` integration endpoints.
- **Technical Writing & Explorable Simulators (`/blog`):**
  - Markdown/MDX engineering deep-dives (`content/argocd.md`, `content/sealed-secret.md`) enhanced with interactive visualizations (`ArgoCdDriftSimulator`, `SealedSecretsVisualizer`), `shiki` code highlighting, table of contents, reading time, and kudos.
- **Tactile Web Audio Micro-SFX & Terminal Endpoints (`SoundProvider`, `/api/cli`, `/llms.txt`):**
  - Zero-asset synthesized Web Audio micro-SFX (`playDialDetent`, `playGlassTap`, `playHealChime`, `playChaosAlert`) controlled by the navbar Sound toggle.
  - `GET /api/cli` serves an ANSI-formatted terminal resume to CLI clients (`curl`, `wget`, `httpie`) and plain text in browsers; `GET /llms.txt` + `<head>` metadata expose structured context for AI tools.

---

## Tech Stack & Libraries

| Category | Packages & Tools | Purpose |
|---|---|---|
| **Core Framework** | `next` (`^15.5.10`), `react` (`^19.1.0`), `react-dom` (`^19.1.0`), `typescript` (`^5.8.3`) | App Router, React Server Components, strict TypeScript (`strict: true`) |
| **Styling & Design System** | `tailwindcss` (`^4.1.0`), `@tailwindcss/postcss` (`^4.1.0`), `@tailwindcss/typography` (`^0.5.16`) | Tailwind CSS v4 (`@theme inline`), editorial Light/Dark tokens, Liquid Glass & Liquid-Metal CSS primitives |
| **UI Components & Primitives** | `shadcn/ui` (`new-york` style via `components.json`), `radix-ui` (`^1.8.4`), `@radix-ui/react-dialog` (`^1.1.14`), `@radix-ui/react-slot` (`^1.2.3`), `cmdk` (`^1.1.1`), `sonner` (`^2.0.0`), `next-themes` (`^0.4.6`) | Accessible primitives (`Dialog`, `Tabs`, `Command`, `Tooltip`, `Card`, `Badge`, `Accordion`, `Collapsible`, `Breadcrumb`, `ScrollArea`), `⌘K` palette, toasts, and theme switching |
| **Icons, Fonts & Styling Utils** | `lucide-react` (`^0.544.0`), `geist` (`^1.3.1`), `next/font/google` (`Inter`, `Plus Jakarta Sans`, `JetBrains Mono`), `class-variance-authority` (`^0.7.1`), `clsx` (`^2.1.1`), `tailwind-merge` (`^3.3.0`), `cn` (`^0.5.2`) | UI icons + custom `DevOpsBrandIcons` monochrome SVGs, font loading, and variant utilities |
| **3D Graphics, Shaders & Motion** | `three` (`^0.180.0`), `@types/three` (`^0.180.0`), `@react-three/fiber` (`^9.7.0`), `@react-three/drei` (`^10.7.0`), `@react-three/postprocessing` (`^3.2.0`), `postprocessing` (`^6.38.0`), `maath` (`^0.10.8`), `motion` (`^12.23.0`), `lenis` (`^1.3.17`) | Custom GLSL Liquid Chromatic Carousels, 3D `KubeOrb`, cluster & infinity scenes, latency globe, scroll-scrubbing, and smooth scrolling |
| **Blog & Markdown Pipeline** | `gray-matter` (`^4.0.3`), `unified` (`^11.0.5`), `remark-parse` (`^11.0.0`), `remark-gfm` (`^4.0.1`), `remark-rehype` (`^11.1.2`), `rehype-pretty-code` (`^0.14.1`), `rehype-stringify` (`^10.0.1`), `shiki` (`^3.4.0`) | Markdown frontmatter parsing, GFM rendering, TOC extraction, and syntax-highlighted code blocks |
| **Export, Email & Validation** | `html-to-image` (`^1.11.13`), `qrcode.react` (`^4.2.0`), `resend` (`^6.0.0`), `zod` (`^4.0.0`) | `3×` PNG digital card export, vector QR codes, contact email delivery API, and schema validation |
| **Linting & Tooling** | `eslint` (`^9.26.0`), `eslint-config-next` (`^15.5.10`), `@eslint/eslintrc` (`^3.3.1`) | Code quality checks and Next.js build verification |

---

## Routes & Endpoints

| Route | Kind | Description |
|---|---|---|
| `/` | Static | Main interactive portfolio landing page |
| `/about` | Static | Engineering biography, education, certifications, and stack |
| `/projects` | Static | Expanded infrastructure projects and interactive topology cards |
| `/blog` | Static | Technical articles explorer with search and tag filtering |
| `/blog/[slug]` | SSG | Article view (`argocd`, `sealed-secret`) with interactive simulators |
| `/card` | Static | Shareable standalone 3D Digital Business Card view |
| `/contact` | Static | Contact form (`DeploymentForm`), 3D latency globe, and business card |
| `/api/cli` | Dynamic | `GET` ANSI terminal resume (`curl` / `wget`) or plain text in browsers |
| `/llms.txt` | Dynamic | `GET` structured Markdown context for LLMs and agents |
| `/api/contact` | Dynamic | `POST` contact webhook handler backed by Zod + Resend |
| `/api/wallet/apple` | Dynamic | `GET` Apple Wallet (`.pkpass`) credential check / `501` fallback endpoint |
| `/api/wallet/google` | Dynamic | `GET` Google Wallet pass issuer check / `501` fallback endpoint |
| `/robots.txt`, `/sitemap.xml`, `/opengraph-image` | Metadata | SEO indexing and dynamically generated OpenGraph card |

---

## Project Structure

```text
mgghatory-portfolio/
├── app/
│   ├── api/
│   │   ├── cli/route.ts              # ANSI / plain-text CLI resume endpoint
│   │   ├── contact/route.ts          # Zod-validated Resend contact endpoint
│   │   └── wallet/{apple,google}/    # Digital wallet pass endpoints
│   ├── blog/                         # Blog index & dynamic SSG [slug] pages
│   ├── {about,card,contact,projects}/# Dedicated App Router pages
│   ├── llms.txt/route.ts             # Machine-readable portfolio & blog summary
│   ├── globals.css                   # Tailwind v4 tokens, Liquid Glass & marquee CSS
│   ├── layout.tsx                    # Metadata, fonts, providers, Navbar & SplashIntro
│   └── page.tsx                      # Homepage section composition
├── components/
│   ├── ai-elements/                  # Terminal, CodeBlock, FileTree, Task components
│   ├── blog/                         # ArgoCD drift simulator, Sealed Secrets visualizer, TOC
│   ├── business-card/                # 3D animated card, QR pass, PNG/vCard export
│   ├── icons/DevOpsBrandIcons.tsx    # 18 monochrome DevOps & CNCF SVG brand marks
│   ├── sections/                     # Hero, Manifesto, RotaryDial, StackMarquee, LiveOpsReel, etc.
│   ├── three/                        # LiquidGlassCarousel, KubeOrb, Cluster & Globe WebGL scenes
│   └── ui/                           # shadcn/ui primitives + liquid-glass & liquid-metal-button
├── content/                          # Technical Markdown articles (argocd.md, sealed-secret.md)
├── data/
│   ├── architectures.ts              # Typed graph data for interactive system topologies
│   └── portfolio.ts                  # Profile, skills, projects, experience & certifications
├── lib/
│   ├── blog.ts                       # unified/remark/rehype/shiki Markdown pipeline
│   └── utils.ts                      # Tailwind class merge helper (`cn`)
├── public/                           # Static images, audio intro & SVG favicon
├── components.json                   # shadcn/ui New York configuration
└── package.json                      # Scripts & dependencies
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20` and **npm**

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure optional environment variables
cp .env.example .env.local

# 3. Start the Turbopack development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server with Turbopack (`next dev --turbopack`) |
| `npm run typecheck` | Run strict TypeScript typechecking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint via Next.js (`next lint`) |
| `npm run build` | Build production bundle (`next build`) |
| `npm run start` | Serve production build (`next start`) |
| `npm run new-post` | Scaffold a new blog post (`scripts/create-post.js`) |
| `npm run add-post` | Add article helper (`scripts/add-article.js`) |
| `npm run sync-posts` | Sync blog posts metadata (`scripts/sync-posts.js`) |

---

## Environment Variables

Copy `.env.example` to `.env.local` for local testing. When `RESEND_API_KEY` is omitted, the contact form runs cleanly in simulated delivery mode.

```env
# Contact Email Delivery (Resend)
RESEND_API_KEY=
CONTACT_TO_EMAIL=mgghatory@gmail.com
CONTACT_FROM_EMAIL=Portfolio <onboarding@resend.dev>

# Optional Apple Wallet (.pkpass)
APPLE_PASS_CERT=
APPLE_PASS_KEY=
APPLE_PASS_TEAM_ID=
APPLE_PASS_TYPE_ID=

# Optional Google Wallet
GOOGLE_WALLET_ISSUER_ID=
GOOGLE_WALLET_SA_KEY=
```

---

## Quick Terminal Preview

```bash
curl https://mgghatory.vercel.app/api/cli
```

---

## Deployment

Designed for zero-config deployment on **Vercel** (`next build` outputs static routes alongside serverless `/api/*` and `/llms.txt` handlers).

---

## Author

**Muhammad Gamal** — DevOps & Cloud Infrastructure Engineer (`eg-central-1`, Giza, Egypt)
- Portfolio: [https://mgghatory.vercel.app](https://mgghatory.vercel.app)
- GitHub: [https://github.com/mujemi26](https://github.com/mujemi26)
- LinkedIn: [https://linkedin.com/in/mgghatory](https://linkedin.com/in/mgghatory)
- Email: `mgghatory@gmail.com`
