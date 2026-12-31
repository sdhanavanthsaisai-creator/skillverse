# SkillVerse Architecture

This document explains how SkillVerse is put together, why the main decisions were made, and
where future work plugs in.

---

## 1. System overview

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                            Browser (apps/web)                                │
│                                                                              │
│  Pages (App Router)                                                          │
│    /  /login /signup /forgot-password /reset-password  (public)              │
│    /onboarding /dashboard /assistant /roadmap /world                         │
│    /missions /missions/[missionId] /profile            (app shell)           │
│                                                                              │
│  Feature modules        Zustand stores            Services (fetch layer)     │
│    landing, auth,         player  (persisted)        ai.service              │
│    onboarding,            game    (runtime)          roadmap.service         │
│    assistant,             mission (drafts)           game.service             │
│    dashboard,             ui      (toasts, nav)       player.service          │
│    roadmap, game,                                    runner.service           │
│    missions, profile                                 auth.service             │
│                                                                              │
│  3D runtime (lazy): three.js + R3F + Drei                                    │
│  Code runner: Web Worker (JavaScript only)                                   │
└───────────────┬───────────────────────────────────────────┬──────────────────┘
                │ JSON / SSE (same origin)                  │ Supabase JS (auth,
                ▼                                           ▼ database over HTTPS)
┌───────────────────────────────────────┐   ┌──────────────────────────────────┐
│      Next.js Route Handlers           │   │            Supabase              │
│  GET  /api/health                     │   │  Auth (email + Google OAuth)     │
│  POST /api/ai/chat        (SSE)       │   │  Postgres + Row Level Security   │
│  POST /api/ai/hint                    │   └──────────────────────────────────┘
│  POST /api/roadmap                    │
│  POST /api/game/generate              │   ┌──────────────────────────────────┐
│  GET  /auth/callback                  │──▶│  Gemini API (generateContent)    │
└───────────────────────────────────────┘   │  key: x-goog-api-key (server)    │
                                            └──────────────────────────────────┘
```

There are **no microservices**. One Next.js app serves pages, API routes and the AI proxy. The
shared packages are source-only workspace packages compiled by Next.js through
`transpilePackages`, so there is no separate build or publish step for them.

---

## 2. Monorepo layout

| Workspace              | Package                   | Responsibility                                                                  |
| ---------------------- | ------------------------- | ------------------------------------------------------------------------------- |
| `apps/web`             | `@skillverse/web`         | Next.js app: UI, API routes, stores, services, worker                           |
| `packages/shared`      | `@skillverse/shared`      | Types, catalogs, level/XP math, roadmap builder, achievements, formatting, `cn` |
| `packages/game-schema` | `@skillverse/game-schema` | Zod `WorldSpec` schema, validation, built-in worlds and missions                |
| `packages/game-engine` | `@skillverse/game-engine` | Pure voxel terrain generation, collision, movement and interaction              |

Dependency direction is strictly one way:

```text
apps/web  ──▶  game-schema  ──▶  shared
   │                               ▲
   └──────────▶  game-engine  ─────┘ (no runtime import; same engine concepts)
