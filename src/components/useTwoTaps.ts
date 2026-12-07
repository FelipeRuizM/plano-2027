import { useCallback, useEffect, useState } from 'react'

/** How long the first tap stays armed. */
const ARMED_MS = 5000

/**
 * The two-tap confirmation of CLAUDE.md §4: the first tap on an item arms it, a second
 * tap on the same item within a few seconds confirms. Arming another item disarms the
 * first.
 */
export function useTwoTaps<Key>() {
  const [armed, setArmed] = useState<Key | null>(null)

  useEffect(() => {
    if (armed === null) return
    const timer = window.setTimeout(() => setArmed(null), ARMED_MS)
    return () => window.clearTimeout(timer)
  }, [armed])

  /** True when this tap confirms; otherwise it arms `key`. */
  const tap = useCallback(
    (key: Key) => {
      if (armed === key) {
        setArmed(null)
        return true
      }
      setArmed(key)
      return false
    },
    [armed],
  )
  const reset = useCallback(() => setArmed(null), [])

  return { armed, tap, reset }
}
