// The common growth rates: how the number of steps a method takes grows as
// its input grows. Pure data and arithmetic, shared by the complexity badge,
// the growth explorer, the step counter and the tests.
//
// They are listed from the slowest growth to the fastest, and that order
// means something: every rate eventually overtakes all the ones before it.

/** n × (n − 1) × … × 1, exactly. */
function factorial(n) {
  let product = 1n
  for (let factor = 2n; factor <= BigInt(n); factor += 1n) product *= factor
  return product
}

// Each rate:
//   id        used by lessons and visualizers
//   name      its everyday name
//   formula   the number of steps for an input of size n, as written
//   notation  the same in Big O notation
//   plain     what it means, without any formula
//   steps(n)  the number of steps for size n, as an ordinary number for drawing
//   exact(n)  the same as a whole number that is exactly right, when there is one
export const GROWTH_RATES = Object.freeze(
  [
    {
      id: 'constant',
      name: 'Constant',
      formula: '1',
      notation: 'O(1)',
      plain: 'The same amount of work, however big the input is.',
      steps: () => 1,
      exact: () => 1n,
    },
    {
      id: 'logarithmic',
      name: 'Logarithmic',
      formula: 'log n',
      notation: 'O(log n)',
      plain: 'One more step each time the input doubles.',
      steps: (n) => Math.log2(n),
    },
    {
      id: 'linear',
      name: 'Linear',
      formula: 'n',
      notation: 'O(n)',
      plain: 'Twice the input, twice the work.',
      steps: (n) => n,
      exact: (n) => BigInt(n),
    },
    {
      id: 'linearithmic',
      name: 'Linearithmic',
      formula: 'n log n',
      notation: 'O(n log n)',
      plain: 'A little more than twice the work for twice the input.',
      steps: (n) => n * Math.log2(n),
    },
    {
      id: 'quadratic',
      name: 'Quadratic',
      formula: 'n²',
      notation: 'O(n²)',
      plain: 'Twice the input, four times the work.',
      steps: (n) => n * n,
      exact: (n) => BigInt(n) * BigInt(n),
    },
    {
      id: 'exponential',
      name: 'Exponential',
      formula: '2ⁿ',
      notation: 'O(2ⁿ)',
      plain: 'One more item doubles the work.',
      steps: (n) => 2 ** n,
      exact: (n) => 2n ** BigInt(n),
    },
    {
      id: 'factorial',
      name: 'Factorial',
      formula: 'n!',
      notation: 'O(n!)',
      plain: 'One more item multiplies the work by the number of items.',
      steps: (n) => Number(factorial(n)),
      exact: (n) => factorial(n),
    },
  ].map((rate, index) => Object.freeze({ ...rate, rank: index + 1 })),
)

export const GROWTH_IDS = Object.freeze(GROWTH_RATES.map((rate) => rate.id))

/** The growth rate with this id, or null. */
export function growthById(id) {
  return GROWTH_RATES.find((rate) => rate.id === id) ?? null
}

const grouped = (whole) => whole.toLocaleString('en-US')

/**
 * A number of steps as a learner should read it: whole numbers in full with
 * their digits grouped, anything else rounded and marked "about".
 */
export function formatCount(value) {
  if (typeof value === 'bigint') return grouped(value)
  if (!Number.isFinite(value)) return 'too many to write down'
  if (Number.isInteger(value)) return value > Number.MAX_SAFE_INTEGER ? `about ${grouped(BigInt(value))}` : grouped(value)
  const rounded = value >= 100 ? Math.round(value) : Math.round(value * 10) / 10
  return `about ${grouped(rounded)}`
}

/** The number of steps a growth rate takes for size n, ready to show. */
export function stepsFor(rate, n) {
  return rate.exact ? formatCount(rate.exact(n)) : formatCount(rate.steps(n))
}

const SECOND = 1000n
const MINUTE = 60n * SECOND
const HOUR = 60n * MINUTE
const DAY = 24n * HOUR
// A year of 365 days. This is an illustration, not a calendar.
const YEAR = 365n * DAY

/** A big whole number cut to its two leading digits, so that it reads as "about". */
function twoDigits(whole) {
  const digits = whole.toString()
  if (digits.length <= 2) return whole
  return BigInt(digits.slice(0, 2) + '0'.repeat(digits.length - 2))
}

const amount = (count, unit) => `about ${grouped(count)} ${unit}${count === 1n ? '' : 's'}`

/** A length of time in whole units, rounded to the nearest one. */
const inUnits = (total, unit) => (total + unit / 2n) / unit

/**
 * How long a number of steps would take at a fixed time per step, in words.
 * It is a way to feel the size of a number. Nothing is being measured.
 */
export function describeDuration(steps, millisecondsPerStep = 1) {
  const whole = typeof steps === 'bigint' ? steps : BigInt(Math.max(0, Math.round(Number.isFinite(steps) ? steps : 0)))
  const total = whole * BigInt(millisecondsPerStep)

  if (total < SECOND) return 'less than a second'
  if (total < MINUTE) return amount(inUnits(total, SECOND), 'second')
  if (total < HOUR) return amount(inUnits(total, MINUTE), 'minute')
  if (total < DAY) return amount(inUnits(total, HOUR), 'hour')
  if (total < YEAR) return amount(inUnits(total, DAY), 'day')
  return amount(twoDigits(inUnits(total, YEAR)), 'year')
}
