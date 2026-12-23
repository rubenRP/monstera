# Self-hosting Monstera

Guide for running your own Monstera instance with a Supabase project and a Node.js host.

## Requirements

- **Node.js 22** (matches CI)
- A [Supabase](https://supabase.com) project (hosted is recommended)
- Optional: a [Clerk](https://clerk.com) application, only if you prefer Clerk to Supabase Auth for login
- HTTPS domain for production (required for PWA)
- Optional: system cron or another scheduler for background jobs

## Architecture

```mermaid
flowchart TB
  User[User PWA]
  Node[Nuxt/Nitro Node 22]
  SB[(Supabase Postgres Auth Storage)]
  Cron[Host cron scheduler]
  OM[Open-Meteo]
  Cursor[Cursor API optional]
  Perenual[Perenual API optional]

  User -->|HTTPS| Node
  Node -->|publishable key + RLS| SB
  Node -->|secret key| SB
  Cron -->|Bearer CRON_SECRET| Node
  Node --> OM
  Node -.->|optional| Cursor
  Node -.->|optional| Perenual
```

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Link the CLI and apply migrations from this repository:

```bash
npx supabase link
npx supabase db push
```

Migrations create all tables, RLS policies, and the private `plant-photos` storage bucket. No manual dashboard steps are needed for schema or storage.

### Auth

Pick the login provider with `AUTH_PROVIDER` at **build time**: `supabase` (default) or `clerk`. When it is unset, Clerk is used only if `NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is set. Each provider is a Nuxt layer in [`auth/`](../auth); the rest of the app does not depend on either.

Both work with the same schema: RLS compares `auth.jwt() ->> 'sub'` with `user_id`, which holds the Supabase user UUID or the Clerk user id.

#### Supabase Auth (default)

Users enter their email and get a 6-digit code (the email also carries a sign-in link). No service besides Supabase is needed.

1. **Authentication → URL Configuration**: set **Site URL** to your domain and add `https://your-domain.example/login` (and `http://localhost:3000/login` for development) to **Redirect URLs**.
2. **Authentication → Emails → Magic Link**: use [`supabase/templates/magic_link.html`](../supabase/templates/magic_link.html), or any template that includes `{{ .Token }}`. The default template only has the link, and on iPhone the link opens Safari instead of the installed app. Local `supabase start` already uses this template.
3. **Production email**: configure a custom **SMTP** server in the Auth settings. Supabase's built-in sender is heavily rate-limited and meant for testing. Locally, `supabase start` captures emails in [Inbucket](http://localhost:54324).
4. **Recommended**: switch the project to asymmetric **JWT signing keys** (Project Settings → JWT Keys). The server then verifies tokens locally; with the legacy shared secret every API call asks the Auth server.
5. **Private instance**: once your account exists, turn off **Allow new users to sign up** (Authentication → Sign In / Up). Unknown emails then get "This email doesn't have access".

#### Clerk

Supabase validates Clerk's session token (third-party auth). Build with `AUTH_PROVIDER=clerk`, or just set the Clerk keys.

1. Create a Clerk application and enable **Email** sign-in with *Email verification code*.
2. Clerk dashboard → **Integrations → Supabase** → activate (adds the `role: authenticated` claim to session tokens).
3. Supabase dashboard → **Authentication → Sign In / Up → Third-Party Auth → Add → Clerk**, using your Clerk domain. For local `supabase start`, enable `[auth.third_party.clerk]` in `supabase/config.toml`.
4. Add your production domain to the allowed origins of the Clerk application and use the production keys (`pk_live_…`, `sk_live_…`).

Emails (verification codes) are sent by Clerk: no SMTP setup in Supabase is needed. To keep the instance private, restrict sign-ups in Clerk (**Restrictions → Sign-up mode → Restricted**, or an allowlist).

#### Switching providers

User ids differ between providers (a UUID with Supabase Auth, `user_…` with Clerk), so existing data does not follow a switch on its own. To move from Supabase Auth to Clerk, sign in once with Clerk and reassign the rows (and move the photos in Storage):

```bash
node --env-file=.env scripts/migrate-user-to-clerk.mjs --clerk-id user_xxx          # dry run
node --env-file=.env scripts/migrate-user-to-clerk.mjs --clerk-id user_xxx --apply  # migrate
```

## 2. Environment variables

Copy [`.env.example`](../.env.example) to `.env` and fill in values from **Project Settings → API**.

### Required (core app)

| Variable | Supabase key | Purpose |
|----------|--------------|---------|
| `SUPABASE_URL` | Project URL | API endpoint |
| `SUPABASE_KEY` | **Publishable** (anon) | Client; respects RLS |
| `NUXT_SUPABASE_SECRET_KEY` | **Secret** (service_role) | Server routes only |

### Login provider

| Variable | Default | Purpose |
|----------|---------|---------|
| `AUTH_PROVIDER` | `supabase` (`clerk` if a Clerk key is set) | `supabase` or `clerk`; read at build time, see [Auth](#auth) |
| `NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | — | Clerk only: publishable key (client) |
| `NUXT_CLERK_SECRET_KEY` | — | Clerk only: secret key (server only) |

> Never expose the **Secret** keys in the frontend or commit them to Git.  
> Aliases `NUXT_PUBLIC_SUPABASE_URL` / `NUXT_PUBLIC_SUPABASE_KEY` / `SUPABASE_SECRET_KEY` are also supported.

### Optional — AI and species

| Variable | If missing |
|----------|--------------|
| `CURSOR_API_KEY` | `/api/diagnose` and `/api/recommend` return 503 |
| `PERENUAL_API_KEY` | Species tab returns 503 (Cursor is fallback only when Perenual fails) |

Plant care, calendar, photos, and sites work with Supabase alone.

### Optional — weather defaults

| Variable | Default | Purpose |
|----------|---------|---------|
| `NUXT_PUBLIC_HOME_LAT` | `40.4168` | Default latitude for weather |
| `NUXT_PUBLIC_HOME_LON` | `-3.7038` | Default longitude for weather |

[Open-Meteo](https://open-meteo.com/) is used for weather and exterior watering recalculation. No API key is required.

### Optional — landing page

| Variable | Default | Purpose |
|----------|---------|---------|
| `NUXT_PUBLIC_SHOW_LANDING` | `true` | Set to `false` to hide the public landing page: signed-out visitors at `/` are redirected to `/login`, the "back to landing" link is removed, and the instance asks crawlers not to index it (`robots.txt` disallows everything and pages carry `noindex`) |

A private instance usually sets `NUXT_PUBLIC_SHOW_LANDING=false` and lets the static landing on GitHub Pages (below) be the public face of the project.

### Static landing on GitHub Pages

[`landing/`](../landing) is a separate, static Nuxt app that renders the same landing page (components, styles, locales and assets are shared with the main app) without auth, database or server routes. Its sign-in button is hidden, so it never links to a running instance.

```bash
npm run dev:landing        # local preview
npm run generate:landing   # static files in landing/.output/public
```

Spanish is served at `/` and English at `/en/`; visitors whose browser prefers English are redirected from `/` on their first visit.

[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) builds and deploys it on every push to `main` that touches the landing, and on demand from the Actions tab. To enable it, set **Settings → Pages → Source** to **GitHub Actions**. The base path is detected automatically: `/<repo>/` on `<user>.github.io`, or `/` with a custom domain. The GitHub buttons link to the repository the workflow runs in, so a fork links to itself; set the repository variable `NUXT_PUBLIC_GITHUB_URL` to point them elsewhere.

To count visits with [Umami](https://umami.is/), set these repository variables (**Settings → Secrets and variables → Actions → Variables**) and run the workflow again; they are read at build time. They only affect the static landing: the app itself has no analytics.

| Variable | Default | Purpose |
|----------|---------|---------|
| `UMAMI_WEBSITE_ID` | — | Website id from the Umami tracking code. Without it, no analytics script is added |
| `UMAMI_SCRIPT_URL` | `https://cloud.umami.is/script.js` | Tracker script URL; set it when you host Umami yourself |

### Optional — Web Push

```bash
npx web-push generate-vapid-keys
```

| Variable | Purpose |
|----------|---------|
| `NUXT_PUBLIC_VAPID_PUBLIC_KEY` | Browser subscription |
| `VAPID_PRIVATE_KEY` | Server signing |
| `CRON_SECRET` | Authorize cron endpoints (see below) |

## 3. Build and run

```bash
npm ci
npm run build
node .output/server/index.mjs
```

For a quick local production check:

```bash
npm run preview
```

Deploy the Nitro output (`.output/`) on any Node 22 host (VPS, Railway, Fly.io, etc.) with the same environment variables.

## 4. Scheduled jobs (non-Vercel)

[`vercel.json`](../vercel.json) defines three cron jobs. Replicate them on your host with `curl` and `CRON_SECRET`.

**Important:** Set `CRON_SECRET` in production (Vercel and self-hosted); without it, cron endpoints return **403**. The `x-vercel-cron` header alone is not trusted.

| Endpoint | Schedule (UTC) | Purpose |
|----------|----------------|---------|
| `GET /api/cron/send-daily` | `0 9 * * *` (daily 09:00) | Push reminders for pending care tasks |
| `GET /api/cron/recalculate-watering` | `0 0 * * 0` (Sundays, midnight UTC) | Adjust exterior watering from Open-Meteo |
| `GET /api/cron/recalculate-watering-indoor` | `0 0 1 * *` (1st of month, midnight) | Adjust indoor watering (season + history) |

Example crontab (`CRON_SECRET` and domain as env vars or literals):

```bash
# Daily push (09:00 UTC)
0 9 * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.example/api/cron/send-daily

# Exterior watering recalc (Sundays, midnight UTC)
0 0 * * 0 curl -fsS -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.example/api/cron/recalculate-watering

# Indoor watering recalc (1st of the month, midnight UTC)
0 0 1 * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.example/api/cron/recalculate-watering-indoor
```

Manual push test:

```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.example/api/push/send-daily
```

Cron auth also accepts `x-cron-secret: <CRON_SECRET>`.

## 5. Local development

```bash
cp .env.example .env
# Fill .env with local Supabase keys from `supabase start` or a dev project

npm install
npm run dev
```

Optional local Supabase stack:

```bash
npx supabase start
npx supabase db push   # if not already applied
```

`supabase db reset` runs migrations plus [`supabase/seed.sql`](../supabase/seed.sql) (empty by default).

## See also

- [README](../README.md) — overview
- [features.md](./features.md) — what each feature needs
- [CONTRIBUTING.md](../CONTRIBUTING.md) — development workflow
- [SECURITY.md](../SECURITY.md) — reporting vulnerabilities
- [architecture.md](./architecture.md) — system overview for operators
