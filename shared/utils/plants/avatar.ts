/** Number of plant tints available (see PLANT_TINT_CLASSES in app/utils/plantTints.ts). */
export const PLANT_AVATAR_TINT_COUNT = 6

/** Stable tint index for a name, so each plant keeps its colour across screens. */
export function plantAvatarTint(name: string): number {
  let hash = 0
  for (const ch of name.trim().toLowerCase()) {
    hash = (hash * 31 + ch.codePointAt(0)!) >>> 0
  }
  return hash % PLANT_AVATAR_TINT_COUNT
}
