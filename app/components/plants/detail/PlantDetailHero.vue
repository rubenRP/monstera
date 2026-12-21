<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import type { Plant } from '#shared/types/database'
import { HEALTH_ICONS } from '#shared/constants/plants'
import { plantGlyph } from '#shared/utils/plants/plantGlyph'

const props = defineProps<{
  plant: Plant
  photoSrc: string | null
  menuItems: DropdownMenuItem[][]
}>()

const { t } = useI18n()
const { healthLabel } = usePlantEnumLabels()

/** Text colour per health status; the icon and label carry the meaning, colour only reinforces it. */
const HEALTH_TEXT_CLASSES = {
  healthy: 'text-success',
  fair: 'text-warning',
  sick: 'text-warning',
  critical: 'text-error'
} as const

const glyph = computed(() => plantGlyph(props.plant.species, props.plant.name))
const plateTint = computed(() => plantTintClasses(props.plant.name))
</script>

<template>
  <header class="space-y-3">
    <div
      class="relative -mx-4 -mt-4 overflow-hidden md:mx-0 md:mt-0 md:rounded-3xl"
      :class="photoSrc ? 'bg-elevated' : plateTint"
    >
      <img
        v-if="photoSrc"
        :src="photoSrc"
        :alt="plant.name"
        class="aspect-[4/3] w-full object-cover md:aspect-[16/9]"
      >
      <div
        v-else
        class="flex h-52 w-full items-center justify-center overflow-hidden md:h-60"
      >
        <PlantsPlantGlyph
          :glyph="glyph"
          class="size-44 -rotate-6 md:size-52"
        />
      </div>

      <span
        v-if="plant.site?.name"
        class="eyebrow absolute bottom-3 left-4 rounded-md border border-default bg-default/90 px-2 py-1 text-highlighted backdrop-blur-sm"
      >
        {{ plant.site.name }}
      </span>

      <UDropdownMenu
        :items="menuItems"
        :content="{ align: 'end' }"
      >
        <UButton
          icon="i-lucide-ellipsis-vertical"
          color="neutral"
          variant="outline"
          class="absolute right-3 top-3 rounded-full bg-default/85 text-highlighted shadow-sm backdrop-blur-md"
          :aria-label="t('plants.moreActionsAria')"
        />
      </UDropdownMenu>
    </div>

    <div class="min-w-0">
      <h1 class="font-serif text-[2rem] leading-tight font-normal tracking-tight text-highlighted md:text-4xl">
        {{ plant.name }}
      </h1>
      <p
        v-if="plant.species"
        class="truncate font-serif text-base italic text-muted"
      >
        {{ plant.species }}
      </p>
      <p
        class="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold"
        :class="HEALTH_TEXT_CLASSES[plant.health_status]"
      >
        <UIcon
          :name="HEALTH_ICONS[plant.health_status]"
          class="size-4"
        />
        {{ healthLabel(plant.health_status) }}
      </p>
    </div>
  </header>
</template>
