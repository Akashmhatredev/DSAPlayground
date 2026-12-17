// Every visualizer that records a run, checked against the truth. (The
// adjustable explorers are checked in visualizer-explorers.test.js.)
//
// Every tracer, checked against the truth. For many inputs, the answer a
// trace reports must equal the answer worked out directly, and for tracers
// that show JavaScript, the code in the panel is really run and must print
// what the trace says it prints.
import { describe, expect, it } from 'vitest'
import { inputProblem } from '@/visualizers/inputs'
import { extraCells, memoryOverTime } from '@/visualizers/memory'
import { isExplorer, loadVisualizer, visualizerIds } from '@/visualizers/registry'
import { MAX_STEPS } from '@/visualizers/trace'
import { runProgram } from './content/runner'

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definitions = Object.fromEntries(Object.entries(files).map(([path, definition]) => [path.match(/([^/]+)\.js$/)[1], definition]))

// The visualizers that record a run and play it back.
const tracerIds = visualizerIds.filter((id) => !isExplorer(definitions[id]))

// A small generator of repeatable "random" numbers, so every run tests the same inputs.
function sequence(seed) {
  let state = seed
  return (min, max) => {
    state = (state * 1103515245 + 12345) % 2147483648
    return min + (state % (max - min + 1))
  }
}

/** Lists of every length the field allows, including the awkward ones. */
function lists({ min, max, minItems, maxItems }, seed) {
  const pick = sequence(seed)
  const made = []
  for (let length = minItems; length <= maxItems; length += 1) {
    for (let round = 0; round < 6; round += 1) made.push(Array.from({ length }, () => pick(min, max)))
    if (length > 0) {
      made.push(Array(length).fill(min), Array(length).fill(max), Array(length).fill(0))
      made.push(Array.from({ length }, (unused, index) => index - 3), Array.from({ length }, (unused, index) => 3 - index))
    }
  }
  return made.filter((list) => list.every((number) => number >= min && number <= max))
}

/** Sorted lists of different numbers, of every length from 1 to `most`, for binary search. */
function sortedLists(most, seed) {
  const pick = sequence(seed)
  const made = []
  for (let length = 1; length <= most; length += 1) {
    for (let round = 0; round < 3; round += 1) {
      const chosen = new Set()
      while (chosen.size < length) chosen.add(pick(0, 99))
      made.push([...chosen].sort((a, b) => a - b))
    }
    made.push(Array.from({ length }, (unused, index) => index * 6 + 1))
  }
  return made
}

const ascending = (numbers) => [...numbers].sort((a, b) => a - b)

// ---------------------------------------------------------- recursion helpers
// Each answer below is worked out a different way from the tracer's own code.

/** Every input a visualizer allows, for those few with a small number of them. */
function everyInput(definition) {
  return definition.inputs.reduce(
    (inputs, field) => {
      const values =
        field.kind === 'choice' ? field.options.map((option) => option.value) : Array.from({ length: field.max - field.min + 1 }, (unused, index) => field.min + index)
      return inputs.flatMap((input) => values.map((value) => ({ ...input, [field.name]: value })))
    },
    [{}],
  )
}

/** How many inputs a visualizer allows, counted from its fields. */
const inputCount = (definition) =>
  definition.inputs.reduce((total, field) => total * (field.kind === 'choice' ? field.options.length : field.max - field.min + 1), 1)

/** How many calls fib(n) makes, by its rule. */
const fibCalls = (n) => (n <= 1 ? 1 : 1 + fibCalls(n - 1) + fibCalls(n - 2))

const bracketed = (list) => `[${list.join(', ')}]`

/** Every subset in the order "take it, then leave it" finds them: counting down in binary. */
function subsetsInOrder(items) {
  const total = 2 ** items.length
  return Array.from({ length: total }, (unused, count) => {
    const pattern = total - 1 - count
    return items.filter((item, index) => (pattern >> (items.length - 1 - index)) & 1)
  })
}

/** Every order of the positions 0 to n − 1, smallest first, by repeatedly finding the next one. */
function indexOrders(n) {
  const order = Array.from({ length: n }, (unused, index) => index)
  const found = [[...order]]
  for (;;) {
    let pivot = n - 2
    while (pivot >= 0 && order[pivot] > order[pivot + 1]) pivot -= 1
    if (pivot < 0) return found
    let swap = n - 1
    while (order[swap] < order[pivot]) swap -= 1
    ;[order[pivot], order[swap]] = [order[swap], order[pivot]]
    order.splice(pivot + 1, n, ...order.slice(pivot + 1).reverse())
    found.push([...order])
  }
}

/** Every way of placing n queens, found by trying all n to the power n boards, in order. */
function queenSolutions(n) {
  const solutions = []
  for (let board = 0; board < n ** n; board += 1) {
    const columns = Array.from({ length: n }, (unused, row) => Math.floor(board / n ** (n - 1 - row)) % n)
    const safe = columns.every((column, row) => columns.every((other, otherRow) => otherRow === row || (other !== column && Math.abs(other - column) !== Math.abs(otherRow - row))))
    if (safe) solutions.push(columns)
  }
  return solutions
}

