import { describe, expect, it } from 'vitest'
import { addDays } from './dates'
import type { ISODate } from './dates'
import { averageBetween, suggestion, weeklyAverages } from './rules'
import type { Weight } from './rules'

/** `count` weigh-ins from a Monday on, all with the same kg, so the average is exact. */
const weekOf = (monday: ISODate, kg: number, count = 3): Weight[] =>
  Array.from({ length: count }, (_, i) => ({ date: addDays(monday, i), kg }))

const byDate = (...weeks: Weight[][]) =>
  Object.fromEntries(weeks.flat().map((weight) => [weight.date, weight]))

describe('weeklyAverages', () => {
  it('leaves out a week with only 2 weigh-ins', () => {
    const weighIns = byDate(weekOf('2027-01-18', 77), weekOf('2027-01-25', 76, 2))
    expect(weeklyAverages(weighIns)).toEqual([
      { weekStart: '2027-01-18', average: 77, count: 3 },
    ])
  })

  it('averages Monday to Sunday, oldest week first', () => {
    const weighIns = byDate(
      [
        { date: '2027-01-31', kg: 77 },
        { date: '2027-01-30', kg: 78 },
        { date: '2027-01-25', kg: 79 },
      ],
      weekOf('2027-01-18', 80),
    )
    expect(weeklyAverages(weighIns)).toEqual([
      { weekStart: '2027-01-18', average: 80, count: 3 },
      { weekStart: '2027-01-25', average: 78, count: 3 },
    ])
  })
})

describe('averageBetween', () => {
  it('averages any number of weigh-ins in the range, with the count (D-19)', () => {
    const weighIns = byDate([
      { date: '2027-01-04', kg: 78 },
      { date: '2027-01-06', kg: 77 },
      { date: '2027-01-12', kg: 70 },
    ])
    expect(averageBetween(weighIns, '2027-01-04', '2027-01-10')).toEqual({
      average: 77.5,
      count: 2,
    })
    expect(averageBetween(weighIns, '2027-01-07', '2027-01-11')).toBeNull()
  })
})

describe('suggestion: the cases of the brief', () => {
  it('asks for −150 kcal after two slow comparisons in a row', () => {
    const weighIns = byDate(
      weekOf('2027-01-18', 77),
      weekOf('2027-01-25', 76.8),
      weekOf('2027-02-01', 76.7),
    )
    expect(suggestion('2027-02-05', weighIns)).toMatchObject({
      tone: 'adjust',
      title: '−150 kcal ou +2 mil passos',
    })
  })

  it('asks for +150 kcal when losing more than 1 kg a week', () => {
    const weighIns = byDate(weekOf('2027-01-25', 77), weekOf('2027-02-01', 75.8))
    expect(suggestion('2027-02-05', weighIns)).toMatchObject({
      tone: 'adjust',
      title: '+150 kcal',
    })
  })

  it('keeps the plan at the expected pace', () => {
    const weighIns = byDate(weekOf('2027-01-25', 77), weekOf('2027-02-01', 76.5))
    expect(suggestion('2027-02-05', weighIns)).toEqual({
      tone: 'ok',
      title: 'Manter',
      detail:
        'Médias 77,0 → 76,5 kg: perdendo 0,50 kg por semana, dentro da faixa de 0,4–0,7 kg.',
    })
  })
})

describe('suggestion: before comparing', () => {
  it('has no data without a valid week', () => {
    expect(suggestion('2027-02-05', {})).toMatchObject({
      tone: 'info',
      title: 'Sem dados ainda',
    })
    const twoOnly = byDate(weekOf('2027-02-01', 77, 2))
    expect(suggestion('2027-02-05', twoOnly).title).toBe('Sem dados ainda')
  })

  it('calibrates in the Preparação', () => {
    const weighIns = byDate(weekOf('2026-12-07', 78))
    expect(suggestion('2026-12-20', weighIns)).toEqual({
      tone: 'info',
      title: 'Calibrando',
      detail: 'Continue pesando todo dia; o corte começa em 4 jan.',
    })
  })

  it('only watches in the first 14 days of the cut', () => {
    const weighIns = byDate(weekOf('2027-01-04', 78), weekOf('2027-01-11', 76.5))
    expect(suggestion('2027-01-17', weighIns)).toMatchObject({
      tone: 'info',
      title: 'Só observe',
    })
  })

  it("doesn't react to the first 2 weeks of the cut afterwards either (D-30)", () => {
    const weighIns = byDate(weekOf('2027-01-04', 78), weekOf('2027-01-11', 76.5))
    expect(suggestion('2027-01-19', weighIns)).toEqual({
      tone: 'info',
      title: 'Juntando dados',
      detail: 'Ainda não há semana com 3 pesagens para comparar.',
    })
  })

  it('gathers data with a single week to compare (D-10)', () => {
    const weighIns = byDate(weekOf('2027-01-11', 78), weekOf('2027-01-18', 77))
    expect(suggestion('2027-01-21', weighIns)).toEqual({
      tone: 'info',
      title: 'Juntando dados',
      detail: 'Falta mais uma semana com 3 pesagens para comparar.',
    })
  })

  it("doesn't compare weeks of different phases (D-2)", () => {
    const weighIns = byDate(
      weekOf('2027-03-15', 74),
      weekOf('2027-03-22', 73),
      weekOf('2027-03-29', 73.6),
    )
    expect(suggestion('2027-03-31', weighIns).title).toBe('Juntando dados')
  })

  it('ignores weigh-ins after today', () => {
    const weighIns = byDate(
      weekOf('2027-01-25', 77),
      weekOf('2027-02-01', 76.5),
      weekOf('2027-02-08', 74),
    )
    expect(suggestion('2027-02-05', weighIns).title).toBe('Manter')
  })
})

