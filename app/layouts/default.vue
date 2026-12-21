<script setup lang="ts">
import { isTopLevelPath, parentPath } from '#shared/utils/navigation/parentPath'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { online } = useOnlineStatus()
const { count: todayTaskCount, ensureLoaded: ensureTodayTaskCount } = useTodayTaskCount()

const nav = computed(() => [
  { to: '/', label: t('nav.today'), icon: 'i-lucide-home' },
  { to: '/plants', label: t('nav.plants'), icon: 'i-lucide-leaf' },
  { to: '/calendar', label: t('nav.calendar'), icon: 'i-lucide-calendar' },
  { to: '/sites', label: t('nav.sites'), icon: 'i-lucide-map-pin' },
  { to: '/settings', label: t('nav.settings'), icon: 'i-lucide-settings' }
])

/** Mobile bar: settings and the "+" menu live in the header, so the bar keeps four plain tabs. */
const mobileNav = computed(() => nav.value.slice(0, 4))

const todayBadge = computed(() => {
  const n = todayTaskCount.value ?? 0
  if (n <= 0) return null
  return n > 9 ? '9+' : String(n)
})

onMounted(() => {
  void ensureTodayTaskCount()
})

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const showBack = computed(() => !isTopLevelPath(route.path))

/** In-app history when available; otherwise the logical parent (standalone PWA has no browser back). */
function goBack() {
  if (import.meta.client && window.history.state?.back) {
    router.back()
    return
  }
  void navigateTo(parentPath(route.path), { replace: true })
}
</script>

<template>
  <div class="relative min-h-screen flex flex-col md:flex-row pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
    <aside class="hidden md:flex md:flex-col md:w-56 md:border-r md:border-default md:min-h-screen md:p-4 md:sticky md:top-0">
      <NuxtLink
        to="/"
        class="flex items-center gap-2 font-serif font-semibold text-xl tracking-tight text-primary mb-8 px-2"
      >
        <AppLogo />
        Monstera
      </NuxtLink>
      <AppQuickAddMenu side="right">
        <UButton
          icon="i-lucide-plus"
          block
          class="mb-4 rounded-full"
          :label="t('quickAdd.button')"
        />
      </AppQuickAddMenu>
      <nav
        class="flex flex-col gap-0.5"
        :aria-label="t('nav.mainNav')"
      >
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
          :class="isActive(item.to) ? 'bg-primary/8 text-primary font-semibold' : 'text-muted font-medium hover:bg-elevated hover:text-default'"
        >
          <UIcon
            :name="item.icon"
            class="w-5 h-5"
          />
          {{ item.label }}
          <span
            v-if="item.to === '/' && todayBadge"
            class="ml-auto rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-inverted tabular-nums"
            :aria-label="t('nav.todayBadgeAria', { count: todayTaskCount ?? 0 })"
          >{{ todayBadge }}</span>
        </NuxtLink>
      </nav>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <p
        v-if="!online"
        role="status"
        class="order-first border-b border-warning/30 bg-warning/15 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top,0px))] text-center text-sm text-highlighted md:pt-2"
      >
        <UIcon
          name="i-lucide-wifi-off"
          class="mr-1 inline size-4 align-text-bottom"
        />
        {{ t('pwa.offline') }}
      </p>
      <header class="sticky top-0 z-40 bg-default/90 backdrop-blur-md px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top,0px))] md:hidden">
        <div class="max-w-lg mx-auto flex items-center justify-between">
          <UButton
            v-if="showBack"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            class="-ml-2"
            :label="t('common.back')"
            @click="goBack"
          />
          <NuxtLink
            v-else
            to="/"
            class="flex items-center gap-2 font-serif font-semibold text-xl tracking-tight text-primary"
          >
            <AppLogo />
            Monstera
          </NuxtLink>
          <div class="flex items-center gap-1">
            <UColorModeButton />
            <UButton
              to="/settings"
              icon="i-lucide-settings"
              color="neutral"
              variant="ghost"
              :aria-label="t('nav.settings')"
              :class="isActive('/settings') ? 'text-primary' : ''"
            />
            <AppQuickAddMenu side="bottom">
              <UButton
                icon="i-lucide-plus"
                class="ml-1 size-9 justify-center rounded-full"
                :aria-label="t('quickAdd.button')"
              />
            </AppQuickAddMenu>
          </div>
        </div>
      </header>

      <header class="hidden md:flex px-6 py-3 items-center justify-between">
        <UButton
          v-if="showBack"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          :label="t('common.back')"
          @click="goBack"
        />
        <span v-else />
        <UColorModeButton />
      </header>

      <main class="flex-1 px-4 py-4 md:px-6 max-w-lg md:max-w-2xl w-full mx-auto">
        <slot />
      </main>
    </div>

    <nav
      class="fixed bottom-0 inset-x-0 z-40 border-t border-default bg-default/95 backdrop-blur-md md:hidden pb-[max(0.5rem,env(safe-area-inset-bottom,0px))]"
      :aria-label="t('nav.mainNav')"
    >
      <div class="max-w-lg mx-auto flex items-stretch px-1 pt-1.5">
        <NuxtLink
          v-for="item in mobileNav"
          :key="item.to"
          :to="item.to"
          class="relative flex flex-1 flex-col items-center justify-center gap-1 min-h-12 px-0.5 pt-1 pb-1.5 text-[11px] leading-none transition-colors"
          :class="isActive(item.to) ? 'text-primary font-semibold' : 'text-muted font-medium hover:text-default'"
          :aria-current="isActive(item.to) ? 'page' : undefined"
        >
          <span class="relative">
            <UIcon
              :name="item.icon"
              class="w-5 h-5"
            />
            <span
              v-if="item.to === '/' && todayBadge"
              class="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-primary px-1 py-0.5 text-center text-[10px] font-semibold leading-none text-inverted tabular-nums ring-2 ring-default"
              :aria-label="t('nav.todayBadgeAria', { count: todayTaskCount ?? 0 })"
            >{{ todayBadge }}</span>
          </span>
          {{ item.label }}
          <span
            class="size-1 rounded-full"
            :class="isActive(item.to) ? 'bg-primary' : 'bg-transparent'"
            aria-hidden="true"
          />
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>
