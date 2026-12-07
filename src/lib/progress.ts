/**
 * What the Progresso tab reads from the logs (CLAUDE.md §6): the current week against the
 * plan, the latest weigh-ins and a short account of a backup.
 */
import { addDays, formatDateWithYear, mondayOf } from './dates'
import type { ISODate } from './dates'
import { countText } from './format'
import { planWeightForWeek } from './plan'
import { averageBetween } from './rules'
import type { AppState, DayLog, WeighIn } from './storage'

/** The list under the form shows this many weigh-ins (CLAUDE.md §6). */
export const RECENT_COUNT = 14

export interface WeekSummary {
  /** Average of any number of weigh-ins this week, Monday to Sunday (D-19). */
  average: number | null
  count: number
  /** The plan weight of the week's Monday (D-9); null before the plan starts. */
  plan: number | null
  /** Average minus plan, in kg; null without both. */
  difference: number | null
}

export function weekSummary(
  today: ISODate,
  weighIns: AppState['weighIns'],
): WeekSummary {
  const monday = mondayOf(today)
  const week = averageBetween(weighIns, monday, addDays(monday, 6))
  const plan = planWeightForWeek(today)
  return {
    average: week?.average ?? null,
    count: week?.count ?? 0,
    plan,
    difference: week && plan !== null ? week.average - plan : null,
  }
}

/** The latest weigh-ins, newest first. */
export function recentWeighIns(
  weighIns: AppState['weighIns'],
  count: number = RECENT_COUNT,
): WeighIn[] {
  return Object.values(weighIns)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, count)
}

const hasMark = (day: DayLog) =>
  day.workout === true ||
  day.cardio === true ||
  day.steps === true ||
  Object.values(day.meals ?? {}).some((eaten) => eaten === true)

/**
 * "23 pesagens (6 dez 2026 a 20 mar 2027) e 40 dias com marcações", to see what a backup
 * holds before it replaces the data on this device.
 */
export function describeState(state: AppState): string {
  const dates = Object.keys(state.weighIns).sort()
  const first = dates[0]
  const last = dates.at(-1)
  const marked = Object.values(state.days).filter(hasMark).length
  if (first === undefined || last === undefined) {
    return marked === 0
      ? 'nenhum registro'
      : `nenhuma pesagem e ${countText(marked, 'dia', 'dias')} com marcações`
  }
  const range =
    first === last
      ? formatDateWithYear(first)
      : `${formatDateWithYear(first)} a ${formatDateWithYear(last)}`
  return `${countText(dates.length, 'pesagem', 'pesagens')} (${range}) e ${countText(marked, 'dia', 'dias')} com marcações`
}
