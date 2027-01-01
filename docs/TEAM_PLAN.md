# SkillVerse Team Plan

Four days, three people, one product. This document is the single source of truth for who owns
what, which branch to use, and what must be finished each day.

---

## 1. Team and ownership

| Person                   | Role               | Owns (only edit these)                                                                                                                                                                                                                                      |
| ------------------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Person 1 (frontend lead) | Frontend + 3D game | `apps/web/app/**` (except `api/`), `apps/web/components/**`, `apps/web/features/**`, `apps/web/hooks/**`, `apps/web/stores/**`, `apps/web/services/**`, `apps/web/lib/supabase/{client,server,config}.ts`, `apps/web/workers/**`, `packages/game-engine/**` |
| Person 2 (backend lead)  | Backend + AI       | `apps/web/app/api/**`, `apps/web/lib/{gemini,http,env}.ts`, `apps/web/lib/supabase/middleware.ts`, `apps/web/services/player.service.ts`, `apps/web/types/api.ts`, `supabase/**`, `docs/{API_CONTRACT,DATABASE_SCHEMA}.md`                                  |
| Person 3 (QA lead)       | Testing + QA       | `tests/**`, `playwright.config.ts`, `vitest.config.ts`, `docs/QA_PLAN.md`                                                                                                                                                                                   |

Rules that prevent conflicts:

1. Do not edit a file outside your area. Need a change there? Open an issue or ask the owner.
2. Shared files (`package.json`, `README.md`, `docs/ARCHITECTURE.md`) change only by agreement.
   Announce the change in the group chat before you push.
3. Never run `npm install` without telling the others. Lockfile conflicts cost time.
4. Never commit `.env.local`, keys or `node_modules`.

---

## 2. Branches and workflow

```text
main                       stable demo, only fast-forward from develop when the demo works
 └── develop               integration branch
      ├── feature/frontend  Person 1
      ├── feature/backend   Person 2
      └── feature/testing   Person 3
```

- All three feature branches already exist on `origin`, based on `develop`.
- Work on your feature branch in small commits. Rebase on `origin/develop` before pushing.
- Open a pull request from your branch into `develop`. At least one teammate reviews.
- Merge `develop` into `main` only when the full journey works:
  onboarding -> roadmap -> world -> mission solved -> XP on profile.

```bash
# daily start
git checkout feature/<your-branch>
git fetch origin
git rebase origin/develop

# daily end
git add <files>
git commit -m "short imperative message"
git push
```

---

## 3. API contract agreement

`docs/API_CONTRACT.md` is the agreed contract. Both sides code against it, not against guesses.

Current endpoints (already built and tested):

| Endpoint                  | Purpose                                       | Needs Gemini |
| ------------------------- | --------------------------------------------- | ------------ |
| `GET /api/health`         | Status and configuration flags                | No           |
| `POST /api/ai/chat`       | Career mentor chat (SSE: delta, meta, done)   | Yes          |
| `POST /api/ai/hint`       | Mission hint (max 60 words, no full solution) | Yes          |
| `POST /api/roadmap`       | Personalised roadmap, falls back to catalog   | Optional     |
| `POST /api/game/generate` | Validated world spec from a short prompt      | Yes          |

Contract change process:

1. Write the proposed field or endpoint in the group chat and tag the other developer.
2. The backend owner updates `docs/API_CONTRACT.md` and `apps/web/types/api.ts` in one PR.
3. The frontend owner updates the matching service in `apps/web/services/` after the contract PR
   merges. Components never call `fetch('/api/...')` directly.

Rules that never change:

- Error envelope is always `{ "error": { "code": string, "message": string } }`.
- Secrets are server-side only. No key in a `NEXT_PUBLIC_*` variable.
- The frontend never trusts client-provided XP. Today rewards are local-first; server
  verification is a backend task (see section 5).
- Do not claim a language runs until its runner is connected end to end.

Backend endpoints from the full product plan that are **not built yet** live in section 5.

---

## 4. Four-day schedule

Mark a task done only when it is merged into `develop` and checked.

### Day 1 — Foundation

**Frontend (done)**

- [x] Repository, Next.js monorepo, Tailwind, 3D dependencies, shared packages
- [x] Design system and app shell
- [x] Landing page with 3D hero
- [x] Auth pages (signup, login, forgot password, reset password, Google UI)
- [x] Six-step onboarding
- [x] Dashboard skeleton with real data
- [x] Profile page

**Backend (to do)**

- [ ] Create Supabase project, run `supabase/migrations/0001_init.sql` and `supabase/seed.sql`
- [ ] Fill `apps/web/.env.local` (Supabase keys, `GEMINI_API_KEY`)
- [ ] Enable email auth and Google provider; add redirect `http://localhost:3000/auth/callback`
- [ ] Test profile sync after onboarding (profiles + player_stats)
- [ ] Add authenticated profile read/update API (see section 5)

**QA (starter kit done, tests to do)**

- [x] Test plan and checklist (`docs/QA_PLAN.md`)
- [x] Vitest unit tests, Playwright smoke tests, Bruno API collection
- [ ] Run auth tests against the live Supabase project
- [ ] Add bug report issues for every failure

### Day 2 — AI and 3D

**Frontend (done)**

