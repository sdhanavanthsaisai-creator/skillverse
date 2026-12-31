# SkillVerse API Contract

All API routes live under `apps/web/app/api` and run on the Node.js runtime. Shared request and
response types are in `apps/web/types/api.ts`; Zod validation happens in each route.

---

## 1. Conventions

- **Base URL:** the app origin (`http://localhost:3000` in local development).
- **Content type:** `application/json` for requests. Responses are JSON, except chat which is
  Server-Sent Events.
- **Authentication:** none of the API routes require a Supabase session. They are stateless
  proxies and validators. User data lives in Supabase and is protected by RLS.
- **Secrets:** server-side only. The browser never receives `GEMINI_API_KEY`.

### Error envelope

Every non-2xx response uses this shape:

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "messages: Required"
  }
}
```

| Status | Code                  | Meaning                                         |
| ------ | --------------------- | ----------------------------------------------- |
| 400    | `INVALID_JSON`        | Body is not valid JSON                          |
| 400    | `INVALID_REQUEST`     | Zod validation failed; message names the field  |
| 400    | `UNKNOWN_CAREER_GOAL` | `careerGoalId` is not in the catalog            |
| 429    | `AI_RATE_LIMITED`     | Gemini free-tier or project rate limit reached  |
| 502    | `AI_UNREACHABLE`      | Server could not reach the Gemini API           |
| 502    | `AI_EMPTY_RESPONSE`   | Gemini returned no usable text                  |
| 502    | `AI_REQUEST_FAILED`   | Gemini returned an error or unreadable response |
| 502    | `INVALID_WORLD`       | AI world failed JSON or schema validation       |
| 503    | `AI_NOT_CONFIGURED`   | `GEMINI_API_KEY` is missing on the server       |

---

## 2. Endpoints

### `GET /api/health`

Liveness and configuration probe. Never returns secret values.

```json
{
  "status": "ok",
  "services": { "gemini": true, "supabase": false },
  "timestamp": "2026-12-31T12:00:00.000Z"
}
```

---

### `POST /api/ai/chat`

Career mentor chat. Returns a single SSE response.

**Request**

```json
{
  "messages": [{ "role": "user", "content": "What should I learn first for an AI role?" }],
  "profile": { "fullName": "Asha", "careerGoalId": "ai-engineer", "...": "StudentProfile | null" }
}
```

| Field      | Type                                                 | Rules                                                              |
| ---------- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| `messages` | `{ role: 'user' \| 'assistant', content: string }[]` | 1 to 24 items; each 1 to 4000 chars; server uses the last 12 turns |
| `profile`  | `StudentProfile \| null`                             | Optional. Summarized server-side as data for the prompt            |

**Response:** `200`, `Content-Type: text/event-stream; charset=utf-8`

Each event uses standard SSE framing (`event:` line, `data:` line, blank line):

| Event   | Data                 | When                                       |
| ------- | -------------------- | ------------------------------------------ |
| `delta` | `{ "text": string }` | Visible answer chunks (24 characters each) |
| `meta`  | `ChatMeta`           | After the last delta                       |
| `done`  | `{}`                 | Stream complete                            |

```text
event: delta
data: {"text":"Start with Python foundations"}

event: delta
data: {"text":" and one small project per week."}

event: meta
data: {"citations":[],"skills":[{"skillId":"python-basics","name":"Python Foundations","reason":"Core for AI work.","priority":"high"}],"careerAnalysis":{"readiness":20,"summary":"Early stage.","strengths":[],"gaps":["Python"],"nextSteps":["Finish Python Foundations"]}}

