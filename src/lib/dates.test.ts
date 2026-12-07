import { describe, expect, it } from 'vitest'
import {
  addDays,
  dayOfMonth,
  diffDays,
  formatDateWithYear,
  formatDayLabel,
  formatLongDate,
  formatMonthShort,
  formatShortDate,
  formatShortRange,
  formatWeekdayShort,
  formatWeekRange,
  isISODate,
  localTimestamp,
  msUntilNextDay,
  monthStarts,
  mondayOf,
  pick,
  relativeDay,
  relativeWeek,
  toISODate,
  today,
  weekdayOf,
  weekOf,
} from './dates'

describe('test time zone', () => {
  it('is UTC−8 in winter, with daylight saving in summer (D-29)', () => {
    expect(new Date(2027, 0, 15).getTimezoneOffset()).toBe(480)
    expect(new Date(2027, 6, 15).getTimezoneOffset()).toBe(420)
  })
})

describe('toISODate and today', () => {
  it('keeps the local day at 17:00, when UTC is already on the next one', () => {
    const evening = new Date(2026, 11, 6, 17, 0)
    expect(evening.getUTCDate()).toBe(7)
    expect(toISODate(evening)).toBe('2026-12-06')
    expect(today(evening)).toBe('2026-12-06')
  })

  it('keeps the last minute of the year', () => {
    expect(toISODate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
  })
})

describe('isISODate', () => {
  it('accepts only real dates written as AAAA-MM-DD', () => {
    expect(isISODate('2027-01-04')).toBe(true)
    expect(isISODate('2028-02-29')).toBe(true)
    expect(isISODate('2027-02-29')).toBe(false)
    expect(isISODate('2027-13-01')).toBe(false)
    expect(isISODate('2027-1-4')).toBe(false)
    expect(isISODate(' 2027-01-04')).toBe(false)
    expect(isISODate(20270104)).toBe(false)
    expect(isISODate(null)).toBe(false)
  })
})

describe('day arithmetic', () => {
  it('counts 2 days across the change to daylight saving on 2027-03-14', () => {
    expect(diffDays('2027-03-13', '2027-03-15')).toBe(2)
  })

  it('counts across the November change, the new year and backwards', () => {
    expect(diffDays('2027-11-06', '2027-11-08')).toBe(2)
    expect(diffDays('2026-12-31', '2027-01-01')).toBe(1)
    expect(diffDays('2027-01-04', '2026-12-28')).toBe(-7)
  })

  it('adds days across daylight saving, months and years', () => {
    expect(addDays('2027-03-13', 1)).toBe('2027-03-14')
    expect(addDays('2027-03-14', 1)).toBe('2027-03-15')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
  })
})

describe('weeks', () => {
  it('numbers weekdays from Monday = 1 to Sunday = 7', () => {
    expect(weekdayOf('2027-01-04')).toBe(1)
    expect(weekdayOf('2026-12-06')).toBe(7)
  })

  it('finds the Monday of the week', () => {
    expect(mondayOf('2026-12-06')).toBe('2026-11-30')
    expect(mondayOf('2027-01-04')).toBe('2027-01-04')
    expect(mondayOf('2027-01-10')).toBe('2027-01-04')
  })

  it('lists the 7 days of the week, across the new year', () => {
    expect(weekOf('2027-01-01')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
  })

  it('has 7 days in the week the clocks change', () => {
    expect(weekOf('2027-03-14').at(-1)).toBe('2027-03-14')
    expect(weekOf('2027-03-14')).toHaveLength(7)
  })
})

describe('formatting', () => {
  it('writes the long date with the 9.3 weekday names (D-23)', () => {
    expect(formatLongDate('2026-12-06')).toBe('Domingo, 6 de dezembro')
    expect(formatLongDate('2026-12-07')).toBe('Segunda, 7 de dezembro')
    expect(formatLongDate('2027-03-03')).toBe('Quarta, 3 de março')
  })

  it('writes short dates as the brief does', () => {
    expect(formatShortDate('2027-01-04')).toBe('4 jan')
    expect(formatShortDate('2027-05-30')).toBe('30 mai')
  })

  it('writes the weekday in 3 letters and the day of the month', () => {
    expect(formatWeekdayShort('2027-01-04')).toBe('Seg')
    expect(formatWeekdayShort('2027-01-09')).toBe('Sáb')
    expect(formatWeekdayShort('2026-12-06')).toBe('Dom')
    expect(dayOfMonth('2026-12-06')).toBe(6)
  })

  it('writes short ranges, closing the dash within a month', () => {
    expect(formatShortRange('2027-02-15', '2027-02-21')).toBe('15–21 fev')
    expect(formatShortRange('2027-06-28', '2027-07-04')).toBe('28 jun – 4 jul')
    expect(formatShortRange('2026-12-28', '2027-01-03')).toBe('28 dez – 3 jan')
  })

  it('writes the week of a date, Monday to Sunday', () => {
    expect(formatWeekRange('2026-12-09')).toBe('7 a 13 de dezembro')
    expect(formatWeekRange('2026-12-06')).toBe('30 de novembro a 6 de dezembro')
    expect(formatWeekRange('2027-01-01')).toBe('28 de dezembro a 3 de janeiro')
  })
})

describe('localTimestamp', () => {
  it('writes the local time with the offset (D-12)', () => {
    expect(localTimestamp(new Date(2026, 11, 6, 7, 12, 3))).toBe(
      '2026-12-06T07:12:03-08:00',
    )
    expect(localTimestamp(new Date(2027, 6, 1, 18, 0, 0))).toBe(
      '2027-07-01T18:00:00-07:00',
    )
  })

  it('writes offsets east of UTC, with minutes', () => {
    const moment = new Date(2026, 11, 6, 7, 12, 3)
    moment.getTimezoneOffset = () => -330
    expect(localTimestamp(moment)).toBe('2026-12-06T07:12:03+05:30')
  })
})

describe('pick', () => {
  it('throws on a missing slot', () => {
    expect(pick(['a'], 0)).toBe('a')
    expect(() => pick(['a'], 1)).toThrow(RangeError)
  })
})

describe('msUntilNextDay', () => {
  it('counts to the next local midnight', () => {
    expect(msUntilNextDay(new Date(2027, 0, 4, 23, 59))).toBe(60_000)
    expect(msUntilNextDay(new Date(2027, 0, 4, 0, 0))).toBe(86_400_000)
  })

  it('knows the day daylight saving starts has 23 hours', () => {
    expect(msUntilNextDay(new Date(2027, 2, 14, 0, 0))).toBe(23 * 3_600_000)
  })
})

describe('relativeDay', () => {
  it('names the day from today', () => {
    expect(relativeDay('2026-12-06', '2026-12-06')).toBe('Hoje')
    expect(relativeDay('2026-12-05', '2026-12-06')).toBe('Ontem')
    expect(relativeDay('2026-12-07', '2026-12-06')).toBe('Amanhã')
    expect(relativeDay('2026-12-01', '2026-12-06')).toBe('Há 5 dias')
    expect(relativeDay('2027-01-04', '2026-12-06')).toBe('Daqui a 29 dias')
  })
})

describe('relativeWeek', () => {
  it('names the week from this one, whatever the day', () => {
    // 2026-12-06 is a Sunday: its week started on 30 November.
    expect(relativeWeek('2026-11-30', '2026-12-06')).toBe('Esta semana')
    expect(relativeWeek('2026-11-29', '2026-12-06')).toBe('Semana passada')
    expect(relativeWeek('2026-12-07', '2026-12-06')).toBe('Próxima semana')
    expect(relativeWeek('2026-11-16', '2026-12-06')).toBe('Há 2 semanas')
    expect(relativeWeek('2027-01-04', '2026-12-06')).toBe('Daqui a 5 semanas')
  })

  it('counts whole weeks across the change to daylight saving', () => {
    expect(relativeWeek('2027-03-15', '2027-03-08')).toBe('Próxima semana')
  })
})

describe('dates of the Progresso tab', () => {
  it('writes a date with its year', () => {
    expect(formatDateWithYear('2026-12-06')).toBe('6 dez 2026')
    expect(formatDateWithYear('2027-03-28')).toBe('28 mar 2027')
  })

  it('labels a day of the list, with the year only when it is not this year', () => {
    expect(formatDayLabel('2027-01-04', '2027-01-07')).toBe('Seg, 4 jan')
    expect(formatDayLabel('2026-12-27', '2027-01-07')).toBe('Dom, 27 dez 2026')
  })

  it('names a month short', () => {
    expect(formatMonthShort('2026-12-01')).toBe('dez')
    expect(formatMonthShort('2027-03-31')).toBe('mar')
  })

  it('lists the first days of the months between two dates', () => {
    const starts = monthStarts('2026-12-01', '2027-12-31')
    expect(starts).toHaveLength(13)
    expect(starts.slice(0, 3)).toEqual(['2026-12-01', '2027-01-01', '2027-02-01'])
    expect(starts.at(-1)).toBe('2027-12-01')
    expect(monthStarts('2027-02-15', '2027-02-20')).toEqual(['2027-02-01'])
  })
})
