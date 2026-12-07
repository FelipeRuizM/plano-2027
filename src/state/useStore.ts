import { use } from 'react'
import { StoreContext } from './store'
import type { Store } from './store'

export function useStore(): Store {
  const store = use(StoreContext)
  if (store === null) throw new Error('useStore must be used inside a StoreProvider')
  return store
}
