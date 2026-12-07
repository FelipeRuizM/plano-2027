import { useSyncExternalStore } from 'react'
import { tabFromHash } from '../lib/tabs'
import type { TabId } from '../lib/tabs'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** The tab in the location hash (CLAUDE.md §2: hash navigation, no router). */
export function useTab(): TabId {
  return useSyncExternalStore(subscribe, () => tabFromHash(window.location.hash))
}
