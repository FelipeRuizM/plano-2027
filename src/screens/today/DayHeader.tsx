import { Label } from '../../components/Label'
import { addDays, formatLongDate, relativeDay } from '../../lib/dates'
import type { ISODate } from '../../lib/dates'
import { phaseLine } from '../../lib/day'
import { deloadOf } from '../../lib/plan'

const ARROW = 'grid size-11 place-items-center font-mono text-xl text-ink-1'

/** Date, phase, deload warning and the ‹ Hoje › day navigation (CLAUDE.md §6). */
export function DayHeader({
  date,
  today,
  onPick,
}: {
  date: ISODate
  today: ISODate
  onPick: (date: ISODate) => void
}) {
  const deload = deloadOf(date)
  const isToday = date === today
  const where = isToday
    ? ''
    : `${relativeDay(date, today)}${date > today ? ' · só leitura' : ''}`

  return (
    <header className="pb-6">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <Label>{where}</Label>
        <nav aria-label="Dias" className="-mr-3 flex items-center">
          <button
            type="button"
            aria-label="Dia anterior"
            onClick={() => onPick(addDays(date, -1))}
            className={ARROW}
          >
            ‹
          </button>
          <button
            type="button"
            disabled={isToday}
            onClick={() => onPick(today)}
            className="h-11 px-2 font-mono text-label tracking-[0.14em] text-ink-0 uppercase disabled:text-ink-3"
          >
            Hoje
          </button>
          <button
            type="button"
            aria-label="Dia seguinte"
            onClick={() => onPick(addDays(date, 1))}
            className={ARROW}
          >
            ›
          </button>
        </nav>
      </div>

      <h1 className="mt-1 text-2xl leading-tight font-medium text-ink-0">
        {formatLongDate(date)}
      </h1>
      <Label as="p" tone="accent" className="mt-2">
        {phaseLine(date)}
      </Label>
      {deload && (
        <p className="mt-3 text-sm text-ink-1">
          <Label tone="bright">Semana leve</Label> · {deload.reason}: metade das séries,
          mesmas cargas
        </p>
      )}
    </header>
  )
}
