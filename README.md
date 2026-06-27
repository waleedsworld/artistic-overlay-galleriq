<div align="center">

# Artistic Overlay Galleriq

**A dark, cinematic gallery where student artists submit, showcase, and get celebrated — part exhibition hall, part creative challenge board, all wrapped in a moody red-on-black canvas.**

[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn/ui-Radix-000000?logo=radixui&logoColor=white)](https://ui.shadcn.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-10-0055FF?logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![License](https://img.shields.io/badge/license-Community-e11d48)](#license)

![Galleriq in action](assets/demo.gif)

<sub>Swap `assets/demo.gif` for a short screen capture of the gallery once you record one.</sub>

</div>

---

Built for the **LGS JTI Art Submissions** program, Galleriq gives young artists a home for their work: upload a piece (hand-drawn or AI-assisted), take on weekly creative challenges, chase achievements, and browse a curated wall of inspiration. Think of it as a well-lit gallery that never closes.

## Table of contents

- [Screenshots](#screenshots)
- [What's inside](#whats-inside)
- [Built with](#built-with)
- [Getting started](#getting-started)
- [Usage](#usage)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [A note on the backend](#a-note-on-the-backend)
- [License](#license)

---

## Demo

A quick walkthrough of the gallery — hero, Current Challenge board, Featured Prompt, submissions wall, and the Inspiration carousel — all in one scroll:

![Galleriq walkthrough](assets/demo.gif)

<p align="center">
  <img src="assets/home-hero.png" alt="Galleriq home page" width="820">
</p>

---

## Screenshots

| Home (desktop) | Home (mobile) |
| :---: | :---: |
| ![Home page](docs/media/home-desktop.png) | ![Home on mobile](docs/media/home-mobile.png) |

| Submit artwork | Check a submission |
| :---: | :---: |
| ![Upload page](docs/media/upload-desktop.png) | ![Check page](docs/media/check-desktop.png) |

---

## What's inside

- **Hero + submission flow** — big, friendly calls to action for uploading art or firing up the AI generator.
- **Current Challenge board** — rotating creative prompts (Prompt Engineering, Style Fusion, Weekly Theme) with difficulty tiers and points.
- **Featured Prompt** — a spotlight brief with tips to spark ideas.
- **Student Submissions gallery** — filter by All / AI / Hand Drawn / Compare, powered by a live image-processing API.
- **Inspiration wall** — an Embla-driven carousel of standout pieces from the student body.
- **Learn AI Art** — tutorials, videos, and tool round-ups for artists leveling up.
- **Achievements & stats** — locally-tracked progress so every upload feels like a win.
- **Back-to-top button** — a small quality-of-life touch that keeps the long gallery pages breezy to navigate.
- **Fully responsive** — from a phone in the hallway to a projector in the art room.

## Built with

| Layer | Tooling |
| :--- | :--- |
| Framework | **Vite** + **React 18** + **TypeScript** — fast dev, typed safety |
| Design system | **Tailwind CSS** + **shadcn/ui** (Radix primitives) |
| Motion | **Framer Motion** — smooth entrances and micro-interactions |
| Routing | **React Router** — client-side navigation |
| Data | **TanStack Query** + **Axios** — fetching against the submissions API |
| Extras | **Embla Carousel**, **Lucide icons**, **Sonner** toasts, **Zod** validation |

---

## Getting started

### Prerequisites

You only need two things:

- **Node.js 18 or newer** — grab it from [nodejs.org](https://nodejs.org) (or via [nvm](https://github.com/nvm-sh/nvm))
- **npm** — comes bundled with Node

Check you're good to go:

```sh
node -v   # should print v18.x or higher
npm -v
```

### Install & run

```sh
# 1. Clone the repo
git clone https://github.com/waleedsworld/artistic-overlay-galleriq.git
cd artistic-overlay-galleriq

# 2. Install dependencies
npm install

# 3. Start the dev server (hot-reloading, instant preview)
npm run dev
```

Vite will print a local URL (usually `http://localhost:8080`). Open it and you're in the gallery.

### Build for production

```sh
npm run build     # outputs an optimized bundle to dist/
npm run preview   # serve the built bundle locally to sanity-check it
```

### Lint

```sh
npm run lint
```

### Scripts at a glance

| Script | What it does |
| :--- | :--- |
| `npm run dev` | Start the Vite dev server with hot-module reload |
| `npm run build` | Produce an optimized production bundle in `dist/` |
| `npm run build:dev` | Build with development-mode settings (source maps, unminified) |
| `npm run preview` | Serve the built bundle locally to verify it |
| `npm run lint` | Run ESLint across the project |

---

## Usage

Galleriq is organized around a handful of focused routes:

| Route | Page | Purpose |
| :--- | :--- | :--- |
| `/` | **Index** | The gallery home — hero, challenges, featured prompt, submissions, inspiration, and learning resources. |
| `/upload` | **Upload** | Submit a new piece: enter artist details, tag it AI or hand-drawn, and send it to the processing API. |
| `/check` | **Check** | Look up a submission and review its marking status. |
| `/api-test` | **ApiTest** | A developer sandbox for exercising the image-processing endpoints directly. |
| `*` | **NotFound** | Friendly 404 for anything off the map. |

**Submitting a piece.** From the home hero or the Upload route, fill in the artist name, grade, and title, choose whether the work is hand-drawn or AI-assisted (AI entries can note the generator and prompt used), attach the image, and submit. Every successful upload nudges your locally-tracked achievements and stats forward.

**Browsing.** The submissions gallery lets you filter by All, AI, Hand Drawn, or Compare, while the inspiration carousel highlights standout work. Long pages get a back-to-top button so navigation never drags.

---

## Architecture

```mermaid
flowchart TD
    U[Visitor] --> R[React Router]
    R -->|/| Index[Index page]
    R -->|/upload| Upload[Upload page]
    R -->|/check| Check[Check page]
    R -->|/api-test| ApiTest[ApiTest page]
    Index & Upload & Check & ApiTest --> UI[shadcn/ui + Tailwind + Framer Motion]
    Upload & Check & ApiTest --> Q[TanStack Query]
    Q --> AX[Axios client - src/lib/api.ts]
    AX -->|HTTPS| API[(Image-processing API)]
    Index --> ACH[Achievement storage - localStorage]
```

The UI layer is entirely client-side: React Router hands each URL to a page, pages compose shadcn/ui primitives styled with Tailwind design tokens and animated with Framer Motion. Anything that needs remote data goes through a single typed Axios client (`src/lib/api.ts`), orchestrated by TanStack Query for caching and request state. Achievements and stats live in the browser via a small `localStorage`-backed module, so the celebratory bits work even without a network round-trip.

## Project structure

```
src/
├─ pages/            # Index (home), Upload, Check, ApiTest, NotFound
├─ components/
│  ├─ ui/            # shadcn/ui primitives
│  └─ ScrollToTop.tsx
├─ lib/              # api client, achievement storage, A/B harness, utils
├─ types/            # shared API types
├─ hooks/            # custom React hooks (use-mobile, use-toast)
├─ index.css         # design tokens + global styles
└─ App.tsx           # routes
```

## Experiments (A/B testing)

A tiny, dependency-free A/B harness lives in `src/lib/ab-testing.ts`. It assigns
each visitor a stable anonymous id, buckets them deterministically into weighted
variants (so a visitor always sees the same variant), and emits exposure and
conversion events. Events flow to any registered sink and are mirrored to
`window.dataLayer` for a real analytics integration; in development they are also
logged to the console.

Define experiments in `src/lib/experiments.ts` and consume them with the
`useExperiment` hook:

```tsx
const heroCta = useExperiment(heroCtaExperiment);

<Button onClick={() => heroCta.track("submit_cta_click")}>
  {heroCta.value?.label ?? "Submit Your Artwork"}
</Button>
```

Force a variant for QA or screenshots with a URL override, e.g.
`?ab_hero_cta=action`.

## A note on the backend

Submissions and image checks talk to an external image-processing API
(`https://imageprocessing.applytocollege.pk`). The gallery UI runs fine on its
own — the hero, challenges, and inspiration wall are all client-side — but the
live submissions feed and upload flow expect that service to be reachable.

---

## Live demo

Live demo — deploying soon.

## License

Released for the LGS JTI art community. Be kind, credit the artists, and make something beautiful.