describe('suggestion: Corte', () => {
  it('asks to confirm after a single slow comparison', () => {
    const weighIns = byDate(
      weekOf('2027-01-18', 77),
      weekOf('2027-01-25', 76.5),
      weekOf('2027-02-01', 76.4),
    )
    expect(suggestion('2027-02-05', weighIns)).toMatchObject({
      tone: 'info',
      title: 'Confirme na próxima semana',
    })
  })

  it('splits the change over the weeks between two valid weeks', () => {
    const weighIns = byDate(weekOf('2027-01-18', 77), weekOf('2027-02-01', 76))
    expect(suggestion('2027-02-05', weighIns).detail).toBe(
      'Médias 77,0 → 76,0 kg: perdendo 0,50 kg por semana, dentro da faixa de 0,4–0,7 kg.',
    )
  })

  it('says when the pace is outside 0,4–0,7 but needs no change', () => {
    const weighIns = byDate(weekOf('2027-01-25', 77), weekOf('2027-02-01', 76.7))
    expect(suggestion('2027-02-05', weighIns)).toMatchObject({
      tone: 'ok',
      detail:
        'Médias 77,0 → 76,7 kg: perdendo 0,30 kg por semana, fora da faixa de 0,4–0,7 kg.',
    })
  })

  it('reads a gain as below 0,25', () => {
    const weighIns = byDate(weekOf('2027-01-25', 77), weekOf('2027-02-01', 77.2))
    expect(suggestion('2027-02-05', weighIns)).toMatchObject({
      title: 'Confirme na próxima semana',
      detail:
        'Médias 77,0 → 77,2 kg: ganhando 0,20 kg por semana, menos de 0,25 kg. Se repetir, ajuste.',
    })
  })
})

describe('suggestion: Manutenção and Festas', () => {
  it('asks for −150 kcal when gaining more than 0,5 kg a week', () => {
    const weighIns = byDate(weekOf('2027-04-05', 73), weekOf('2027-04-12', 73.6))
    expect(suggestion('2027-04-14', weighIns)).toEqual({
      tone: 'adjust',
      title: '−150 kcal',
      detail: 'Médias 73,0 → 73,6 kg: +0,60 kg por semana, acima de +0,5 kg.',
    })
  })

  it('asks for +150 kcal when losing more than 0,5 kg a week', () => {
    const weighIns = byDate(weekOf('2027-04-05', 73.6), weekOf('2027-04-12', 73))
    expect(suggestion('2027-04-14', weighIns)).toMatchObject({
      tone: 'adjust',
      title: '+150 kcal',
    })
  })

  it('keeps the plan within ±0,5 kg', () => {
    const weighIns = byDate(weekOf('2027-04-05', 73), weekOf('2027-04-12', 73.2))
    expect(suggestion('2027-04-14', weighIns)).toMatchObject({
      tone: 'ok',
      title: 'Manter',
    })
  })

  it('uses the same rule in the Festas', () => {
    const weighIns = byDate(weekOf('2027-12-13', 77.5), weekOf('2027-12-20', 78.1))
    expect(suggestion('2027-12-22', weighIns).title).toBe('−150 kcal')
  })
})

describe('suggestion: Bulk', () => {
  it('keeps the plan gaining 0,3–0,7 kg in 4 weeks', () => {
    const weighIns = byDate(weekOf('2027-05-03', 74), weekOf('2027-05-31', 74.5))
    expect(suggestion('2027-06-02', weighIns)).toEqual({
      tone: 'ok',
      title: 'Manter',
      detail:
        'Médias 74,0 → 74,5 kg: ganhando 0,50 kg em 4 semanas, dentro da faixa de 0,3–0,7 kg.',
    })
  })

  it('adds a block below 0,3 kg and takes one away above 1 kg', () => {
    const slow = byDate(weekOf('2027-05-03', 74), weekOf('2027-05-31', 74.1))
    expect(suggestion('2027-06-02', slow)).toMatchObject({
      tone: 'adjust',
      title: '+1 bloco (repita o B ou o C)',
    })
    const fast = byDate(weekOf('2027-05-03', 74), weekOf('2027-05-31', 75.2))
    expect(suggestion('2027-06-02', fast)).toMatchObject({
      tone: 'adjust',
      title: '−1 bloco',
    })
  })

  it('scales a longer gap to 4 weeks (D-11)', () => {
    const weighIns = byDate(weekOf('2027-05-03', 74), weekOf('2027-06-07', 74.5))
    expect(suggestion('2027-06-09', weighIns).detail).toBe(
      'Médias 74,0 → 74,5 kg: ganhando 0,40 kg em 4 semanas, dentro da faixa de 0,3–0,7 kg.',
    )
  })

  it('compares with the latest valid week at least 28 days before', () => {
    const weighIns = byDate(
      weekOf('2027-05-03', 73),
      weekOf('2027-05-10', 74),
      weekOf('2027-06-07', 74.5),
    )
    expect(suggestion('2027-06-09', weighIns)).toMatchObject({ title: 'Manter' })
  })

  it('gathers data without a week 28 days before', () => {
    const weighIns = byDate(weekOf('2027-05-03', 74), weekOf('2027-05-10', 74.2))
    expect(suggestion('2027-05-12', weighIns)).toMatchObject({
      tone: 'info',
      title: 'Juntando dados',
    })
  })
})
