import { describe, expect, it } from 'vitest'
import { computeStreak, recentActivity } from '@/utils/streak'

const today = '2026-12-11'

describe('computeStreak', () => {
  it('is zero with no history', () => {
    expect(computeStreak([], today)).toEqual({ current: 0, longest: 0, lastActiveDay: null, activeToday: false })
  })

  it('is one for a single active day today', () => {
    expect(computeStreak(['2026-12-11'], today)).toEqual({
      current: 1,
      longest: 1,
      lastActiveDay: '2026-12-11',
      activeToday: true,
    })
  })

  it('counts days in a row ending today', () => {
    const streak = computeStreak(['2026-12-09', '2026-12-10', '2026-12-11'], today)

    expect(streak.current).toBe(3)
    expect(streak.longest).toBe(3)
  })

  it('is still alive when the last active day was yesterday', () => {
    const streak = computeStreak(['2026-12-09', '2026-12-10'], today)

    expect(streak.current).toBe(2)
    expect(streak.activeToday).toBe(false)
    expect(streak.lastActiveDay).toBe('2026-12-10')
  })

  it('is broken when the last active day was two days ago', () => {
    const streak = computeStreak(['2026-12-08', '2026-12-09'], today)

    expect(streak.current).toBe(0)
    expect(streak.longest).toBe(2)
    expect(streak.lastActiveDay).toBe('2026-12-09')
  })

  it('starts again after a gap, and remembers the longest run', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-10', '2026-12-11']
    const streak = computeStreak(days, today)

    expect(streak.current).toBe(2)
    expect(streak.longest).toBe(4)
  })

  it('reports the current run as the longest when it is', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']

    expect(computeStreak(days, today)).toMatchObject({ current: 4, longest: 4 })
  })

  it('counts a day once however many times it is listed', () => {
    const days = ['2026-12-10', '2026-12-11', '2026-12-11', '2026-12-10', '2026-12-11']

    expect(computeStreak(days, today)).toMatchObject({ current: 2, longest: 2 })
  })

  it('does not depend on the order the days are listed in', () => {
    const days = ['2026-12-11', '2026-12-09', '2026-12-10']

    expect(computeStreak(days, today)).toMatchObject({ current: 3, longest: 3 })
  })

  it('carries a streak across the end of a month', () => {
    const days = ['2026-11-29', '2026-11-30', '2026-12-01']

    expect(computeStreak(days, '2026-12-01')).toMatchObject({ current: 3, longest: 3 })
  })

  it('carries a streak across the end of a year', () => {
    const days = ['2026-12-30', '2026-12-31', '2027-01-01']

    expect(computeStreak(days, '2027-01-01')).toMatchObject({ current: 3, longest: 3 })
  })

  it('carries a streak across 29 February in a leap year', () => {
    const days = ['2024-02-28', '2024-02-29', '2024-03-01']

    expect(computeStreak(days, '2024-03-01')).toMatchObject({ current: 3, longest: 3 })
  })

  it('does not join 28 February to 1 March in a leap year', () => {
    expect(computeStreak(['2024-02-28', '2024-03-01'], '2024-03-01')).toMatchObject({ current: 1, longest: 1 })
  })

  it('carries a streak across a daylight-saving change', () => {
    const days = ['2026-03-28', '2026-03-29', '2026-03-30']

    expect(computeStreak(days, '2026-03-30')).toMatchObject({ current: 3, longest: 3 })
  })

  it('ignores anything that is not a real day', () => {
    const days = ['2026-12-10', 'yesterday', null, 20261211, '2026-02-30', '2026-12-11']

    expect(computeStreak(days, today)).toMatchObject({ current: 2, longest: 2 })
  })

  it('ignores days after today, which only a wrongly set clock can produce', () => {
    const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']
    const streak = computeStreak(days, today)

    expect(streak).toEqual({ current: 2, longest: 2, lastActiveDay: '2026-12-11', activeToday: true })
  })

  it('counts those days once they arrive', () => {
    const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']

    expect(computeStreak(days, '2026-12-13')).toMatchObject({ current: 4, longest: 4 })
  })

  it('leaves the list it was given untouched', () => {
    const days = ['2026-12-11', '2026-12-09', '2026-12-11']

    computeStreak(days, today)

    expect(days).toEqual(['2026-12-11', '2026-12-09', '2026-12-11'])
  })
})

describe('recentActivity', () => {
  it('lists the last 14 days by default, oldest first, ending today', () => {
    const activity = recentActivity([], today)

    expect(activity).toHaveLength(14)
    expect(activity[0].day).toBe('2026-11-28')
    expect(activity.at(-1)).toEqual({ day: '2026-12-11', active: false, isToday: true })
    expect(activity.filter((entry) => entry.isToday)).toHaveLength(1)
  })

  it('marks exactly the active days', () => {
    const activity = recentActivity(['2026-12-09', '2026-12-11', '2026-10-01'], today, 5)

    expect(activity.map((entry) => entry.active)).toEqual([false, false, true, false, true])
  })
})
