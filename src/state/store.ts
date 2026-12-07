import { createContext } from 'react'
import type { AppState, LoadStatus } from '../lib/storage'

export interface Store {
  state: AppState
  /** False when this device isn't saving: the UI says so (CLAUDE.md §4). */
  saving: boolean
  /** How the stored data was read when the app opened. */
  loadStatus: LoadStatus
  /** Applies a change (from lib/records.ts) and saves the result. */
  update: (change: (state: AppState) => AppState) => void
}

export const StoreContext = createContext<Store | null>(null)
