# Monstera — agent guide

Indoor plant care PWA (watering/fertilizing calendar, AI diagnosis, weather recommendations, species profiles). **User-facing UI copy** lives in [`i18n/locales/es.json`](i18n/locales/es.json) and [`i18n/locales/en.json`](i18n/locales/en.json) — add or update both languages when changing strings. API errors use codes in [`shared/utils/i18n/apiErrors.ts`](shared/utils/i18n/apiErrors.ts); translate on the client with `useApiError()`.

## Before you code

1. Read the rules in [`.cursor/rules/`](.cursor/rules/) (applied automatically in Cursor).
2. Run `npm install` and copy `.env` from [`.env.example`](.env.example) if needed.
3. After substantial changes: `npm run lint` and `npm run typecheck`. CI installs with `npm ci` from [`package-lock.json`](package-lock.json), so commit lockfile changes with the `package.json` changes that cause them.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Nuxt 4, Vue 3, Nuxt UI 4, Tailwind 4, `@nuxtjs/i18n` (es/en) |
| Backend | Nitro (`server/api`, `server/utils`) |
| Auth | Supabase Auth (default) or Clerk (`@clerk/nuxt`), email code; one layer per provider in `auth/`, picked at build time by `AUTH_PROVIDER` |
| Data | Supabase (Postgres + Storage + RLS on the JWT `sub` claim) |
| AI | `@cursor/sdk` on Nitro routes (`/api/diagnose`, `/api/recommend`) |
| Species | Perenual API + cache in `species_profiles` |
| PWA | `@vite-pwa/nuxt`, optional Web Push |

## Repository layout

```
app/                    # Nuxt UI (pages, components, composables, layouts)
server/
  api/                  # Nitro HTTP routes (*.post.ts, *.get.ts)
  utils/                # Supabase service, Perenual, weather
shared/                 # Client/server shared code (#shared alias)
  types/                # Domain types (database.ts, species.ts)
  utils/                # Pure logic: care, plants, species, cursor prompts
  constants/            # Labels and sort orders (Spanish user strings)
supabase/migrations/    # Postgres schema (source of truth for the model)
docs/                   # Features, self-hosting, architecture, watering algorithm (see "Documentation")
landing/                # Static landing for GitHub Pages (reuses app/components/landing)
auth/
  supabase/             # Nuxt layer: Supabase Auth (useAuthSession, client plugin, /login, requireAuthUser)
  clerk/                # Nuxt layer: same contract on top of @clerk/nuxt
public/                 # Static assets, push service worker
```

**Alias:** `#shared` → `shared/` (defined in `nuxt.config.ts`).

## Architecture

```mermaid
flowchart TB
  subgraph client [Nuxt client]
    Pages[app/pages]
    Composables[app/composables]
    Pages --> Composables
  end

  subgraph data [Supabase]
    DB[(Postgres + RLS)]
    Storage[(plant-photos)]
    Auth[Supabase Auth or Clerk JWT]
  end

  subgraph server [Nitro server/api]
    Diagnose[/api/diagnose]
    Recommend[/api/recommend]
    Species[/api/plants/id/species-profile]
    Push[/api/push/*]
  end

  subgraph external [External]
    Cursor[Cursor API]
    Perenual[Perenual API]
    OpenMeteo[Open-Meteo]
  end

  Composables -->|anon key + RLS| DB
  Composables --> Storage
  Composables --> Auth
  Composables -->|Bearer JWT| server
  Diagnose --> Cursor
  Recommend --> Cursor
  Recommend --> OpenMeteo
  Species --> Perenual
  server -->|service key| DB
```

## Domain model (summary)

| Entity | Table | Notes |
|--------|-------|--------|
| **Plant** | `plants` | Optional `site`; watering/fertilizing intervals; `health_status` |
| **Site** | `sites` | Shared location (placement, orientation, luminosity) |
| **CareTask** | `care_tasks` | `water` / `fertilize`; `pending` / `done` / `skipped` |
| **Diagnosis** | `diagnoses` | AI diagnosis history |
| **SpeciesProfile** | `species_profiles` | Global cache by `species_query` (Perenual JSON) |
| **UserSettings** | `user_settings` | Home coordinates for weather |

Canonical TypeScript types: [`shared/types/database.ts`](shared/types/database.ts).  
Form/API validation: Zod schemas in [`shared/utils/plants/schemas.ts`](shared/utils/plants/schemas.ts) and [`shared/utils/sites/schemas.ts`](shared/utils/sites/schemas.ts).

