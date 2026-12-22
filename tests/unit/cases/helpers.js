// Helpers shared by the tracer test cases in this folder: repeatable
// "random" numbers and lists. The cases themselves are merged into the
// `cases` of visualizer-tracers.test.js, which runs every check on them.

/**
 * Repeatable "random" whole numbers from min to max, spread well enough for
 * many choices in a row (mulberry32). Use one per kind of input.
 */
export function wellSpread(seed) {
  let state = seed >>> 0
  return (min, max) => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    const unit = ((t ^ (t >>> 14)) >>> 0) / 4294967296
    return min + Math.floor(unit * (max - min + 1))
  }
}

/** `count` lists of whole numbers from min to max, of every length from minItems to maxItems, the awkward ones first. */
export function numberLists({ min, max, minItems, maxItems }, seed, count = 60) {
  const pick = wellSpread(seed)
  const made = []
  for (let length = minItems; length <= maxItems; length += 1) {
    if (length > 0) made.push(Array(length).fill(min), Array(length).fill(max))
  }
  while (made.length < count) {
    const length = pick(minItems, maxItems)
    made.push(Array.from({ length }, () => pick(min, max)))
  }
  return made
}

/** `count` words of lower-case letters from `letters`, of every length from minLength to maxLength. */
export function words({ minLength, maxLength, letters = 'abc' }, seed, count = 60) {
  const pick = wellSpread(seed)
  const made = []
  while (made.length < count) {
    const length = pick(minLength, maxLength)
    made.push(Array.from({ length }, () => letters[pick(0, letters.length - 1)]).join(''))
  }
  return made
}
