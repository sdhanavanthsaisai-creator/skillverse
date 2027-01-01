# SkillVerse

**Stop watching courses. Start playing your way to your career.**

SkillVerse is an AI-powered, gamified learning platform. Students describe their current skills
and career ambition. The platform maps the missing skills, turns them into missions, and drops
the student into an interactive 3D voxel world where they learn by writing real code.

> Repository: <https://github.com/sdhanavanthsaisai-creator/skillverse>

---

## What is in this repository

This is the foundation sprint: a working monorepo with the full frontend, the 3D game module,
the API layer and the database schema. The application builds and runs. AI features activate when
a Gemini API key is present; the rest works without one.

| Area                | Route                                                      | Status                                                                           |
| ------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Landing page        | `/`                                                        | Animated 3D voxel hero, features, how it works, skill showcase, footer           |
| Auth                | `/login`, `/signup`, `/forgot-password`, `/reset-password` | Supabase Auth UI with Google button, loading, error and success states           |
| Onboarding          | `/onboarding`                                              | Six validated steps, animated transitions, searchable skill picker               |
| AI Career Assistant | `/assistant`                                               | Streaming SSE chat, skill cards, career analysis, citations (with grounding)     |
| Dashboard           | `/dashboard`                                               | Level, XP, streak, readiness, learning path, next mission, chart, achievements   |
| Skill Roadmap       | `/roadmap`                                                 | Interactive node graph with prerequisites and mission inspector                  |
| 3D Game World       | `/world`                                                   | Playable voxel world: WASD, mouse camera, NPCs, mission beacons, HUD, pause menu |
| NPC dialogue        | in `/world`                                                | Interaction prompt, typewriter dialogue, accept mission                          |
| Coding missions     | `/missions`, `/missions/[missionId]`                       | Brief, Monaco editor, console, tests, AI hints, Run / Submit / Reset             |
| Profile             | `/profile`                                                 | XP, badges, demonstrated skills, worlds, projects, history, reset                |

### Honest notes about runtimes and AI

- **JavaScript** challenges run for real in a sandboxed Web Worker (5 second timeout, no DOM).
- **Python, Java, C and C++** are selectable learning paths, but their execution runtimes are
  **not connected** in this build. The UI says so and never pretends code ran. See
  [docs/API_CONTRACT.md](docs/API_CONTRACT.md) for the runner contract.
- **AI answers, hints, roadmaps and worlds** come from the server-side Gemini routes. Without
  `GEMINI_API_KEY`, the assistant and hints return a clear error, and the roadmap shows a labelled
  starter curriculum built from the static skill catalog. Nothing fakes an AI response.
- **Source citations** appear when the server enables Google Search grounding
  (`GEMINI_GROUNDING=true`). This may consume Gemini quota.
- **Player progress** is saved in the browser (Zustand persist) for guests. Onboarding syncs the
  profile to Supabase when Supabase is configured and a user is signed in.

---

## Tech stack

- Next.js 15 (App Router) · React 19 · TypeScript 5 (strict)
- Tailwind CSS 3 with a custom dark design system (no paid UI kits)
- Three.js · React Three Fiber · Drei
- Zustand (state) · Framer Motion (animation) · Lucide icons · Recharts (charts)
- Monaco Editor (lazy loaded on mission pages only)
- Supabase (`@supabase/supabase-js`, `@supabase/ssr`) for auth and database
- Gemini API over REST, server-side only
- Zod (game spec validation), ESLint 9, Prettier

All dependencies are free or open source. Nothing requires a paid plan.

---

## Repository structure

```text
skillverse/
├─ apps/
│  └─ web/                     Next.js application
│     ├─ app/                  Routes (pages, layouts, API route handlers)
│     ├─ components/           Reusable UI, layout, providers, error boundary
│     ├─ features/             Feature modules: landing, auth, onboarding, assistant, dashboard,
│     │                        roadmap, game, missions, profile
│     ├─ hooks/                useAuth, media query, reduced motion
│     ├─ lib/                  Supabase clients, Gemini client, HTTP helpers, world helpers
│     ├─ services/             API service layer (auth, ai, roadmap, game, player, runner)
│     ├─ stores/               Zustand stores (player, game, mission, ui)
│     ├─ types/                API types
│     └─ workers/              JavaScript code runner Web Worker
├─ packages/
│  ├─ shared/                  Shared types, skill/career/achievement catalog, roadmap + level logic
│  ├─ game-schema/             Zod game specification + built-in worlds and missions
│  └─ game-engine/             Pure voxel terrain, movement/collision and interaction logic
├─ supabase/
│  ├─ migrations/0001_init.sql Schema, indexes and row level security
│  └─ seed.sql                 Skill and career reference data
├─ docs/
│  ├─ ARCHITECTURE.md
│  ├─ API_CONTRACT.md
│  └─ DATABASE_SCHEMA.md
├─ .env.example                Environment variable template
├─ CONTRIBUTING.md             Team collaboration guide
└─ README.md
```

---

## Prerequisites

- Node.js 20 or newer (tested on Node 26)
- npm 10 or newer (npm workspaces)
- Optional: a Supabase project (free tier) for authentication
- Optional: a Gemini API key from Google AI Studio (free tier available)

---

## Getting started

