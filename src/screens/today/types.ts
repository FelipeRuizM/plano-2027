import type { ISODate } from '../../lib/dates'

/** What every section of the Hoje tab gets: the day shown and whether it can be marked. */
export interface DayProps {
  date: ISODate
  /** Future days are read-only (D-18). */
  readOnly: boolean
}
