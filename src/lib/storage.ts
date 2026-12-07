/**
 * The only door to localStorage (CLAUDE.md §4). Every access is inside try/catch.
 *
 * Nothing logged is ever thrown away (D-25): stored text that can't be kept whole is
 * copied to a rescue key before anything is written over it, and an import first copies
 * the current data aside. Where the copy fails, nothing is written.
 */
import type { MealId } from '../data/plan'
import { isISODate, localTimestamp } from './dates'
import type { ISODate } from './dates'

export const STORAGE_KEY = 'plano-2027:v1'
export const RESCUE_PREFIX = `${STORAGE_KEY}:rescue:`
export const BEFORE_IMPORT_PREFIX = `${STORAGE_KEY}:before-import:`

export const KG_RANGE = { min: 30, max: 250 }
/** D-24. */
export const WAIST_RANGE = { min: 40, max: 200 }

export interface WeighIn {
  date: ISODate
  kg: number
  waistCm?: number
  /** Local date and time with the offset, from dates.localTimestamp (D-12). */
  savedAt: string
}

export type Meals = Partial<Record<MealId, boolean>>

export interface DayLog {
  workout?: boolean
  cardio?: boolean
  steps?: boolean
  meals?: Meals
}

export interface AppState {
  version: 1
  weighIns: Record<ISODate, WeighIn>
  days: Record<ISODate, DayLog>
}

/** The part of Storage this module uses, so the tests can pass their own. */
export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function emptyState(): AppState {
  return { version: 1, weighIns: {}, days: {} }
}

// Validation ----------------------------------------------------------------------------

type JsonObject = Record<string, unknown>

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const inRange = (
  value: unknown,
  range: { min: number; max: number },
): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= range.min &&
  value <= range.max

export const isValidKg = (value: unknown): value is number => inRange(value, KG_RANGE)
export const isValidWaist = (value: unknown): value is number =>
  inRange(value, WAIST_RANGE)

const DAY_FLAGS = ['workout', 'cardio', 'steps'] as const
const MEAL_IDS: readonly string[] = [
  'breakfast',
  'lunch',
  'snack',
  'dinner',
] satisfies MealId[]

const isDayFlag = (key: string): key is (typeof DAY_FLAGS)[number] =>
  (DAY_FLAGS as readonly string[]).includes(key)
const isMealId = (key: string): key is MealId => MEAL_IDS.includes(key)

function readWeighIn(key: string, value: unknown, dropped: string[]): WeighIn | null {
  const path = `weighIns.${key}`
  if (!isObject(value)) {
    dropped.push(path)
    return null
  }
  const { date, kg, savedAt, waistCm, ...rest } = value
  if (
    !isISODate(key) ||
    date !== key ||
    !isValidKg(kg) ||
    typeof savedAt !== 'string'
  ) {
    dropped.push(path)
    return null
  }
  const weighIn: WeighIn = { date: key, kg, savedAt }
  if (isValidWaist(waistCm)) weighIn.waistCm = waistCm
  else if (waistCm !== undefined) dropped.push(`${path}.waistCm`)
  for (const field of Object.keys(rest)) dropped.push(`${path}.${field}`)
  return weighIn
}

function readMeals(value: JsonObject, path: string, dropped: string[]): Meals {
  const meals: Meals = {}
  for (const [meal, eaten] of Object.entries(value)) {
    if (isMealId(meal) && typeof eaten === 'boolean') meals[meal] = eaten
    else dropped.push(`${path}.${meal}`)
  }
  return meals
}

function readDay(key: string, value: unknown, dropped: string[]): DayLog | null {
  const path = `days.${key}`
  if (!isISODate(key) || !isObject(value)) {
    dropped.push(path)
    return null
  }
  const day: DayLog = {}
  for (const [field, fieldValue] of Object.entries(value)) {
    if (isDayFlag(field) && typeof fieldValue === 'boolean') day[field] = fieldValue
    else if (field === 'meals' && isObject(fieldValue)) {
      day.meals = readMeals(fieldValue, `${path}.meals`, dropped)
    } else dropped.push(`${path}.${field}`)
  }
  return day
}

/** A v1 state with every valid entry; what can't be kept goes to `dropped` as a path. */
function readState(value: unknown, dropped: string[]): AppState | null {
  if (!isObject(value) || value.version !== 1) return null
  const state = emptyState()
  for (const [field, fieldValue] of Object.entries(value)) {
    if (field === 'version') continue
    if (field === 'weighIns' && isObject(fieldValue)) {
      for (const [key, entry] of Object.entries(fieldValue)) {
        const weighIn = readWeighIn(key, entry, dropped)
        if (weighIn) state.weighIns[key] = weighIn
      }
    } else if (field === 'days' && isObject(fieldValue)) {
      for (const [key, entry] of Object.entries(fieldValue)) {
        const day = readDay(key, entry, dropped)
        if (day) state.days[key] = day
      }
    } else dropped.push(field)
  }
  return state
}