/** Mazes of every size the field allows, with walls placed by a repeatable generator. */
function mazes(seed) {
  const pick = sequence(seed)
  const made = [[[0]], [[1]], [[0, 1], [1, 0]]]
  for (let rows = 1; rows <= 5; rows += 1) {
    for (let columns = 1; columns <= 5; columns += 1) {
      for (let round = 0; round < 3; round += 1) made.push(Array.from({ length: rows }, () => Array.from({ length: columns }, () => (pick(1, 10) <= 3 ? 1 : 0))))
    }
  }
  return made
}

/**
 * The way through a maze that a search trying moves in the given order finds,
 * worked out with a list of squares to come back to instead of calls.
 */
function solveMaze(maze, order) {
  const rows = maze.length
  const columns = maze[0].length
  const moves = order === 'down' ? [[1, 0], [0, 1], [-1, 0], [0, -1]] : [[0, 1], [1, 0], [0, -1], [-1, 0]]
  if (maze[0][0] === 1) return ['No way out']
  const visited = new Set(['0,0'])
  const path = [{ row: 0, column: 0, next: 0 }]
  while (path.length > 0) {
    const here = path.at(-1)
    if (here.row === rows - 1 && here.column === columns - 1) {
      return [`Way out: ${path.length} squares`, path.map(({ row, column }) => `${row},${column}`).join(' -> ')]
    }
    if (here.next === moves.length) {
      path.pop()
      continue
    }
    const [down, across] = moves[here.next]
    here.next += 1
    const row = here.row + down
    const column = here.column + across
    if (row >= 0 && row < rows && column >= 0 && column < columns && maze[row][column] === 0 && !visited.has(`${row},${column}`)) {
      visited.add(`${row},${column}`)
      path.push({ row, column, next: 0 })
    }
  }
  return ['No way out']
}

const sortCase = (id, seed, mostSteps) => ({
  inputs: lists(definitions[id].inputs[0], seed).map((numbers) => ({ numbers })),
  answer: ({ numbers }) => ascending(numbers),
  mostSteps,
})

const largest = (numbers) => Math.max(...numbers)
const sum = (numbers) => numbers.reduce((total, number) => total + number, 0)
const grade = (score) => (score >= 90 ? 'A' : score >= 70 ? 'B' : 'C')

