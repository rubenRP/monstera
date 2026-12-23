// Static marketing site for GitHub Pages: `nuxt generate landing`.
// It reuses the landing components, styles, locales and public assets of the main app,
// but has no auth, database or server routes, so it can be hosted anywhere as plain files.
import { fileURLToPath } from 'node:url'

const fromRoot = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url))

// Umami analytics, baked into the generated HTML only when a website id is given, so forks and
// local builds never report visits to someone else's dashboard.
const umamiWebsiteId = process.env.UMAMI_WEBSITE_ID
const umamiScriptUrl = process.env.UMAMI_SCRIPT_URL || 'https://cloud.umami.is/script.js'

export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxtjs/i18n'],

  components: {
    dirs: [
      { path: fromRoot('app/components/landing'), prefix: 'Landing' },
      {
        path: fromRoot('app/components'),
        pattern: ['AppLogo.vue', 'AppBackground.vue'],
        pathPrefix: false
      }
    ]
  },

  app: {
    head: {
      script: umamiWebsiteId
        ? [{ 'src': umamiScriptUrl, 'defer': true, 'data-website-id': umamiWebsiteId }]
        : []
    }
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      githubUrl:
        process.env.NUXT_PUBLIC_GITHUB_URL
        || 'https://github.com/rubenrp/monstera'
    }
  },

  dir: {
    public: fromRoot('public')
  },

  alias: {
    '#shared': fromRoot('shared')
  },

  compatibilityDate: '2025-01-15',

  nitro: {
    prerender: {
      routes: ['/', '/en'],
      crawlLinks: false
    }
  },

  i18n: {
    defaultLocale: 'es',
    // A static site cannot pick the language on the server, so each one gets its own
    // prerendered URL (/ and /en/); the browser language only redirects on the root.
    strategy: 'prefix_except_default',
    restructureDir: fromRoot('i18n'),
    locales: [
      { code: 'es', name: 'Español', file: 'es.json' },
      { code: 'en', name: 'English', file: 'en.json' }
    ],
    langDir: 'locales',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_locale',
      redirectOn: 'root',
      fallbackLocale: 'es'
    }
  }
})
