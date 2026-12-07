/**
 * Changes to what the user logs. Pure: each one returns a new AppState, and the store
 * saves it through storage.ts.
 */
import type { MealId } from '../data/plan'
import type { ISODate } from './dates'
import type { AppState, DayLog, Meals, WeighIn } from './storage'

export type DayFlag = 'workout' | 'cardio' | 'steps'

const withDay = (state: AppState, date: ISODate, day: DayLog): AppState => ({
  ...state,
  days: { ...state.days, [date]: day },
})

export function setDayFlag(
  state: AppState,
  date: ISODate,
  flag: DayFlag,
  done: boolean,
): AppState {
  const day: DayLog = { ...state.days[date] }
  day[flag] = done
  return withDay(state, date, day)
}

export function setMeal(
  state: AppState,
  date: ISODate,
  meal: MealId,
  eaten: boolean,
): AppState {
  const day: DayLog = { ...state.days[date] }
  const meals: Meals = { ...day.meals }
  meals[meal] = eaten
  day.meals = meals
  return withDay(state, date, day)
}

/** Saves the weight of a day, keeping the waist already logged on it. */
export function recordWeight(
  state: AppState,
  date: ISODate,
  kg: number,
  savedAt: string,
): AppState {
  const entry: WeighIn = { date, kg, savedAt }
  const waistCm = state.weighIns[date]?.waistCm
  if (waistCm !== undefined) entry.waistCm = waistCm
  return { ...state, weighIns: { ...state.weighIns, [date]: entry } }
}
