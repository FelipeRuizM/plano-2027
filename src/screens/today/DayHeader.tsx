import { DeloadNotice } from '../../components/DeloadNotice'
import { Label } from '../../components/Label'
import { Stepper } from '../../components/Stepper'
import { addDays, formatLongDate, relativeDay } from '../../lib/dates'
import type { ISODate } from '../../lib/dates'
import { phaseLine } from '../../lib/day'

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
  const isToday = date === today
  const where = isToday
    ? ''
    : `${relativeDay(date, today)}${date > today ? ' · só leitura' : ''}`

  return (
    <header className="pb-6">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <Label>{where}</Label>
        <Stepper
          name="Dias"
          previous="Dia anterior"
          next="Dia seguinte"
          atToday={isToday}
          onStep={(direction) => onPick(addDays(date, direction))}
          onToday={() => onPick(today)}
          current={[formatLongDate(date), where].filter(Boolean).join(', ')}
        />
      </div>

      <h1 className="mt-1 text-2xl leading-tight font-medium text-ink-0">
        {formatLongDate(date)}
      </h1>
      <Label as="p" tone="accent" className="mt-2">
        {phaseLine(date)}
      </Label>
      <DeloadNotice date={date} />
    </header>
  )
}
