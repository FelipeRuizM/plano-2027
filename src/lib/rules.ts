/**
 * Weekly averages and the adjustment suggestion (CLAUDE.md §5 and 9.12).
 */
import { addDays, diffDays, mondayOf, pick } from './dates'
import type { ISODate } from './dates'
import { formatChange, formatDecimal, formatKg } from './format'
import { phaseOf } from './plan'

/** A week counts for the rules from this many weigh-ins on. */
export const MIN_WEIGH_INS = 3

/** The part of a weigh-in that the rules read. */
export interface Weight {
  date: ISODate
  kg: number
}

/** Weigh-ins by date, as AppState keeps them. */
export type Weights = Readonly<Record<ISODate, Weight>>

export interface WeekAverage {
  /** The Monday of the week. */
  weekStart: ISODate
  average: number
  count: number
}

const mean = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length

/** Rounds to the gram, so float noise can't flip a comparison (D-27). */
const toGrams = (kg: number) => Math.round(kg * 1000) / 1000

function averagesOf(weights: readonly Weight[]): WeekAverage[] {
  const byWeek = new Map<ISODate, number[]>()
  for (const { date, kg } of weights) {
    const monday = mondayOf(date)
    byWeek.set(monday, [...(byWeek.get(monday) ?? []), kg])
  }
  return [...byWeek]
    .filter(([, kgs]) => kgs.length >= MIN_WEIGH_INS)
    .map(([weekStart, kgs]) => ({ weekStart, average: mean(kgs), count: kgs.length }))
    .sort((a, b) => (a.weekStart < b.weekStart ? -1 : 1))
}

/** Averages of the valid weeks (Monday to Sunday, 3 or more weigh-ins), oldest first. */
export function weeklyAverages(weighIns: Weights): WeekAverage[] {
  return averagesOf(Object.values(weighIns))
}

/** Average of any number of weigh-ins between two dates, inclusive, with the count (D-19). */
export function averageBetween(
  weighIns: Weights,
  from: ISODate,
  to: ISODate,
): { average: number; count: number } | null {
  const kgs = Object.values(weighIns)
    .filter(({ date }) => from <= date && date <= to)
    .map(({ kg }) => kg)
  return kgs.length === 0 ? null : { average: mean(kgs), count: kgs.length }
}

export type Tone = 'ok' | 'adjust' | 'info'

export interface Suggestion {
  tone: Tone
  title: string
  /** The numbers of the comparison and the 9.12 action (D-13). */
  detail: string
}

const ok = (title: string, detail: string): Suggestion => ({
  tone: 'ok',
  title,
  detail,
})
const adjust = (title: string, detail: string): Suggestion => ({
  tone: 'adjust',
  title,
  detail,
})
const info = (title: string, detail: string): Suggestion => ({
  tone: 'info',
  title,
  detail,
})

/** Weight change from one week to another, scaled to `days` (7 = per week). */
const change = (from: WeekAverage, to: WeekAverage, days: number) =>
  toGrams(((to.average - from.average) * days) / diffDays(from.weekStart, to.weekStart))

const kg2 = (kg: number) => formatDecimal(Math.abs(kg), 2)
const averages = (from: WeekAverage, to: WeekAverage) =>
  `Médias ${formatKg(from.average)} → ${formatKg(to.average)} kg`

/**
 * What to do about calories, from the weekly averages up to `today`. Comparisons only use
 * valid weeks that start inside the current phase (D-2), and in the Corte only from its
 * third week on (D-30); without two of them it says "Juntando dados" (D-10).
 */