// For each visualizer: the inputs to try, and the right answer worked out directly.
const cases = {
  'largest-steps': {
    inputs: lists(definitions['largest-steps'].inputs[0], 11).map((numbers) => ({ numbers })),
    answer: ({ numbers }) => largest(numbers),
    mostSteps: ({ numbers }) => 2 + 3 * numbers.length,
  },
  'basket-total': {
    inputs: [
      ...[0, 1, 40, 999].flatMap((price) => [0, 1, 2, 99].flatMap((quantity) => [0, 3, 99].map((newQuantity) => ({ price, quantity, newQuantity })))),
    ],
    answer: ({ price, quantity, newQuantity }) => [String(price * quantity), String(price * newQuantity)],
    mostSteps: () => 7,
  },
  'grade-branch': {
    inputs: Array.from({ length: 101 }, (unused, score) => ({ score })),
    answer: ({ score }) => grade(score),
    mostSteps: () => 7,
  },
  'sum-loop': {
    inputs: lists(definitions['sum-loop'].inputs[0], 23).map((prices) => ({ prices })),
    answer: ({ prices }) => sum(prices),
    mostSteps: ({ prices }) => 4 + 2 * prices.length,
  },
  'function-call': {
    inputs: lists(definitions['function-call'].inputs[0], 37).map((numbers) => ({ numbers })),
    answer: ({ numbers }) => largest(numbers),
    mostSteps: ({ numbers }) => 6 + 2 * numbers.length,
  },
  'largest-bug': {
    inputs: lists(definitions['largest-bug'].inputs[0], 41).map((numbers) => ({ numbers })),
    // What the code as written really answers: it starts from 0, bug and all.
    answer: ({ numbers }) => Math.max(0, ...numbers),
    mostSteps: ({ numbers }) => 3 + 2 * numbers.length,
  },
  'reverse-memory': {
    inputs: lists(definitions['reverse-memory'].inputs[0], 53).flatMap((numbers) => ['in-place', 'copy'].map((method) => ({ numbers, method }))),
    answer: ({ numbers }) => [...numbers].reverse(),
    mostSteps: ({ numbers, method }) => (method === 'copy' ? 4 + 2 * numbers.length : 5 + 5 * Math.floor(numbers.length / 2)),
    // Swapping in place rearranges the list on purpose.
    changesList: true,
  },
  'array-access': {
    inputs: lists(definitions['array-access'].inputs[0], 71).flatMap((numbers) => [-3, -1, 0, numbers.length - 1, numbers.length, 10].map((index) => ({ numbers, index }))),
    answer: ({ numbers, index }) => numbers[index],
    mostSteps: () => 4,
  },
  'array-update': {
    inputs: lists(definitions['array-update'].inputs[0], 73).flatMap((numbers) => [-2, 0, numbers.length - 1, numbers.length, 9].map((index) => ({ numbers, index, value: 42 }))),
    answer: ({ numbers, index, value }) => {
      const copy = [...numbers]
      if (index >= 0 && index < numbers.length) copy[index] = value
      return copy
    },
    mostSteps: () => 5,
    changesList: true,
  },
  'array-insert': {
    inputs: lists(definitions['array-insert'].inputs[0], 79).flatMap((numbers) =>
      [-1, 0, Math.floor(numbers.length / 2), numbers.length, numbers.length + 1].filter((index) => index <= 9).map((index) => ({ numbers, index, value: 42 })),
    ),
    answer: ({ numbers, index, value }) => {
      const copy = [...numbers]
      if (index >= 0 && index <= numbers.length) copy.splice(index, 0, value)
      return copy
    },
    mostSteps: ({ numbers }) => 6 + numbers.length,
    changesList: true,
  },
  'array-traverse': {
    inputs: lists(definitions['array-traverse'].inputs[0], 83).flatMap((numbers) => ['sum', 'largest', 'count'].map((job) => ({ numbers, job, target: numbers[0] ?? 0 }))),
    answer: ({ numbers, job, target }) => (job === 'sum' ? sum(numbers) : job === 'largest' ? largest(numbers) : numbers.filter((number) => number === target).length),
    mostSteps: ({ numbers }) => 4 + numbers.length,
  },
  'dynamic-push': {
    inputs: lists(definitions['dynamic-push'].inputs[0], 89).flatMap((values) => [1, 2, 3, 4].map((capacity) => ({ values, capacity }))),
    answer: ({ values, capacity }) => {
      // Worked out the short way: the capacity doubles whenever a push finds it full, and growing copies every value so far.
      let places = capacity
      let copies = 0
      values.forEach((unused, length) => {
        if (length === places) {
          copies += length
          places *= 2
        }
      })
      return [values.length, places, copies]
    },
    mostSteps: ({ values }) => 6 + 3 * values.length + 2 * 2 * values.length + 8,
    changesList: true,
    codeShows: ({ values, capacity }) => [`let capacity = ${capacity}`, ...values.map((value) => `push(${value})`)],
  },
  'grid-walk': {
    inputs: [
      ...[[[0]], [[1, 2, 3], [4, 5, 6]], [[99, 99, 99, 99, 99], [0, 0, 0, 0, 0], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1]], [[7], [8], [9], [1]], [[2, 4, 6, 8, 10]]],
      // Twenty more of every shape allowed, with repeatable "random" values.
      ...Array.from({ length: 20 }, (unused, seed) => {
        const pick = sequence(seed + 101)
        const rows = pick(1, 4)
        const columns = pick(1, 5)
        return Array.from({ length: rows }, () => Array.from({ length: columns }, () => pick(0, 99)))
      }),
    ].flatMap((grid) => ['rows', 'columns'].map((job) => ({ grid, job }))),
    answer: ({ grid, job }) => (job === 'rows' ? grid.map(sum) : grid[0].map((unused, column) => sum(grid.map((row) => row[column])))),
    mostSteps: ({ grid }) => 2 + 2 * Math.max(grid.length, grid[0].length) + grid.length * grid[0].length,
    codeShows: ({ grid }) => grid.map((row) => `[${row.join(', ')}],`),
  },
  'string-edit': {
    inputs: ['a', 'cat', 'Lockers', 'abcdefghij', 'hello world'.slice(0, 10), 'Mississipi'].flatMap((word) => [0, 1, word.length - 1, word.length, 9].filter((index) => index >= 0 && index <= 9).flatMap((index) => ['x', 'Q'].map((letter) => ({ word, index, letter })))),
    answer: ({ word, index, letter }) => [...word].map((char, position) => (position === index ? letter : char)).join(''),
    mostSteps: ({ word }) => 8 + word.length,
  },
  'string-ops': {
    inputs: ['a', 'aa', 'ab', 'level', 'lever', 'Anna', 'noon', 'rotor', 'banana', 'stressed', 'never odd or even', 'abcdefghijkl'].map((text) => text.slice(0, 12)).flatMap((text) => ['reverse', 'palindrome', 'count'].flatMap((job) => ['a', text[0]].map((letter) => ({ text, job, letter: letter === ' ' ? 'z' : letter })))),
    answer: ({ text, job, letter }) => (job === 'reverse' ? [...text].reverse().join('') : job === 'palindrome' ? text === [...text].reverse().join('') : [...text].filter((char) => char === letter).length),
    mostSteps: ({ text }) => 6 + 2 * text.length,
  },
  'string-building': {
    inputs: ['a', 'ab', 'xyz'].flatMap((piece) => [1, 2, 3, 5, 8].flatMap((count) => ['join-each', 'collect'].map((method) => ({ piece, count, method })))).concat(
      ['no', 'abc'].flatMap((piece) => [4, 6, 7].flatMap((count) => ['join-each', 'collect'].map((method) => ({ piece, count, method })))),
    ),
    // In the simple picture of strings, joining copies every character of the new string.
    answer: ({ piece, count, method }) => (method === 'collect' ? piece.length * count : (piece.length * count * (count + 1)) / 2),
    mostSteps: ({ count }) => 10 + count,
  },
  'linear-search': {
    inputs: lists(definitions['linear-search'].inputs[0], 103).flatMap((numbers) =>
      [numbers[0], numbers.at(-1), numbers[Math.floor(numbers.length / 2)], 98].map((target) => ({ numbers, target })),
    ),
    answer: ({ numbers, target }) => numbers.indexOf(target),
    mostSteps: ({ numbers }) => 6 + numbers.length,
  },
  'binary-search': {
    inputs: sortedLists(15, 107).flatMap((numbers) =>
      [numbers[0], numbers.at(-1), numbers[Math.floor(numbers.length / 2)], numbers[0] - 1, numbers.at(-1) + 1, numbers[0] + 1]
        .filter((target) => target >= 0 && target <= 99)
        .map((target) => ({ numbers, target })),
    ),
    answer: ({ numbers, target }) => numbers.indexOf(target),
    // Two steps for each look, at most ⌊log₂ n⌋ + 1 looks, and a few steps around them.
    mostSteps: ({ numbers }) => 6 + 2 * (Math.floor(Math.log2(numbers.length)) + 1),
  },
  'bubble-sort': sortCase('bubble-sort', 109, ({ numbers }) => 2 + numbers.length * numbers.length),
  'selection-sort': sortCase('selection-sort', 113, ({ numbers }) => 2 + numbers.length * numbers.length),
  'insertion-sort': sortCase('insertion-sort', 127, ({ numbers }) => 2 + 3 * numbers.length + numbers.length * numbers.length),
  'merge-sort': sortCase('merge-sort', 131, ({ numbers }) => 3 + 4 * numbers.length + numbers.length * Math.ceil(Math.log2(numbers.length + 1))),
  'quick-sort': sortCase('quick-sort', 137, ({ numbers }) => 3 + 2 * numbers.length + numbers.length * numbers.length),
  'counting-sort': sortCase('counting-sort', 139, ({ numbers }) => 16 + 2 * numbers.length),
  'builtin-sort': {
    inputs: lists(definitions['builtin-sort'].inputs[0], 149).flatMap((numbers) => ['none', 'ascending', 'descending'].map((comparator) => ({ numbers, comparator }))),
    answer: ({ numbers, comparator }) =>
      comparator === 'none' ? [...numbers].sort() : comparator === 'ascending' ? ascending(numbers) : [...numbers].sort((a, b) => b - a),
    // One step for each question the engine asks. An engine may ask about the same pair twice, but never many more times than n².
    mostSteps: ({ numbers }) => 2 + numbers.length * numbers.length,
  },
  'search-cases': {
    inputs: lists(definitions['search-cases'].inputs[0], 61).flatMap((numbers) => [
      { numbers, first: numbers[0], second: 98 },
      { numbers, first: numbers.at(-1), second: numbers[Math.floor(numbers.length / 2)] },
    ]),
    // One step for each number looked at: up to and including the one that matches, or all of them.
    answer: ({ numbers, first, second }) => [first, second].map((target) => (numbers.includes(target) ? numbers.indexOf(target) + 1 : numbers.length)),
    mostSteps: ({ numbers }) => 7 + 4 * numbers.length,
  },
  'open-dolls': {
    inputs: everyInput(definitions['open-dolls']),
    exhaustive: true,
    answer: ({ size }) => [
      ...Array.from({ length: size - 1 }, (unused, index) => `Opening doll ${size - index}`),
      'Doll 1 is solid. Nothing inside.',
      ...Array.from({ length: size - 1 }, (unused, index) => `Closing doll ${index + 2}`),
    ],
    mostSteps: ({ size }) => 6 * size,
  },
  'sum-list': {
    inputs: lists(definitions['sum-list'].inputs[0], 157).map((numbers) => ({ numbers })),
    answer: ({ numbers }) => sum(numbers),
    mostSteps: ({ numbers }) => 3 * (numbers.length + 1) + 1,
  },
  'missing-base-case': {
    inputs: everyInput(definitions['missing-base-case']),
    exhaustive: true,
    answer: ({ start, version }) =>
      version === 'with'
        ? [...Array.from({ length: start }, (unused, index) => String(start - index)), 'Done!']
        : Array.from({ length: 10 }, (unused, index) => String(start - index)),
    mostSteps: ({ start, version }) => (version === 'with' ? 4 * (start + 1) + 1 : 21),
    // Without a base case the code really fails: the trace shows how its output starts.
    stopsEarly: ({ version }) => version === 'without',
  },
  factorial: {
    inputs: everyInput(definitions.factorial),
    exhaustive: true,
    answer: ({ n }) => Array.from({ length: n }, (unused, index) => index + 1).reduce((total, factor) => total * factor, 1),
    mostSteps: ({ n }) => 5 * Math.max(n, 1) + 3,
  },
  fibonacci: {
    inputs: everyInput(definitions.fibonacci),
    exhaustive: true,
    answer: ({ n }) => {
      let [a, b] = [0, 1]
      for (let step = 0; step < n; step += 1) [a, b] = [b, a + b]
      return a
    },
    mostSteps: ({ n }) => 2 * fibCalls(n) + 1,
  },
  power: {
    inputs: everyInput(definitions.power),
    exhaustive: true,
    answer: ({ base, exponent }) => base ** exponent,
    mostSteps: ({ exponent }) => 2 * exponent + 5,
  },
  maze: {
    // The example comes last: its two orders give different runs, which one test needs.
    inputs: [...mazes(163), definitions.maze.presets[0].input.maze].flatMap((maze) => ['right', 'down'].map((order) => ({ maze, order }))),
    answer: ({ maze, order }) => solveMaze(maze, order),
    mostSteps: ({ maze }) => 3 * maze.length * maze[0].length + 3,
    codeShows: ({ maze }) => maze.map((row) => `[${row.join(', ')}]`),
  },
  subsets: {
    inputs: [...lists(definitions.subsets.inputs[0], 167), ...lists(definitions.subsets.inputs[0], 181)].map((items) => ({ items })),
    answer: ({ items }) => subsetsInOrder(items).map(bracketed),
    mostSteps: ({ items }) => 3 * 2 ** (items.length + 1),
  },
  permutations: {
    inputs: [...lists(definitions.permutations.inputs[0], 173), ...lists(definitions.permutations.inputs[0], 179)].map((items) => ({ items })),
    answer: ({ items }) => indexOrders(items.length).map((order) => bracketed(order.map((index) => items[index]))),
    mostSteps: ({ items }) => 3 * [1, 2, 5, 16][items.length],
  },
  'n-queens': {
    inputs: everyInput(definitions['n-queens']),
    exhaustive: true,
    answer: ({ n, mode }) => {
      const solutions = queenSolutions(n)
      if (mode === 'first') return [solutions.length > 0 ? `Queens in columns ${solutions[0].join(' ')}` : 'No way to place them']
      return [...solutions.map((columns) => `Queens in columns ${columns.join(' ')}`), `${solutions.length} ${solutions.length === 1 ? 'way' : 'ways'}`]
    },
    mostSteps: () => 60,
  },
}