```

`packages/*` never import from `apps/web`. `packages/game-engine` has no three.js imports, so the
math can be unit-tested in Node and reused later for a server-side validator.

---

## 3. Frontend structure

```text
apps/web/
├─ app/
│  ├─ (marketing)/            / landing page
│  ├─ (auth)/                 /login /signup /forgot-password /reset-password
│  ├─ (app)/                  Authenticated-looking shell with sidebar + topbar
│  │   ├─ onboarding/  dashboard/  assistant/  roadmap/
│  │   ├─ world/  missions/  missions/[missionId]/  profile/
│  ├─ auth/callback/          OAuth code exchange and redirect
│  ├─ api/                    Route handlers (see API contract)
│  ├─ layout.tsx  globals.css  not-found.tsx  error.tsx  icon.svg
├─ components/
│  ├─ ui/                     Design-system primitives (no business logic)
│  ├─ layout/                 AppShell, Topbar, Sidebar, toaster host
│  ├─ providers/              Hydration, toast, theme-independent providers
│  └─ shared/                 ErrorBoundary, Logo, small helpers
├─ features/<area>/           One folder per page area; screens and sub-components
├─ hooks/                     useAuth, useMediaQuery, usePrefersReducedMotion
├─ lib/                       supabase clients, gemini client, env, http, worlds, icons, avatars
├─ services/                  fetch wrappers; the ONLY place that calls /api/*
├─ stores/                    Zustand stores
├─ types/                     API request/response types
└─ workers/                   js-runner.worker.ts
```

### Rules used across the app

- **Server components by default.** Interactive screens are client components; route `page.tsx`
  files stay thin and only set metadata and wrap the feature view in `ErrorBoundary`.
- **Feature folders.** A page imports one view from `features/`. Shared UI lives in
  `components/ui`.
- **Services own HTTP.** Components never call `fetch('/api/...')` directly.
- **Lazy heavy libraries.** `three` is loaded only where the 3D canvas is rendered (dynamic import
  in the world feature). `@monaco-editor/react` is loaded with `next/dynamic` and `ssr: false`
  only on mission pages. The dashboard chart (Recharts) stays on the dashboard route.
- **Design tokens.** Colors, radii, shadows and fonts come from `tailwind.config.ts`; no paid UI
  kit is used.
- **Accessibility.** Semantic landmarks, labelled controls, visible focus rings, `aria-live` for
  streamed answers and toasts, and `prefers-reduced-motion` support in both CSS and JS.

---

## 4. Data flow: from onboarding to reward

```text
Onboarding (6 steps)
   │  validates each step with a shared Zod schema
   ▼
StudentProfile  ──▶  POST /api/roadmap  ──▶  RoadmapPlan
   │                    (AI or starter)          │
   │                                              ▼
   │                                    /roadmap node graph
   ▼
Player store (Zustand + localStorage)
   │
   ├──▶ /dashboard   level, XP, streak, readiness, next mission
   ├──▶ /assistant   profile summary sent with every chat turn
   ├──▶ /world       active WorldSpec + mission completion state
   └──▶ /profile     badges, skills, worlds, projects, history
```

1. **Onboarding** collects name, avatar, college/degree/year, career goal, known skills, learning
   preferences and salary ambition. A player is created in `usePlayerStore`; a starter roadmap is
   requested from `/api/roadmap`; `onboardingCompleted` is set.
2. **Roadmap** nodes are ordered skills with status (`known`, `available`, `locked`, `done`).
   Node status is derived from prerequisites and completed missions — the plan itself never
   mutates; it is recomputed as progress changes.
3. **Worlds** are `WorldSpec` objects. Built-in worlds come from `@skillverse/game-schema`. An
   AI-generated world is validated on the server and stored in the game store (and persisted).
4. **Missions** are entered from the world beacon/NPC or the mission list. Submitting runs the
   student's JavaScript in the Web Worker. On success, the player store awards XP, updates the
   streak, records the mission, links demonstrated skills and unlocks achievements in one action.
5. **XP and level** use one formula in `packages/shared/src/utils/level.ts`, so every screen shows
   the same numbers. Daily activity updates the streak once per local day.

### State management

| Store           | Persisted                   | Holds                                                                                                                           |
| --------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `player-store`  | Yes (`skillverse-player`)   | profile, xp, streak, lastActiveDay, completedMissions, skillsDemonstrated, achievements, visitedWorlds, roadmap, history, chats |
| `game-store`    | No                          | active world, mode, nearby interactable, active NPC/dialogue, paused                                                            |
| `mission-store` | Yes (`skillverse-missions`) | per-mission code drafts and last run summary (not full test payloads)                                                           |
| `ui-store`      | No                          | toasts, mobile sidebar, hydrated flag                                                                                           |

The player store uses `persist` with `version` and `onRehydrateStorage` to set `hydrated`, so
screens render skeletons until local data is loaded and never cause hydration mismatches.

---

## 5. 3D game module

### Pipeline

```text
WorldSpec (Zod-validated, seeded)
   │
   ├─ generateTerrain(spec)       deterministic height + feature map from seed
   ├─ buildColliders(spec)        walkable bounds and obstacle circles
   └─ render (React Three Fiber)
        ├─ Terrain           voxel blocks as InstancedMesh by color, grass tops on grass
        ├─ Water / sky       fog, hemisphere + directional light, gradient sky
        ├─ Structures        house, tower, campfire, crystal, terminal
        ├─ Npcs              stylized voxel characters with name plates and idle bob
        ├─ MissionBeacons    floating crystal beacons at mission.marker positions
        ├─ Player            capsule/character controller (refs, not state)
        └─ CameraRig         third-person orbit camera, pointer lock or drag look
```

### Movement and interaction

- `packages/game-engine` provides pure helpers: height sampling, collision resolution against
  circular colliders and world bounds, jumping/gravity, sprint, and nearest-interactable lookup.
- `PlayerController` uses `useFrame` to read keyboard state, call `stepPlayer`, write the player
  transform and the camera rig target. React state is only set when the nearest interactable
  changes (entering or leaving an NPC/beacon radius).
- Pressing `E` opens the NPC dialogue overlay (typewriter text, mission state aware: offer,
  in progress, completed) or starts the mission workspace.
- `Esc` or the HUD button opens the pause menu (resume, mission list, exit world).

### Rendering budget

- Voxel terrain uses a single `InstancedMesh` per color group, capped by world size (`44` cells).
- Geometries and materials are created once with `useMemo`; per-frame work only mutates `Object3D`
  transforms, never recreates objects.
- `dpr` is capped at `[1, 1.75]`, shadows are limited to the directional light, and the canvas is
  dynamic-imported with a loading state.
- Worlds are small on purpose (flat radius 15 around spawn) so the play space is readable and
  cheap to render on integrated GPUs.

### Touch and small screens

A touch device or narrow viewport cannot use WASD + pointer lock comfortably. The world feature
detects this (`useMediaQuery`, pointer coarse check) and shows a **mission list fallback** with the
same missions, NPCs and start buttons instead of a broken canvas.

---

## 6. Coding mission runtime

```text
Monaco editor (dynamic, client only)
   │  Run / Submit
   ▼
runner.service.ts  ──postMessage──▶  workers/js-runner.worker.ts
   │  timeout 5s, terminate on timeout       │ new Function on STUDENT code only
   │◀──────────── results, logs ─────────────┘
   ▼
Test results panel ──▶ on all pass: player store reward actions
```

- Only **JavaScript** executes, in a dedicated Web Worker without DOM access.
- The worker uses `new Function` on the **student's own code** (the challenge `entryPoint` is
  checked against a strict identifier pattern). AI or world-spec output is never executed.
- Each test case runs in `try/catch`; values are compared with a structural deep-equal and are
  sanitized with JSON round-tripping before display.
- Timeouts terminate the worker, so an infinite loop cannot freeze the page.
- `console.log` inside student code is captured and shown in the console panel.
- **Python, Java, C and C++ are not executed.** The language selector marks them as runtime not
  connected, and the workspace shows an honest notice instead of a Run result. Adding them needs
  the backend runner described in `docs/API_CONTRACT.md`.

---

## 7. AI integration

- All Gemini traffic goes through `lib/gemini.ts` on the server. The browser never sees the key.
- Requests use the REST `generateContent` endpoint with the `x-goog-api-key` header, a model from
  `GEMINI_MODEL` (default `gemini-3.8-flash`) and a 45 second timeout.
- **Grounding** (Google Search citations) is off by default. `GEMINI_GROUNDING=true` enables the
  `google_search` tool for chat. Sources come from `groundingMetadata.groundingChunks`.
- **Structured output** is requested with `responseMimeType: application/json` where possible,
  then validated again with Zod and business rules (for example: roadmap skill ids must belong to
  the career closure; chat skill ids must exist in `SKILL_MAP`; generated worlds must pass
  `validateWorldSpec`).
- **Prompt safety.** User text, student profiles and code are placed in the `contents` payload
  and labelled as data. System instructions are fixed server-side. Profile text is summarized
  with length limits before it reaches a prompt.
- **Chat SSE.** `/api/ai/chat` returns `text/event-stream` with `delta`, `meta` and `done` events.
  The provider answers once with the full text plus a `<<<SKILLVERSE_META>>>` JSON trailer; the
  route splits the answer from the trailer, compacts the JSON into typed metadata (validated
  catalog skills, optional career analysis) and emits the visible answer in chunks. The client
  reveals chunks with a typewriter effect and attaches the metadata when the stream ends.
  If the stream stops early or fails, the client removes empty placeholders and shows the error
  inline with a retry path.
- **Errors.** Gemini failures map to a small error code set (`AI_NOT_CONFIGURED`,
  `AI_RATE_LIMITED`, `AI_UNREACHABLE`, `AI_EMPTY_RESPONSE`, `AI_REQUEST_FAILED`) with messages
  that tell the user what to do.
- **Roadmap fallback.** If Gemini is not configured or its JSON fails validation, `/api/roadmap`
  returns the deterministic catalog curriculum with `source: 'catalog'` and an explicit note.
  The UI labels it "Starter curriculum", never "AI personalized".
- **World Forge** validates and normalizes AI output on the server: ids are re-slugged with a
  random suffix so they never collide with presets, missions reference the new world id, and
  only validated specs are returned to the client.

---

## 8. Authentication and data

- Supabase Auth with email + password and optional Google OAuth through `@supabase/ssr`.
- Browser client (`lib/supabase/client.ts`) for sign in, sign up, OAuth and password reset.
- Server client (`lib/supabase/server.ts`) for the `/auth/callback` code exchange and cookie
  handling.
- `middleware.ts` refreshes the session cookie for matched routes.
- `hooks/use-auth.ts` exposes `configured`, `user`, `loading`, `signOut`. Auth is additive: every
  feature works locally without signing in.
- Onboarding calls `services/player.service.ts`, which upserts `profiles` and `player_stats` when
  Supabase is configured and a user is signed in. Failures are logged and never block onboarding.
- Row Level Security is enabled on every table; users can only read and write their own rows
  (see `docs/DATABASE_SCHEMA.md`).

---

## 9. Security decisions

| Risk                                   | Control                                                                                |
| -------------------------------------- | -------------------------------------------------------------------------------------- |
| API key exposure                       | Gemini key only read in server modules; no `NEXT_PUBLIC_` prefix                       |
| Prompt injection through profile       | Profile and code are labelled as data; system rules are server-side                    |
| Executing untrusted code on the server | Only student JS runs, in a browser Web Worker; no server code execution                |
| Malicious AI world spec                | Zod schema, bounds, id normalization, JSON-only test inputs                            |
| XSS in AI answers                      | Answers render as text in React (no HTML injection)                                    |
| Unauthorized data access               | Supabase RLS policies per user; anon key only                                          |
| Rate-limit burn                        | Request size and message count limits on every route; single upstream call per request |

---

## 10. Performance decisions

- Route-level code splitting by the App Router; three.js and Monaco load only on their routes.
- Landing page hero uses a light R3F scene (instanced voxel island) that pauses on reduced motion
  or when off-screen.
- Dashboard chart is rendered with `ResponsiveContainer` and is not loaded on other routes.
- Store selectors are narrow so components re-render only for the values they use.
- Game loop avoids React re-renders per frame. Collision math is simple circle checks.

---

## 11. Known limitations and next steps

1. **Cloud progress sync is partial.** Profiles and player stats sync after onboarding. Mission
   completions, achievements and submissions have tables and policies ready, but the automatic
   sync service for them is the next step. Today the browser is the source of truth for progress.
2. **Only JavaScript executes.** Python, Java, C and C++ need an isolated runner service (for
   example a containerised executor) behind the contract in `docs/API_CONTRACT.md`.
3. **Chat streaming is chunked after completion.** The upstream Gemini call is non-streaming;
   the SSE endpoint forwards the answer in chunks. Switching to Gemini's streaming endpoint would
   reduce time-to-first-token.
4. **No server-side session history for chat.** Threads and messages tables exist; the UI keeps
   chat in memory for the current session.
5. **Mission rewards are client-authoritative.** Fine for a learning game; competitive features
   would need server verification of submissions.
6. **3D content is small by design.** Two built-in worlds with three missions each, plus AI
   worlds generated by World Forge.
