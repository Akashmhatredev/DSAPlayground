// Tracer test cases for the patterns visualizers of step 14. See helpers.js
// and the cases in visualizer-tracers.test.js for the shape of a case:
// { inputs, answer(input), mostSteps(input), codeShows?(input), exhaustive?, changesList? }.
//
// Every answer here is worked out a different way from the tracer's own code:
// stretches by marking every point, inversions by looking at every pair,
// rooms by counting at every point, grids by index arithmetic, and both
// trees of totals by adding up the values directly.
import { numberLists, wellSpread } from './helpers'

// ------------------------------------------------------------ the answers

/** Merged stretches, found by marking every point and every half-point between two covered points. */
export function mergedByMarking(stretches) {
  // Doubled, so that 1-3 and 4-5 (a gap between 3 and 4) stay apart while 1-3 and 3-5 (touching) join.
  const marked = new Set()
  for (const [start, end] of stretches) for (let point = 2 * start; point <= 2 * end; point += 1) marked.add(point)
  const points = [...marked].sort((a, b) => a - b)
  const runs = []
  for (const point of points) {
    const last = runs.at(-1)
    if (last && point === last[1] + 1) last[1] = point
    else runs.push([point, point])
  }
  return runs.map(([from, to]) => `${from / 2}-${to / 2}`)
}

/** The number of pairs with the bigger number first, by looking at every pair. */
export function inversionsByPairs(numbers) {
  let count = 0
  for (let i = 0; i < numbers.length; i += 1) for (let j = i + 1; j < numbers.length; j += 1) if (numbers[i] > numbers[j]) count += 1
  return count
}

/** The most meetings going on at once, and the first time it happens, by counting at every whole time. */
export function roomsByCounting(meetings) {
  // A meeting from start to end is going on at time t when start <= t < end; between two whole times nothing changes.
  let most = 0
  let first = null
  for (let time = 0; time <= 20; time += 1) {
    const going = meetings.filter(([start, end]) => start <= time && time < end).length
    if (going > most) {
      most = going
      first = time
    }
  }
  return first === null ? [0] : [most, first]
}

/** Spiral order, by walking: go right, down, left and up in turn, turning whenever the next place is off the grid or already read. */
export function spiralByWalking(grid) {
  const rows = grid.length
  const columns = grid[0].length
  const seen = grid.map((row) => row.map(() => false))
  const turns = [[0, 1], [1, 0], [0, -1], [-1, 0]]
  const out = []
  let [r, c, facing] = [0, 0, 0]
  for (let k = 0; k < rows * columns; k += 1) {
    out.push(grid[r][c])
    seen[r][c] = true
    const [dr, dc] = turns[facing]
    if (!(grid[r + dr]?.[c + dc] !== undefined && !seen[r + dr][c + dc])) facing = (facing + 1) % 4
    r += turns[facing][0]
    c += turns[facing][1]
  }
  return out
}

/** The grid turned a quarter clockwise, by where each number lands: row r, column c goes to row c, column rows − 1 − r. */
export function turnedByIndex(grid) {
  const rows = grid.length
  const turned = grid[0].map(() => Array(rows))
  grid.forEach((row, r) => row.forEach((value, c) => (turned[c][rows - 1 - r] = value)))
  return turned.map((row) => row.join(' '))
}

/** What the Fenwick commands print, with the values kept in a plain list and every total added up directly. */
export function fenwickByPlainSums(values, commands) {
  const list = [...values]
  const printed = []
  for (const { command, args } of commands) {
    const [i, x] = args
    if (i < 1 || i > list.length) printed.push(`${command} ${i}: no position ${i}`)
    else if (command === 'add') list[i - 1] += x
    else printed.push(`sum ${i}: ${list.slice(0, i).reduce((total, value) => total + value, 0)}`)
  }
  return printed
}