/** Freezes an input all the way down, so a tracer that changed it would throw. */
const deepFreeze = (value) => (Array.isArray(value) ? Object.freeze(value.map(deepFreeze)) : value)
const frozen = (input) => Object.freeze(Object.fromEntries(Object.entries(input).map(([name, value]) => [name, deepFreeze(value)])))

describe('the visualizer registry', () => {
  it('finds every visualizer the lessons use', () => {
    expect(visualizerIds).toEqual([
      'array-access',
      'array-insert',
      'array-lab',
      'array-traverse',
      'array-update',
      'basket-total',
      'binary-search',
      'bounds',
      'bubble-sort',
      'builtin-sort',
      'counting-sort',
      'dynamic-push',
      'factorial',
      'fibonacci',
      'function-call',
      'grade-branch',
      'grid-walk',
      'growth-rates',
      'insertion-sort',
      'largest-bug',
      'largest-steps',
      'linear-search',
      'maze',
      'merge-sort',
      'missing-base-case',
      'n-queens',
      'open-dolls',
      'permutations',
      'power',
      'quick-sort',
      'reverse-memory',
      'search-cases',
      'selection-sort',
      'sort-compare',
      'step-counter',
      'string-building',
      'string-edit',
      'string-ops',
      'subsets',
      'sum-list',
      'sum-loop',
    ])
  })

  it('has a test case for every visualizer that records a run, so a new one cannot go unchecked', () => {
    expect(Object.keys(cases).sort()).toEqual([...tracerIds])
  })

  it.each(visualizerIds.map((id) => [id]))('loads "%s" on demand', async (id) => {
    const definition = await loadVisualizer(id)

    expect(definition).toBe(definitions[id])
    expect(definition.id).toBe(id)
  })

  it.each(['no-such-visualizer', '', undefined, 'constructor', '../trace'])('has nothing for %j', async (id) => {
    await expect(loadVisualizer(id)).resolves.toBeNull()
  })
})

