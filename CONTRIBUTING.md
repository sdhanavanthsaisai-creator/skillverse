# Contributing to SkillVerse

Thanks for building SkillVerse with us. This guide explains how the team works together so `main`
stays stable and every change is easy to review.

---

## 1. Branching model

| Branch                 | Purpose                                   | Rules                                                      |
| ---------------------- | ----------------------------------------- | ---------------------------------------------------------- |
| `main`                 | Always stable and deployable              | Only updated through reviewed pull requests from `develop` |
| `develop`              | Integration branch for the next milestone | Feature branches merge here first                          |
| `feature/<short-name>` | One feature or fix                        | Branch from `develop`, keep it small and focused           |
| `fix/<short-name>`     | Bug fixes                                 | Branch from `develop` (or `main` for urgent hotfixes)      |

### Workflow

```bash
# 1. Start from the latest integration branch
git checkout develop
git pull origin develop

# 2. Create a focused branch
git checkout -b feature/roadmap-filters

# 3. Work in small commits
git add .
git commit -m "add difficulty filters to the roadmap graph"

# 4. Rebase on the latest develop before pushing
git fetch origin
git rebase origin/develop

# 5. Push and open a pull request into develop
git push -u origin feature/roadmap-filters
```

When a milestone is ready, open a pull request from `develop` into `main`. Never push directly to
`main`. Never force-push shared branches.

---

## 2. Commit messages

- Use the imperative mood: `add mission timer`, not `added` or `adds`.
- Keep the first line under 72 characters.
- Explain _why_ in the body when the change is not obvious.
- One logical change per commit.

Examples:

```text
add mouse camera controls to the 3D world
fix roadmap crash when a skill has no missions
docs: document the chat SSE format
```

---

## 3. Pull request checklist

Before you request a review:

- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes with no errors
- [ ] `npm run build` passes
- [ ] `npm run format:check` passes (or run `npm run format`)
- [ ] The change is focused on one thing
- [ ] No secrets, keys or `.env.local` files are staged
- [ ] New environment variables are added to `.env.example` and documented in `README.md`
- [ ] API changes are reflected in `docs/API_CONTRACT.md`
- [ ] Database changes are new migration files (never edit an applied migration)
- [ ] UI changes were checked on desktop and mobile widths

Reviewers aim to respond within one working day. Address comments with new commits or a clear
reply. At least one approval is required before merging.

---

## 4. Code guidelines

### General

- **TypeScript strict mode.** No `any` unless there is a written reason. Types shared across
  packages belong in `packages/shared` or `packages/game-schema`.
- **Do not create microservices.** The API lives in Next.js route handlers under `apps/web/app/api`.
- **Free dependencies only.** Do not add paid, licensed or closed-source packages. Ask first if a
  new dependency is large or replaces something we already have.
- **No secrets in code.** Server-only values live in `apps/web/.env.local` (never committed) or
  your hosting provider's environment settings. Only `NEXT_PUBLIC_*` variables reach the browser.
- **Never use `eval` or run AI-generated JavaScript.** AI output is data. Validate it with Zod
  (`validateWorldSpec`) before rendering. Student code runs only in the dedicated Web Worker.
- **Never fake AI results.** If a backend AI call fails, show an error or a clearly labelled
  fallback such as "starter curriculum". Do not hardcode pretend AI answers in components.
- **Never claim a runtime works when it does not.** Python, Java, C and C++ execution is not
  connected yet. Keep the "runtime not connected" state honest.

### Frontend (`apps/web`)

- One component per file. Split large screens into feature components under `features/<feature>/`.
- Use the design tokens from `tailwind.config.ts` (`bg`, `surface`, `line`, `ink`, `muted`,
  `primary`, `secondary`, `success`, `warning`, `danger`). Do not hardcode new hex colors that
  duplicate a token.
- Reuse `components/ui/*` (Button, Card, Badge, Input, Field, Progress, Modal, Skeleton, Spinner,
  EmptyState, PageHeader). Add a shared component instead of copying styles.
- Internal links use `next/link` or `ButtonLink`.
- Client components need the `'use client'` directive. Keep them small so server components stay
  the default.
- Never call `fetch` directly in components. Add or use a function in `services/` and call it from
  a hook, store action or event handler.
- Load heavy libraries lazily: three.js only on `/world`, Monaco only on mission pages.
- Respect reduced motion: use `usePrefersReducedMotion` for JS animations. CSS animations are
  disabled globally by `prefers-reduced-motion`.
- Every interactive element needs a visible focus state, an accessible name and keyboard support.
  Do not ship a button that does nothing without marking it as unfinished.
- 3D work:
  - Keep 60 FPS in mind. Use `InstancedMesh` for repeated geometry, reuse geometries/materials,
    avoid per-frame React state, and mutate refs/three.js objects inside `useFrame`.
  - Keep worlds deterministic from `WorldSpec.seed`.
  - Never trust a `WorldSpec` that has not passed `validateWorldSpec`.
  - New structure kinds or schema fields require a matching update in `packages/game-schema` and
    a visual implementation in `features/game/structures.tsx`.

### State management

- `stores/player-store.ts`: persistent player profile, XP, streak, missions, achievements, roadmap.
- `stores/game-store.ts`: active world, pause, dialogue, nearby interactable (not persisted).
- `stores/mission-store.ts`: code drafts and last run results (persisted).
- `stores/ui-store.ts`: toasts, mobile nav, hydration flag.
- Local UI state stays in `useState`. Per-frame game values stay in refs.

### Backend (`apps/web/app/api`)

- Validate every request body with Zod and return the shared error shape
  `{ "error": { "code": "...", "message": "..." } }`.
- Keep Gemini calls in `lib/gemini.ts`. The API key is read from `process.env` on the server only
  and sent in the `x-goog-api-key` header.
- Treat user text and profile values as data inside prompts. Never let profile content change
  system rules.
- Log the technical cause of failures on the server; return short, user-safe messages.

### Shared packages

- `packages/shared`: pure TypeScript. No React, no browser APIs.
- `packages/game-schema`: Zod schemas, inferred types and built-in world specs. Add new schema
  rules with tests in mind and keep built-in presets valid (`worldSchema.parse` at module load).
- `packages/game-engine`: pure math and world generation. No three.js imports. Keep functions
  deterministic and side-effect free (except the documented `stepPlayer` mutation).

---

## 5. Database changes

- Add a new file to `supabase/migrations/` (for example `0002_add_projects.sql`). Never modify a
  migration that has already been applied to a shared database.
- Enable row level security on every new table and write explicit policies.
- Update `docs/DATABASE_SCHEMA.md` and, when reference data changes, `supabase/seed.sql` and the
  matching constants in `packages/shared`.

---

## 6. Documentation

Update docs in the same pull request as the code:

- `README.md`: setup, scripts, routes, environment variables
- `docs/ARCHITECTURE.md`: structural decisions
- `docs/API_CONTRACT.md`: request/response shapes, status codes, SSE events
- `docs/DATABASE_SCHEMA.md`: tables, columns, policies

---

## 7. Reporting bugs and proposing features

Open an issue with:

1. What you expected to happen.
2. What happened instead (steps to reproduce, screenshots for UI issues).
3. Your device, browser and whether the 3D world or auth was involved.
4. Console or terminal output, with secrets removed.

For feature ideas, describe the student problem first, then the proposed solution.

---

## 8. Communication

- Keep discussions in the pull request or issue so decisions are searchable.
- Ask early when a change touches shared types, the game schema, the database or the API contract.
- Be kind and specific in reviews. Critique the code, not the person.