```bash
# 1. Clone and enter the repository
git clone https://github.com/sdhanavanthsaisai-creator/skillverse.git
cd skillverse

# 2. Install all workspace dependencies
npm install

# 3. Create your local env file
cp .env.example apps/web/.env.local

# 4. Start the dev server
npm run dev
```

Open <http://localhost:3000>.

To try the full flow without any keys: open `/onboarding`, finish the six steps, then explore
`/dashboard`, `/roadmap`, `/world` and `/missions`. JavaScript missions run offline in the browser.

### Scripts

| Command                | What it does                                        |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Start Next.js dev server on port 3000               |
| `npm run build`        | Production build (must pass before every push)      |
| `npm run start`        | Serve the production build                          |
| `npm run lint`         | ESLint (Next.js core web vitals + TypeScript rules) |
| `npm run typecheck`    | TypeScript check without emitting files             |
| `npm run format`       | Format the repo with Prettier                       |
| `npm run format:check` | Verify formatting in CI                             |

---

## Environment variables

Copy `.env.example` to `apps/web/.env.local`. Never commit real values.

| Variable                        | Scope       | Required    | Purpose                                                              |
| ------------------------------- | ----------- | ----------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`           | public      | Recommended | Base URL for metadata and auth redirects (`http://localhost:3000`)   |
| `NEXT_PUBLIC_SUPABASE_URL`      | public      | For auth    | Supabase project URL                                                 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public      | For auth    | Supabase anon (public) key                                           |
| `SUPABASE_SERVICE_ROLE_KEY`     | server only | No          | Reserved for scripts. Never imported by browser code                 |
| `GEMINI_API_KEY`                | server only | For AI      | Gemini key used by `/api/ai/*`, `/api/roadmap`, `/api/game/generate` |
| `GEMINI_MODEL`                  | server only | No          | Default `gemini-3.8-flash`; override if Google renames the model     |
| `GEMINI_GROUNDING`              | server only | No          | `true` enables Google Search grounding for citations (may use quota) |

### Supabase setup (optional)

1. Create a free project at <https://supabase.com>.
2. Open **Project Settings → API** and copy the project URL and anon key into `apps/web/.env.local`.
3. In **SQL Editor**, run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`.
4. In **Authentication → Providers**, enable **Google** if you want the Google button to work.
   Add `<NEXT_PUBLIC_APP_URL>/auth/callback` to the redirect URLs.
5. Restart `npm run dev`.

Without these values the auth screens show a clear "Supabase is not configured" notice.

### Gemini setup (optional)

1. Get a free API key at <https://aistudio.google.com/apikey>.
2. Add `GEMINI_API_KEY=...` to `apps/web/.env.local`.
3. Restart the dev server. Check `GET /api/health` to confirm `services.gemini` is `true`.

---

## Playable content

**Built-in worlds** (validated by `packages/game-schema`):

| World              | Missions                                                         | Skills proven                                            |
| ------------------ | ---------------------------------------------------------------- | -------------------------------------------------------- |
| JavaScript Foundry | Light the Beacon, Open the Logic Gate, Charge the Shard Vault    | `js-basics`, `js-functions`, `js-arrays`                 |
| DSA Citadel        | The Two Sum Gate, The Palindrome Bridge, The Binary Search Vault | `dsa-arrays-hashing`, `dsa-strings`, `dsa-binary-search` |

**Game controls (desktop):** `WASD` move · mouse look (click the world to capture the mouse) ·
`Shift` sprint · `Space` jump · `E` talk / use mission beacon · `Esc` pause.

**Mobile and touch devices** get a graceful mission-list fallback instead of the 3D canvas.

**AI World Forge** on `/missions` generates a new validated world spec (2 JavaScript missions)
from a prompt. It requires `GEMINI_API_KEY`.

---

## Testing

```bash
npm run test          # Vitest unit tests (level math, roadmap, voxel engine, world schema)
npm run test:e2e      # Playwright browser tests against http://localhost:3000
npm run test:e2e:ui   # Playwright interactive mode (optional)
```

Playwright needs its browser once: `npx playwright install chromium`. It starts the dev server
itself, or reuses one already running on port 3000. The API test collection is in
`tests/api/bruno` (open it with Bruno).

---

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API contract](docs/API_CONTRACT.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [Team plan and four-day schedule](docs/TEAM_PLAN.md)
- [QA plan and release checklist](docs/QA_PLAN.md)
- [Contributing guide](CONTRIBUTING.md)

---

## Troubleshooting

| Problem                                         | Fix                                                                                            |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| "Supabase is not configured" notice             | Add the two `NEXT_PUBLIC_SUPABASE_*` values to `apps/web/.env.local` and restart               |
| AI routes return `AI_NOT_CONFIGURED`            | Add `GEMINI_API_KEY` to `apps/web/.env.local` and restart                                      |
| Gemini returns a model error                    | Set `GEMINI_MODEL` to a model your key can use (see Google AI Studio)                          |
| 3D world shows the mission list instead         | You are on a narrow or touch-only screen; open `/world` on a desktop with a keyboard and mouse |
| Monaco editor stays on "Loading code editor..." | The editor loads from a CDN; check your network connection                                     |
| Port 3000 is busy                               | Run `npm run dev -- --port 3001` from `apps/web` and update `NEXT_PUBLIC_APP_URL`              |

---

© SkillVerse. Built for learners who build.
