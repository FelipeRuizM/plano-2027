/**
 * How the Dieta and Hoje tabs read 9.7 to 9.9 together (D-47): which 9.9 swap goes under
 * which item of the 9.7 menu, and which 9.8 line belongs to a phase.
 */
import { calorieBlocks, swaps } from '../data/plan'
import type { Labeled, MealId, PhaseId } from '../data/plan'

export interface SwapPlace {
  /** The 9.9 "No lugar de" cell, as in plan.ts. */
  instead: string
  meal: MealId
  /** Index into the meal's items. */
  item: number
}

/** Each 9.9 row under the 9.7 item it replaces (D-47). */
export const SWAP_PLACES: readonly SwapPlace[] = [
  // "250 g de peito de frango em cubos (peso cru)…"
  { instead: '250 g de frango (cru)', meal: 'dinner', item: 0 },
  // "200 g de carne moída extra magra (peso cru)…"
  { instead: '200 g de carne moída (crua)', meal: 'lunch', item: 2 },
  // "200 g de arroz cozido"
  { instead: '200 g de arroz (cozido)', meal: 'lunch', item: 0 },
  // "200 g de brócolis (congelado serve)"
  { instead: 'Brócolis', meal: 'lunch', item: 3 },
  // "1 colher de sopa de ketchup", the only sauce of the menu.
  { instead: 'Molhos', meal: 'dinner', item: 3 },
]

/** The 9.9 "Pode usar" for an item of the menu, or null when it has no swap. */
export function swapOf(meal: MealId, item: number): string | null {
  const place = SWAP_PLACES.find(
    (candidate) => candidate.meal === meal && candidate.item === item,
  )
  if (!place) return null
  const swap = swaps.find((row) => row.instead === place.instead)
  if (!swap) throw new RangeError(`No swap for ${place.instead}`)
  return swap.use
}

/** 9.8 "Corte:", "Manutenção e Festas:" and "Bulk:", by phase. The Preparação has none. */
const BLOCK_LINE: Record<PhaseId, number | null> = {
  prep: null,
  cut: 0,
  maintenance: 1,
  holidays: 1,
  bulk: 2,
}

/** The 9.8 line that says how a phase uses the blocks, or null. */
export function blockLineOf(phase: PhaseId): Labeled | null {
  const index = BLOCK_LINE[phase]
  return index === null ? null : (calorieBlocks.byPhase[index] ?? null)
}