/** What the segment tree commands print, with the values kept in a plain list and every total added up directly. */
export function segmentByPlainSums(values, commands) {
  const list = [...values]
  const printed = []
  for (const { command, args } of commands) {
    const [a, b] = args
    if (command === 'sum') {
      if (a > b || b >= list.length) printed.push(`sum ${a} ${b}: no such positions`)
      else printed.push(String(list.slice(a, b + 1).reduce((total, value) => total + value, 0)))
    } else if (a >= list.length) printed.push(`set ${a} ${b}: no position ${a}`)
    else list[a] = b
  }
  return printed
}

// ------------------------------------------------------------- the inputs

/** Lists of stretches of every length from 1 to 6 on a line from 0 to 20, the awkward ones first. */
export function stretchLists(seed, count = 60) {
  const pick = wellSpread(seed)
  const made = [
    [[0, 0]],
    [[20, 20]],
    [[0, 20]],
    [[3, 3], [3, 3]],
    [[1, 3], [3, 5], [5, 7], [7, 9], [9, 11], [11, 13]],
    [[0, 20], [0, 20], [0, 20], [0, 20], [0, 20], [0, 20]],
    [[18, 20], [14, 16], [10, 12], [6, 8], [2, 4], [0, 1]],
    [[1, 10], [2, 3], [4, 8], [5, 5]],
    [[1, 3], [4, 5]],
    [[4, 4], [2, 6]],
    [[2, 2], [2, 2], [2, 5]],
  ]
  while (made.length < count) {
    made.push(
      Array.from({ length: pick(1, 6) }, () => {
        const start = pick(0, 20)
        return [start, Math.min(20, start + pick(0, pick(0, 1) ? 3 : 12))]
      }),
    )
  }
  return made
}

/** Grids of every shape from 1 × 1 to 4 × 4, numbers from 0 to 99, `each` of every shape. */
function grids(seed, each = 2) {
  const pick = wellSpread(seed)
  const made = []
  for (let rows = 1; rows <= 4; rows += 1) {
    for (let columns = 1; columns <= 4; columns += 1) {
      for (let round = 0; round < each; round += 1) made.push(Array.from({ length: rows }, () => Array.from({ length: columns }, () => pick(0, 99))))
    }
  }
  made.push([[0]], [[99, 99, 99, 99], [99, 99, 99, 99], [99, 99, 99, 99], [99, 99, 99, 99]])
  return made
}

/** Fenwick commands for a list of n values: mostly positions inside it, some outside (0, or past the end). */
export function fenwickCommands(n, pick) {
  const position = () => (pick(0, 6) === 0 ? pick(0, 1) * pick(n + 1, 20) : pick(1, n))
  return Array.from({ length: pick(1, 6) }, () => (pick(0, 1) ? { command: 'add', args: [position(), pick(0, 20)] } : { command: 'sum', args: [position()] }))
}

/** Segment tree commands for a list of n values: mostly positions inside it, some outside, some sums backwards. */
export function segmentCommands(n, pick) {
  const position = () => (pick(0, 7) === 0 ? pick(0, 20) : pick(0, n - 1))
  return Array.from({ length: pick(1, 3) }, () => {
    if (pick(0, 2) === 0) return { command: 'set', args: [position(), pick(0, 20)] }
    const [l, r] = [position(), position()]
    return { command: 'sum', args: pick(0, 9) === 0 ? [l, r] : [Math.min(l, r), Math.max(l, r)] }
  })
}

const LIST = { min: 0, max: 20, minItems: 1, maxItems: 8 }
const pairsText = (pairs) => `[${pairs.map(([a, b]) => `[${a}, ${b}]`).join(', ')}]`
const commandsShown = (commands) => commands.map(({ command, args }) => `['${command}', ${args.join(', ')}]`)
const levels = (n) => Math.ceil(Math.log2(n)) + 1

const fenwickInputs = (() => {
  const pick = wellSpread(1401)
  const made = [
    { values: [0], commands: [{ command: 'sum', args: [1] }] },
    { values: Array(8).fill(20), commands: Array(6).fill({ command: 'add', args: [1, 20] }) },
    { values: Array(8).fill(20), commands: Array(6).fill({ command: 'sum', args: [7] }) },
    { values: [4, 7, 1], commands: [{ command: 'sum', args: [0] }, { command: 'add', args: [0, 5] }, { command: 'add', args: [4, 5] }, { command: 'sum', args: [20] }] },
    { values: [1, 1, 1, 1, 1], commands: [{ command: 'add', args: [1, 3] }, { command: 'add', args: [5, 2] }] },
  ]
  for (const values of numberLists(LIST, 1402, 56)) made.push({ values, commands: fenwickCommands(values.length, pick) })
  return made
})()

