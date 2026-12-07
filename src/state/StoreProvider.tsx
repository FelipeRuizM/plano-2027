import { useCallback, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  deviceStore,
  loadState,
  replaceState,
  requestPersistence,
  saveState,
} from '../lib/storage'
import type { AppState } from '../lib/storage'
import { StoreContext } from './store'
import type { Store } from './store'

/** Holds what the user logs and saves every change to this device (CLAUDE.md §4). */
export function StoreProvider({ children }: { children: ReactNode }) {
  // Read once, when the app opens.
  const [boot] = useState(() => {
    const device = deviceStore()
    return { device, loaded: loadState(device) }
  })
  const [state, setState] = useState(boot.loaded.state)
  const [saving, setSaving] = useState(boot.loaded.writable)
  const latest = useRef(state)
  const askedToPersist = useRef(false)

  const update = useCallback(
    (change: (current: AppState) => AppState) => {
      const next = change(latest.current)
      latest.current = next
      setState(next)
      // If the stored text couldn't be copied aside when the app opened, nothing is
      // written over it (D-25).
      const saved = boot.loaded.writable && saveState(boot.device, next)
      setSaving(saved)
      // On the first record, ask the browser to keep the data (CLAUDE.md §4).
      if (saved && !askedToPersist.current) {
        askedToPersist.current = true
        void requestPersistence()
      }
    },
    [boot],
  )

  const replace = useCallback(
    (next: AppState) => {
      // Stored text that couldn't be copied aside is never written over (D-25).
      if (!boot.loaded.writable || !replaceState(boot.device, next)) return false
      latest.current = next
      setState(next)
      setSaving(true)
      return true
    },
    [boot],
  )

  const store = useMemo<Store>(
    () => ({ state, saving, loadStatus: boot.loaded.status, update, replace }),
    [state, saving, boot, update, replace],
  )
  return <StoreContext value={store}>{children}</StoreContext>
}
