import { describe, expect, it } from 'vitest'
import type { DayLog } from './storage'
import { countWeek, formatWeekCount } from './week'

// The week of 2027-01-04 (Monday) to 2027-01-10 (Sunday), the first of the cut.
const days: Record<string, DayLog> = {
  '2027-01-04': { workout: true },
  '2027-01-05': { workout: true, cardio: true },
  '2027-01-06': { workout: false },
  '2027-01-07': { workout: true, cardio: true },
  // Saturday and Sunday have no workout, and Monday no session: these don't count.
  '2027-01-09': { workout: true },
  '2027-01-10': { workout: true, cardio: true },
  // The week before and the week after don't count either.
  '2027-01-03': { workout: true, cardio: true },
  '2027-01-11': { workout: true, cardio: true },
}

describe('countWeek', () => {
  it('counts workouts on the 5 training days and cardio on the 3 sessions (D-39)', () => {
    expect(countWeek(days, '2027-01-07')).toEqual({
      workouts: { done: 3, total: 5 },
      cardio: { done: 2, total: 3 },
    })
  })

  it('counts the same week from any of its days', () => {
    expect(countWeek(days, '2027-01-04')).toEqual(countWeek(days, '2027-01-10'))
  })

  it('keeps 5 workouts in the Preparação, which asks for 3–4 (D-39)', () => {
    expect(countWeek({}, '2026-12-06')).toEqual({
      workouts: { done: 0, total: 5 },
      cardio: { done: 0, total: 3 },
    })
  })

  it('ignores a monday marked as a cardio session', () => {
    expect(
      countWeek({ '2027-01-04': { cardio: true } }, '2027-01-04').cardio.done,
    ).toBe(0)
  })
})

describe('formatWeekCount', () => {
  it('writes the count as the brief does', () => {
    expect(
      formatWeekCount({
        workouts: { done: 3, total: 5 },
        cardio: { done: 2, total: 3 },
      }),
    ).toBe('Treinos 3/5 · Cardio 2/3')
  })
})
