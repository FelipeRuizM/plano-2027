import { describe, expect, it } from 'vitest'
import { cardio, phases } from '../data/plan'
import { addDays, pick, weekdayOf } from './dates'
import {
  cardioOf,
  cardioTypeText,
  deloadOf,
  phaseById,
  phaseOf,
  planWeight,
  planWeightForWeek,
  runRowOf,
  runWalkStep,
  scheduleOf,
  weekInPhase,
} from './plan'

const THURSDAY = 'De manhã cedo ou à noite.'
const SATURDAY = 'Ao ar livre se der; esteira se tiver gelo.'

describe('phaseOf', () => {
  it.each([
    ['2026-12-06', 'Preparação'],
    ['2027-01-04', 'Corte'],
    ['2027-03-28', 'Corte'],
    ['2027-03-29', 'Manutenção'],
    ['2027-04-25', 'Manutenção'],
    ['2027-04-26', 'Bulk limpo'],
    ['2027-12-12', 'Bulk limpo'],
    ['2027-12-13', 'Festas'],
  ])('%s is %s', (date, name) => {
    expect(phaseOf(date).name).toBe(name)
  })

  it('is Preparação before the plan and Festas after it', () => {
    expect(phaseOf('2020-01-01').name).toBe('Preparação')
    expect(phaseOf('2028-06-01').name).toBe('Festas')
  })

  it('has phases back to back, each starting on a Monday', () => {
    phases.slice(1).forEach((phase, i) => {
      expect(phase.start).toBe(addDays(pick(phases, i).end, 1))
      expect(phase.start && weekdayOf(phase.start)).toBe(1)
    })
  })
})

describe('weekInPhase', () => {
  it('counts weeks from the start of the phase', () => {
    expect(weekInPhase('2027-01-18')).toEqual({ n: 3, total: 12 })
    expect(weekInPhase('2027-01-04')).toEqual({ n: 1, total: 12 })
    expect(weekInPhase('2027-01-10')).toEqual({ n: 1, total: 12 })
    expect(weekInPhase('2027-03-28')).toEqual({ n: 12, total: 12 })
  })

  it('rounds the total up (D-8)', () => {
    expect(weekInPhase('2027-04-26')).toEqual({ n: 1, total: 33 })
    expect(weekInPhase('2027-12-31')).toEqual({ n: 3, total: 3 })
  })

  it('is null in the Preparação and after the plan (D-8, D-22)', () => {
    expect(weekInPhase('2026-12-06')).toBeNull()
    expect(weekInPhase('2028-01-01')).toBeNull()
  })
})

describe('deloadOf', () => {
  it('finds the deload week, inclusive at both ends', () => {
    expect(deloadOf('2027-02-17')?.reason).toBe('Recesso da UBCO')
    expect(deloadOf('2027-02-15')?.reason).toBe('Recesso da UBCO')
    expect(deloadOf('2027-02-21')?.reason).toBe('Recesso da UBCO')
  })

  it('is undefined outside the deload weeks', () => {
    expect(deloadOf('2027-02-22')).toBeUndefined()
    expect(deloadOf('2027-02-14')).toBeUndefined()
  })
})

describe('scheduleOf', () => {
  it('gives Pull and zone 2 on Tuesday', () => {
    const tuesday = scheduleOf('2027-01-05')
    expect(tuesday.workout?.name).toBe('Pull')
    expect(tuesday.cardio).toBe('zone2')
    expect(tuesday.day).toBe('Terça')
  })

  it('follows the 9.3 week from Monday to Sunday', () => {
    const days = Array.from({ length: 7 }, (_, i) =>
      scheduleOf(addDays('2027-01-04', i)),
    )
    expect(days.map((day) => day.workout?.name ?? null)).toEqual([
      'Push',
      'Pull',
      'Pernas',
      'Superior',
      'Inferior',
      null,
      null,
    ])
    expect(days.map((day) => day.cardio)).toEqual([
      'light',
      'zone2',
      'light',
      'run',
      'light',
      'outdoor',
      'free',
    ])
    expect(days.map((day) => day.mealPrep)).toEqual([
      false,
      false,
      true,
      false,
      false,
      false,
      true,
    ])
  })
})

describe('runWalkStep', () => {
  it('moves one step every 2 weeks of the cut, from step 1 (D-7)', () => {
    expect(runWalkStep('2027-01-07')).toEqual({
      step: 1,
      text: '8 × (1 min correndo + 1,5 min andando)',
    })
    expect(runWalkStep('2027-01-17')?.step).toBe(1)
    expect(runWalkStep('2027-01-18')?.step).toBe(2)
    expect(runWalkStep('2027-03-27')).toEqual({
      step: 6,
      text: '30–35 min sem parar (≈ 5 km)',
    })
  })

  it('is null outside the cut', () => {
    expect(runWalkStep('2027-04-01')).toBeNull()
    expect(runWalkStep('2027-01-03')).toBeNull()
  })
})

