import { describe, expect, it } from 'vitest'
import { plantGlyph } from './plantGlyph'

describe('plantGlyph', () => {
  it('recognises common houseplants by species', () => {
    expect(plantGlyph('Monstera deliciosa')).toBe('monstera')
    expect(plantGlyph('Crassula ovata')).toBe('succulent')
    expect(plantGlyph('Dracaena trifasciata')).toBe('blades')
    expect(plantGlyph('Howea forsteriana')).toBe('palm')
    expect(plantGlyph('Oxalis tetraphylla')).toBe('clover')
    expect(plantGlyph('Strelitzia nicolai')).toBe('paddle')
    expect(plantGlyph('Epipremnum aureum')).toBe('trailing')
  })

  it('falls back to the plant name, ignoring accents and case', () => {
    expect(plantGlyph(null, 'Trébol afortunado')).toBe('clover')
    expect(plantGlyph('', 'Ave del Paraíso')).toBe('paddle')
  })

  it('prefers the species over the name', () => {
    expect(plantGlyph('Sansevieria trifasciata', 'Mi palmera')).toBe('blades')
  })

  it('uses a generic leaf when nothing matches', () => {
    expect(plantGlyph('Ficus elastica', 'Gomero')).toBe('leafy')
    expect(plantGlyph(null, null)).toBe('leafy')
  })
})
