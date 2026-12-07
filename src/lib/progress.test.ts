import { describe, expect, it } from 'vitest'
import { describeState, recentWeighIns, weekSummary } from './progress'
import { emptyState } from './storage'
import type { AppState, WeighIn } from './storage'

const STAMP = '2027-01-05T07:12:03-08:00'
const weighIn = (date: string, kg: number): WeighIn => ({ date, kg, savedAt: STAMP })
const byDate = (...entries: WeighIn[]) =>
  Object.fromEntries(entries.map((entry) => [entry.date, entry]))

describe('weekSummary', () => {
  it('averages any number of weigh-ins of the week, with the count (D-19)', () => {
    const summary = weekSummary(
      '2027-01-20',
      byDate(
        weighIn('2027-01-17', 80), // the Sunday before: another week
        weighIn('2027-01-18', 77.2),
        weighIn('2027-01-20', 77),
      ),
    )
    expect(summary.average).toBeCloseTo(77.1)
    expect(summary.count).toBe(2)
    // The plan of the week is the Monday's: 77 kg on 18 Jan (D-9).
    expect(summary.plan).toBe(77)
    expect(summary.difference).toBeCloseTo(0.1)
  })

  it('has no plan nor difference before the plan starts', () => {
    expect(weekSummary('2026-12-06', byDate(weighIn('2026-12-06', 78.4)))).toEqual({
      average: 78.4,
      count: 1,
      plan: null,
      difference: null,
    })
  })

  it('has no average nor difference in a week with no weigh-in', () => {
    expect(weekSummary('2027-01-20', {})).toEqual({
      average: null,
      count: 0,
      plan: 77,
      difference: null,
    })
  })
})

describe('recentWeighIns', () => {
  it('lists the latest 14, newest first', () => {
    const entries = Array.from({ length: 20 }, (_, i) =>
      weighIn(`2027-01-${String(i + 1).padStart(2, '0')}`, 78 - i / 10),
    )
    const recent = recentWeighIns(byDate(...entries))
    expect(recent).toHaveLength(14)
    expect(recent[0]?.date).toBe('2027-01-20')
    expect(recent.at(-1)?.date).toBe('2027-01-07')
  })
})

describe('describeState', () => {
  it('counts the weigh-ins with their dates and the days with a mark', () => {
    const state: AppState = {
      version: 1,
      weighIns: byDate(
        weighIn('2027-03-20', 74),
        weighIn('2026-12-06', 78.4),
        weighIn('2027-01-04', 78),
      ),
      days: {
        '2027-01-04': { workout: true },
        '2027-01-05': { meals: { lunch: true } },
        // Only unmarked boxes: not a day with marks.
        '2027-01-06': { cardio: false, meals: { snack: false } },
      },
    }
    expect(describeState(state)).toBe(
      '3 pesagens (6 dez 2026 a 20 mar 2027) e 2 dias com marcações',
    )
  })

  it('handles one weigh-in, none, and nothing at all', () => {
    expect(
      describeState({ ...emptyState(), weighIns: byDate(weighIn('2027-01-04', 78)) }),
    ).toBe('1 pesagem (4 jan 2027) e 0 dias com marcações')
    expect(
      describeState({ ...emptyState(), days: { '2027-01-04': { steps: true } } }),
    ).toBe('nenhuma pesagem e 1 dia com marcações')
    expect(describeState(emptyState())).toBe('nenhum registro')
  })
})
