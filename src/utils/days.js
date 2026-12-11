// Calendar-day helpers.
//
// A "day key" is one local calendar day written as YYYY-MM-DD, for example
// "2026-12-11". Keys sort in date order as plain text. The arithmetic below
// works on whole days and never on clock time, so a daylight-saving change
// cannot move a day or make one count twice.

const KEY = /^(\d{4})-(\d{2})-(\d{2})$/
const MS_PER_DAY = 86_400_000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const pad = (number) => String(number).padStart(2, '0')

/** The local calendar day of a Date, or of a time in milliseconds, as a day key. */
export function dayKey(date) {
  const value = date instanceof Date ? date : new Date(date)
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

/** The year, month and day of a day key as numbers, or null if it is not a real date. */
function parts(key) {
  const match = typeof key === 'string' ? KEY.exec(key) : null
  if (!match) return null

  const [year, month, day] = match.slice(1).map(Number)
  // An impossible date such as 2026-02-30 rolls over into March. A real one
  // comes back exactly as it went in.
  const check = new Date(Date.UTC(year, month - 1, day))
  const real = check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day
  return real ? { year, month, day } : null
}

/** Whole days since 1 January 1970, or null for anything that is not a day key. */
function dayNumber(key) {
  const date = parts(key)
  return date ? Date.UTC(date.year, date.month - 1, date.day) / MS_PER_DAY : null
}

/** True for a string that names a real calendar day in YYYY-MM-DD form. */
export function isDayKey(value) {
  return parts(value) !== null
}

/** How many days `to` comes after `from`. Negative when it comes before. */
export function daysBetween(from, to) {
  return dayNumber(to) - dayNumber(from)
}

/** The day `amount` days after `key`, or before it when `amount` is negative. */
export function shiftDay(key, amount) {
  const date = new Date((dayNumber(key) + amount) * MS_PER_DAY)
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

/** The `count` days that end on `today`, oldest first. */
export function lastDays(today, count) {
  return Array.from({ length: count }, (unused, index) => shiftDay(today, index - count + 1))
}

/** A day as a short date: "7 Dec", with the year added when it is not this year. */
export function formatDay(key, today) {
  const date = parts(key)
  const short = `${date.day} ${MONTHS[date.month - 1]}`
  return date.year === parts(today).year ? short : `${short} ${date.year}`
}

/** A day in words as seen from today: "today", "yesterday", "3 days ago", then a date. */
export function describeDay(key, today) {
  const ago = daysBetween(key, today)
  if (ago === 0) return 'today'
  if (ago === 1) return 'yesterday'
  if (ago > 1 && ago < 7) return `${ago} days ago`
  return formatDay(key, today)
}