### Care logic

- Task generation: [`shared/utils/care/generateTasks.ts`](shared/utils/care/generateTasks.ts)
- Overlapping task deduplication: [`shared/utils/care/deduplicateTasks.ts`](shared/utils/care/deduplicateTasks.ts)
- Watering plan (skip / adjust interval): [`shared/utils/care/wateringPlan.ts`](shared/utils/care/wateringPlan.ts)
- Client orchestration: [`app/composables/useCareTasks.ts`](app/composables/useCareTasks.ts)

See also [`docs/watering-algorithm.md`](docs/watering-algorithm.md) for adaptive watering factors.

## Required patterns

### Composables (`app/composables/use*.ts`)

- Export `function useXxx()` returning async methods and helpers.
- Data access: `useSupabaseClient()` (sends the user's token, respects RLS) + `useAuthUser()` / `useRequireUserId()` for the user id; `useAccessToken()` for `/api/*` calls.
- Auth goes through `useAuthSession()` (contract in [`app/types/auth.ts`](app/types/auth.ts), implemented by the active layer in `auth/<provider>`). Never call a provider SDK (`useAuth()`, `supabase.auth`) from app code; provider-specific code lives in its layer.
- Throw Supabase `error`; do not swallow exceptions.

### Server routes (`server/api/**`)

- Secrets only via `useRuntimeConfig()` (`cursorApiKey`, `supabaseServiceKey`, `perenualApiKey`).
- Elevated client: `getServiceSupabase()` in [`server/utils/supabase.ts`](server/utils/supabase.ts).
- Routes touching user data: `const user = await requireAuthUser(event)` (`auth/<provider>/server/utils/auth.ts` verifies the Bearer token) and filter by `user.id` → `user_id`. RLS policies use `auth.jwt() ->> 'sub'`, never `auth.uid()` (Clerk ids are not UUIDs; Supabase Auth ids are stored as text too).
- Validate body with Zod (`safeParse` → `createError` 400).
- AI: prompts in [`shared/utils/cursor/prompts.ts`](shared/utils/cursor/prompts.ts); client wrapper in [`app/composables/useAiApi.ts`](app/composables/useAiApi.ts).

### Vue components

- `<script setup lang="ts">`, Composition API.
- UI: **Nuxt UI** components (`UButton`, `UCard`, `UModal`, etc.).
- App colors: `primary: green` in [`app/app.config.ts`](app/app.config.ts).
- Auth pages: `definePageMeta({ layout: false })` on login/confirm.

### `shared/`

- No Vue/Nuxt imports; pure functions and reusable types.
- User-facing labels in Spanish: [`shared/constants/plants.ts`](shared/constants/plants.ts), [`shared/constants/sites.ts`](shared/constants/sites.ts).

## Where to implement changes

| Goal | Location |
|------|----------|
| New screen | `app/pages/...` |
| Reusable UI | `app/components/<domain>/` |
| Client state / CRUD | `app/composables/use*.ts` |
| HTTP endpoint | `server/api/<name>.<method>.ts` |
| Server external integration | `server/utils/` |
| Shared business rule | `shared/utils/<domain>/` |
| New column/table | `supabase/migrations/<timestamp>_<description>.sql` + update `shared/types/database.ts` |

## Documentation

Documentation lives in this repository (there is no wiki) and changes in the **same PR** as the code it describes. A change is not done until the documents it affects are updated:

| When the change… | Update |
|------------------|--------|
| Adds a feature, or changes what a feature does or needs | [`docs/features.md`](docs/features.md); the feature list in [`README.md`](README.md) for headline features |
| Adds, renames or removes an environment variable | [`.env.example`](.env.example), the variables in [`docs/self-hosting.md`](docs/self-hosting.md), and "Environment variables" below if agents must follow a rule about it |
| Adds or changes a scheduled job | [`vercel.json`](vercel.json), "Scheduled jobs" in [`docs/self-hosting.md`](docs/self-hosting.md), "Background jobs" in [`docs/architecture.md`](docs/architecture.md) |
| Changes setup or deployment (Supabase dashboard, login providers, hosting) | [`docs/self-hosting.md`](docs/self-hosting.md) |
| Changes watering factors or recalculation triggers | [`docs/watering-algorithm.md`](docs/watering-algorithm.md) |
| Adds a table, an external service, or changes the auth or security model | [`docs/architecture.md`](docs/architecture.md) and the matching sections of this file |
| Adds a convention, folder or command | This file, the matching [`.cursor/rules/`](.cursor/rules/) file (keep both in sync), and [`CONTRIBUTING.md`](CONTRIBUTING.md) if contributors need it |
| Visibly changes a screen shown in the README | Say so in the PR; the screenshots in [`docs/images/screenshots/`](docs/images/screenshots) are refreshed by the maintainer |

Write documentation in English, describe behavior (not the history of the change), and link code by path. If nothing needs updating, say so in the PR description.

## Environment variables

See [`.env.example`](.env.example). Critical rules:

- **`AUTH_PROVIDER`**: `supabase` (default) or `clerk`, read at build time. **`NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY`** (client) / **`NUXT_CLERK_SECRET_KEY`** (server only) are only for Clerk; setting the publishable key selects Clerk when `AUTH_PROVIDER` is unset.
- **`SUPABASE_KEY`** / **`NUXT_PUBLIC_SUPABASE_KEY`**: publishable (client). **`NUXT_SUPABASE_SECRET_KEY`**: server only, never in the bundle.
- **Do not** add a `SUPABASE_DB` variable — it breaks `supabase db push`.
- `CURSOR_API_KEY`, `PERENUAL_API_KEY` are server-only (`runtimeConfig`).

## Commands

```bash
npm run dev          # development
npm run build        # production build
npm run generate:landing  # static landing (GitHub Pages) in landing/.output/public
npm run lint         # ESLint (@nuxt/eslint, no trailing comma)
npm run typecheck    # vue-tsc via nuxt typecheck (AUTH_PROVIDER=clerk to check the Clerk layer)
npm run test         # unit (shared/) + component tests (app/**/*.nuxt.test.ts)
npm run test:unit    # shared/ only
npm run test:nuxt    # Nuxt component tests only
npm run test:e2e     # Playwright E2E (phase 2 smoke; see e2e/README.md)
npx supabase db push # apply migrations
```

## Testing

| Layer | Location | Runner | Notes |
|-------|----------|--------|-------|
| Unit | `shared/**/*.test.ts` | Vitest (`node`) | Pure logic, no Nuxt boot |
| Components | `app/**/*.nuxt.test.ts` | Vitest + `@nuxt/test-utils` | `mountSuspended`, mock composables with `mockNuxtImport` |
| E2E | `e2e/**/*.spec.ts` | Playwright | Smoke on `/login` today; full flows in phase 2 — see [`e2e/README.md`](e2e/README.md) |

Helpers: [`test/factories/`](test/factories/), [`test/mocks/`](test/mocks/). Test env vars: [`.env.test`](.env.test).

CI runs lint, typecheck, test, and build on every push/PR ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)). Deployment gate: [`docs/deployment-gate.md`](docs/deployment-gate.md).

