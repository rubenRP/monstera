<script setup lang="ts">
// Frame shared by the login pages of every auth provider (`auth/*/app/pages/login.vue`).
const { t } = useI18n()
const showLanding = useRuntimeConfig().public.showLanding as boolean
</script>

<template>
  <div class="relative min-h-screen flex items-center justify-center p-4 bg-default overflow-hidden">
    <AppBackground variant="hero" />
    <div class="relative w-full max-w-md space-y-6">
      <div class="flex items-center justify-center gap-2">
        <AppLogo size="lg" />
        <div>
          <h1 class="text-xl font-bold">
            {{ t('app.title') }}
          </h1>
          <p class="text-sm text-muted">
            {{ t('auth.loginSubtitle') }}
          </p>
        </div>
      </div>

      <slot />

      <div
        v-if="showLanding"
        class="text-center"
      >
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1 text-sm text-muted hover:text-primary"
        >
          <UIcon
            name="i-lucide-arrow-left"
            class="size-4"
          />
          {{ t('auth.backToLanding') }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