- [x] Voxel world: terrain, trees, structures, lighting, shadows
- [x] Player movement (WASD, sprint, jump), collision, third-person camera
- [x] NPCs, dialogue panel, mission beacons, HUD, pause menu, mobile fallback
- [x] AI chat interface with streaming UI, citations and analysis cards
- [x] Interactive roadmap graph

**Backend (to do)**

- [ ] Career analysis endpoint (`POST /api/career/analyze`)
- [ ] Skill gap assessment endpoint (`POST /api/skills/assess`)
- [ ] Research engine with real sources (`POST /api/research/run`)
- [ ] Roadmap generation endpoint aligned with `POST /api/learning/generate`
- [ ] Rate limiting and input size limits on AI routes

**QA (to do)**

- [ ] API tests for every AI route: valid, invalid, rate-limited, malformed output
- [ ] Onboarding persistence tests against Supabase
- [ ] Game load and movement checks on desktop and average laptop

### Day 3 — Game integration

**Frontend (done)**

- [x] Mission workspace: brief, Monaco editor, console, test results, hints
- [x] Web Worker JavaScript runner with 5 s timeout
- [x] XP, levels, streak, achievements, skill evidence
- [x] AI world generation UI and persistence
- [x] Python/Java/C/C++ shown as "runtime not connected" (honest)

**Backend (to do)**

- [ ] Game spec persistence (`GET /api/game/[id]`)
- [ ] Mission submit endpoint with server-side reward calculation
- [ ] Progress and achievements APIs (`GET /api/progress`, `GET /api/achievements`)
- [ ] Persist mission completions and submissions from the client

**QA (to do)**

- [ ] End-to-end journey test with real Supabase user
- [ ] Coding challenge tests: correct, wrong, syntax error, infinite loop timeout
- [ ] File bug reports with steps, expected, actual, severity

### Day 4 — Final integration

**Everyone**

- [ ] Merge all feature branches into `develop`
- [ ] Fix integration errors
- [ ] Run the complete journey on the demo laptop and a phone
- [ ] Run `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check`, `npm test`,
      `npm run test:e2e`
- [ ] Deploy (Vercel or similar) with environment variables set in the host dashboard
- [ ] Prepare a 3-minute demo script

Demo script (must work live):

1. Sign up, complete onboarding for a target role.
2. Show the AI roadmap and skill gaps.
3. Enter the 3D world, talk to an NPC, accept a mission.
4. Solve a JavaScript challenge, show passing tests and XP.
5. Show the updated profile and achievements.

---

## 5. Backend task list and current coverage

Built today:

- Supabase migration `0001_init.sql`: `skills`, `careers`, `profiles`, `player_stats`,
  `mission_completions`, `achievements`, `roadmaps`, `chat_threads`, `chat_messages`, `game_specs`,
  `submissions` with RLS policies. Seed data in `supabase/seed.sql`.
- Gemini integration in `apps/web/lib/gemini.ts` (server only, `x-goog-api-key`).
- Routes: `/api/health`, `/api/ai/chat`, `/api/ai/hint`, `/api/roadmap`, `/api/game/generate`.

Still to build (backend owner):

1. Career analysis and skill gap endpoints with structured Zod output.
2. Research engine: a small set of allowed public sources, stored with source name, URL,
   retrieval time, extracted skills. Never label cached data as live. Never scrape private apps.
3. Server-side progress: write mission completions, submissions, XP, achievements and streaks to
   Supabase. Compute XP on the server from the mission definition, not from the request body.
4. Progress read APIs: `GET /api/progress`, `GET /api/achievements`.
5. Game spec storage and read: `GET /api/game/[id]`; `POST /api/game/[id]/submit`.
6. Auth-protected routes and role checks; rate limiting on AI routes.
7. Missing tables from the full plan if they are still needed: `student_skills`, `career_roles`,
   `career_requirements`, `research_sources`, `research_documents`, `learning_paths`,
   `learning_modules`, `game_definitions`, `game_sessions`, `mission_attempts`,
   `student_progress`. Add new migration files; never edit `0001_init.sql` after it is applied.
8. Python runner service (Pyodide on the frontend or an isolated runner) behind the contract in
   `docs/API_CONTRACT.md`. Do not execute untrusted code in the Next.js process.

## 6. QA starter kit

Commands (run from the repo root):

```bash
npm run test          # Vitest unit tests (level math, roadmap logic, voxel engine, schema)
npm run test:e2e      # Playwright tests against http://localhost:3000
npm run test:e2e:ui   # Playwright interactive mode
```

- Playwright starts or reuses the dev server on port 3000. First time only:
  `npx playwright install chromium`.
- Browser tests: `tests/e2e/landing.spec.ts`, `tests/e2e/auth-pages.spec.ts`,
  `tests/e2e/journey.spec.ts`, `tests/e2e/api.spec.ts`.
- API collection: open `tests/api/bruno` in Bruno and select the `local` environment. The same
  requests work in Postman.
- The checklist, bug report template and release gates are in `docs/QA_PLAN.md`.

## 7. Definition of done

A task is done when:

- [ ] It works on the main student journey, not only in isolation.
- [ ] `npm run typecheck`, `npm run lint`, `npm run build` pass.
- [ ] `npm run format:check` passes.
- [ ] New logic has at least one unit or end-to-end check.
- [ ] No secrets in the diff. No silent fake AI data. Unconnected features say so in the UI.
- [ ] API changes are in `docs/API_CONTRACT.md`; database changes are a new migration file.
- [ ] Merged into `develop` through a reviewed pull request.