// Reading and writing ---------------------------------------------------------------------

export type LoadStatus = 'empty' | 'ok' | 'repaired' | 'unreadable' | 'unavailable'

export interface Loaded {
  state: AppState
  /**
   * empty: nothing stored yet · ok: read whole · repaired: some entries couldn't be read
   * and were left out · unreadable: nothing could be read · unavailable: no storage.
   */
  status: LoadStatus
  /** What was left out, as paths like "weighIns.2027-01-05". */
  dropped: readonly string[]
  /** Where the stored text was copied before it was written over, if it was. */
  rescueKey: string | null
  /** False when this device isn't saving: the UI says so (§4). */
  writable: boolean
}

const UNAVAILABLE: KeyValueStore = {
  getItem() {
    throw new Error('Storage unavailable')
  },
  setItem() {
    throw new Error('Storage unavailable')
  },
}

/** The browser's localStorage, or a store that always fails where it can't be reached. */
export function deviceStore(): KeyValueStore {
  try {
    return globalThis.localStorage ?? UNAVAILABLE
  } catch {
    return UNAVAILABLE
  }
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state)
}

export function serializeBackup(state: AppState): string {
  return JSON.stringify(state, null, 2)
}

export function saveState(store: KeyValueStore, state: AppState): boolean {
  try {
    store.setItem(STORAGE_KEY, serializeState(state))
    return true
  } catch {
    return false
  }
}

/**
 * Reads the stored state. Text that can't be read whole is copied to a rescue key and
 * then replaced by what could be read; if the copy fails, nothing is written (D-25).
 */
export function loadState(store: KeyValueStore, now: Date = new Date()): Loaded {
  const fresh = (status: LoadStatus, writable: boolean): Loaded => ({
    state: emptyState(),
    status,
    dropped: [],
    rescueKey: null,
    writable,
  })

  let raw: string | null
  try {
    raw = store.getItem(STORAGE_KEY)
  } catch {
    return fresh('unavailable', false)
  }
  if (raw === null) return fresh('empty', true)

  const dropped: string[] = []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    parsed = undefined
  }
  const read = readState(parsed, dropped)
  if (read && dropped.length === 0) {
    return { state: read, status: 'ok', dropped, rescueKey: null, writable: true }
  }

  const state = read ?? emptyState()
  const status = read ? 'repaired' : 'unreadable'
  const rescueKey = `${RESCUE_PREFIX}${localTimestamp(now)}`
  try {
    store.setItem(rescueKey, raw)
  } catch {
    return { state, status, dropped, rescueKey: null, writable: false }
  }
  return { state, status, dropped, rescueKey, writable: saveState(store, state) }
}

// Backup ----------------------------------------------------------------------------------

export type ParsedBackup = { ok: true; state: AppState } | { ok: false; error: string }

/** A backup is only accepted whole: one invalid entry rejects it. */
export function parseBackup(text: string): ParsedBackup {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'O texto não é um JSON válido.' }
  }
  if (!isObject(parsed) || !('version' in parsed)) {
    return { ok: false, error: 'Não é um backup do Plano 2027.' }
  }
  const dropped: string[] = []
  const state = readState(parsed, dropped)
  if (!state) return { ok: false, error: 'Backup de uma versão desconhecida do app.' }
  if (dropped.length > 0) {
    const more = dropped.length > 3 ? ` e mais ${dropped.length - 3}` : ''
    return {
      ok: false,
      error: `Backup com dados inválidos: ${dropped.slice(0, 3).join(', ')}${more}.`,
    }
  }
  return { ok: true, state }
}

/** Replaces the stored state with an import, after copying the current one aside (D-25). */
export function replaceState(
  store: KeyValueStore,
  next: AppState,
  now: Date = new Date(),
): boolean {
  try {
    const current = store.getItem(STORAGE_KEY)
    if (current !== null)
      store.setItem(`${BEFORE_IMPORT_PREFIX}${localTimestamp(now)}`, current)
  } catch {
    return false
  }
  return saveState(store, next)
}

export function backupFileName(date: ISODate): string {
  return `plano-2027-backup-${date}.json`
}

/** Asks the browser not to evict the data (§4), where it can. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (typeof navigator === 'undefined' || !('storage' in navigator)) return false
    return await navigator.storage.persist()
  } catch {
    return false
  }
}
