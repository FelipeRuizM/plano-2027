/**
 * What the tabs show (CLAUDE.md §6), on top of lib/plan.ts: the phase line, the phase
 * dates, the warm-up, the notes over the sets and the calorie blocks.
 */
import { calorieBlocks, deloadRule, execution } from '../data/plan'
import type {
  BlockId,
  CalorieBlock,
  ExecutionItem,
  ExecutionItemId,
  Exercise,
  Phase,
  PhaseId,
  Workout,
} from '../data/plan'
import { formatShortDate, formatShortRange } from './dates'
import type { ISODate, Weekday } from './dates'
import { deloadOf, phaseById, phaseOf, scheduleOf, weekInPhase } from './plan'

/**
 * "Corte · semana 3 de 12", or when the cut starts while in the Preparação. The UI
 * writes it in capitals.
 */
export function phaseLine(date: ISODate): string {
  const phase = phaseOf(date)
  if (phase.start === null) {
    const cut = phaseById('cut')
    if (cut.start === null) throw new RangeError('The cut has no start')
    return `${phase.name} · ${cut.name} começa em ${formatShortDate(cut.start)}`
  }
  const week = weekInPhase(date)
  return week ? `${phase.name} · semana ${week.n} de ${week.total}` : phase.name
}

/** "4 jan – 28 mar", inclusive; "até 3 jan" for the Preparação, which has no start. */
export function phaseDates(phase: Phase): string {
  return phase.start === null
    ? `até ${formatShortDate(phase.end)}`
    : formatShortRange(phase.start, phase.end)
}

/** "peito, ombro, tríceps · principal: supino inclinado"; the Superior has no focus (D-14). */
export function workoutAbout(workout: Workout): string {
  return [workout.focus, `principal: ${workout.main}`]
    .filter((part): part is string => part !== null)
    .join(' · ')
}

function executionItem(id: ExecutionItemId): ExecutionItem {
  const item = execution.sets.items.find((candidate) => candidate.id === id)
  if (!item) throw new RangeError(`No execution item ${id}`)
  return item
}

/** The McGill "big 3" days: "Quarta e sexta" (9.5). */
const MCGILL_DAYS: readonly Weekday[] = [3, 5]

/** The warm-up of a training day: the 9.5 "Aquecimento", plus the McGill (D-33). */
export function warmupOf(date: ISODate): readonly ExecutionItem[] {
  const { weekday, workout } = scheduleOf(date)
  if (workout === null) return []
  const warmup = executionItem('warmup')
  return MCGILL_DAYS.includes(weekday) ? [warmup, executionItem('mcgill')] : [warmup]
}

/**
 * Notes over a training day's sets, which stay as in 9.4 (D-16): the Preparação's
 * lighter weeks (9.1) and the full deload rule (9.2) (D-34).
 */
export function workoutNotesOf(date: ISODate): readonly string[] {
  if (scheduleOf(date).workout === null) return []
  const phase = phaseOf(date)
  const notes: string[] = []
  if (phase.id === 'prep') notes.push(phase.training)
  if (deloadOf(date)) notes.push(deloadRule)
  return notes
}

/** 9.8: "Manutenção e Festas: base + A"; "Bulk: base + A + B + C" (D-32). */
const PHASE_BLOCKS: Record<PhaseId, readonly BlockId[]> = {
  prep: [],
  cut: [],
  maintenance: ['A'],
  bulk: ['A', 'B', 'C'],
  holidays: ['A'],
}

/** The calorie blocks a phase adds to the base menu. */
export function blocksOf(phase: PhaseId): readonly CalorieBlock[] {
  return PHASE_BLOCKS[phase].map((id) => {
    const block = calorieBlocks.blocks.find((candidate) => candidate.id === id)
    if (!block) throw new RangeError(`No calorie block ${id}`)
    return block
  })
}

export interface ExerciseParts {
  /** The Hevy name. */
  name: string
  /** What follows the name after a comma: "pés altos na plataforma". */
  cue: string | null
  sets: number
  reps: string
  /** What follows the reps in parentheses: "(meta: 6–10)", "(opcional)". */
  repsNote: string | null
}

/** Splits off the parts of a 9.4 line that the UI shows dimmer. The text stays the same. */
export function exerciseParts(exercise: Exercise): ExerciseParts {
  const comma = exercise.name.indexOf(', ')
  const note = /^(.*\S)\s+(\(.+\))$/.exec(exercise.reps)
  return {
    name: comma < 0 ? exercise.name : exercise.name.slice(0, comma),
    cue: comma < 0 ? null : exercise.name.slice(comma + 2),
    sets: exercise.sets,
    reps: note?.[1] ?? exercise.reps,
    repsNote: note?.[2] ?? null,
  }
}
