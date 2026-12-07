import { describe, expect, it } from 'vitest'
import { CHART_HEIGHT, WIDE_CHART, chartModel } from './chart'
import type { Weights } from './rules'

const WIDTH = 353
const LEFT = 26
const DAY = (WIDTH - LEFT) / 396

const weights = (entries: Record<string, number>): Weights =>
  Object.fromEntries(Object.entries(entries).map(([date, kg]) => [date, { date, kg }]))

describe('chartModel', () => {
  it('spans 1 Dec 2026 to 31 Dec 2027 in the real width, ~240 px high', () => {
    const model = chartModel({}, '2026-12-06', WIDTH)
    expect(model.width).toBe(WIDTH)
    expect(model.height).toBe(CHART_HEIGHT)
    expect(model.plot.left).toBe(LEFT)
    expect(model.plot.right).toBe(WIDTH)
    // 6 Dec is day 5 from 1 Dec: its middle.
    expect(model.today).toBeCloseTo(LEFT + 5.5 * DAY)
  })

  it('has no today line outside the chart', () => {
    expect(chartModel({}, '2026-11-30', WIDTH).today).toBeNull()
    expect(chartModel({}, '2028-01-01', WIDTH).today).toBeNull()
    expect(chartModel({}, '2027-12-31', WIDTH).today).toBeCloseTo(WIDTH - DAY / 2)
  })

  it('draws the Corte and Bulk bands over their inclusive dates', () => {
    const [cut, bulk, ...rest] = chartModel({}, '2026-12-06', WIDTH).bands
    expect(rest).toEqual([])
    expect(cut?.label).toBe('CORTE')
    expect(cut?.x).toBeCloseTo(LEFT + 34 * DAY)
    expect(cut?.width).toBeCloseTo(84 * DAY)
    expect(bulk?.label).toBe('BULK LIMPO')
    expect(bulk?.x).toBeCloseTo(LEFT + 146 * DAY)
    expect(bulk?.width).toBeCloseTo(231 * DAY)
  })

  it('shows only the plan when nothing is logged', () => {
    const model = chartModel({}, '2026-12-06', WIDTH)
    expect(model.empty).toBe(true)
    expect(model.weighIns).toEqual([])
    expect(model.averages).toEqual([])
    expect(model.plan).toHaveLength(14)
    // 72 to 79 kg, one line per kg: the plan goes from 73 to 78.
    expect(model.ticks.map(({ label }) => label)).toEqual([
      '72',
      '73',
      '74',
      '75',
      '76',
      '77',
      '78',
      '79',
    ])
    expect(model.ticks[0]?.y).toBeCloseTo(model.plot.bottom)
    expect(model.ticks.at(-1)?.y).toBeCloseTo(model.plot.top)
    expect(model.description).toBe(
      'Peso de 1 dez 2026 a 31 dez 2027. Plano: 78 kg em 4 jan, 73 kg em 29 mar e 77,5 kg em 31 dez. Ainda sem pesagens.',
    )
  })

  it('puts the plan points on their days and kilos', () => {
    const model = chartModel({}, '2026-12-06', WIDTH)
    const first = model.plan[0]
    expect(first?.x).toBeCloseTo(LEFT + 34.5 * DAY)
    // 78 kg is 6 of the 7 kg between 72 and 79.
    const { top, bottom } = model.plot
    expect(first?.y).toBeCloseTo(bottom - (6 / 7) * (bottom - top))
    expect(model.plan.at(-1)?.x).toBeCloseTo(WIDTH - DAY / 2)
  })

  it('labels every other month below 520 px and every month from it on', () => {
    const narrow = chartModel({}, '2026-12-06', WIDTH).months
    expect(narrow.map(({ label }) => label)).toEqual([
      'DEZ',
      'FEV',
      'ABR',
      'JUN',
      'AGO',
      'OUT',
      'DEZ',
    ])
    // December has 31 days: the label sits at its middle.
    expect(narrow[0]?.x).toBeCloseTo(LEFT + 15.5 * DAY)
    expect(chartModel({}, '2026-12-06', WIDE_CHART).months).toHaveLength(13)
    expect(chartModel({}, '2026-12-06', WIDE_CHART - 1).months).toHaveLength(7)
  })

  it('plots weigh-ins inside the chart only', () => {
    const model = chartModel(
      weights({ '2026-11-29': 78, '2026-12-01': 78.4, '2028-01-01': 77 }),
      '2026-12-06',
      WIDTH,
    )
    expect(model.empty).toBe(false)
    expect(model.weighIns).toHaveLength(1)
    expect(model.weighIns[0]?.x).toBeCloseTo(LEFT + 0.5 * DAY)
    expect(model.description).toBe(
      'Peso de 1 dez 2026 a 31 dez 2027. Plano: 78 kg em 4 jan, 73 kg em 29 mar e 77,5 kg em 31 dez. 1 pesagem.',
    )
  })

  it('draws the weekly average of valid weeks only, at the middle of the week', () => {
    const model = chartModel(
      weights({
        // Week of 30 Nov: valid, though it starts before the chart.
        '2026-11-30': 78.1,
        '2026-12-01': 78.3,
        '2026-12-02': 78.2,
        // Week of 7 Dec: 2 weigh-ins, not valid.
        '2026-12-07': 78,
        '2026-12-08': 78,
      }),
      '2026-12-08',
      WIDTH,
    )
    expect(model.averages).toHaveLength(1)
    const [point] = model.averages[0] ?? []
    // Thursday 3 Dec is day 2: the middle of the week is its middle.
    expect(point?.x).toBeCloseTo(LEFT + 2.5 * DAY)
    expect(model.weighIns).toHaveLength(4)
    expect(model.description).toBe(
      'Peso de 1 dez 2026 a 31 dez 2027. Plano: 78 kg em 4 jan, 73 kg em 29 mar e 77,5 kg em 31 dez. 4 pesagens; última média semanal 78,2 kg, na semana de 30 nov.',
    )
  })

  it('joins consecutive valid weeks and breaks the line over a missing one', () => {
    const week = (monday: number, kg: number) => ({
      [`2027-01-${String(monday).padStart(2, '0')}`]: kg,
      [`2027-01-${String(monday + 1).padStart(2, '0')}`]: kg,
      [`2027-01-${String(monday + 2).padStart(2, '0')}`]: kg,
    })
    const model = chartModel(
      weights({ ...week(4, 78), ...week(11, 77.6), ...week(25, 77) }),
      '2027-01-28',
      WIDTH,
    )
    expect(model.averages.map((segment) => segment.length)).toEqual([2, 1])
  })

  it('widens the kilos and the grid step for weights far from the plan', () => {
    const model = chartModel(weights({ '2026-12-02': 85.6 }), '2026-12-06', WIDTH)
    const labels = model.ticks.map(({ label }) => label)
    expect(labels[0]).toBe('72')
    expect(labels.at(-1)).toBe('88')
    expect(labels).toHaveLength(9)
  })
})
