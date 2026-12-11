import { describe, expect, it } from 'vitest'
import { dayKey, daysBetween, describeDay, formatDay, isDayKey, lastDays, shiftDay } from '@/utils/days'

describe('dayKey', () => {
  it('names the local calendar day of a date', () => {
    expect(dayKey(new Date(2026, 11, 11, 9, 30))).toBe('2026-12-11')
  })

  it('pads the month and the day to two digits', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('uses the local day, right up to midnight and from midnight on', () => {
    expect(dayKey(new Date(2026, 11, 11, 23, 59, 59))).toBe('2026-12-11')
    expect(dayKey(new Date(2026, 11, 12, 0, 0, 0))).toBe('2026-12-12')
  })

  it('accepts a time in milliseconds as well as a Date', () => {
    const date = new Date(2026, 5, 30, 12)

    expect(dayKey(date.getTime())).toBe('2026-06-30')
  })

  it('sorts in date order as plain text', () => {
    const days = ['2026-12-01', '2025-12-31', '2026-02-10', '2026-11-30']

    expect([...days].sort()).toEqual(['2025-12-31', '2026-02-10', '2026-11-30', '2026-12-01'])
  })
})

describe('isDayKey', () => {
  it.each(['2026-12-11', '2024-02-29', '1999-01-01'])('accepts %s', (key) => {
    expect(isDayKey(key)).toBe(true)
  })

  it.each([
    ['a day that does not exist', '2026-02-30'],
    ['29 February outside a leap year', '2026-02-29'],
    ['month 13', '2026-13-01'],
    ['day 0', '2026-12-00'],
    ['a date without padding', '2026-1-5'],
    ['a date and time', '2026-12-11T10:00:00'],
    ['other text', 'yesterday'],
    ['an empty string', ''],
    ['a number', 20261211],
    ['nothing', null],
    ['an undefined value', undefined],
  ])('rejects %s', (label, value) => {
    expect(isDayKey(value)).toBe(false)
  })
})

describe('daysBetween', () => {
  it('is 0 for the same day', () => {
    expect(daysBetween('2026-12-11', '2026-12-11')).toBe(0)
  })

  it('counts forward as positive and backward as negative', () => {
    expect(daysBetween('2026-12-10', '2026-12-11')).toBe(1)
    expect(daysBetween('2026-12-11', '2026-12-10')).toBe(-1)
  })

  it('crosses the end of a month and the end of a year', () => {
    expect(daysBetween('2026-11-30', '2026-12-01')).toBe(1)
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
  })

  it('knows about leap years', () => {
    expect(daysBetween('2024-02-28', '2024-03-01')).toBe(2)
    expect(daysBetween('2026-02-28', '2026-03-01')).toBe(1)
  })

  it('is not thrown off by a daylight-saving change', () => {
    // Clocks change on these dates in much of Europe and North America.
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2)
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2)
  })
})

describe('shiftDay', () => {
  it('moves forward and backward by whole days', () => {
    expect(shiftDay('2026-12-11', 1)).toBe('2026-12-12')
    expect(shiftDay('2026-12-11', -1)).toBe('2026-12-10')
    expect(shiftDay('2026-12-11', 0)).toBe('2026-12-11')
  })

  it('crosses months and years', () => {
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDay('2026-03-01', -1)).toBe('2026-02-28')
    expect(shiftDay('2024-03-01', -1)).toBe('2024-02-29')
  })
})

describe('lastDays', () => {
  it('lists the days ending today, oldest first', () => {
    expect(lastDays('2026-12-02', 4)).toEqual(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02'])
  })

  it('gives just today when asked for one day', () => {
    expect(lastDays('2026-12-11', 1)).toEqual(['2026-12-11'])
  })
})

describe('formatDay', () => {
  it('writes a day of this year as a day and a month', () => {
    expect(formatDay('2026-12-07', '2026-12-11')).toBe('7 Dec')
    expect(formatDay('2026-01-31', '2026-12-11')).toBe('31 Jan')
  })

  it('adds the year when it is not this year', () => {
    expect(formatDay('2025-12-07', '2026-12-11')).toBe('7 Dec 2025')
  })
})

describe('describeDay', () => {
  const today = '2026-12-11'

  it.each([
    ['2026-12-11', 'today'],
    ['2026-12-10', 'yesterday'],
    ['2026-12-09', '2 days ago'],
    ['2026-12-05', '6 days ago'],
    ['2026-12-04', '4 Dec'],
    ['2026-03-01', '1 Mar'],
    ['2025-12-11', '11 Dec 2025'],
  ])('describes %s as "%s"', (day, words) => {
    expect(describeDay(day, today)).toBe(words)
  })

  it('gives a day after today as a date, never as "ago"', () => {
    expect(describeDay('2026-12-12', today)).toBe('12 Dec')
  })
})
