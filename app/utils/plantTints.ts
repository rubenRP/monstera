import { plantAvatarTint } from '#shared/utils/plants/avatar'

/**
 * Background + glyph colour for a plant without a photo, greens and creams only.
 * Static strings so Tailwind keeps them; the index comes from plantAvatarTint(name).
 */
const PLANT_TINT_CLASSES = [
  'bg-green-100 text-green-700 dark:bg-green-900/70 dark:text-green-200',
  'bg-slate-200/70 text-green-600 dark:bg-slate-800/70 dark:text-green-300',
  'bg-green-200/45 text-green-800 dark:bg-green-800/45 dark:text-green-200',
  'bg-slate-200/40 text-green-500 dark:bg-slate-800/40 dark:text-green-300',
  'bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-300',
  'bg-green-200/25 text-green-700 dark:bg-green-700/30 dark:text-green-200'
] as const

/** Stable tint classes for a plant name, so each plant keeps its colour across screens. */
export function plantTintClasses(name: string): string {
  return PLANT_TINT_CLASSES[plantAvatarTint(name)]!
}