## Code style

- ESLint: `commaDangle: 'never'`, `braceStyle: '1tbs'`.
- Strict TypeScript; prefer `#shared/types` over `any`.
- User-facing error/API messages in **Spanish**.
- Minimal, focused changes; do not refactor unrelated files.

## Security

- Do not commit `.env` or secrets.
- RLS on all user tables; `species_profiles` is read-only for `authenticated`.
- Photos in private bucket `plant-photos`; signed URLs on the client.
- Push cron (Vercel): `GET /api/cron/send-daily` once daily at 09:00 UTC (`vercel.json`). Auth: `Authorization: Bearer <CRON_SECRET>` or `x-cron-secret` (Vercel sends Bearer automatically when `CRON_SECRET` is set); `x-vercel-cron` alone is rejected. Manual test: `POST /api/push/send-daily` with the same secret headers.

## Cursor rules (detail by area)

| File | Scope |
|------|--------|
| [`.cursor/rules/monstera-core.mdc`](.cursor/rules/monstera-core.mdc) | Always |
| [`.cursor/rules/nuxt-frontend.mdc`](.cursor/rules/nuxt-frontend.mdc) | `app/**` |
| [`.cursor/rules/nitro-server.mdc`](.cursor/rules/nitro-server.mdc) | `server/**` |
| [`.cursor/rules/shared-supabase.mdc`](.cursor/rules/shared-supabase.mdc) | `shared/**`, `supabase/**` |

## Commits and PRs

- Do not commit unless the user explicitly asks.
- PR descriptions follow [`.github/pull_request_template.md`](.github/pull_request_template.md), including the documentation check.
- CI: lint + typecheck + test + build on Node 22 (`.github/workflows/ci.yml`). E2E workflow is optional (`e2e.yml`).
