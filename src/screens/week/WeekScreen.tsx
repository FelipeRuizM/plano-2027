import { useState } from 'react'
import { DeloadNotice } from '../../components/DeloadNotice'
import { DoneMark } from '../../components/DoneMark'
import { Label } from '../../components/Label'
import { Fold } from '../../components/Fold'
import { BulletList } from '../../components/lists'
import { Stepper } from '../../components/Stepper'
import { sundayChecklist } from '../../data/plan'
import {
  addDays,
  dayOfMonth,
  formatWeekdayShort,
  formatWeekRange,
  mondayOf,
  relativeWeek,
  weekdayOf,
  weekOf,
} from '../../lib/dates'
import type { ISODate } from '../../lib/dates'
import { phaseLine } from '../../lib/day'
import { cardioOf, scheduleOf } from '../../lib/plan'
import type { DayLog } from '../../lib/storage'
import { countWeek, formatWeekCount } from '../../lib/week'
import { useStore } from '../../state/useStore'

/** One day: workout or rest, the cardio in short, meal prep, and what was done. */
function DayRow({
  date,
  today,
  log,
}: {
  date: ISODate
  today: ISODate
  log: DayLog | undefined
}) {
  const { workout, mealPrep } = scheduleOf(date)
  const cardio = cardioOf(date)
  const isToday = date === today

  return (
    <li
      aria-current={isToday ? 'date' : undefined}
      className="grid grid-cols-[3rem_1fr] gap-x-3 py-3"
    >
      <p>
        <Label tone={isToday ? 'accent' : 'muted'} className="block">
          {formatWeekdayShort(date)}
        </Label>
        <span
          className={`block font-mono text-xl leading-tight ${isToday ? 'text-accent' : 'text-ink-0'}`}
        >
          {dayOfMonth(date)}
        </span>
      </p>
      <div className="min-w-0 space-y-1">
        <p className="flex items-center justify-between gap-3">
          <span className={workout ? 'text-ink-0' : 'text-ink-2'}>
            {workout?.name ?? 'Descanso'}
          </span>
          {workout && log?.workout === true && <DoneMark />}
        </p>
        <p className="flex items-center justify-between gap-3 text-sm">
          <span>{cardio.title}</span>
          {cardio.session && log?.cardio === true && <DoneMark />}
        </p>
        {mealPrep && <p className="text-sm text-ink-2">Meal prep</p>}
      </div>
    </li>
  )
}

/**
 * The Semana tab: Monday to Sunday with ‹ ›, the count of the week, the deload warning
 * and the Sunday checklist as a fixed list, folded (CLAUDE.md §6, D-3, D-39, D-48).
 */
export function WeekScreen({ today }: { today: ISODate }) {
  const { state } = useStore()
  // null follows this week, also when a new one starts.
  const [picked, setPicked] = useState<ISODate | null>(null)
  const thisWeek = mondayOf(today)
  const monday = picked ?? thisWeek
  const isThisWeek = monday === thisWeek
  const show = (next: ISODate) => setPicked(next === thisWeek ? null : next)

  return (
    <>
      <header className="pb-6">
        <div className="flex min-h-11 items-center justify-between gap-4">
          <Label>{isThisWeek ? '' : relativeWeek(monday, today)}</Label>
          <Stepper
            name="Semanas"
            previous="Semana anterior"
            next="Semana seguinte"
            atToday={isThisWeek}
            onStep={(direction) => show(addDays(monday, 7 * direction))}
            onToday={() => show(thisWeek)}
            current={`${formatWeekRange(monday)}, ${relativeWeek(monday, today)}`}
          />
        </div>

        <h1 className="mt-1 text-2xl leading-tight font-medium text-ink-0">
          {formatWeekRange(monday)}
        </h1>
        <Label as="p" tone="accent" className="mt-2">
          {phaseLine(monday)}
        </Label>
        <DeloadNotice date={monday} />
        <p className="mt-4 font-mono text-lg text-ink-0">
          {formatWeekCount(countWeek(state.days, monday))}
        </p>
      </header>

      <ol
        aria-label="Dias da semana"
        className="divide-y divide-rule border-t border-rule"
      >
        {weekOf(monday).map((date) => (
          <DayRow key={date} date={date} today={today} log={state.days[date]} />
        ))}
      </ol>

      {/* Folded, except on the Sunday it is for (D-48). */}
      <Fold
        title={sundayChecklist.title}
        note={sundayChecklist.note}
        open={weekdayOf(today) === 7}
      >
        <BulletList items={sundayChecklist.items} />
      </Fold>
    </>
  )
}
