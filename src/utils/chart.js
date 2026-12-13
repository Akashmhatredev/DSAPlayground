// The arithmetic behind the charts: turning values into positions, choosing
// round numbers for the axes, and cutting a line where it leaves the picture.
// Pure functions, so every one of them can be tested with plain numbers.

/** A straight scale: maps values in [from, to] evenly onto positions in [start, end]. */
export function linearScale([from, to], [start, end]) {
  const span = to - from || 1
  return (value) => start + ((value - from) / span) * (end - start)
}

/**
 * A logarithmic scale: each step along it multiplies the value by ten, so
 * that 1, 10, 100 and 1,000 are evenly spaced. It cannot place 0 or less, so
 * anything below the bottom of the scale is drawn on the bottom line.
 */
export function logScale([from, to], [start, end]) {
  const low = Math.log10(from)
  const span = Math.log10(to) - low || 1
  return (value) => start + ((Math.log10(Math.max(value, from)) - low) / span) * (end - start)
}

/**
 * Round numbers for a straight axis that starts at 0: about `count` of them,
 * the last one at or above `max`. Step sizes are 1, 2 or 5 times a power of ten.
 */
export function linearTicks(max, count = 5) {
  if (!(max > 0)) return [0, 1]

  const rough = max / count
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((multiple) => multiple * power).find((candidate) => candidate >= rough)

  const ticks = [0]
  while (ticks.at(-1) < max) ticks.push(Number((ticks.length * step).toPrecision(12)))
  return ticks
}

/**
 * Powers of ten for a logarithmic axis, starting at 1 and evenly spaced. When
 * every power up to `max` would make more than `most` of them, every second,
 * third or later power is used instead. The last one is at or above `max`.
 */
export function logTicks(max, most = 7) {
  const needed = Math.max(1, Math.ceil(Math.log10(Math.max(max, 1)) - 1e-9))
  const every = Math.ceil(needed / (most - 1))
  const top = Math.ceil(needed / every) * every
  const ticks = []
  for (let exponent = 0; exponent <= top; exponent += every) ticks.push(10 ** exponent)
  return ticks
}

/** The value at the top of a chart's vertical scale: the first round number at or above `max`. */
export function axisTop(max, scale = 'linear') {
  return (scale === 'log' ? logTicks(max) : linearTicks(max)).at(-1)
}

const WORDS = [
  [1e12, 'trillion'],
  [1e9, 'billion'],
  [1e6, 'million'],
  [1e3, 'thousand'],
]

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹'

/** A power of ten written as 10 with a raised number: 10¹⁵. */
export function powerOfTen(exponent) {
  return `10${String(exponent)
    .split('')
    .map((digit) => SUPERSCRIPT[Number(digit)])
    .join('')}`
}

/**
 * A number for the side of an axis: in full below ten thousand, in words up
 * to the trillions (10 thousand, 2 million), and as a power of ten beyond.
 */
export function formatTick(value) {
  if (value < 10000) return value.toLocaleString('en-US', { maximumFractionDigits: 2 })
  if (value >= 1e15) return powerOfTen(Math.round(Math.log10(value)))

  const [size, word] = WORDS.find(([limit]) => value >= limit)
  return `${(value / size).toLocaleString('en-US', { maximumFractionDigits: 1 })} ${word}`
}

/**
 * Cuts a line at a ceiling. `points` are { x, y } in order of x. Returns
 * the pieces of the line that are at or below the ceiling, and each place
 * where it goes out through the top, so that the chart can mark it.
 */
export function clipLine(points, ceiling) {
  const pieces = []
  const exits = []
  let piece = []

  const crossing = (inside, outside) => {
    const share = (ceiling - inside.y) / (outside.y - inside.y)
    return { x: inside.x + share * (outside.x - inside.x), y: ceiling }
  }

  points.forEach((point, index) => {
    const before = points[index - 1]

    if (point.y <= ceiling) {
      // Coming back in from above: start the new piece where the line re-enters.
      if (before && before.y > ceiling) piece.push(crossing(point, before))
      piece.push(point)
      return
    }

    if (before && before.y <= ceiling) {
      const exit = crossing(before, point)
      piece.push(exit)
      exits.push(exit)
    } else if (!before) {
      // The very first point is already above the top.
      exits.push({ x: point.x, y: ceiling })
    }
    if (piece.length > 0) pieces.push(piece)
    piece = []
  })

  if (piece.length > 0) pieces.push(piece)
  return { pieces, exits }
}

/** An SVG path through points that are already positions on the page. */
export function linePath(positions) {
  return positions.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${round(x)} ${round(y)}`).join(' ')
}

const round = (value) => Math.round(value * 100) / 100
