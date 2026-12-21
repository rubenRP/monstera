<script setup lang="ts">
import type { HealthStatus, Plant } from '#shared/types/database'

const props = withDefaults(defineProps<{
  plants: Plant[]
  todayTaskCount?: number
  overdueTaskCount?: number
}>(), {
  todayTaskCount: 0,
  overdueTaskCount: 0
})

const { t } = useI18n()

/** Shown after the total, most serious first; healthy plants are implied. */
const ATTENTION_ORDER: HealthStatus[] = ['critical', 'sick', 'fair']
const MAX_ATTENTION_LINKS = 5

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 13) return t('home.greetingMorning')
  if (hour >= 13 && hour < 21) return t('home.greetingAfternoon')
  return t('home.greetingEvening')
})

const attentionPlants = computed(() =>
  props.plants.filter(p => p.health_status === 'critical' || p.health_status === 'sick')
)

/** i18n key of the sentence and the emphasised counts it takes. */
const sentence = computed(() => {
  const overdue = props.overdueTaskCount
  const today = props.todayTaskCount
  const emphasis = {
    overdue: t('home.countOverdue', { count: overdue }, overdue),
    today: t('home.countTasks', { count: today }, today)
  }
  if (overdue > 0 && today > 0) return { key: 'home.sentenceOverdueAndToday', emphasis }
  if (overdue > 0) return { key: 'home.sentenceOverdue', emphasis }
  if (today > 0) return { key: 'home.sentenceToday', emphasis }
  const sick = attentionPlants.value.length
  if (sick > 0) {
    return {
      key: sick === 1 ? 'home.sentenceAttentionOne' : 'home.sentenceAttentionMany',
      emphasis: { plants: t('home.countPlants', { count: sick }, sick) }
    }
  }
  return { key: 'home.sentenceAllGood', emphasis: {} }
})

function healthLabel(status: HealthStatus, count: number): string {
  if (status === 'fair') return count === 1 ? t('home.healthFairOne') : t('home.healthFairMany', { count })
  if (status === 'sick') return count === 1 ? t('home.healthSickOne') : t('home.healthSickMany', { count })
  return count === 1 ? t('home.healthCriticalOne') : t('home.healthCriticalMany', { count })
}

const meta = computed(() => {
  const total = props.plants.length
  const parts = [total === 1 ? t('home.plantTotalOne') : t('home.plantTotal', { count: total })]
  for (const status of ATTENTION_ORDER) {
    const count = props.plants.filter(p => p.health_status === status).length
    if (count > 0) parts.push(healthLabel(status, count))
  }
  if (parts.length === 1) parts.push(t('home.allHealthyShort'))
  return parts.join(' · ')
})
</script>

<template>
  <div
    v-if="plants.length"
    class="space-y-2.5"
  >
    <h1 class="font-serif text-[1.85rem] leading-[1.1] font-normal tracking-tight text-highlighted text-balance">
      {{ greeting }}.
      <i18n-t
        :keypath="sentence.key"
        tag="span"
        scope="global"
      >
        <template
          v-for="(text, slot) in sentence.emphasis"
          :key="slot"
          #[slot]
        >
          <em class="italic text-primary">{{ text }}</em>
        </template>
      </i18n-t>
    </h1>
    <p class="text-sm text-muted">
      {{ meta }}
      <NuxtLink
        to="/plants"
        class="ml-1 font-medium text-primary underline-offset-4 hover:underline"
      >
        {{ t('home.viewAllPlants') }}
      </NuxtLink>
    </p>
    <p
      v-if="attentionPlants.length"
      class="text-sm text-muted"
    >
      <UIcon
        name="i-lucide-heart-pulse"
        class="mr-1 inline-block size-4 align-text-bottom text-error"
      />
      {{ t('home.needsAttention') }}:
      <template
        v-for="(plant, i) in attentionPlants.slice(0, MAX_ATTENTION_LINKS)"
        :key="plant.id"
      >
        <NuxtLink
          :to="`/plants/${plant.id}`"
          class="font-medium text-default underline decoration-default underline-offset-4 hover:text-primary"
        >{{ plant.name }}</NuxtLink><span v-if="i < Math.min(attentionPlants.length, MAX_ATTENTION_LINKS) - 1">, </span>
      </template>
      <span v-if="attentionPlants.length > MAX_ATTENTION_LINKS">
        {{ t('home.morePlants', { count: attentionPlants.length - MAX_ATTENTION_LINKS }) }}
      </span>
    </p>
  </div>
</template>
