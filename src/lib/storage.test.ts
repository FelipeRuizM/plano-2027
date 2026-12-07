import { describe, expect, it } from 'vitest'
import {
  BEFORE_IMPORT_PREFIX,
  RESCUE_PREFIX,
  STORAGE_KEY,
  backupFileName,
  emptyState,
  loadState,
  parseBackup,
  replaceState,
  requestPersistence,
  saveState,
  serializeBackup,
  serializeState,
} from './storage'
import type { AppState, KeyValueStore } from './storage'

function memoryStore(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries))
  const store: KeyValueStore & { data: Map<string, string> } = {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
  }
  return store
}

/** Reads but can't write, like a full quota. */
function fullStore(entries: Record<string, string> = {}) {
  const store = memoryStore(entries)
  store.setItem = () => {
    throw new Error('QuotaExceededError')
  }
  return store
}

const NOW = new Date(2027, 0, 5, 7, 12, 3)
const STAMP = '2027-01-05T07:12:03-08:00'

const sample: AppState = {
  version: 1,
  weighIns: {
    '2027-01-05': { date: '2027-01-05', kg: 77.4, waistCm: 88, savedAt: STAMP },
  },
  days: { '2027-01-05': { workout: true, cardio: false, meals: { breakfast: true } } },
}

describe('loadState', () => {
  it('starts empty and writes nothing when nothing is stored', () => {
    const store = memoryStore()
    expect(loadState(store, NOW)).toEqual({
      state: emptyState(),
      status: 'empty',
      dropped: [],
      rescueKey: null,
      writable: true,
    })
    expect(store.data.size).toBe(0)
  })

  it('reads a valid state', () => {
    const loaded = loadState(
      memoryStore({ [STORAGE_KEY]: serializeState(sample) }),
      NOW,
    )
    expect(loaded.status).toBe('ok')
    expect(loaded.state).toEqual(sample)
  })

  it('works without storage, and says it is not saving', () => {
    const store: KeyValueStore = {
      getItem: () => {
        throw new Error('SecurityError')
      },
      setItem: () => {
        throw new Error('SecurityError')
      },
    }
    expect(loadState(store, NOW)).toMatchObject({
      status: 'unavailable',
      writable: false,
    })
  })

  it('keeps what it can read and copies the stored text first (D-25)', () => {
    const raw = JSON.stringify({
      version: 1,
      weighIns: {
        '2027-01-05': { date: '2027-01-05', kg: 77.4, savedAt: STAMP },
        '2027-01-06': { date: '2027-01-06', kg: 300, savedAt: STAMP },
      },
      days: { '2027-01-05': { workout: true, mood: 'ok' } },
      extra: 1,
    })
    const store = memoryStore({ [STORAGE_KEY]: raw })
    const loaded = loadState(store, NOW)
    expect(loaded).toMatchObject({
      status: 'repaired',
      dropped: ['weighIns.2027-01-06', 'days.2027-01-05.mood', 'extra'],
      rescueKey: `${RESCUE_PREFIX}${STAMP}`,
      writable: true,
    })
    expect(store.data.get(`${RESCUE_PREFIX}${STAMP}`)).toBe(raw)
    expect(store.data.get(STORAGE_KEY)).toBe(serializeState(loaded.state))
    expect(loaded.state.days).toEqual({ '2027-01-05': { workout: true } })
  })

  it('copies unreadable text before starting over', () => {
    for (const raw of ['{oops', JSON.stringify({ version: 2, weighIns: {} }), 'null']) {
      const store = memoryStore({ [STORAGE_KEY]: raw })
      expect(loadState(store, NOW)).toMatchObject({
        status: 'unreadable',
        writable: true,
      })
      expect(store.data.get(`${RESCUE_PREFIX}${STAMP}`)).toBe(raw)
      expect(store.data.get(STORAGE_KEY)).toBe(serializeState(emptyState()))
    }
  })

  it('writes nothing when the copy fails', () => {
    const raw = JSON.stringify({ version: 1, extra: 1 })
    const store = fullStore({ [STORAGE_KEY]: raw })
    expect(loadState(store, NOW)).toMatchObject({
      status: 'repaired',
      rescueKey: null,
      writable: false,
    })
    expect(store.data.get(STORAGE_KEY)).toBe(raw)
  })

  it('checks dates, ranges and booleans', () => {
    const raw = JSON.stringify({
      version: 1,
      weighIns: {
        '2027-01-01': { date: '2027-01-01', kg: 30, waistCm: 40, savedAt: STAMP },
        '2027-01-02': { date: '2027-01-02', kg: 29.9, savedAt: STAMP },
        '2027-01-03': { date: '2027-01-03', kg: 250, waistCm: 39, savedAt: STAMP },
        '2027-01-04': { date: '2027-01-05', kg: 77, savedAt: STAMP },
        '2027-02-30': { date: '2027-02-30', kg: 77, savedAt: STAMP },
        '2027-01-06': { date: '2027-01-06', kg: '77', savedAt: STAMP },
      },
      days: {
        '2027-01-01': { steps: 'yes', meals: { lunch: true, brunch: true, dinner: 1 } },
        nope: { workout: true },
      },
    })
    const { state, dropped } = loadState(memoryStore({ [STORAGE_KEY]: raw }), NOW)
    expect(Object.keys(state.weighIns)).toEqual(['2027-01-01', '2027-01-03'])
    expect(state.weighIns['2027-01-03']).toEqual({
      date: '2027-01-03',
      kg: 250,
      savedAt: STAMP,
    })
    expect(state.days).toEqual({ '2027-01-01': { meals: { lunch: true } } })
    expect(dropped).toEqual([
      'weighIns.2027-01-02',
      'weighIns.2027-01-03.waistCm',
      'weighIns.2027-01-04',
      'weighIns.2027-02-30',
      'weighIns.2027-01-06',
      'days.2027-01-01.steps',
      'days.2027-01-01.meals.brunch',
      'days.2027-01-01.meals.dinner',
      'days.nope',
    ])
  })
})