event: done
data: {}
```

**`ChatMeta`**

```ts
interface ChatMeta {
  citations: { title: string; uri: string }[]; // Google Search grounding sources (may be empty)
  skills: { skillId: string; name: string; reason: string; priority: 'high' | 'medium' | 'low' }[]; // 0-4, catalog skills only
  careerAnalysis: {
    readiness: number; // 0-100
    summary: string;
    strengths: string[];
    gaps: string[];
    nextSteps: string[];
  } | null; // only for career/gap/readiness questions
}
```

**Server behavior**

- The model receives a fixed system prompt with the skill catalog ids and the profile summary.
- The model writes the visible answer, then `<<<SKILLVERSE_META>>>` and one JSON object.
- The route splits answer and metadata, validates metadata with Zod, drops unknown skill ids,
  and emits the visible answer in `delta` chunks.
- If the model returns malformed metadata, the visible answer is still streamed with empty
  metadata.
- Upstream errors are returned as normal JSON error responses (not SSE), before any event is sent.
  The client treats a non-SSE response as an error.
- Grounding (`google_search`) is enabled only when `GEMINI_GROUNDING=true`.

---

### `POST /api/ai/hint`

Progressive hint for a code mission. Requires Gemini.

**Request** (`AiHintRequest`)

```json
{
  "missionId": "js-beacon-basics",
  "code": "function beaconPulse(name) {\n  // ...\n}",
  "hintIndex": 0,
  "challenge": {
    "title": "Charge the Beacon",
    "objective": "Return a greeting message for the beacon.",
    "description": "Full challenge description...",
    "language": "javascript"
  }
}
```

| Field                   | Rules                                                       |
| ----------------------- | ----------------------------------------------------------- |
| `missionId`             | 1 to 80 chars                                               |
| `code`                  | Up to 6000 chars (empty allowed)                            |
| `hintIndex`             | Integer 0 to 10; higher values ask for a more specific hint |
| `challenge.title`       | Up to 140 chars                                             |
| `challenge.objective`   | Up to 500 chars                                             |
| `challenge.description` | Up to 2500 chars                                            |
| `challenge.language`    | Up to 24 chars                                              |

**Response `200`** (`AiHintResponse`)

```json
{ "hint": "Start by checking the input name. You need to use it inside the returned text." }
```

Hints are limited to 60 words and must not contain the full solution. Grounding is always
disabled for hints.

---

### `POST /api/roadmap`

Builds a personalised roadmap for a career goal. Works without Gemini.

**Request**

```json
{
  "profile": {
    "fullName": "Asha",
    "avatarId": "nova",
    "college": "State Tech",
    "degree": "B.Tech CSE",
    "academicYear": "2",
    "skills": [{ "skillId": "python-basics", "level": "beginner" }],
    "careerGoalId": "ai-engineer",
    "salaryAmbitionLpa": 18,
    "preferences": {
      "pace": "steady",
      "styles": ["hands-on", "visual"],
      "dailyMinutes": 45,
      "gamingExperience": "some"
    },
    "onboardingCompleted": true,
    "updatedAt": "2026-12-31T12:00:00.000Z"
  },
  "completedMissionIds": ["js-beacon-basics"]
}
```

| Field                                  | Rules                                      |
| -------------------------------------- | ------------------------------------------ |
| `profile.careerGoalId`                 | Required; must exist in `CAREERS`          |
| `profile.skills[].level`               | `beginner` \| `intermediate` \| `advanced` |
| `profile.academicYear`                 | `1` \| `2` \| `3` \| `4` \| `graduate`     |
| `profile.salaryAmbitionLpa`            | 1 to 200                                   |
| `profile.preferences.pace`             | `relaxed` \| `steady` \| `intense`         |
| `profile.preferences.dailyMinutes`     | 5 to 600                                   |
| `profile.preferences.gamingExperience` | `new` \| `some` \| `experienced`           |
| `completedMissionIds`                  | Optional, up to 60 ids                     |

**Response `200`** (`RoadmapResponse`)

```json
{
  "roadmap": {
    "id": "roadmap-ai-engineer-...",
    "careerGoalId": "ai-engineer",
    "title": "...",
    "summary": "...",
    "source": "ai",
    "note": null,
    "createdAt": "2026-12-31T12:00:00.000Z",
    "skills": [
      {
        "skillId": "python-basics",
        "order": 1,
        "why": "...",
        "status": "known",
        "estimatedHours": 12
      }
    ],
    "totalHours": 54
  }
}
```

**Modes**

| Condition                                | `source`  | Behavior                                                                   |
| ---------------------------------------- | --------- | -------------------------------------------------------------------------- |
| Gemini configured and returns valid JSON | `ai`      | Model orders every skill in the career closure and writes a `why` for each |
| Gemini not configured                    | `catalog` | Deterministic starter curriculum; `note` says AI is not enabled            |
| Gemini fails or returns invalid JSON     | `catalog` | Same fallback with a note saying the AI planner was unavailable            |

In all modes, the skill set is the career closure (required skills plus their prerequisites). The
server ignores unknown ids and appends any skills the model missed using catalog order.

---

### `POST /api/game/generate`

Generates a playable world spec from a short prompt. Requires Gemini.

**Request**

```json
{ "prompt": "a crystal observatory under the aurora" }
```

`prompt` is trimmed, 8 to 500 characters.

**Response `200`** (`GenerateWorldResponse`)

```json
{
  "world": {
    "id": "ai-crystal-observatory-a1b2",
    "title": "...",
    "missions": [],
    "...": "WorldSpec"
  }
}
```

**Server behavior**

1. Calls Gemini with a fixed world-design system prompt (`json: true`, temperature 0.85).
2. Extracts the JSON object.
3. Normalizes ids: a random suffix is added to the world id; mission, NPC, structure ids and
   references are rewritten so they are unique and never collide with built-in worlds.
4. Validates the result with `validateWorldSpec` from `@skillverse/game-schema`.
5. Returns `502 INVALID_WORLD` with the first validation error if it fails.

Generated worlds contain at most 2 JavaScript missions and 1-2 NPCs. See the schema section below.

---

### `GET /auth/callback`

Supabase OAuth / email-link callback. Exchanges `?code=...` for a session, sets cookies, then
redirects to `/onboarding` (new user) or `/dashboard` (returning user). If Supabase is not
configured, redirects to `/login` with an explanation.

---

## 3. World specification schema

Defined in `packages/game-schema/src/world-schema.ts` with Zod. Key rules:

| Part                   | Rules                                                                                                                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| World ids              | `^[a-z0-9-]+$`, max 60 chars; built-ins are `js-foundry` and `dsa-citadel`                                                                                                                  |
| Title / subtitle       | 2-50 chars / 2-90 chars                                                                                                                                                                     |
| `seed`                 | Integer 1 to 2,000,000; all terrain derives from it                                                                                                                                         |
| `size`                 | 32 to 64 (default 44); `flatRadius` 10 to 20 (default 15)                                                                                                                                   |
| `theme`                | 8 hex colors `#RRGGBB` (sky, fog, ground, groundAccent, dirt, foliage, structure, accent)                                                                                                   |
| `spawn`                | `[x, z]` within the flat area, default `[0, 7.5]`                                                                                                                                           |
| `npcs[]`               | 1-6; id, name, role, color, `position [x,z]` inside the flat radius, greeting, optional `missionId`                                                                                         |
| `structures[]`         | 0-14; `kind` is `house \| tower \| campfire \| crystal \| terminal`; optional `rotation`                                                                                                    |
| `missions[]`           | 1-6; id, `worldId` (must equal world id), title, summary, objective, `skillIds` (catalog ids), `npcId` (must exist), `marker [x,z]`, difficulty, `estimatedMinutes` 3-90, `xpReward` 40-400 |
| `missions[].dialogue`  | `offer`, `inProgress`, `completed` (20-400 chars each)                                                                                                                                      |
| `missions[].challenge` | `language` (currently only `javascript` is runnable), title, description, objective, `instructions[]` (1-8), `hints[]` (1-5), `starterCode`, `entryPoint` (valid JS identifier), `tests[]`  |
| `tests[]`              | 1-10; id, description, `input: unknown[]` (JSON values only), `expected: unknown` (JSON value)                                                                                              |