const segmentInputs = (() => {
  const pick = wellSpread(1403)
  const sum = (l, r) => ({ command: 'sum', args: [l, r] })
  const made = [
    { values: [0], commands: [sum(0, 0)] },
    { values: Array(8).fill(20), commands: [sum(1, 6), sum(1, 6), sum(1, 6)] },
    { values: [3, 1, 4, 1, 5, 9, 2, 6], commands: [sum(1, 6), { command: 'set', args: [3, 20] }, sum(1, 5)] },
    { values: [5, 3, 8, 1, 6, 2, 7], commands: [sum(1, 5), sum(2, 6), sum(0, 6)] },
    { values: [4, 7, 1], commands: [sum(2, 1), { command: 'set', args: [5, 2] }, sum(0, 6)] },
    { values: [9], commands: [{ command: 'set', args: [0, 4] }] },
  ]
  for (const values of numberLists(LIST, 1404, 56)) made.push({ values, commands: segmentCommands(values.length, pick) })
  return made
})()

export default {
  'merge-intervals': {
    inputs: stretchLists(1405).map((stretches) => ({ stretches })),
    answer: ({ stretches }) => mergedByMarking(stretches),
    mostSteps: ({ stretches }) => 3 + stretches.length,
    codeShows: ({ stretches }) => [`const stretches = ${pairsText(stretches)}`],
  },
  inversions: {
    inputs: [...numberLists(LIST, 1406, 56), [8, 7, 6, 5, 4, 3, 2, 1], [20, 18, 16, 14, 12, 10, 8, 6], [0, 1, 2, 3, 4, 5, 6, 7], [2, 2, 1, 1, 0, 0, 3, 3]].map((numbers) => ({ numbers })),
    answer: ({ numbers }) => [inversionsByPairs(numbers), [...numbers].sort((a, b) => a - b).join(' ')],
    mostSteps: ({ numbers }) => 3 + 3 * numbers.length + numbers.length * Math.ceil(Math.log2(numbers.length)),
    changesList: true,
  },
  'line-sweep': {
    inputs: stretchLists(1407).map((meetings) => ({ meetings })),
    answer: ({ meetings }) => roomsByCounting(meetings),
    mostSteps: ({ meetings }) => 4 + 2 * meetings.length,
    codeShows: ({ meetings }) => [`const meetings = ${pairsText(meetings)}`],
  },
  'matrix-walk': {
    inputs: [...grids(1408).map((grid) => ({ grid, way: 'spiral' })), ...grids(1409).map((grid) => ({ grid, way: 'turn' }))],
    answer: ({ grid, way }) => (way === 'turn' ? turnedByIndex(grid) : spiralByWalking(grid)),
    mostSteps: ({ grid }) => 2 + grid.length * grid[0].length,
    codeShows: ({ grid }) => grid.map((row) => `[${row.join(', ')}]`),
  },
  fenwick: {
    inputs: fenwickInputs,
    answer: ({ values, commands }) => fenwickByPlainSums(values, commands),
    mostSteps: ({ values, commands }) => 2 + values.length * levels(values.length) + commands.length * (levels(values.length) + 1),
    codeShows: ({ values, commands }) => [`const values = [${values.join(', ')}]`, ...commandsShown(commands)],
  },
  'segment-tree': {
    inputs: segmentInputs,
    answer: ({ values, commands }) => segmentByPlainSums(values, commands),
    // Building: two steps for each place above the values, one for each value. A sum looks at most at four places a level.
    mostSteps: ({ values, commands }) => 1 + 3 * values.length + commands.length * (1 + 2 * 4 * levels(values.length)),
    codeShows: ({ values, commands }) => [`const values = [${values.join(', ')}]`, ...commandsShown(commands)],
    changesList: true,
  },
}
