// ─── Section types ─────────────────────────────────────────────────────────
// Canonical order used by the Plan view (per-client, standardized structure).
// The RoutineEditor (template library) keeps free order_index ordering since
// coaches may deliberately arrange a template non-canonically while building it.

export const SECTION_TYPE_ORDER = ['warmup', 'core', 'main', 'cardio', 'cooldown', 'custom']

export const SECTION_TYPE_LABELS = {
  warmup: 'Calentamiento',
  core: 'Core',
  main: 'Fuerza principal',
  cardio: 'Cardio',
  cooldown: 'Vuelta a la calma',
  custom: 'Personalizado',
}

export const SECTION_TYPE_DEFAULT_NAMES = {
  warmup: 'CALENTAMIENTO / MOVILIDAD',
  core: 'ACTIVACIÓN CORE',
  main: 'FUERZA / TRABAJO PRINCIPAL',
  cardio: 'COMPLEMENTARIO / CARDIO',
  cooldown: 'VUELTA A LA CALMA',
  custom: '',
}

/**
 * Sort sections by the canonical section_type order (warmup → core → main →
 * cardio → cooldown → custom). Unmatched/null section_type ranks last,
 * alongside 'custom'. Ties within the same type fall back to order_index.
 */
export function sortSectionsCanonical(sections) {
  const rank = (type) => {
    const i = SECTION_TYPE_ORDER.indexOf(type)
    return i === -1 ? SECTION_TYPE_ORDER.length : i
  }
  return [...sections].sort(
    (a, b) => rank(a.section_type) - rank(b.section_type) || a.order_index - b.order_index
  )
}

// ─── Routine metadata labels ────────────────────────────────────────────────

export const GOAL_LABELS = {
  strength: 'Fuerza',
  hypertrophy: 'Hipertrofia',
  endurance: 'Resistencia',
  weight_loss: 'Pérdida de peso',
  mobility: 'Movilidad',
  general: 'General',
}

export const DIFFICULTY_LABELS = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
}

// ─── Exercise display ───────────────────────────────────────────────────────

export const CATEGORY_LABEL = {
  strength: 'FUERZA',
  cardio: 'CARDIO',
  flexibility: 'FLEXIBILIDAD',
  balance: 'EQUILIBRIO',
  plyometric: 'PLIOMÉTRICO',
  other: 'GENERAL',
}

export const EXERCISE_COLORS = [
  'border-cyan-400',
  'border-blue-400',
  'border-orange-400',
  'border-purple-400',
  'border-green-400',
  'border-rose-400',
]