`validateWorldSpec(input)` returns `{ success: true, data }` or `{ success: false, error }` with a
readable first issue. The schema also checks cross-references: every mission `npcId` exists, and
all ids within a collection are unique. Position rules (within bounds, spaced apart) are enforced
in the schema/built-in worlds and reinforced by the generation prompt.

---

## 4. Code execution contract

### Current implementation (browser)

`apps/web/services/runner.service.ts` runs **JavaScript only** in a dedicated Web Worker
(`apps/web/workers/js-runner.worker.ts`).

Worker request:

```ts
{
  id: string;
  code: string;             // student code
  entryPoint: string;       // function name the code must define
  tests: { id: string; input: unknown[]; expected: unknown }[];
}
```

Worker response:

```ts
{
  id: string;
  error: string | null;     // compile / missing function error
  logs: string[];           // captured console.log lines
  results: { id: string; passed: boolean; actual: unknown; expected: unknown; error: string | null }[];
}
```

Service result (`RunResult`): `status` is `passed \| failed \| error \| timeout`, plus `results`,
`logs`, `error`, `durationMs`. Default timeout is 5000 ms; on timeout the worker is terminated.

### Languages without a runtime

| Language             | State                                                        |
| -------------------- | ------------------------------------------------------------ |
| JavaScript           | Runs locally in the browser worker                           |
| Python, Java, C, C++ | **Not executed.** Shown as "runtime not connected" in the UI |

Do not claim a language can run until its runner is integrated end to end.

### Planned backend runner contract (not implemented)

To add more languages, add a single isolated runner service (never run untrusted code inside the
Next.js server). The future route `POST /api/run` should accept:

```json
{
  "language": "python",
  "source": "def solve(a, b):\n    return a + b",
  "entryPoint": "solve",
  "tests": [{ "id": "t1", "input": [2, 3], "expected": 5 }],
  "timeoutMs": 3000
}
```

and return the same `RunResult` shape. Requirements for that service: per-run sandbox/container,
CPU and memory limits, wall-clock timeout, no network, read-only filesystem, JSON-only stdin/stdout
protocol, and queueing so one user cannot exhaust the host. Until that exists, the selector keeps
those languages disabled with an honest message.

---

## 5. Client-side API services

Components never call routes directly. Each route has a typed wrapper in `apps/web/services/`:

| Route                | Service function                                                        |
| -------------------- | ----------------------------------------------------------------------- |
| `/api/ai/chat`       | `streamCareerChat` (`ai.service.ts`) — parses SSE `delta`/`meta`/`done` |
| `/api/ai/hint`       | `requestHint` (`ai.service.ts`)                                         |
| `/api/roadmap`       | `generateRoadmap` (`roadmap.service.ts`)                                |
| `/api/game/generate` | `generateWorld` (`game.service.ts`)                                     |
| `/api/health`        | Not used by UI directly                                                 |

All wrappers throw `Error` with the server's `error.message` when a request fails, and the calling
hook shows it in the UI.
