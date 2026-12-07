/**
 * Geometry of the Progresso chart (CLAUDE.md §6). Pure, so it is tested without a DOM: the
 * component only draws what this returns.
 */
import { phases, planWeights } from '../data/plan'
import {
  addDays,
  diffDays,
  formatDateWithYear,
  formatMonthShort,
  formatShortDate,
  monthStarts,
} from './dates'
import type { ISODate } from './dates'
import { countText, formatDecimal, formatKg, formatPlain } from './format'
import { weeklyAverages } from './rules'
import type { Weights } from './rules'

export const CHART_START: ISODate = '2026-12-01'
export const CHART_END: ISODate = '2027-12-31'
export const CHART_HEIGHT = 240
/** From this width on, every month gets a label; below it, every other month (§6). */
export const WIDE_CHART = 520

const DAYS = diffDays(CHART_START, CHART_END) + 1
/** Room for the kg labels on the left, the month labels below and the band names on top. */
const GUTTER = { left: 26, bottom: 22, top: 22 }
/** The phases drawn as bands (CLAUDE.md §6). */
const BAND_PHASES: readonly string[] = ['cut', 'bulk']

export interface Point {
  x: number
  y: number
}

export interface Band {
  label: string
  x: number
  width: number
}

export interface Tick {
  y: number
  label: string
}

export interface MonthLabel {
  x: number
  label: string
}

export interface ChartModel {
  width: number
  height: number
  plot: { left: number; right: number; top: number; bottom: number }
  /** Corte and Bulk, filled with the rule color, from the top edge to the plot's bottom. */
  bands: Band[]
  /** The 9.12 points: straight lines between them are the interpolation. */
  plan: Point[]
  /** Averages of the valid weeks, at the middle of each week; a missing week breaks the line (D-42). */
  averages: Point[][]
  weighIns: Point[]
  /** x of today, or null when today is outside the chart. */
  today: number | null
  ticks: Tick[]
  months: MonthLabel[]
  /** No weigh-in to draw: only the plan is shown (CLAUDE.md §6). */
  empty: boolean
  /** What the chart shows, for screen readers. */
  description: string
}

const inChart = (date: ISODate) => CHART_START <= date && date <= CHART_END

/** The middle of a week, as a date: its Thursday, whose middle is the week's middle. */
const middleOf = (monday: ISODate) => addDays(monday, 3)

/** Grid step in kg for a span of kilos, so the labels stay apart on a phone. */
const stepFor = (span: number) => (span <= 8 ? 1 : span <= 16 ? 2 : 5)

export function chartModel(
  weighIns: Weights,
  today: ISODate,
  width: number,
): ChartModel {
  const plot = {
    left: GUTTER.left,
    right: width,
    top: GUTTER.top,
    bottom: CHART_HEIGHT - GUTTER.bottom,
  }
  const dayWidth = (plot.right - plot.left) / DAYS
  /** The left edge of a day. */
  const startX = (date: ISODate) => plot.left + diffDays(CHART_START, date) * dayWidth
  /** The middle of a day. */
  const dayX = (date: ISODate) => startX(date) + dayWidth / 2

  const logged = Object.values(weighIns)
    .filter(({ date }) => inChart(date))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
  const weeks = weeklyAverages(weighIns).filter(({ weekStart }) =>
    inChart(middleOf(weekStart)),
  )

  const kilos = [
    ...planWeights.points.map(({ kg }) => kg),
    ...logged.map(({ kg }) => kg),
    ...weeks.map(({ average }) => average),
  ]
  const step = stepFor(Math.max(...kilos) - Math.min(...kilos) + 1)
  const low = Math.floor((Math.min(...kilos) - 0.5) / step) * step
  const high = Math.ceil((Math.max(...kilos) + 0.5) / step) * step
  const y = (kg: number) =>
    plot.bottom - ((kg - low) / (high - low)) * (plot.bottom - plot.top)

  const ticks: Tick[] = []
  for (let kg = low; kg <= high; kg += step) {
    ticks.push({ y: y(kg), label: formatDecimal(kg, 0) })
  }

  const bands = phases
    .filter(({ id }) => BAND_PHASES.includes(id))
    .map((phase) => ({
      label: phase.name.toUpperCase(),
      x: startX(phase.start ?? CHART_START),
      width: (diffDays(phase.start ?? CHART_START, phase.end) + 1) * dayWidth,
    }))

  const averages: Point[][] = []
  let previous: ISODate | null = null
  for (const { weekStart, average } of weeks) {
    const point = { x: dayX(middleOf(weekStart)), y: y(average) }
    const segment = averages.at(-1)
    if (segment && previous !== null && diffDays(previous, weekStart) === 7) {
      segment.push(point)
    } else averages.push([point])
    previous = weekStart
  }

  const starts = monthStarts(CHART_START, CHART_END)
  const every = width >= WIDE_CHART ? 1 : 2
  const months = starts.flatMap((start, index) => {
    if (index % every !== 0) return []
    const next = starts[index + 1] ?? addDays(CHART_END, 1)
    return [
      {
        x: startX(start) + (diffDays(start, next) * dayWidth) / 2,
        label: formatMonthShort(start).toUpperCase(),
      },
    ]
  })

  return {
    width,
    height: CHART_HEIGHT,
    plot,
    bands,
    plan: planWeights.points.map(({ date, kg }) => ({ x: dayX(date), y: y(kg) })),
    averages,
    weighIns: logged.map(({ date, kg }) => ({ x: dayX(date), y: y(kg) })),
    today: inChart(today) ? dayX(today) : null,
    ticks,
    months,
    empty: logged.length === 0 && weeks.length === 0,
    description: describe(logged.length, weeks.at(-1) ?? null),
  }
}

function describe(
  count: number,
  lastWeek: { weekStart: ISODate; average: number } | null,
): string {
  const points = planWeights.points
  const first = points[0]
  const last = points.at(-1)
  const lowest = points.reduce<(typeof points)[number] | undefined>(
    (min, point) => (min === undefined || point.kg < min.kg ? point : min),
    undefined,
  )
  const plan =
    first && last && lowest
      ? ` Plano: ${formatPlain(first.kg)} kg em ${formatShortDate(first.date)}, ${formatPlain(lowest.kg)} kg em ${formatShortDate(lowest.date)} e ${formatPlain(last.kg)} kg em ${formatShortDate(last.date)}.`
      : ''
  const logged =
    count === 0
      ? ' Ainda sem pesagens.'
      : ` ${countText(count, 'pesagem', 'pesagens')}${
          lastWeek
            ? `; última média semanal ${formatKg(lastWeek.average)} kg, na semana de ${formatShortDate(lastWeek.weekStart)}`
            : ''
        }.`
  return `Peso de ${formatDateWithYear(CHART_START)} a ${formatDateWithYear(CHART_END)}.${plan}${logged}`
}
