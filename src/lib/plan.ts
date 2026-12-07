/**
 * What the plan says for a date: phase, week of the phase, deload, schedule, cardio and
 * plan weight (CLAUDE.md §5). Pure functions over src/data/plan.ts.
 */
import {
  cardio,
  deloads,
  phases,
  planWeights,
  week,
  workouts,
  ZONE2_MINUTES,
} from '../data/plan'
import type {
  CardioKind,
  CardioType,
  Deload,
  Phase,
  PhaseId,
  RunRow,
  Workout,
  WorkoutId,
} from '../data/plan'
import { diffDays, mondayOf, pick, weekdayOf } from './dates'
import type { ISODate, Weekday } from './dates'
import { capitalize } from './format'

/** The 9.1 phase of a date: Preparação before the cut, Festas after the last day. */
export function phaseOf(date: ISODate): Phase {
  return phases.find((phase) => date <= phase.end) ?? phases[4]
}

export function phaseById(id: PhaseId): Phase {
  const phase = phases.find((candidate) => candidate.id === id)
  if (!phase) throw new RangeError(`No phase ${id}`)
  return phase
}

export interface WeekInPhase {
  /** 1 for the first 7 days of the phase. */
  n: number
  /** Days of the phase ÷ 7, rounded up (D-8). */
  total: number
}

/** `null` in the Preparação, which has no start (D-8), and after the plan ends (D-22). */
export function weekInPhase(date: ISODate): WeekInPhase | null {
  const phase = phaseOf(date)
  if (phase.start === null || date > phase.end) return null
  return {
    n: Math.floor(diffDays(phase.start, date) / 7) + 1,
    total: Math.ceil((diffDays(phase.start, phase.end) + 1) / 7),
  }
}

/** The 9.2 deload week that contains the date. */
export function deloadOf(date: ISODate): Deload | undefined {
  return deloads.find((deload) => deload.from <= date && date <= deload.to)
}

export function workoutById(id: WorkoutId): Workout {
  const workout = workouts.find((candidate) => candidate.id === id)
  if (!workout) throw new RangeError(`No workout ${id}`)
  return workout
}

export interface Schedule {
  weekday: Weekday
  /** The 9.3 day name. */
  day: string
  /** `null` on rest days. */
  workout: Workout | null
  cardio: CardioKind
  /** The 9.3 cardio cell. */
  cardioLabel: string
  mealPrep: boolean
}

/** The 9.3 row of the date's weekday. */
export function scheduleOf(date: ISODate): Schedule {
  const weekday = weekdayOf(date)
  const row = pick(week, weekday - 1)
  return {
    weekday,
    day: row.day,
    workout: row.workout === null ? null : workoutById(row.workout),
    cardio: row.cardio,
    cardioLabel: row.cardioLabel,
    // Meal prep is the only 9.3 extra.
    mealPrep: row.extra !== null,
  }
}

export interface RunWalkStep {
  /** 1 to 6, the 9.6 list number (D-7). */
  step: number
  text: string
}

/** The run-walk step of the week: 2 weeks per step from the cut's first day. */
export function runWalkStep(date: ISODate): RunWalkStep | null {
  const phase = phaseOf(date)
  if (phase.id !== 'cut' || phase.start === null) return null
  const { steps } = cardio.runWalk
  const weekIndex = Math.floor(diffDays(phase.start, date) / 7)
  const index = Math.min(Math.floor(weekIndex / 2), steps.length - 1)
  return { step: index + 1, text: pick(steps, index) }
}

export interface CardioPlan {
  kind: CardioKind
  /** Tuesday, Thursday and Saturday: the sessions counted in "Cardio 2/3" (D-17). */
  session: boolean
  /** The type of session, such as "Zona 2 · 30–40 min" (D-20). */
  title: string
  /** The 9.6 texts, unchanged (D-20). */
  detail: readonly string[]
}

function cardioType(kind: CardioType['kind']): CardioType {
  const type = cardio.types.find((candidate) => candidate.kind === kind)
  if (!type) throw new RangeError(`No cardio type ${kind}`)
  return type
}

/** A 9.6 session text, with the zone 2 minutes of the phase filled in (D-20, D-35). */
export function cardioTypeText(type: CardioType, phase: Phase): string {
  return type.text.replace(ZONE2_MINUTES, phase.zone2)
}

/** The 9.6 Thursday and Saturday row of a date: by phase, and by date in the Bulk. */
export function runRowOf(date: ISODate): RunRow {
  const phase = phaseOf(date)
  const row = cardio.run.find(
    (candidate) =>
      candidate.phase === phase.id &&
      (candidate.until === null || date <= candidate.until),
  )
  if (!row) throw new RangeError(`No run row for ${date}`)
  return row
}

/** The 9.6 cardio of a date, by weekday and phase. */
export function cardioOf(date: ISODate): CardioPlan {
  const { cardio: kind } = scheduleOf(date)
  const phase = phaseOf(date)

  if (kind === 'light' || kind === 'free') {
    const type = cardioType(kind)
    return { kind, session: false, title: capitalize(type.label), detail: [type.text] }
  }

  if (kind === 'zone2') {
    const text = cardioTypeText(cardioType(kind), phase)
    const split = text.indexOf(': ')
    return {
      kind,
      session: true,
      title: text.slice(0, split),
      detail: [text.slice(split + 2)],
    }
  }

  const row = runRowOf(date)
  const addition = kind === 'run' ? cardio.thursdayAddition : cardio.saturdayAddition
  const step = runWalkStep(date)
  if (step) {
    return {
      kind,
      session: true,
      title: `Corre-anda · etapa ${step.step}`,
      detail: [step.text, addition],
    }
  }
  return {
    kind,
    session: true,
    title: kind === 'run' ? row.thursday : row.saturday,
    detail: [addition],
  }
}

/**
 * The 9.12 plan weight: linear between the points, `null` before the first one and the
 * last value after the last one.
 */
export function planWeight(date: ISODate): number | null {
  const { points } = planWeights
  if (date < pick(points, 0).date) return null
  for (let i = 1; i < points.length; i++) {
    const before = pick(points, i - 1)
    const after = pick(points, i)
    if (date === after.date) return after.kg
    if (date < after.date) {
      const share = diffDays(before.date, date) / diffDays(before.date, after.date)
      return before.kg + (after.kg - before.kg) * share
    }
  }
  return pick(points, points.length - 1).kg
}

/** The plan weight for the date's week: the one of its Monday (D-9). */
export function planWeightForWeek(date: ISODate): number | null {
  return planWeight(mondayOf(date))
}
