/**
 * Botanical glyph shown for a plant without a photo, picked from its species (or name).
 * The glyph only has to suggest the plant's shape: a big split leaf, a rosette, blades, fronds…
 */
export type PlantGlyph
  = | 'monstera'
    | 'succulent'
    | 'blades'
    | 'palm'
    | 'clover'
    | 'paddle'
    | 'trailing'
    | 'leafy'

/** First match wins, so more specific shapes come first. Patterns run on accent-free lowercase text. */
const GLYPH_RULES: [PlantGlyph, RegExp][] = [
  ['monstera', /monstera|costilla|philodendron|filodendro|rhaphidophora|thaumatophyllum|swiss cheese/],
  ['blades', /sansevieria|trifasciata|snake plant|lengua de suegra|espada de|yucca|dracaena|chlorophytum|cinta|spider plant|zamioculcas/],
  ['succulent', /crassula|echeveria|aloe|haworthi|sedum|kalanchoe|cact|opuntia|mammillaria|graptopetalum|jade|suculent|succulent|portulacaria|gasteria|agave|lithops|sempervivum|euphorbia/],
  ['palm', /palm|howea|kentia|chamaedorea|dypsis|areca|phoenix|rhapis|livistona|washingtonia|cycas|beaucarnea|ravenea/],
  ['clover', /oxalis|trebol|trifolium|clover|pilea|moneda/],
  ['paddle', /strelitzia|ave del paraiso|bird of paradise|musa|banan|calathea|goeppertia|maranta|ctenanthe|stromanthe|alocasia|colocasia|spathiphyllum|anthurium|ficus lyrata/],
  ['trailing', /pothos|epipremnum|potus|hedera|hiedra|ivy|tradescantia|ceropegia|string of|rosario|hoya|scindapsus|curio|senecio|peperomia|columnea/]
]

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
}

/** Species first (more reliable), then the plant's own name; 'leafy' when nothing matches. */
export function plantGlyph(species: string | null | undefined, name?: string | null): PlantGlyph {
  for (const text of [species, name]) {
    if (!text?.trim()) continue
    const haystack = normalize(text)
    const match = GLYPH_RULES.find(([, pattern]) => pattern.test(haystack))
    if (match) return match[0]
  }
  return 'leafy'
}
