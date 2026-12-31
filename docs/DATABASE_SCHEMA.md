# SkillVerse Database Schema

SkillVerse uses Supabase Postgres for authentication profiles and future cloud sync. The schema
lives in `supabase/migrations/0001_init.sql` and the reference seed data in `supabase/seed.sql`.

The app works without a database (browser storage). The database becomes active when
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set and a user signs in.

---

## 1. Applying the schema

### Option A: Supabase CLI

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

Then run `supabase/seed.sql` (for example with `psql "$DATABASE_URL" -f supabase/seed.sql`) or
paste it into the SQL editor.

### Option B: SQL editor (no tools needed)

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the full contents of `supabase/migrations/0001_init.sql` and click **Run**.
3. Paste the full contents of `supabase/seed.sql` and click **Run** again.

Both files are safe to run again: tables use `if not exists`, policies are dropped and recreated,
and seed rows are upserted by `id`.

### Auth settings

- **Authentication → URL Configuration**: set the Site URL to `http://localhost:3000` (or your
  deployed origin) and add `http://localhost:3000/auth/callback` to Redirect URLs.
- **Authentication → Providers → Email**: enabled by default.
- **Authentication → Providers → Google** (optional): enable and add your OAuth credentials from
  Google Cloud Console. The same callback URL must be allowed.
- Email confirmation can stay on. New users land on `/onboarding` after the callback.

---

## 2. Entity relationships

```text
auth.users (Supabase)
   │ 1:1 (on delete cascade)
   ▼
profiles ──1:1── player_stats
   │
   ├──1:N── mission_completions      (unique per user + mission)
   ├──1:N── achievements             (primary key: user + achievement)
   ├──1:N── roadmaps                 (jsonb plan; latest used by the app)
   ├──1:N── chat_threads ──1:N── chat_messages
   ├──1:N── submissions
   └──1:N── game_specs               (user_id nullable for shared/public worlds)

skills, careers: independent reference tables mirrored from packages/shared
```

---

## 3. Tables

### `skills` (reference)

| Column                | Type           | Notes                                                                  |
| --------------------- | -------------- | ---------------------------------------------------------------------- |
| `id`                  | text PK        | Matches `SKILLS[].id` in `@skillverse/shared`                          |
| `name`, `description` | text           | Display text                                                           |
| `category`            | text           | `language`, `core`, `web`, `data-ai`, `systems`, `career`              |
| `language`            | text, nullable | `python`, `java`, `c`, `c++`, `javascript`, `sql`, `html-css`, or null |
| `difficulty`          | text           | `beginner`, `intermediate`, `advanced`                                 |
| `estimated_hours`     | integer        | >= 0                                                                   |
| `prerequisites`       | text[]         | Skill ids                                                              |
| `objectives`          | text[]         | Learning outcomes                                                      |
| `mission_ids`         | text[]         | Built-in missions that prove this skill                                |
| `world_id`            | text, nullable | Built-in world for the missions                                        |

### `careers` (reference)

| Column                                   | Type    | Notes                                                              |
| ---------------------------------------- | ------- | ------------------------------------------------------------------ |
| `id`                                     | text PK | Matches `CAREERS[].id`                                             |
| `title`, `description`, `icon`, `accent` | text    | Display data                                                       |
| `target_roles`                           | text[]  | Example job titles                                                 |
| `salary_min_lpa`, `salary_max_lpa`       | integer | Catalog range in LPA                                               |
| `required_skill_ids`                     | text[]  | Core skills for the career (prerequisites are added automatically) |

### `profiles`

One row per signed-in user. Primary key is the Supabase auth user id.