describe.each(tracerIds.map((id) => [id, definitions[id], cases[id]]))('visualizer "%s"', (id, definition, check) => {
  const inputs = check.inputs

  describe('its definition', () => {
    it('says what it shows and which pictures to draw', () => {
      expect(definition.title.length).toBeGreaterThan(10)
      expect(definition.views.length).toBeGreaterThan(0)
      for (const view of definition.views) expect(['array', 'bars', 'grid', 'string', 'variables', 'memory', 'calls', 'tree', 'choices', 'board']).toContain(view)
    })

    it('describes every input with a label, limits and a hint that states them', () => {
      expect(definition.inputs.length).toBeGreaterThan(0)
      for (const field of definition.inputs) {
        expect(field.label, field.name).toBeTruthy()
        expect(['number', 'number-list', 'choice', 'number-grid', 'text']).toContain(field.kind)
        if (field.kind === 'choice') {
          expect(field.options.length, field.name).toBeGreaterThanOrEqual(2)
          for (const option of field.options) expect(option.label, field.name).toBeTruthy()
          continue
        }
        if (field.kind === 'text') {
          expect(field.minLength).toBeLessThanOrEqual(field.maxLength)
          expect(field.maxLength, field.name).toBeLessThanOrEqual(12)
          expect(field.hint, field.name).toMatch(/\d/)
          continue
        }
        expect(field.min).toBeLessThanOrEqual(field.max)
        expect(field.hint, field.name).toMatch(/\d/)
        // Long lists are for searches, where length is the point; anything stepped through item by item stays at 8.
        if (field.kind === 'number-list') expect(field.maxItems).toBeLessThanOrEqual(field.increasing ? 15 : 8)
      }
    })

    it('offers presets that all follow its own rules, the worked example first', () => {
      expect(definition.presets.length).toBeGreaterThanOrEqual(3)
      expect(new Set(definition.presets.map((preset) => preset.label)).size).toBe(definition.presets.length)
      for (const preset of definition.presets) expect(inputProblem(definition.inputs, preset.input), preset.label).toBeNull()
    })

    it('only ever makes random inputs that follow its own rules', () => {
      for (let draw = 0; draw < 300; draw += 1) {
        const input = definition.random()
        expect(inputProblem(definition.inputs, input), JSON.stringify(input)).toBeNull()
      }
    })

    it('explains how the work and the memory grow, in sentences', () => {
      expect(definition.complexity.time).toMatch(/^[A-Z].{30,}\.$/)
      expect(definition.complexity.space).toMatch(/^[A-Z].{20,}\.$/)
    })
  })

  describe(`its traces, over ${inputs.length} inputs`, () => {
    it('is being tested on plenty of inputs, including the smallest and the largest allowed', () => {
      // A visualizer that allows only a few inputs is tested on every one of them.
      if (check.exhaustive) expect(inputs.length).toBe(inputCount(definition))
      else expect(inputs.length).toBeGreaterThan(40)
      for (const input of inputs) expect(inputProblem(definition.inputs, input), JSON.stringify(input)).toBeNull()
    })

    it('reports the answer that is worked out directly, every time', () => {
      for (const input of inputs) {
        expect(definition.trace(input).result.answer, JSON.stringify(input)).toEqual(check.answer(input))
      }
    })

    it('says the answer in a sentence', () => {
      for (const input of inputs) {
        const { result } = definition.trace(input)
        expect(result.text, JSON.stringify(input)).toMatch(/^[A-Za-z].{10,}\.$/)
        const first = [result.answer].flat()[0]
        // An answer that is an empty array has no first item to look for.
        if (!(Array.isArray(result.answer) && result.answer.length === 0)) expect(result.text, JSON.stringify(input)).toContain(String(first))
      }
    })

    it('gives every step a note, an operation and a line that exists and is not blank', () => {
      for (const input of inputs) {
        const trace = definition.trace(input)
        const lines = trace.code.replace(/\n$/, '').split('\n')

        for (const [position, step] of trace.steps.entries()) {
          const where = `${JSON.stringify(input)} step ${position + 1}`
          expect(step.note, where).toMatch(/^.{8,}[.?!]$/)
          expect(step.operation, where).toMatch(/^[a-z][a-z ]*$/)
          expect(Number.isInteger(step.line), where).toBe(true)
          expect(lines[step.line - 1]?.trim(), where).toBeTruthy()
        }
      }
    })

    it('takes a number of steps that is bounded by the size of the input', () => {
      for (const input of inputs) {
        const steps = definition.trace(input).steps.length
        expect(steps, JSON.stringify(input)).toBeGreaterThanOrEqual(2)
        expect(steps, JSON.stringify(input)).toBeLessThanOrEqual(check.mostSteps(input))
        expect(steps).toBeLessThan(MAX_STEPS / 4)
      }
    })

    it('only ever adds to what has been printed', () => {
      for (const input of inputs) {
        const { steps } = definition.trace(input)
        steps.forEach((step, position) => {
          if (position > 0) expect(step.printed.slice(0, steps[position - 1].printed.length)).toEqual(steps[position - 1].printed)
        })
      }
    })

    it('draws the list exactly as it was given, in every step', () => {
      const [field] = definition.inputs.filter((candidate) => candidate.kind === 'number-list')
      if (!field || check.changesList) return

      for (const input of inputs) {
        for (const step of definition.trace(input).steps) {
          if (step.array) expect(step.array.cells.map((cell) => cell.value)).toEqual(input[field.name])
        }
      }
    })

    it('points only at cells that exist', () => {
      for (const input of inputs) {
        for (const step of definition.trace(input).steps) {
          for (const pointer of step.array?.pointers ?? []) {
            // A pointer may also point at a position that was asked for and does not exist, drawn as a ghost.
            if (pointer.index === step.array.outside) continue
            expect(pointer.index).toBeGreaterThanOrEqual(0)
            expect(pointer.index).toBeLessThan(step.array.cells.length)
          }
        }
      }
    })

    it('is a pure function: the same input gives the same trace, and the input is left untouched', () => {
      for (const input of inputs.slice(0, 40)) {
        const first = definition.trace(frozen(input))
        const second = definition.trace(frozen(input))
        expect(second).toEqual(first)
      }
    })

    it('changes the steps when the input changes', () => {
      // The last input, and the last one before it that is not the same input.
      const a = inputs.at(-1)
      const b = [...inputs].reverse().find((input) => JSON.stringify(input) !== JSON.stringify(a))

      expect(JSON.stringify(definition.trace(a).steps)).not.toBe(JSON.stringify(definition.trace(b).steps))
    })
  })

  if (id !== 'largest-steps') {
    describe('the code it shows', () => {
      it('is real JavaScript that prints exactly what the last step says was printed', () => {
        for (const input of inputs) {
          const trace = definition.trace(input)
          const { printed, error } = runProgram(trace.code)

          expect(trace.language).toBe('javascript')
          if (check.stopsEarly?.(input)) {
            // Code shown failing on purpose: it really fails, and the trace shows how its output begins.
            expect(error?.name, JSON.stringify(input)).toBe('RangeError')
            expect(printed.slice(0, trace.steps.at(-1).printed.length), JSON.stringify(input)).toEqual(trace.steps.at(-1).printed)
            continue
          }
          expect(error, JSON.stringify(input)).toBeNull()
          expect(trace.steps.at(-1).printed, JSON.stringify(input)).toEqual(printed)
        }
      })

      it("contains the learner's own input, so the code and the picture always agree", () => {
        const input = definition.presets[1].input
        const { code } = definition.trace(input)

        if (check.codeShows) {
          for (const part of check.codeShows(input)) expect(code).toContain(part)
          return
        }
        // A choice between ways of doing the job picks the code. It is not a value in it.
        const typed = definition.inputs.filter((field) => field.kind !== 'choice')
        for (const field of typed) {
          const value = input[field.name]
          expect(code).toContain(Array.isArray(value) ? `[${value.join(', ')}]` : String(value))
        }
      })
    })
  }
})

