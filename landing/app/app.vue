<script setup lang="ts">
const { t, locale } = useI18n()
const colorMode = useColorMode()
const baseURL = useRuntimeConfig().app.baseURL

const themeColor = computed(() =>
  colorMode.value === 'dark' ? '#18191B' : '#F5F0E4'
)

useHead({
  title: () => `${t('app.title')} · ${t('landing.hero.badge')}`,
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` },
    { rel: 'icon', type: 'image/png', sizes: '32x32', href: `${baseURL}favicon-32x32.png` },
    { rel: 'apple-touch-icon', href: `${baseURL}apple-touch-icon.png` }
  ],
  meta: [
    { name: 'theme-color', content: themeColor },
    { property: 'og:title', content: () => t('app.title') },
    { property: 'og:description', content: () => t('landing.hero.subtitle') },
    { property: 'og:type', content: 'website' }
  ],
  htmlAttrs: {
    lang: () => locale.value
  }
})
</script>

<template>
  <UApp>
    <NuxtPage />
  </UApp>
</template>