| Column                           | Type                       | Notes                                                                         |
| -------------------------------- | -------------------------- | ----------------------------------------------------------------------------- |
| `id`                             | uuid PK → `auth.users(id)` | Cascade delete                                                                |
| `full_name`, `college`, `degree` | text                       | Default `''`                                                                  |
| `avatar_id`                      | text                       | Avatar preset id, default `nova`                                              |
| `academic_year`                  | text                       | `1`, `2`, `3`, `4`, `graduate`; default `1`                                   |
| `career_goal_id`                 | text                       | Career id from the catalog                                                    |
| `salary_ambition_lpa`            | integer                    | 1 to 200; default 12                                                          |
| `skills`                         | jsonb                      | `[{ "skillId": "...", "level": "beginner" \| "intermediate" \| "advanced" }]` |
| `preferences`                    | jsonb                      | `{ pace, styles[], dailyMinutes, gamingExperience }`                          |
| `onboarding_completed`           | boolean                    | Default false                                                                 |
| `created_at`, `updated_at`       | timestamptz                | `updated_at` maintained by trigger                                            |

### `player_stats`

| Column            | Type                     | Notes                                   |
| ----------------- | ------------------------ | --------------------------------------- |
| `user_id`         | uuid PK → `profiles(id)` | Cascade delete                          |
| `xp`              | integer                  | >= 0, default 0                         |
| `streak`          | integer                  | >= 0, default 0                         |
| `last_active_day` | date                     | Local day of the last rewarded activity |
| `updated_at`      | timestamptz              | Trigger maintained                      |

### `mission_completions`

| Column                            | Type                  | Notes                                           |
| --------------------------------- | --------------------- | ----------------------------------------------- |
| `id`                              | uuid PK               | `gen_random_uuid()`                             |
| `user_id`                         | uuid → `profiles(id)` | Cascade delete                                  |
| `mission_id`, `world_id`, `title` | text                  | Mission identity and display title              |
| `xp_earned`                       | integer               | >= 0                                            |
| `completed_at`                    | timestamptz           | Default `now()`                                 |
| —                                 | unique                | `(user_id, mission_id)` prevents double rewards |

### `achievements`

| Column           | Type                  | Notes                                          |
| ---------------- | --------------------- | ---------------------------------------------- |
| `user_id`        | uuid → `profiles(id)` | Cascade delete                                 |
| `achievement_id` | text                  | Id from `ACHIEVEMENTS` in `@skillverse/shared` |
| `unlocked_at`    | timestamptz           | Default `now()`                                |
| —                | PK                    | `(user_id, achievement_id)`                    |

### `roadmaps`

| Column             | Type                  | Notes                                               |
| ------------------ | --------------------- | --------------------------------------------------- |
| `id`               | uuid PK               | `gen_random_uuid()`                                 |
| `user_id`          | uuid → `profiles(id)` | Cascade delete                                      |
| `career_goal_id`   | text                  | Career id                                           |
| `title`, `summary` | text                  | Plan headline                                       |
| `source`           | text                  | `ai` or `catalog`                                   |
| `plan`             | jsonb                 | Full `RoadmapPlan` object from `@skillverse/shared` |
| `created_at`       | timestamptz           | Newest row is the active plan                       |

### `chat_threads` and `chat_messages`

| Table           | Column       | Type                      | Notes                                           |
| --------------- | ------------ | ------------------------- | ----------------------------------------------- |
| `chat_threads`  | `id`         | uuid PK                   |                                                 |
|                 | `user_id`    | uuid → `profiles(id)`     | Cascade delete                                  |
|                 | `title`      | text                      | Default `New chat`                              |
|                 | `created_at` | timestamptz               |                                                 |
| `chat_messages` | `id`         | uuid PK                   |                                                 |
|                 | `thread_id`  | uuid → `chat_threads(id)` | Cascade delete                                  |
|                 | `role`       | text                      | `user` or `assistant`                           |
|                 | `content`    | text                      | Answer text                                     |
|                 | `meta`       | jsonb, nullable           | `ChatMeta` (citations, skills, career analysis) |
|                 | `created_at` | timestamptz               |                                                 |

### `game_specs`

Stores validated `WorldSpec` documents. Built-in worlds are not stored here; they ship in code.

