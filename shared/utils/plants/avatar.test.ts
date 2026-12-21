import { describe, expect, it } from 'vitest'
import { PLANT_AVATAR_TINT_COUNT, plantAvatarTint } from './avatar'

describe('plantAvatarTint', () => {
  it('is stable and within range', () => {
    const tint = plantAvatarTint('Monstera')
    expect(tint).toBe(plantAvatarTint(' monstera '))
    expect(tint).toBeGreaterThanOrEqual(0)
    expect(tint).toBeLessThan(PLANT_AVATAR_TINT_COUNT)
  })
})
