import { describe, expect, it } from 'vitest'
import { cutMenu, swaps } from '../data/plan'
import type { MealId } from '../data/plan'
import { blockLineOf, SWAP_PLACES, swapOf } from './diet'

const itemOf = (meal: MealId, item: number) =>
  cutMenu.meals.find((candidate) => candidate.id === meal)?.items[item]

describe('swapOf', () => {
  it('places every 9.9 row once, on an item that exists (D-47)', () => {
    expect(SWAP_PLACES.map((place) => place.instead).sort()).toEqual(
      swaps.map((row) => row.instead).sort(),
    )
    const spots = SWAP_PLACES.map((place) => `${place.meal}:${place.item}`)
    expect(new Set(spots).size).toBe(spots.length)
    for (const place of SWAP_PLACES) {
      expect(itemOf(place.meal, place.item)).toBeDefined()
    }
  })

  it('puts each swap under the item it replaces', () => {
    const word: Record<string, string> = {
      '250 g de frango (cru)': '250 g de peito de frango',
      '200 g de carne moída (crua)': '200 g de carne moída',
      '200 g de arroz (cozido)': '200 g de arroz',
      Brócolis: 'brócolis',
      Molhos: 'ketchup',
    }
    for (const place of SWAP_PLACES) {
      expect(itemOf(place.meal, place.item)).toContain(word[place.instead])
    }
  })

  it('gives the "Pode usar" text unchanged', () => {
    expect(swapOf('lunch', 0)).toBe(
      '330 g de batata crua · 180 g de macarrão cozido · 70 g de aveia · 1 tortilla grande',
    )
    expect(swapOf('dinner', 0)).toBe(
      '250 g de lombo suíno · 300 g de camarão · 2 latas de atum em água · 180 g de frango assado sem pele',
    )
  })

  it('has nothing for the other items', () => {
    expect(swapOf('breakfast', 0)).toBeNull()
    expect(swapOf('lunch', 1)).toBeNull()
    expect(swapOf('dinner', 1)).toBeNull()
  })
})

describe('blockLineOf', () => {
  it('picks the 9.8 line of the phase', () => {
    expect(blockLineOf('cut')?.label).toBe('Corte:')
    expect(blockLineOf('maintenance')?.label).toBe('Manutenção e Festas:')
    expect(blockLineOf('holidays')?.label).toBe('Manutenção e Festas:')
    expect(blockLineOf('bulk')?.label).toBe('Bulk:')
  })

  it('has none for the Preparação', () => {
    expect(blockLineOf('prep')).toBeNull()
  })
})
