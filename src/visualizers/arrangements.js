// Ready-made shapes of array, for trying a sort on the inputs that matter.
//
// How long a sort takes often depends less on the values than on how they
// are arranged: already in order, the wrong way round, nearly in order, or
// full of repeats. These make an array of a chosen size in one of those
// arrangements, with values inside a field's limits.
import { randomInteger } from './inputs'

export const ARRANGEMENTS = Object.freeze([
  { value: 'random', label: 'Random' },
  { value: 'sorted', label: 'Already sorted' },
  { value: 'reversed', label: 'Reversed' },
  { value: 'nearly', label: 'Almost in order' },
  { value: 'duplicates', label: 'Many duplicates' },
])

export const ARRANGEMENT_IDS = Object.freeze(ARRANGEMENTS.map((arrangement) => arrangement.value))

/**
 * An array of `size` whole numbers from `min` to `max`, arranged as asked.
 * `pick(min, max)` chooses a whole number; pass a repeatable one to get the
 * same array every time.
 *
 *   random      any order
 *   sorted      smallest first
 *   reversed    largest first
 *   nearly      smallest first, except one pair of neighbours swapped
 *   duplicates  only two or three different values, repeated
 */
export function arrange(kind, size, { min, max, pick = randomInteger }) {
  const values = Array.from({ length: size }, () => pick(min, max))
  const ascending = [...values].sort((a, b) => a - b)

  if (kind === 'sorted') return ascending
  if (kind === 'reversed') return ascending.reverse()
  if (kind === 'nearly') {
    // Distinct values, so that the swapped pair really is out of order.
    const distinct = distinctValues(size, min, max, pick)
    if (size >= 2) {
      const at = pick(0, size - 2)
      ;[distinct[at], distinct[at + 1]] = [distinct[at + 1], distinct[at]]
    }
    return distinct
  }
  if (kind === 'duplicates') {
    const choices = Array.from({ length: Math.min(size > 4 ? 3 : 2, max - min + 1) }, () => pick(min, max))
    return Array.from({ length: size }, () => choices[pick(0, choices.length - 1)])
  }
  return values
}

/** `size` different values from min to max, smallest first (fewer if the range is too small). */
function distinctValues(size, min, max, pick) {
  const chosen = new Set()
  const room = Math.min(size, max - min + 1)
  for (let tries = 0; chosen.size < room && tries < 1000; tries += 1) chosen.add(pick(min, max))
  for (let value = min; chosen.size < room; value += 1) chosen.add(value)
  return [...chosen].sort((a, b) => a - b)
}
