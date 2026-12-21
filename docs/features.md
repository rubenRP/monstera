# Features

What Monstera does, what each feature needs, and what happens on an instance without it. Plants, sites, the calendar, photos and adaptive watering work with Supabase alone; everything else is optional. Variables are described in [self-hosting.md](./self-hosting.md#2-environment-variables).

| Feature | Needs | Without it |
|---------|-------|------------|
| [Plants and sites](#plants-and-sites) | Supabase | — |
| [Today and care tasks](#today-and-care-tasks) | Supabase | — |
| [Calendar](#calendar) | Supabase | — |
| [Adaptive watering](#adaptive-watering) | Supabase; Open-Meteo (no key) | — |
| [Check-ins](#check-ins) | Supabase | — |
| [AI diagnosis](#ai-diagnosis) | `CURSOR_API_KEY` | The diagnosis page returns an error (503) |
| [Recommendations](#recommendations) | `CURSOR_API_KEY`; Open-Meteo | The recommendations page returns an error (503) |
| [Species profiles](#species-profiles) | `PERENUAL_API_KEY`; `CURSOR_API_KEY` optional | The Variety tab returns an error (503) and the species field offers no suggestions |
| [Push reminders](#push-reminders) | VAPID keys, `CRON_SECRET`, a scheduler | No notifications |
| [Installable app](#installable-app-pwa) | HTTPS | — |
| [Languages](#languages) | — | — |

## Plants and sites

A **site** is a place in your home: indoor, outdoor or semi-outdoor, with window orientation, light level and whether it is covered. Plants in the same site share those conditions.

A **plant** has a name, an optional species, a photo, a health status (healthy, fair, sick, critical) and the details that change how fast it dries: pot size, diameter and material, drainage, substrate, distance to the window, height and age. Plants can be archived (it died, or you gave it away) without losing their history.

Photos are stored in the private `plant-photos` bucket and shown through signed URLs.

Code: [`app/pages/plants/`](../app/pages/plants), [`app/pages/sites/`](../app/pages/sites), [`app/composables/usePlants.ts`](../app/composables/usePlants.ts), schemas in [`shared/utils/plants/schemas.ts`](../shared/utils/plants/schemas.ts) and [`shared/utils/sites/schemas.ts`](../shared/utils/sites/schemas.ts).

## Today and care tasks

The home screen lists today's tasks (water, fertilize, check-in) grouped by site, with overdue tasks flagged and a tab for the next 7 days. A task can be completed, skipped (for watering: "the soil is still wet", which delays the next watering) or postponed by 1 to 3 days; a whole site can be completed at once. A summary shows plants that need attention and your consistency over the last 30 days.

Each plant has at most one pending task of each type; completing it schedules the next one.

Code: [`app/components/home/`](../app/components/home), [`app/composables/useCareTasks.ts`](../app/composables/useCareTasks.ts), [`shared/utils/care/`](../shared/utils/care).

## Calendar

A month view of pending, overdue and planned tasks, filterable by type. Planned tasks are projected from the current intervals and move as you complete earlier ones.

Code: [`app/pages/calendar.vue`](../app/pages/calendar.vue).

## Adaptive watering

The watering interval of each plant starts from a reference (your override, the species profile, an AI estimate or 7 days) and is adjusted for season, pot, substrate, light, placement, indoor humidity, weather, health and your real watering history. Weather comes from [Open-Meteo](https://open-meteo.com/) for the home location set in Settings (default: Madrid); no API key is needed.

Intervals are recalculated when you complete or skip a watering, edit or move a plant, or change Settings. With `CRON_SECRET` and a scheduler they are also recalculated weekly for outdoor and semi-outdoor plants and monthly for indoor ones; without them, only user actions trigger a recalculation.

Details and factors: [watering-algorithm.md](./watering-algorithm.md).

## Check-ins

Every plant gets a periodic check-in task (every 30 days by default) to record how it is doing: health, height, new or dropped leaves, flowering, size changes, notes and a photo.

Code: [`server/utils/care/checkInTask.ts`](../server/utils/care/checkInTask.ts), [`shared/utils/care/checkInSchedule.ts`](../shared/utils/care/checkInSchedule.ts).

## AI diagnosis

Describe the symptoms of a plant, optionally with a photo, and get probable causes, immediate actions and when to worry. When the result suggests a different health status, the app offers to update it. Diagnoses are saved in the plant's history, with their photo.

Needs `CURSOR_API_KEY` ([Cursor API](https://cursor.com)); requests go through [`server/api/diagnose.post.ts`](../server/api/diagnose.post.ts) and prompts live in [`shared/utils/cursor/prompts.ts`](../shared/utils/cursor/prompts.ts).

## Recommendations

Care advice for one plant (watering, fertilizing, light, tips and alerts) based on the plant, its site and the weather forecast for your home location. It can suggest a new base watering interval, which you can apply to the calendar.

Needs `CURSOR_API_KEY`; see [`server/api/recommend.post.ts`](../server/api/recommend.post.ts).

## Species profiles

The Variety tab of a plant shows a care sheet for its species from the [Perenual](https://perenual.com/docs/api) plant API: watering, light, humidity, fertilizing, soil and repotting, toxicity, temperature and pests. Profiles are cached per species in `species_profiles`, shared by all users of the instance. The species field suggests names as you type.

Needs `PERENUAL_API_KEY`. With `CURSOR_API_KEY` too, the AI fills gaps in incomplete profiles (for example on Perenual's free plan) and the species reference for watering can fall back to an AI estimate.

## Push reminders

One notification a day when you have tasks due today or overdue, in your language, with **Done** and **Tomorrow** buttons that complete or postpone those tasks without opening the app. Enable it in Settings; on iPhone, add Monstera to the Home Screen first.

Needs VAPID keys (`NUXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`) and `CRON_SECRET`, plus a scheduler calling `/api/cron/send-daily` (Vercel does it from [`vercel.json`](../vercel.json); other hosts: [scheduled jobs](./self-hosting.md#4-scheduled-jobs-non-vercel)).

Code: [`server/utils/push/`](../server/utils/push), service worker [`public/sw-push.js`](../public/sw-push.js).

## Installable app (PWA)

Monstera installs on phones and desktops from the browser, with its own icon and theme colors in light and dark mode. Installing needs HTTPS.

## Languages

The interface is available in Spanish and English; each user picks a language in Settings, and push notifications use it too. Strings live in [`i18n/locales/`](../i18n/locales).
