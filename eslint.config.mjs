// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    // Single-word page names outside the root app: the static landing app (`landing/`), which the
    // root Nuxt config does not know about, and the auth layers (auth/<provider>), of which the
    // generated config only knows the active one.
    files: ['landing/app/pages/**/*.vue', 'auth/*/app/pages/**/*.vue'],
    rules: {
      'vue/multi-word-component-names': 'off'
    }
  }
)
