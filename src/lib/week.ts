/**
 * The Semana tab's count, "Treinos 3/5 · Cardio 2/3" (CLAUDE.md §6, D-39).
 */
import { weekOf } from './dates'
import type { ISODate } from './dates'
import { cardioOf, scheduleOf } from './plan'
import type { DayLog } from './storage'

export interface Tally {
  done: number
  total: number
}

export interface WeekCount {
  workouts: Tally
  cardio: Tally
}

/**
 * Workouts done on the 9.3 training days and cardio done on the 3 sessions, Tuesday,
 * Thursday and Saturday (D-17). Marks on other days, which only an import can bring,
 * don't count (D-39).
 */
export function countWeek(
  days: Readonly<Record<ISODate, DayLog>>,
  date: ISODate,
): WeekCount {
  const count: WeekCount = {
    workouts: { done: 0, total: 0 },
    cardio: { done: 0, total: 0 },
  }
  for (const day of weekOf(date)) {
    const log = days[day]
    if (scheduleOf(day).workout !== null) {
      count.workouts.total += 1
      if (log?.workout === true) count.workouts.done += 1
    }
    if (cardioOf(day).session) {
      count.cardio.total += 1
      if (log?.cardio === true) count.cardio.done += 1
    }
  }
  return count
}

/** "Treinos 3/5 · Cardio 2/3". */
export function formatWeekCount({ workouts, cardio }: WeekCount): string {
  return `Treinos ${workouts.done}/${workouts.total} · Cardio ${cardio.done}/${cardio.total}`
}
