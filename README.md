# Artistic Overlay Galleriq

> A dark, cinematic gallery where student artists submit, showcase, and get celebrated — part exhibition hall, part creative challenge board, all wrapped in a moody red-on-black canvas.

Built for the **LGS JTI Art Submissions** program, Galleriq gives young artists a home for their work: upload a piece (hand-drawn or AI-assisted), take on weekly creative challenges, chase achievements, and browse a curated wall of inspiration. Think of it as a well-lit gallery that never closes.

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
- **Inspiration wall** — a carousel of standout pieces from the student body.
- **Learn AI Art** — tutorials, videos, and tool round-ups for artists leveling up.
- **Achievements & stats** — locally-tracked progress so every upload feels like a win.
- **Back-to-top button** — a small quality-of-life touch that keeps the long gallery pages breezy to navigate.
- **Fully responsive** — from a phone in the hallway to a projector in the art room.

## Built with

- **Vite** + **React 18** + **TypeScript** — fast dev, typed safety
- **Tailwind CSS** + **shadcn/ui** (Radix primitives) — the design system
- **Framer Motion** — the smooth entrances and micro-interactions
- **React Router** — client-side routing
- **TanStack Query** + **Axios** — data fetching against the submissions API
- **Embla Carousel**, **Lucide icons**, **Sonner** toasts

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

---

## Project structure

```
src/
├─ pages/            # Index (home), Upload, Check, ApiTest, NotFound
├─ components/
│  ├─ ui/            # shadcn/ui primitives
│  └─ ScrollToTop.tsx
├─ lib/              # api client, achievement storage, A/B harness, utils
├─ types/            # shared API types
├─ hooks/            # custom React hooks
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
