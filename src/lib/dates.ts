/**
 * The only door to dates (CLAUDE.md §5).
 *
 * Dates are local 'AAAA-MM-DD' strings. Day arithmetic runs on UTC midnights, so daylight
 * saving time can't move it. Nothing here calls toISOString(): it works in UTC, so at
 * 17:00 in Kelowna (UTC−8) it already returns the next day.
 */

/** 'AAAA-MM-DD', a local calendar date. */
export type ISODate = string

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const DAY_MS = 86_400_000

/** The 9.3 names, used for the long date too (D-23). */
const WEEKDAY_NAMES = [
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
  'Domingo',
]
const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]
const SHORT_MONTHS = MONTHS.map((month) => month.slice(0, 3))
const FROM_SUNDAY: readonly Weekday[] = [7, 1, 2, 3, 4, 5, 6]

/** Reads an array slot that must exist. A miss is a bug, so it throws. */
export function pick<T>(items: readonly T[], index: number): T {
  const item = items[index]
  if (item === undefined) throw new RangeError(`No item at index ${index}`)
  return item
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

function parts(date: ISODate): [year: number, month: number, day: number] {
  const match = ISO_DATE.exec(date)
  if (!match) throw new RangeError(`Not an ISO date: ${date}`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function toUtcMs(date: ISODate): number {
  const [year, month, day] = parts(date)
  return Date.UTC(year, month - 1, day)
}

function fromUtcMs(ms: number): ISODate {
  const date = new Date(ms)
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

/** True for a real calendar date written as 'AAAA-MM-DD'. */
export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false
  return fromUtcMs(toUtcMs(value)) === value
}

/** The local calendar date of a moment. */
export function toISODate(moment: Date): ISODate {
  return `${pad(moment.getFullYear(), 4)}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`
}

export function today(now: Date = new Date()): ISODate {
  return toISODate(now)
}

export function addDays(date: ISODate, days: number): ISODate {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS)
}

/** Whole days from `from` to `to`: positive when `to` is later. */
export function diffDays(from: ISODate, to: ISODate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS)
}

export function weekdayOf(date: ISODate): Weekday {
  return pick(FROM_SUNDAY, new Date(toUtcMs(date)).getUTCDay())
}

/** The Monday that starts the date's week (weeks run Monday to Sunday). */
export function mondayOf(date: ISODate): ISODate {
  return addDays(date, 1 - weekdayOf(date))
}

/** The 7 days of the date's week, Monday to Sunday. */
export function weekOf(date: ISODate): ISODate[] {
  const monday = mondayOf(date)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** The day of the month, 1 to 31. */
export function dayOfMonth(date: ISODate): number {
  return parts(date)[2]
}

/** "Domingo, 6 de dezembro". */
export function formatLongDate(date: ISODate): string {
  const [, month, day] = parts(date)
  return `${pick(WEEKDAY_NAMES, weekdayOf(date) - 1)}, ${day} de ${pick(MONTHS, month - 1)}`
}

/** "Seg", "Ter"… "Dom": the 9.3 names cut to 3 letters. */
export function formatWeekdayShort(date: ISODate): string {
  return pick(WEEKDAY_NAMES, weekdayOf(date) - 1).slice(0, 3)
}

/** "4 jan", as the brief writes dates. */
export function formatShortDate(date: ISODate): string {
  const [, month, day] = parts(date)
  return `${day} ${pick(SHORT_MONTHS, month - 1)}`
}

/** "6 dez 2026". */
export function formatDateWithYear(date: ISODate): string {
  return `${formatShortDate(date)} ${parts(date)[0]}`
}

/** "Dom, 6 dez", with the year when it isn't today's: "Dom, 6 dez 2026". */
export function formatDayLabel(date: ISODate, today: ISODate): string {
  const day =
    parts(date)[0] === parts(today)[0]
      ? formatShortDate(date)
      : formatDateWithYear(date)
  return `${formatWeekdayShort(date)}, ${day}`
}

/** "dez". */
export function formatMonthShort(date: ISODate): string {
  return pick(SHORT_MONTHS, parts(date)[1] - 1)
}

/** The first day of every month from `from`'s month to `to`'s, in order. */
export function monthStarts(from: ISODate, to: ISODate): ISODate[] {
  const [fromYear, fromMonth] = parts(from)
  const [toYear, toMonth] = parts(to)
  const starts: ISODate[] = []
  for (
    let index = fromYear * 12 + fromMonth - 1;
    index <= toYear * 12 + toMonth - 1;
    index++
  ) {
    starts.push(`${pad(Math.floor(index / 12), 4)}-${pad((index % 12) + 1)}-01`)
  }
  return starts
}

/** "15–21 fev", or "28 jun – 4 jul" across months. Both ends are inclusive. */
export function formatShortRange(from: ISODate, to: ISODate): string {
  const [fromYear, fromMonth, fromDay] = parts(from)
  const [toYear, toMonth] = parts(to)
  return fromYear === toYear && fromMonth === toMonth
    ? `${fromDay}–${formatShortDate(to)}`
    : `${formatShortDate(from)} – ${formatShortDate(to)}`
}

/** The date's week, Monday to Sunday: "7 a 13 de dezembro", "28 de dezembro a 3 de janeiro". */
export function formatWeekRange(date: ISODate): string {
  const monday = mondayOf(date)
  const [, fromMonth, fromDay] = parts(monday)
  const [, toMonth, toDay] = parts(addDays(monday, 6))
  const month = (number: number) => pick(MONTHS, number - 1)
  return fromMonth === toMonth
    ? `${fromDay} a ${toDay} de ${month(toMonth)}`
    : `${fromDay} de ${month(fromMonth)} a ${toDay} de ${month(toMonth)}`
}

/** Local date and time with the UTC offset, like 2026-12-06T07:12:03-08:00 (D-12). */
export function localTimestamp(now: Date = new Date()): string {
  const offset = -now.getTimezoneOffset()
  const sign = offset < 0 ? '-' : '+'
  const minutes = Math.abs(offset)
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  return `${toISODate(now)}T${time}${sign}${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

/** Milliseconds from `now` to the next local midnight. */
export function msUntilNextDay(now: Date): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return midnight.getTime() - now.getTime()
}

/** Where a date sits from today: "Hoje", "Ontem", "Amanhã", "Há 3 dias", "Daqui a 3 dias". */
export function relativeDay(date: ISODate, today: ISODate): string {
  const days = diffDays(today, date)
  if (days === 0) return 'Hoje'
  if (days === -1) return 'Ontem'
  if (days === 1) return 'Amanhã'
  return days < 0 ? `Há ${-days} dias` : `Daqui a ${days} dias`
}

/** Where the date's week sits from today's: "Semana passada", "Daqui a 3 semanas"… */
export function relativeWeek(date: ISODate, today: ISODate): string {
  const weeks = diffDays(mondayOf(today), mondayOf(date)) / 7
  if (weeks === 0) return 'Esta semana'
  if (weeks === -1) return 'Semana passada'
  if (weeks === 1) return 'Próxima semana'
  return weeks < 0 ? `Há ${-weeks} semanas` : `Daqui a ${weeks} semanas`
}
