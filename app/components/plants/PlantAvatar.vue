<script setup lang="ts">
import { plantGlyph } from '#shared/utils/plants/plantGlyph'

const props = withDefaults(defineProps<{
  name: string
  species?: string | null
  photoSrc?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
}>(), {
  species: null,
  photoSrc: null,
  size: 'md'
})

const SIZE_CLASSES = {
  sm: 'size-9 rounded-lg',
  md: 'size-11 rounded-xl',
  lg: 'size-16 rounded-2xl',
  xl: 'size-24 rounded-3xl'
} as const

const GLYPH_SIZE_CLASSES = {
  sm: 'size-5',
  md: 'size-7',
  lg: 'size-10',
  xl: 'size-14'
} as const

const failed = ref(false)
watch(() => props.photoSrc, () => {
  failed.value = false
})

const glyph = computed(() => plantGlyph(props.species, props.name))
const tint = computed(() => plantTintClasses(props.name))
</script>

<template>
  <img
    v-if="photoSrc && !failed"
    :src="photoSrc"
    alt=""
    loading="lazy"
    class="object-cover shrink-0 ring-1 ring-inset ring-default"
    :class="SIZE_CLASSES[size]"
    @error="failed = true"
  >
  <span
    v-else
    aria-hidden="true"
    class="flex items-center justify-center shrink-0 select-none"
    :class="[SIZE_CLASSES[size], tint]"
  >
    <PlantsPlantGlyph
      :glyph="glyph"
      :class="GLYPH_SIZE_CLASSES[size]"
    />
  </span>
</template>
