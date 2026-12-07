import type { ISODate } from '../lib/dates'
import { deloadOf } from '../lib/plan'
import { Label } from './Label'

/** "SEMANA LEVE · Recesso da UBCO: metade das séries, mesmas cargas" (CLAUDE.md §6). */
export function DeloadNotice({ date }: { date: ISODate }) {
  const deload = deloadOf(date)
  if (!deload) return null
  return (
    <p className="mt-3 text-sm text-ink-1">
      <Label tone="bright">Semana leve</Label> · {deload.reason}: metade das séries,
      mesmas cargas
    </p>
  )
}