export function suggestion(today: ISODate, weighIns: Weights): Suggestion {
  const weeks = averagesOf(Object.values(weighIns).filter(({ date }) => date <= today))
  if (weeks.length === 0) {
    return info(
      'Sem dados ainda',
      'Pese todo dia: a semana conta a partir de 3 pesagens.',
    )
  }

  const phase = phaseOf(today)
  const start = phase.start
  if (start === null) {
    return info('Calibrando', 'Continue pesando todo dia; o corte começa em 4 jan.')
  }
  if (phase.id === 'cut' && diffDays(start, today) < 14) {
    return info('Só observe', 'O peso cai rápido por água e glicogênio.')
  }

  // The first 2 weeks of the Corte are water and glycogen: "não reaja a elas" (9.12).
  const compareFrom = phase.id === 'cut' ? addDays(start, 14) : start
  const inPhase = weeks.filter(({ weekStart }) => weekStart >= compareFrom)
  if (inPhase.length === 0) {
    return info('Juntando dados', 'Ainda não há semana com 3 pesagens para comparar.')
  }
  if (inPhase.length === 1) {
    return info('Juntando dados', 'Falta mais uma semana com 3 pesagens para comparar.')
  }

  if (phase.id === 'cut') return cutSuggestion(inPhase)
  if (phase.id === 'bulk') return bulkSuggestion(inPhase)
  return steadySuggestion(inPhase)
}

/** Corte: weekly loss between the last two valid weeks. */
function cutSuggestion(weeks: readonly WeekAverage[]): Suggestion {
  const last = pick(weeks, weeks.length - 1)
  const previous = pick(weeks, weeks.length - 2)
  const before = weeks.at(-3)
  const loss = -change(previous, last, 7)
  const verb = loss >= 0 ? 'perdendo' : 'ganhando'
  const numbers = `${averages(previous, last)}: ${verb} ${kg2(loss)} kg por semana`

  if (loss > 1) return adjust('+150 kcal', `${numbers}, mais de 1 kg.`)
  if (loss < 0.25) {
    if (before && -change(before, previous, 7) < 0.25) {
      return adjust(
        '−150 kcal ou +2 mil passos',
        `${numbers}, menos de 0,25 kg pela segunda vez seguida. −150 kcal é meio arroz a menos.`,
      )
    }
    return info(
      'Confirme na próxima semana',
      `${numbers}, menos de 0,25 kg. Se repetir, ajuste.`,
    )
  }
  const range = loss >= 0.4 && loss <= 0.7 ? 'dentro' : 'fora'
  return ok('Manter', `${numbers}, ${range} da faixa de 0,4–0,7 kg.`)
}

/** Manutenção and Festas: weekly change between the last two valid weeks. */
function steadySuggestion(weeks: readonly WeekAverage[]): Suggestion {
  const last = pick(weeks, weeks.length - 1)
  const previous = pick(weeks, weeks.length - 2)
  const weekly = change(previous, last, 7)
  const numbers = `${averages(previous, last)}: ${formatChange(weekly)} kg por semana`

  if (weekly > 0.5) return adjust('−150 kcal', `${numbers}, acima de +0,5 kg.`)
  if (weekly < -0.5) return adjust('+150 kcal', `${numbers}, abaixo de −0,5 kg.`)
  return ok('Manter', `${numbers}, dentro de ±0,5 kg.`)
}

/**
 * Bulk: gain from the last valid week since the latest valid week at least 28 days
 * before it, scaled to 4 weeks when the gap is longer (D-11).
 */
function bulkSuggestion(weeks: readonly WeekAverage[]): Suggestion {
  const last = pick(weeks, weeks.length - 1)
  const reference = weeks.findLast(
    ({ weekStart }) => diffDays(weekStart, last.weekStart) >= 28,
  )
  if (!reference) {
    return info(
      'Juntando dados',
      'O bulk compara a última semana com uma de pelo menos 4 semanas antes.',
    )
  }
  const gain = change(reference, last, 28)
  const verb = gain >= 0 ? 'ganhando' : 'perdendo'
  const numbers = `${averages(reference, last)}: ${verb} ${kg2(gain)} kg em 4 semanas`

  if (gain < 0.3)
    return adjust('+1 bloco (repita o B ou o C)', `${numbers}, menos de 0,3 kg.`)
  if (gain > 1) return adjust('−1 bloco', `${numbers}, mais de 1 kg.`)
  const range = gain <= 0.7 ? 'dentro' : 'acima'
  return ok('Manter', `${numbers}, ${range} da faixa de 0,3–0,7 kg.`)
}
