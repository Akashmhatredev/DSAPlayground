// Deciding whether one function stays under, over or between multiples of
// another from some point on, for ever. This is what Big O, Big Omega and
// Big Theta claim, and the bounds explorer gives its verdict with it.
//
// Both functions are polynomials with whole-number coefficients, written as a
// list from the constant upwards: [5, 3] is 3n + 5 and [0, 0, 1] is n². For
// those the question can be settled exactly, for every n and not only for the
// part of a chart that fits on a screen. The reasoning is in firstFailure.

/** The functions a learner can choose to examine: step counts of imaginary methods. */
export const FUNCTIONS = Object.freeze([
  { id: 'seven', label: '7', coefficients: [7] },
  { id: 'two-n', label: '2n', coefficients: [0, 2] },
  { id: 'three-n-plus-five', label: '3n + 5', coefficients: [5, 3] },
  { id: 'n-squared-plus-three-n', label: 'n² + 3n', coefficients: [0, 3, 1] },
  { id: 'two-n-squared-plus-ten', label: '2n² + 10', coefficients: [10, 0, 2] },
])

/** The simple functions they can be compared with. */
export const BOUNDS = Object.freeze([
  { id: 'one', label: '1', coefficients: [1], growth: 'constant' },
  { id: 'n', label: 'n', coefficients: [0, 1], growth: 'linear' },
  { id: 'n-squared', label: 'n²', coefficients: [0, 0, 1], growth: 'quadratic' },
])

/**
 * The three claims. `upper` is Big O, `lower` is Big Omega, `tight` is Big
 * Theta. Each has the everyday promise it resembles.
 */
export const CLAIMS = Object.freeze([
  {
    id: 'upper',
    name: 'Big O',
    symbol: 'O',
    words: 'at most',
    promise: 'Like “the delivery takes at most 3 days”. It may be quicker. It is never slower.',
  },
  {
    id: 'lower',
    name: 'Big Omega',
    symbol: 'Ω',
    words: 'at least',
    promise: 'Like “the delivery takes at least 2 days”. It may be slower. It is never quicker.',
  },
  {
    id: 'tight',
    name: 'Big Theta',
    symbol: 'Θ',
    words: 'between',
    promise: 'Like “the delivery takes between 2 and 3 days”. A floor and a ceiling together.',
  },
])

export const byId = (list, id) => list.find((entry) => entry.id === id) ?? null

/** The value of a polynomial at n. */
export function evaluate(coefficients, n) {
  return coefficients.reduceRight((total, coefficient) => total * n + coefficient, 0)
}

/** The highest power with a coefficient that is not zero. A polynomial that is all zeros has degree -1. */
export function degree(coefficients) {
  for (let power = coefficients.length - 1; power >= 0; power -= 1) {
    if (coefficients[power] !== 0) return power
  }
  return -1
}

/** a(n) − b(n), as a polynomial. */
function subtract(a, b) {
  return Array.from({ length: Math.max(a.length, b.length) }, (unused, power) => (a[power] ?? 0) - (b[power] ?? 0))
}

const times = (coefficients, factor) => coefficients.map((coefficient) => coefficient * factor)

/**
 * The first whole number n, at or after `from`, where the polynomial is below
 * zero. Null when it never is, however far n goes.
 *
 * A polynomial can only change sign at one of its roots, and every root lies
 * within a distance that can be worked out from the coefficients (Cauchy's
 * bound: 1 + the largest coefficient divided by the leading one). Beyond that
 * distance the sign is the sign of the leading coefficient for ever. So it is
 * enough to check each whole number up to just past the bound.
 */
export function firstFailure(coefficients, from) {
  const top = degree(coefficients)
  if (top === -1) return null

  const lead = Math.abs(coefficients[top])
  const largest = Math.max(0, ...coefficients.slice(0, top).map((coefficient) => Math.abs(coefficient)))
  const settled = Math.ceil(1 + largest / lead) + 1
  const last = Math.max(from, settled)

  for (let n = from; n <= last; n += 1) {
    if (evaluate(coefficients, n) < 0) return n
  }
  return null
}

/** The last whole number, from 1 on, where the polynomial is below zero. Null when there is none or no last one. */
function lastFailure(coefficients) {
  const top = degree(coefficients)
  if (top === -1 || coefficients[top] < 0) return null

  const lead = Math.abs(coefficients[top])
  const largest = Math.max(0, ...coefficients.slice(0, top).map((coefficient) => Math.abs(coefficient)))
  for (let n = Math.ceil(1 + largest / lead) + 1; n >= 1; n -= 1) {
    if (evaluate(coefficients, n) < 0) return n
  }
  return null
}

/**
 * One side of a claim: is f(n) at most (side 'upper') or at least (side
 * 'lower') constant × g(n) for every n from `start` on?
 *
 * Returns { holds, breaksAt, advice, holdsFrom }:
 *   breaksAt   the first n where it fails, with both values there, or null
 *   advice     what would make a failed claim true:
 *                'start-later'  the same constant works from `holdsFrom` on
 *                'constant'     a different constant is needed (bigger for
 *                               an upper bound, smaller for a lower one)
 *                'impossible'   no constant and no starting point will do
 */
export function checkSide({ f, g, constant, start, side }) {
  const bound = times(g, constant)
  // What must stay at or above zero for the claim to hold.
  const margin = side === 'upper' ? subtract(bound, f) : subtract(f, bound)
  const n = firstFailure(margin, start)

  if (n === null) return { holds: true, breaksAt: null, advice: null, holdsFrom: start }

  const breaksAt = { n, f: evaluate(f, n), bound: evaluate(bound, n) }
  const settles = degree(margin) === -1 || margin[degree(margin)] > 0

  if (settles) return { holds: false, breaksAt, advice: 'start-later', holdsFrom: lastFailure(margin) + 1 }

  const possible = side === 'upper' ? degree(f) <= degree(g) : degree(f) >= degree(g)
  return { holds: false, breaksAt, advice: possible ? 'constant' : 'impossible', holdsFrom: null }
}

/**
 * The verdict on a whole claim. For 'upper' and 'lower' it has one side. For
 * 'tight' both must hold: f stays between `lowerConstant` × g and
 * `constant` × g.
 */
export function checkClaim({ f, g, claim, constant, lowerConstant = 1, start }) {
  const sides = []
  if (claim === 'lower' || claim === 'tight') {
    sides.push({ side: 'lower', constant: claim === 'tight' ? lowerConstant : constant })
  }
  if (claim === 'upper' || claim === 'tight') sides.push({ side: 'upper', constant })

  const checked = sides.map((entry) => ({ ...entry, ...checkSide({ f, g, start, ...entry }) }))
  return { holds: checked.every((entry) => entry.holds), sides: checked }
}

/** The values to draw and to list: n, f(n) and each bound, for n from 1 to `upTo`. */
export function tabulate({ f, g, claim, constant, lowerConstant = 1, upTo }) {
  return Array.from({ length: upTo }, (unused, index) => {
    const n = index + 1
    const row = { n, f: evaluate(f, n) }
    if (claim !== 'lower') row.upper = constant * evaluate(g, n)
    if (claim !== 'upper') row.lower = (claim === 'tight' ? lowerConstant : constant) * evaluate(g, n)
    return row
  })
}
