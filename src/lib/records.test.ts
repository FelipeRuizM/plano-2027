import { describe, expect, it } from 'vitest'
import { recordWeight, setDayFlag, setMeal } from './records'
import { emptyState } from './storage'
import type { AppState } from './storage'

const STAMP = '2027-01-05T07:12:03-08:00'

const sample = (): AppState => ({
  version: 1,
  weighIns: {
    '2027-01-05': { date: '2027-01-05', kg: 77.4, waistCm: 88, savedAt: STAMP },
  },
  days: { '2027-01-05': { workout: true, meals: { breakfast: true } } },
})

describe('setDayFlag', () => {
  it('marks a flag and keeps the rest of the day', () => {
    const before = sample()
    const after = setDayFlag(before, '2027-01-05', 'cardio', true)
    expect(after.days['2027-01-05']).toEqual({
      workout: true,
      cardio: true,
      meals: { breakfast: true },
    })
    expect(before).toEqual(sample())
  })

  it('starts a day that has no log yet', () => {
    expect(setDayFlag(emptyState(), '2027-01-06', 'steps', true).days).toEqual({
      '2027-01-06': { steps: true },
    })
  })

  it('unmarks a flag', () => {
    const after = setDayFlag(sample(), '2027-01-05', 'workout', false)
    expect(after.days['2027-01-05']?.workout).toBe(false)
  })
})

describe('setMeal', () => {
  it('marks a meal and keeps the others', () => {
    const before = sample()
    const after = setMeal(before, '2027-01-05', 'lunch', true)
    expect(after.days['2027-01-05']).toEqual({
      workout: true,
      meals: { breakfast: true, lunch: true },
    })
    expect(before).toEqual(sample())
  })

  it('starts the meals of a new day', () => {
    expect(setMeal(emptyState(), '2027-01-06', 'snack', true).days).toEqual({
      '2027-01-06': { meals: { snack: true } },
    })
  })
})

describe('recordWeight', () => {
  it('replaces the weight of the day and keeps its waist', () => {
    const before = sample()
    const after = recordWeight(before, '2027-01-05', 77.1, '2027-01-05T08:00:00-08:00')
    expect(after.weighIns['2027-01-05']).toEqual({
      date: '2027-01-05',
      kg: 77.1,
      waistCm: 88,
      savedAt: '2027-01-05T08:00:00-08:00',
    })
    expect(before).toEqual(sample())
  })

  it('logs a new day without a waist', () => {
    expect(
      recordWeight(sample(), '2027-01-06', 77, STAMP).weighIns['2027-01-06'],
    ).toEqual({
      date: '2027-01-06',
      kg: 77,
      savedAt: STAMP,
    })
  })
})
