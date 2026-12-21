<script setup lang="ts">
const { t, locale } = useI18n()
const colorMode = useColorMode()
const showLanding = useRuntimeConfig().public.showLanding as boolean

useLocalePersistence()

const themeColor = computed(() =>
  colorMode.value === 'dark' ? '#121A13' : '#F5F0E4'
)

const manifestHref = computed(() => {
  const theme = colorMode.value === 'dark' ? 'dark' : 'light'
  return `/api/pwa/manifest?lang=${locale.value}&theme=${theme}`
})

const statusBarStyle = computed(() =>
  colorMode.value === 'dark' ? 'black-translucent' : 'default'
)

useHead({
  title: () => t('app.title'),
  link: [
    { key: 'manifest', rel: 'manifest', href: manifestHref }
  ],
  meta: [
    { name: 'description', content: () => t('app.description') },
    { name: 'theme-color', content: themeColor },
    { name: 'apple-mobile-web-app-status-bar-style', content: statusBarStyle },
    { name: 'apple-mobile-web-app-capable', content: 'yes' },
    // A private instance (landing hidden) should stay out of search results.
    ...(showLanding ? [] : [{ name: 'robots', content: 'noindex, nofollow' }])
  ],
  htmlAttrs: {
    lang: () => locale.value
  }
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
