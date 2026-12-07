import { useEffect, useState } from 'react'
import { msUntilNextDay, today } from '../lib/dates'
import type { ISODate } from '../lib/dates'

/**
 * Today's local date, read again when the app comes back to the foreground
 * (CLAUDE.md §5) and at midnight if it stays open.
 */
export function useToday(): ISODate {
  const [date, setDate] = useState(() => today())

  useEffect(() => {
    let timer = 0
    const refresh = () => {
      setDate(today())
      window.clearTimeout(timer)
      // A second past midnight, so the new day has surely begun.
      timer = window.setTimeout(refresh, msUntilNextDay(new Date()) + 1000)
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    refresh()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return date
}