describe('saveState', () => {
  it('says whether the write worked', () => {
    const store = memoryStore()
    expect(saveState(store, sample)).toBe(true)
    expect(store.data.get(STORAGE_KEY)).toBe(serializeState(sample))
    expect(saveState(fullStore(), sample)).toBe(false)
  })
})

describe('backup', () => {
  it('reads back its own backup', () => {
    expect(parseBackup(serializeBackup(sample))).toEqual({ ok: true, state: sample })
  })

  it('names the file with the date', () => {
    expect(backupFileName('2027-01-05')).toBe('plano-2027-backup-2027-01-05.json')
  })

  it('rejects anything that is not a whole, valid backup', () => {
    expect(parseBackup('{oops')).toEqual({
      ok: false,
      error: 'O texto não é um JSON válido.',
    })
    expect(parseBackup('[]')).toEqual({
      ok: false,
      error: 'Não é um backup do Plano 2027.',
    })
    expect(parseBackup('{"version":2}')).toEqual({
      ok: false,
      error: 'Backup de uma versão desconhecida do app.',
    })
    const bad = { ...sample, weighIns: { '2027-01-05': { date: '2027-01-05', kg: 7 } } }
    expect(parseBackup(JSON.stringify(bad))).toEqual({
      ok: false,
      error: 'Backup com dados inválidos: weighIns.2027-01-05.',
    })
  })

  it('copies the current data aside before an import replaces it (D-25)', () => {
    const current = serializeState(sample)
    const store = memoryStore({ [STORAGE_KEY]: current })
    expect(replaceState(store, emptyState(), NOW)).toBe(true)
    expect(store.data.get(`${BEFORE_IMPORT_PREFIX}${STAMP}`)).toBe(current)
    expect(store.data.get(STORAGE_KEY)).toBe(serializeState(emptyState()))
  })

  it("doesn't import when the copy fails", () => {
    const current = serializeState(sample)
    const store = fullStore({ [STORAGE_KEY]: current })
    expect(replaceState(store, emptyState(), NOW)).toBe(false)
    expect(store.data.get(STORAGE_KEY)).toBe(current)
  })
})

describe('requestPersistence', () => {
  it('resolves false where the browser has no storage manager', async () => {
    await expect(requestPersistence()).resolves.toBe(false)
  })
})
