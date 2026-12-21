<script setup lang="ts">
import { enUS, esES } from '@clerk/localizations'

definePageMeta({ layout: false })

const { t, locale } = useI18n()
const colorMode = useColorMode()
const { isLoaded, isSignedIn } = useAuth()
usePageTitle(() => t('auth.loginTitle'))

const appearance = computed(() => {
  const dark = colorMode.value === 'dark'
  return {
    variables: {
      colorPrimary: '#16a34a',
      borderRadius: '0.5rem',
      ...(dark
        ? {
            colorBackground: '#1C271D',
            colorText: '#F5F0E4',
            colorTextSecondary: '#A5B1A3',
            colorInputBackground: '#121A13',
            colorInputText: '#F5F0E4',
            colorNeutral: '#F5F0E4'
          }
        : {})
    },
    elements: {
      rootBox: 'w-full',
      cardBox: 'w-full shadow-xl shadow-primary/5'
    }
  }
})

// Keep Clerk's own UI texts in the app language. On a cold load `isLoaded` can already be true
// (SSR auth state) before `window.Clerk` exists, and `updateClerkOptions` throws
// "Missing Clerk instance" then, which turned /login into a 500. Wait for the instance too.
const clerk = useClerk()
watch([isLoaded, clerk, locale], ([loaded, , current]) => {
  if (!import.meta.client || !loaded || !window.Clerk) return
  updateClerkOptions({ localization: current === 'en' ? enUS : esES })
}, { immediate: true })

// Already signed in (e.g. opened /login again): go straight to the app.
watch([isLoaded, isSignedIn], ([loaded, signedIn]) => {
  if (loaded && signedIn) void navigateTo('/')
}, { immediate: true })
</script>

<template>
  <AuthShell>
    <ClientOnly>
      <SignIn
        routing="hash"
        :appearance="appearance"
      />
      <template #fallback>
        <div class="flex justify-center py-10">
          <UIcon
            name="i-lucide-loader-circle"
            class="size-8 text-primary animate-spin"
          />
        </div>
      </template>
    </ClientOnly>
  </AuthShell>
</template>
