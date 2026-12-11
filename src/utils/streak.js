// Streak maths. A streak is a run of calendar days in a row on which the
// learner finished something.
//
// These are pure functions: "today" is always passed in, never read from the
// clock, so every case can be tested.
import { daysBetween, isDayKey, lastDays } from './days'

/** The real days in a list, each once, oldest first, leaving out days after `today`. */
function daysSoFar(days, today) {
  const kept = new Set()
  for (const day of days) {
    // A day after today can only come from a clock that was set wrong. It is
    // ignored until that day really arrives.
    if (isDayKey(day) && daysBetween(day, today) >= 0) kept.add(day)
  }
  return [...kept].sort()
}

/**
 * The streak a list of active days adds up to.
 *
 *   current        days in a row ending today or yesterday; 0 once a whole day is missed
 *   longest        the longest run of days in a row there has ever been
 *   lastActiveDay  the most recent active day, or null if there is none
 *   activeToday    whether today is already one of the active days
 *
 * The streak is still alive on the day after the last active day: the learner
 * has until the end of today to keep it going.
 */
export function computeStreak(days, today) {
  const active = daysSoFar(days, today)

  let longest = 0
  let run = 0
  active.forEach((day, index) => {
    run = index > 0 && daysBetween(active[index - 1], day) === 1 ? run + 1 : 1
    longest = Math.max(longest, run)
  })

  const lastActiveDay = active.at(-1) ?? null
  const alive = lastActiveDay !== null && daysBetween(lastActiveDay, today) <= 1

  return {
    // `run` ends as the length of the run that finishes on the last active day.
    current: alive ? run : 0,
    longest,
    lastActiveDay,
    activeToday: lastActiveDay === today,
  }
}

/** The `count` days ending today, oldest first, each marked as active or not. */
export function recentActivity(days, today, count = 14) {
  const active = new Set(days)
  return lastDays(today, count).map((day) => ({ day, active: active.has(day), isToday: day === today }))
}