| Column            | Type                  | Notes                                       |
| ----------------- | --------------------- | ------------------------------------------- |
| `id`              | text PK               | World id (`ai-...` for generated worlds)    |
| `user_id`         | uuid → `profiles(id)` | Nullable; set `null` for shared worlds      |
| `title`, `prompt` | text                  | Prompt is `''` for presets                  |
| `spec`            | jsonb                 | Must pass `validateWorldSpec` before insert |
| `source`          | text                  | `preset` or `ai`                            |
| `is_public`       | boolean               | Public worlds are readable by anyone        |
| `created_at`      | timestamptz           |                                             |

### `submissions`

| Column                   | Type                  | Notes                        |
| ------------------------ | --------------------- | ---------------------------- |
| `id`                     | uuid PK               |                              |
| `user_id`                | uuid → `profiles(id)` | Cascade delete               |
| `mission_id`, `language` | text                  |                              |
| `code`                   | text                  | Student code as submitted    |
| `passed`                 | boolean               | All tests passed             |
| `test_results`           | jsonb                 | Array of test result objects |
| `created_at`             | timestamptz           |                              |

---

## 4. Row Level Security

RLS is enabled on every table. The `anon` and `authenticated` roles get only these permissions:

| Table                 | Policy                    | Rule                                                                                               |
| --------------------- | ------------------------- | -------------------------------------------------------------------------------------------------- |
| `skills`, `careers`   | read for everyone         | `select using (true)`; writes only via SQL editor / service role                                   |
| `profiles`            | owned by the user         | `auth.uid() = id` for all commands                                                                 |
| `player_stats`        | owned by the user         | `auth.uid() = user_id`                                                                             |
| `mission_completions` | owned by the user         | `auth.uid() = user_id`                                                                             |
| `achievements`        | owned by the user         | `auth.uid() = user_id`                                                                             |
| `roadmaps`            | owned by the user         | `auth.uid() = user_id`                                                                             |
| `chat_threads`        | owned by the user         | `auth.uid() = user_id`                                                                             |
| `chat_messages`       | owned by thread owner     | thread with `id = thread_id` belongs to `auth.uid()`                                               |
| `submissions`         | owned by the user         | `auth.uid() = user_id`                                                                             |
| `game_specs`          | public read + owner write | `select`: `is_public or auth.uid() = user_id`; insert/update/delete require `auth.uid() = user_id` |

The `SUPABASE_SERVICE_ROLE_KEY` bypasses RLS and must never be used in browser code. It is not
needed for the current app.

---

## 5. Sync status in the app

| Data                  | Where it lives today                               | Cloud sync                                                       |
| --------------------- | -------------------------------------------------- | ---------------------------------------------------------------- |
| Profile + preferences | `player-store` (localStorage)                      | Upserted on onboarding completion (`services/player.service.ts`) |
| XP, streak            | `player-store`                                     | Starter row upserted on onboarding; ongoing updates are local    |
| Mission completions   | `player-store`                                     | Table and policies ready; automatic push is not wired yet        |
| Achievements          | `player-store`                                     | Table and policies ready; automatic push is not wired yet        |
| Roadmap               | `player-store`                                     | Table ready; saving plans is not wired yet                       |
| Chat history          | Memory for the current session                     | Tables ready; saving threads is not wired yet                    |
| Submissions           | Mission store summary                              | Table ready; saving code runs is not wired yet                   |
| Game specs            | `game-store` (persisted local) + built-ins in code | Table ready; publishing worlds is not wired yet                  |

`player.service.ts` uses `upsert` with `onConflict: 'id'` for `profiles` and `onConflict: 'user_id'`
for `player_stats`. Errors are logged and never block the onboarding flow.

---

## 6. Maintaining reference data

When you change the catalog in `packages/shared/src/constants/`:

1. Update the matching rows in `supabase/seed.sql`.
2. Run `supabase/seed.sql` again in each environment.
3. Never rename an existing id that user rows may reference (`career_goal_id`, `skillId`). Add a
   new id and a migration that maps old rows instead.

When you change the schema, add a new numbered migration file. Do not edit `0001_init.sql` after it
has been applied to a shared database.
