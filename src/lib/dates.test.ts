import { describe, expect, it } from 'vitest'
import {
  addDays,
  diffDays,
  formatLongDate,
  formatShortDate,
  isISODate,
  localTimestamp,
  msUntilNextDay,
  mondayOf,
  pick,
  relativeDay,
  toISODate,
  today,
  weekdayOf,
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
