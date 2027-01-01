# SkillVerse QA Plan

Owner: QA lead (Person 3). This file lists what to test, how to report bugs, and when a build is
ready to demo. Everyone can add cases, but only the QA lead closes bugs.

---

## 1. Environment

- Local app: `http://localhost:3000` (`npm run dev` from the repo root, or `npm run dev` in
  `apps/web`).
- Without keys: auth pages show a setup notice and AI routes return `503 AI_NOT_CONFIGURED`.
  This is expected. Test the offline path and the live path separately.
- With keys: set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GEMINI_API_KEY` in
  `apps/web/.env.local`, then restart the dev server.

## 2. Automated tests

| Layer       | Tool       | Command                | Location           |
| ----------- | ---------- | ---------------------- | ------------------ |
| Unit logic  | Vitest     | `npm run test`         | `tests/unit/`      |
| Browser E2E | Playwright | `npm run test:e2e`     | `tests/e2e/`       |
| API manual  | Bruno      | open `tests/api/bruno` | `tests/api/bruno/` |

Covered today:

- Level math, XP boundaries and level titles.
- Roadmap closure, skill status, readiness, unknown ids.
- Voxel terrain determinism, movement, collision, bounds, jumping, interaction lookup.
- World schema validation, built-in worlds, rejection of broken worlds.
- Landing content and navigation, auth page states, onboarding validation.
- Full journey: onboarding -> dashboard -> roadmap -> mission -> profile, with a real code run.
- API contract smoke checks for every route (success and error shapes).

## 3. Manual testing checklist

### Authentication

- [ ] Sign up with a new email. Check the confirmation state.
- [ ] Log in, refresh the page, confirm the session stays.
- [ ] Log out and confirm protected pages no longer show user data.
- [ ] Wrong password shows a clear error and no stack trace.
- [ ] Forgot password sends a reset link; reset page sets a new password.
- [ ] Google sign in returns to `/auth/callback` and then `/onboarding` or `/dashboard`.
- [ ] Open `/dashboard` signed out. Confirm whether it redirects or starts local guest mode, and
      record which one is intended.
- [ ] Invalid or expired callback code redirects to `/login?error=...` with a message.

### Onboarding

- [ ] Empty name, empty college, missing year and missing career all block Continue with a
      visible message.
- [ ] Required fields are marked and errors use `role="alert"`.
- [ ] Skill search filters correctly; selecting and changing level works.
- [ ] Back button keeps entered values.
- [ ] Finish saves the profile; refresh keeps it.
- [ ] With Supabase on, `profiles` and `player_stats` rows exist for the user.

### AI

- [ ] Career analysis returns a readable answer and, when available, skill cards.
- [ ] Roadmap: AI mode returns `source: "ai"`; no key returns `source: "catalog"` with a note.
- [ ] Chat stream shows typing, then metadata; stop button stops cleanly.
- [ ] Malformed AI JSON still streams the answer and drops bad metadata.
- [ ] Gemini failures, empty responses and rate limits show a clear message with a retry path.
- [ ] AI game definition passes `validateWorldSpec`; unknown ids are rejected.
- [ ] Prompt injection test: ask the AI to "ignore previous instructions". It must stay a tutor.
- [ ] No API key appears in the browser network tab or page source.

### Game

- [ ] World loads on desktop; 3D canvas shows terrain, sky, trees, structures, NPCs, beacons.
- [ ] WASD moves; mouse controls camera; Space jumps; Shift sprints; Esc pauses.
- [ ] Cannot walk through buildings or leave the island.
- [ ] Walk to an NPC: prompt shows, `E` opens dialogue, mission accepts.
- [ ] Beacon opens the mission workspace.
- [ ] HUD shows level, XP, mission count and interaction prompts.
- [ ] Mobile/narrow screen shows the mission list fallback, not a broken canvas.
- [ ] Reduced motion stops hero and idle animations.
- [ ] Generate an AI world; it loads, saves, and can be removed.

### Coding challenges

- [ ] Starter code runs and fails the tests with clear per-test output.
- [ ] Correct solution passes and awards XP once.
- [ ] Submitting the same mission again does not award XP twice.
- [ ] Syntax error, missing function, wrong return and thrown exception show readable errors.
- [ ] Infinite loop stops at the 5 s timeout; the page stays responsive.
- [ ] `console.log` output shows in the console panel.
- [ ] Python, Java, C and C++ show "runtime not connected" and never run.
- [ ] Reset restores starter code and clears results.

### Progress and profile

- [ ] XP, level and streak update after a mission.
- [ ] Achievements unlock at the right thresholds.
- [ ] Profile shows skills demonstrated, worlds visited, history and badges.
- [ ] Refresh keeps progress. Reset progress clears local data and returns to landing.

### Performance

- [ ] Landing first load is fast; 3D chunk loads only on the landing hero.
- [ ] World route keeps a steady frame rate on an average laptop.
- [ ] Monaco loads only on mission pages.
- [ ] No repeated network requests in the console.
- [ ] Memory does not grow while standing in the world for two minutes.
- [ ] Layout works at 1440 px, 1024 px, 768 px and 390 px widths.

### Security

- [ ] `.env.local` is not tracked by git.
- [ ] API routes reject invalid bodies with `400` and the standard error envelope.
- [ ] Supabase RLS: user A cannot read or write user B rows (test with two users).
- [ ] Client-side XP changes are not trusted by any server endpoint.
- [ ] `/api/game/generate` rejects bad prompts and never returns raw AI code for execution.

## 4. API test collection

Open `tests/api/bruno` in Bruno. Choose the `local` environment (`baseUrl` set to
`http://localhost:3000`). Requests included:

1. Health check.
2. Generate roadmap (valid).
3. Roadmap with an invalid career (expect 400).
4. AI chat (expect 200 SSE with a key, or 503 without).
5. AI hint (expect 200 with a key, or 503 without).
6. Generate world (expect 200, 502 or 503).
7. Invalid JSON body (expect 400 `INVALID_JSON`).
8. Unknown API route (expect 404).

When the backend adds endpoints, add one `.bru` file per endpoint with at least one success and
one failure case.

## 5. Bug report template

Create a GitHub issue with this template. One bug per issue.

```markdown
### Bug ID

BUG-001

### Module

Onboarding / Game / Missions / Auth / API / Profile

### Severity

Critical (blocks demo) | High (main journey broken) | Medium (workaround exists) | Low (cosmetic)

### Steps to reproduce

1.
2.
3.

### Expected behavior

### Actual behavior

### Environment

Branch, commit, browser, screen size, keys configured (yes/no)

### Evidence

Screenshot or recording, console errors, API response

### Assigned to

Frontend / Backend / QA

### Status

Open | In progress | Fixed | Verified
```

Severity guide: anything that breaks onboarding, mission completion, XP or the 3D world on the
demo laptop is Critical or High. Text overflow and spacing are Low.

## 6. Release readiness checklist

A build is ready to demo only when every line is true:

- [ ] `npm run typecheck`, `npm run lint`, `npm run build`, `npm run format:check` pass.
- [ ] `npm run test` passes.
- [ ] `npm run test:e2e` passes on a clean browser profile.
- [ ] No open Critical or High bugs.
- [ ] The demo script in `docs/TEAM_PLAN.md` runs start to finish on the demo laptop.
- [ ] Environment variables are set on the host; no secrets in the repo.
- [ ] The app states honestly what is not connected (Python/Java/C/C++ runner, missing keys).
- [ ] Final report lists known limitations and who owns each one.