describe('cardioOf', () => {
  it('fills zone 2 with the minutes of the phase', () => {
    expect(cardioOf('2026-12-08')).toEqual({
      kind: 'zone2',
      session: true,
      title: 'Zona 2 · 20 min',
      detail: [
        'caminhada inclinada na esteira (8–12%, 5–6 km/h) ou caminhada rápida na rua. De manhã cedo ou à noite, com banho em casa.',
      ],
    })
    expect(cardioOf('2027-01-05').title).toBe('Zona 2 · 30–40 min')
    expect(cardioOf('2027-05-04').title).toBe('Zona 2 · 30 min')
  })

  it('gives the run-walk step of the week on Thursday and Saturday of the cut', () => {
    const step1 = '8 × (1 min correndo + 1,5 min andando)'
    expect(cardioOf('2027-01-07')).toEqual({
      kind: 'run',
      session: true,
      title: 'Corre-anda · etapa 1',
      detail: [step1, THURSDAY],
    })
    expect(cardioOf('2027-01-09')).toEqual({
      kind: 'outdoor',
      session: true,
      title: 'Corre-anda · etapa 1',
      detail: [step1, SATURDAY],
    })
  })

  it('walks in the Preparação and runs easy in the Festas', () => {
    expect(cardioOf('2026-12-12').title).toBe('Caminhada rápida, 20–30 min')
    expect(cardioOf('2027-12-18').title).toBe('Corrida leve, 5 km')
  })

  it('follows the Bulk rows by date', () => {
    expect(cardioOf('2027-05-29').title).toBe(
      '5 km, meta de menos de 30 min até 30 mai',
    )
    expect(cardioOf('2027-06-05').title).toBe(
      'Corrida longa, subindo ~10% por semana até 10 km (meta: 30 set)',
    )
    expect(cardioOf('2027-10-02').title).toBe('Corrida longa, 8–10 km')
    expect(cardioOf('2027-10-07')).toEqual({
      kind: 'run',
      session: true,
      title: '5 km leves',
      detail: [THURSDAY],
    })
  })

  it('has no session on light and free days (D-17)', () => {
    expect(cardioOf('2027-01-04')).toEqual({
      kind: 'light',
      session: false,
      title: 'Leve',
      detail: [
        'Só 10 min de caminhada leve no fim do treino, se quiser. Nada que deixe suado antes da aula.',
      ],
    })
    expect(cardioOf('2027-01-10')).toEqual({
      kind: 'free',
      session: false,
      title: 'Livre',
      detail: ['Dia livre: só os passos.'],
    })
  })
})

describe('runRowOf', () => {
  it('finds the 9.6 row by phase, and by date in the Bulk', () => {
    expect(runRowOf('2026-12-06').label).toBe('Preparação')
    expect(runRowOf('2027-03-28').label).toBe('Corte')
    expect(runRowOf('2027-04-25').label).toBe('Manutenção')
    expect(runRowOf('2027-05-30').label).toBe('Bulk, até 30 mai')
    expect(runRowOf('2027-05-31').label).toBe('Bulk, 31 mai a 30 set')
    expect(runRowOf('2027-09-30').label).toBe('Bulk, 31 mai a 30 set')
    expect(runRowOf('2027-10-01').label).toBe('Bulk, depois de 30 set')
    expect(runRowOf('2027-12-13').label).toBe('Festas')
  })
})

describe('cardioTypeText', () => {
  it('fills the zone 2 minutes of the phase and leaves the other texts alone', () => {
    const light = pick(cardio.types, 0)
    const zone2 = pick(cardio.types, 2)
    expect(zone2.kind).toBe('zone2')
    expect(cardioTypeText(zone2, phaseById('cut'))).toBe(
      'Zona 2 · 30–40 min: caminhada inclinada na esteira (8–12%, 5–6 km/h) ou caminhada rápida na rua. De manhã cedo ou à noite, com banho em casa.',
    )
    expect(cardioTypeText(light, phaseById('cut'))).toBe(light.text)
  })
})

describe('planWeight', () => {
  it('interpolates the 9.12 points', () => {
    expect(planWeight('2026-12-20')).toBeNull()
    expect(planWeight('2027-01-04')).toBe(78)
    expect(planWeight('2027-02-15')).toBeCloseTo(75.4, 10)
    expect(planWeight('2027-03-29')).toBe(73)
  })

  it('keeps the last value after the last point', () => {
    expect(planWeight('2027-12-31')).toBe(77.5)
    expect(planWeight('2028-03-01')).toBe(77.5)
  })

  it('uses the Monday for the week (D-9)', () => {
    expect(planWeightForWeek('2027-02-19')).toBeCloseTo(75.4, 10)
    expect(planWeightForWeek('2027-01-10')).toBe(78)
    expect(planWeightForWeek('2027-01-03')).toBeNull()
  })
})