describe('largest-steps', () => {
  const definition = definitions['largest-steps']

  it('shows its steps in plain words, not code', () => {
    const trace = definition.trace({ numbers: [4, 9, 2, 7] })

    expect(trace.language).toBe('text')
    expect(trace.code.split('\n').filter(Boolean)).toHaveLength(5)
    expect(trace.code).not.toMatch(/const|let|for \(/)
  })

  it('uses no word that the first lesson has not taught yet', () => {
    const trace = definition.trace({ numbers: [4, 9, 2, 7] })
    // Everything a learner can read: titles, labels, hints, the steps, the notes and the names drawn.
    const shown = [
      definition.title,
      ...definition.inputs.flatMap((field) => [field.label, field.hint]),
      ...definition.presets.map((preset) => preset.label),
      definition.complexity.time,
      definition.complexity.space,
      trace.code,
      trace.result.text,
      ...trace.steps.flatMap((step) => [
        step.note,
        step.operation,
        step.array.name,
        ...step.array.pointers.map((pointer) => pointer.name),
        ...step.scopes.flatMap((scope) => [scope.title, ...scope.variables.map((variable) => variable.name)]),
      ]),
    ]
      .join(' ')
      .toLowerCase()

    for (const word of ['variable', 'value', 'loop', 'condition', 'function', 'iteration', 'assign']) {
      expect(shown, word).not.toContain(word)
    }
  })

  it('remembers the largest number seen so far at every step', () => {
    const numbers = [4, 9, 2, 7]
    const remembered = definition.trace({ numbers }).steps.map((step) => step.scopes[0].variables[0].value)

    // After looking at 4, then 9, then 2, then 7.
    expect(remembered[0]).toBe(4)
    expect(remembered.at(-1)).toBe(9)
    for (const value of remembered) expect(numbers).toContain(value)
    expect([...remembered].sort((a, b) => a - b)).toEqual(remembered)
  })

  it('handles a single number without looking for a next one', () => {
    const trace = definition.trace({ numbers: [6] })

    expect(trace.steps.map((step) => step.line)).toEqual([1, 5])
    expect(trace.result.answer).toBe(6)
  })
})

describe('grade-branch', () => {
  const lines = (score) => definitions['grade-branch'].trace({ score }).steps.map((step) => step.line)

  it('runs exactly one branch, and never the lines of the others', () => {
    expect(lines(95)).toEqual([1, 2, 4, 5, 12])
    expect(lines(72)).toEqual([1, 2, 4, 6, 7, 12])
    expect(lines(40)).toEqual([1, 2, 4, 6, 8, 9, 12])
  })

  it('gets the edges right: 90 and 70 belong to the higher grade', () => {
    const answer = (score) => definitions['grade-branch'].trace({ score }).result.answer

    expect([answer(90), answer(89), answer(70), answer(69)]).toEqual(['A', 'B', 'B', 'C'])
  })
})

describe('sum-loop', () => {
  const definition = definitions['sum-loop']

  it('never runs the loop body for an empty list', () => {
    const trace = definition.trace({ prices: [] })

    expect(trace.steps.map((step) => step.line)).toEqual([1, 2, 4, 8])
    expect(trace.result.answer).toBe(0)
  })

  it('shows the running total after each addition', () => {
    const totals = definition
      .trace({ prices: [3, 5, 2] })
      .steps.filter((step) => step.operation === 'add')
      .map((step) => step.scopes[0].variables.find((variable) => variable.name === 'total').value)

    expect(totals).toEqual([3, 8, 10])
  })
})

describe('function-call', () => {
  const trace = definitions['function-call'].trace({ numbers: [4, 9, 2, 7] })
  const scopes = trace.steps.map((step) => step.scopes.map((scope) => scope.title))

  it('creates the variables of the function at the call and throws them away at the return', () => {
    expect(scopes[0]).toEqual(['The program'])
    expect(scopes[1]).toEqual(['The program', 'Inside largest'])
    expect(scopes.at(-2)).toEqual(['The program'])
    expect(scopes.at(-1)).toEqual(['The program'])
  })

  it('runs the lines in the order the computer does, which is not top to bottom', () => {
    const lines = trace.steps.map((step) => step.line)

    expect(lines.slice(0, 3)).toEqual([1, 13, 2])
    expect(lines.slice(-3)).toEqual([10, 13, 14])
  })

  it('assigns the return value to result', () => {
    const result = trace.steps.at(-1).scopes[0].variables.find((variable) => variable.name === 'result')

    expect(result.value).toBe(9)
  })
})

describe('largest-bug', () => {
  const run = (numbers) => definitions['largest-bug'].trace({ numbers }).result

  it('says honestly when the buggy code happens to be right', () => {
    expect(run([4, 9, 2])).toMatchObject({ answer: 9, correct: true })
    expect(run([4, 9, 2]).text).toContain('really is the largest')
  })

  it('says honestly when the bug shows, and gives the real answer', () => {
    const result = run([-5, -2, -9])

    expect(result).toMatchObject({ answer: 0, correct: false })
    expect(result.text).toContain('the largest number in the list is -2')
  })

  it('judges every input against the truth, not against the code', () => {
    for (const { numbers } of cases['largest-bug'].inputs) {
      const result = run(numbers)
      const truth = numbers.length > 0 && result.answer === Math.max(...numbers)
      expect(result.correct, JSON.stringify(numbers)).toBe(truth)
    }
  })

  it('does not pretend an empty list has a largest number', () => {
    expect(run([])).toMatchObject({ answer: 0, correct: false })
    expect(run([]).text).toContain('there is no largest number at all')
  })
})

describe('reverse-memory: the memory meter', () => {
  const definition = definitions['reverse-memory']
  const run = (numbers, method) => definition.trace({ numbers, method })

  it('counts the extra cells from the variables a step really holds', () => {
    const steps = run([1, 2, 3, 4], 'copy').steps

    // The second list after two items have been copied, and the counter: three cells.
    const twoCopied = steps.find((step) => step.scopes[0].variables.find((variable) => variable.name === 'reversed')?.value.length === 2)
    expect(twoCopied.scopes[0].variables.map((variable) => [variable.name, variable.value])).toEqual([
      ['reversed', [4, 3]],
      ['i', 2],
    ])
    expect(extraCells(twoCopied)).toBe(3)
  })

  it('does not count the input itself as extra memory', () => {
    expect(extraCells(run([1, 2, 3, 4, 5, 6], 'in-place').steps[0])).toBe(0)
    expect(extraCells(run([1, 2, 3, 4, 5, 6], 'copy').steps[0])).toBe(0)
  })

  it('needs at most three extra cells to swap in place, whatever the size of the list', () => {
    for (let size = 2; size <= 8; size += 1) {
      const numbers = Array.from({ length: size }, (unused, index) => index + 1)
      expect(Math.max(...memoryOverTime(run(numbers, 'in-place'))), `${size} items`).toBe(3)
    }
  })

  it('needs one extra cell for every item, and one for the counter, to build a second list', () => {
    for (let size = 1; size <= 8; size += 1) {
      const numbers = Array.from({ length: size }, (unused, index) => index + 1)
      expect(Math.max(...memoryOverTime(run(numbers, 'copy'))), `${size} items`).toBe(size + 1)
    }
  })

  it('gives back the cell it borrowed for a swap once the swap is done', () => {
    const cells = memoryOverTime(run([1, 2, 3, 4], 'in-place'))

    expect(cells).toContain(3)
    expect(cells.at(-1)).toBe(2)
  })

  it.each([
    ['in-place', 'copy'],
    ['copy', 'in-place'],
  ])('shows the other way beside "%s": the cells "%s" really used on the same list', (method, other) => {
    const numbers = [5, 1, 4, 2, 3]
    const trace = run(numbers, method)

    expect(trace.memory.other.cells).toEqual(memoryOverTime(run(numbers, other)))
    expect(trace.memory.label).not.toBe(trace.memory.other.label)
    expect(trace.memory.label).toBe(definition.inputs[1].options.find((option) => option.value === method).label)
  })

  it('really turns the list round in place: the picture ends as the reverse of how it began', () => {
    const steps = run([1, 2, 3, 4, 5], 'in-place').steps

    expect(steps[0].array.cells.map((cell) => cell.value)).toEqual([1, 2, 3, 4, 5])
    expect(steps.at(-1).array.cells.map((cell) => cell.value)).toEqual([5, 4, 3, 2, 1])
  })

  it('leaves the list alone when it builds a second one', () => {
    for (const step of run([1, 2, 3], 'copy').steps) expect(step.array.cells.map((cell) => cell.value)).toEqual([1, 2, 3])
  })
})

describe('search-cases: one step or one for every item', () => {
  const definition = definitions['search-cases']

  it('takes one step when the number is first, and one for every item when it is not there', () => {
    const { result } = definition.trace({ numbers: [4, 9, 2, 7, 5], first: 4, second: 8 })

    expect(result.answer).toEqual([1, 5])
    expect(result.text).toBe('Finding 4 took 1 step. Looking for 8 took 5 steps, and it is not in the list.')
  })

  it('stops looking as soon as it finds the number', () => {
    const { steps } = definition.trace({ numbers: [4, 9, 2, 7, 5], first: 9, second: 9 })
    const looked = steps.filter((step) => step.operation === 'count')

    // Two looks for each of the two searches, and never a look at position 2 or beyond.
    expect(looked).toHaveLength(4)
    expect(looked.every((step) => step.array.pointers[0].index <= 1)).toBe(true)
  })

  it('takes the same number of steps for the last item as for a number that is missing', () => {
    const { result } = definition.trace({ numbers: [4, 9, 2, 7, 5], first: 5, second: 8 })

    expect(result.answer).toEqual([5, 5])
  })

  it('prints the two counts, one after the other', () => {
    const { steps } = definition.trace({ numbers: [3, 6], first: 6, second: 3 })

    expect(steps.at(-1).printed).toEqual(['2', '1'])
  })
})
