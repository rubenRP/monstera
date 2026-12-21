<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/monstera-logo-mark-dark.svg">
    <img src="public/monstera-logo-mark-light.svg" alt="" width="72" height="72">
  </picture>
</p>

<h1 align="center">Monstera</h1>

<p align="center">
  A plant care app you host yourself: a watering and fertilizing calendar that adapts to each plant and the weather, AI diagnosis, and daily reminders, in an installable PWA.
</p>

<p align="center">
  <a href="https://github.com/rubenRP/monstera/actions/workflows/ci.yml"><img src="https://github.com/rubenRP/monstera/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://rubenrp.github.io/monstera/">Website</a> ·
  <a href="docs/features.md">Features</a> ·
  <a href="docs/self-hosting.md">Self-hosting guide</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/screenshots/today-dark.webp">
    <img src="docs/images/screenshots/today-light.webp" alt="Today: tasks due today grouped by site" width="200">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/screenshots/plants-dark.webp">
    <img src="docs/images/screenshots/plants-light.webp" alt="Plants: the collection with each plant's next watering" width="200">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/screenshots/plant-dark.webp">
    <img src="docs/images/screenshots/plant-light.webp" alt="Plant detail: next watering, care actions and AI diagnosis" width="200">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/screenshots/calendar-dark.webp">
    <img src="docs/images/screenshots/calendar-light.webp" alt="Calendar: a month of watering, fertilizing and check-in tasks" width="200">
  </picture>
</p>

## Features

- **Today's tasks**: what to water, fertilize or check today, grouped by where the plants are, with overdue tasks flagged.
- **Adaptive watering**: each plant's interval adapts to its species, pot, substrate, light, season, the local weather ([Open-Meteo](https://open-meteo.com/), no API key) and how often you actually water it.
- **Calendar**: a month of pending and planned tasks.
- **Plants and sites**: photos, health status, check-ins and history for every plant; sites share light and placement.
- **AI diagnosis and recommendations** (optional): describe symptoms, add a photo, and get likely causes and next steps.
- **Species profiles** (optional): care sheets from the [Perenual](https://perenual.com/docs/api) plant API.
- **Push reminders** (optional): one notification a day, with buttons to complete or postpone the tasks.
- **Installable PWA** in Spanish and English, with light and dark themes.

Everything except the optional features works with just a [Supabase](https://supabase.com) project. [docs/features.md](docs/features.md) describes each feature and what it needs.

## Run your own instance

You need Node.js 22 and a Supabase project. Login uses Supabase Auth (a 6-digit code by email) by default; [Clerk](https://clerk.com) is supported as an alternative.

1. **Database**: apply the migrations to your Supabase project.

   ```bash
   npx supabase link
   npx supabase db push
   ```

2. **Configuration**: copy `.env.example` to `.env` and set `SUPABASE_URL`, `SUPABASE_KEY` (publishable key) and `NUXT_SUPABASE_SECRET_KEY` (secret key, server only). Optional keys turn on AI, species profiles and push.

3. **Deploy**: on Vercel, or on any Node 22 host:

   ```bash
   npm ci
   npm run build
   node .output/server/index.mjs
   ```

The [self-hosting guide](docs/self-hosting.md) covers each step in detail: login setup, every environment variable, scheduled jobs outside Vercel, keeping an instance private, and publishing the landing page on GitHub Pages.

## Development

```bash
npm install
cp .env.example .env   # add your Supabase keys (or those of `npx supabase start`)
npm run dev
```

Before opening a pull request, run `npm run lint`, `npm run typecheck` and `npm run test`. See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and conventions, and [AGENTS.md](AGENTS.md) for the architecture and the patterns the codebase follows (written for AI coding agents, useful for people too).

## Documentation

| Document | Contents |
|----------|----------|
| [docs/features.md](docs/features.md) | What each feature does and what it needs |
| [docs/self-hosting.md](docs/self-hosting.md) | Running your own instance |
| [docs/architecture.md](docs/architecture.md) | Components, data flow and security model |
| [docs/watering-algorithm.md](docs/watering-algorithm.md) | How watering intervals are calculated |
| [docs/deployment-gate.md](docs/deployment-gate.md) | Blocking merges and Vercel deploys until CI passes |
| [e2e/README.md](e2e/README.md) | End-to-end tests |

## Tech stack

[Nuxt 4](https://nuxt.com) with Vue 3, [Nuxt UI](https://ui.nuxt.com) and Tailwind CSS 4; Nitro server routes; [Supabase](https://supabase.com) for Postgres, storage and login (or [Clerk](https://clerk.com)); `@cursor/sdk` for the AI features; `@vite-pwa/nuxt` and Web Push.

## License

[MIT](LICENSE)
