// The visualizers of the advanced algorithm patterns (step 14), checked
// against the slow, obvious way of getting the same answer, on many more
// inputs than the shared tracer tests use, and checked step by step for
// what their pictures claim.
import { describe, expect, it } from 'vitest'
import { inputProblem } from '@/visualizers/inputs'
import fenwick from '@/visualizers/definitions/fenwick'
import inversions from '@/visualizers/definitions/inversions'
import lineSweep from '@/visualizers/definitions/line-sweep'
import matrixWalk from '@/visualizers/definitions/matrix-walk'
import mergeIntervals from '@/visualizers/definitions/merge-intervals'
import segmentTree from '@/visualizers/definitions/segment-tree'
import patternCases, {
  fenwickByPlainSums,
  fenwickCommands,
  inversionsByPairs,
  mergedByMarking,
  roomsByCounting,
  segmentByPlainSums,
  segmentCommands,
  spiralByWalking,
  stretchLists,
  turnedByIndex,
} from './cases/patterns'
import { numberLists, wellSpread } from './cases/helpers'

const DEFINITIONS = { 'merge-intervals': mergeIntervals, inversions, 'line-sweep': lineSweep, 'matrix-walk': matrixWalk, fenwick, 'segment-tree': segmentTree }
const LIST = { min: 0, max: 20, minItems: 1, maxItems: 8 }
const valid = (definition, input) => expect(inputProblem(definition.inputs, input), JSON.stringify(input)).toBeNull()

describe('merge-intervals', () => {
  const inputs = stretchLists(2701, 300).map((stretches) => ({ stretches }))

  it('merges exactly as marking every point of every stretch does', () => {
    for (const input of inputs) {
      valid(mergeIntervals, input)
      expect(mergeIntervals.trace(input).result.answer, JSON.stringify(input)).toEqual(mergedByMarking(input.stretches))
    }
  })

  it('ends with merged stretches in order, none overlapping or touching, covering every stretch given', () => {
    for (const input of inputs) {
      const merged = mergeIntervals.trace(input).steps.at(-1).intervals.result
      merged.forEach((stretch, k) => k > 0 && expect(stretch.start).toBeGreaterThan(merged[k - 1].end))
      for (const [start, end] of input.stretches) expect(merged.some((stretch) => stretch.start <= start && end <= stretch.end)).toBe(true)
    }
  })

  it('looks at the stretches in order of their starts, one a step', () => {
    for (const input of inputs.slice(0, 60)) {
      const looked = mergeIntervals.trace(input).steps.filter((step) => step.operation === 'extend' || step.operation === 'new stretch')
      expect(looked).toHaveLength(input.stretches.length)
      const starts = looked.map((step) => step.intervals.items.find((item) => item.state === 'active').start)
      expect(starts).toEqual([...starts].sort((a, b) => a - b))
    }
  })

  it('merges stretches that touch, and keeps apart stretches with a gap of 1', () => {
    expect(mergeIntervals.trace({ stretches: [[1, 3], [3, 5]] }).result.answer).toEqual(['1-5'])
    expect(mergeIntervals.trace({ stretches: [[1, 3], [4, 5]] }).result.answer).toEqual(['1-3', '4-5'])
  })
})

describe('inversions', () => {
  // Every list of up to 4 numbers from 0 to 3, then longer random ones.
  const every = [[]]
  for (let length = 1; length <= 4; length += 1) for (const list of every.filter((one) => one.length === length - 1)) for (let value = 0; value <= 3; value += 1) every.push([...list, value])
  const inputs = [...every.filter((list) => list.length > 0), ...numberLists(LIST, 2801, 200)].map((numbers) => ({ numbers }))

  it('counts what looking at every pair counts, and sorts the list', () => {
    for (const input of inputs) {
      valid(inversions, input)
      expect(inversions.trace(input).result.answer, JSON.stringify(input)).toEqual([inversionsByPairs(input.numbers), [...input.numbers].sort((a, b) => a - b).join(' ')])
    }
  })

  it('adds, at each jump, exactly the numbers still waiting in the left half, each bigger than the one taken', () => {
    for (const input of inputs.slice(-100)) {
      let total = 0
      for (const step of inversions.trace(input).steps.filter((candidate) => candidate.operation === 'jump')) {
        // The numbers waiting are drawn active; the one taken from the right half, compared.
        const waiting = step.array.cells.filter((cell) => cell.state === 'active')
        const taken = step.array.cells.find((cell) => cell.state === 'compared')
        expect(taken.index).toBeGreaterThan(Math.max(...waiting.map((cell) => cell.index)))
        for (const cell of waiting) expect(cell.value).toBeGreaterThan(taken.value)
        total += waiting.length
        expect(step.scopes[0].variables.find((variable) => variable.name === 'count').value).toBeGreaterThanOrEqual(waiting.length)
      }
      expect(total).toBe(inversionsByPairs(input.numbers))
    }
  })

  it('starts and finishes calls one at a time, the last started finishing first, and finishes them all', () => {
    for (const input of inputs.slice(-80)) {
      const { steps } = inversions.trace(input)
      let previous = []
      for (const step of steps) {
        const now = step.calls.map((frame) => frame.id)
        const kept = now.filter((id) => previous.includes(id))
        expect(previous.slice(0, kept.length)).toEqual(kept)
        expect(previous.length - kept.length).toBeLessThanOrEqual(1)
        expect(now.length - kept.length).toBeLessThanOrEqual(1)
        if (now.length) expect(['active', 'returning']).toContain(step.calls.at(-1).state)
        previous = now
      }
      expect(steps.at(-1).calls).toEqual([])
    }
  })

  it('makes one call per part of the list: 2n − 1 calls for n numbers', () => {
    for (const input of inputs.slice(-40)) {
      expect(inversions.trace(input).steps.at(-1).tree.nodes).toHaveLength(2 * input.numbers.length - 1)
    }
  })
})

describe('line-sweep', () => {
  const inputs = stretchLists(2901, 300).map((meetings) => ({ meetings }))

  it('needs as many rooms as counting the meetings going on at every time, first at the same time', () => {
    for (const input of inputs) {
      valid(lineSweep, input)
      expect(lineSweep.trace(input).result.answer, JSON.stringify(input)).toEqual(roomsByCounting(input.meetings))
    }
  })

  it('keeps rooms equal to the meetings it shows in use, never below 0, with the sweep line moving only forwards', () => {
    for (const input of inputs) {
      let last = -Infinity
      for (const step of lineSweep.trace(input).steps.filter((candidate) => candidate.intervals.cursor !== null)) {
        const rooms = step.scopes[0].variables.find((variable) => variable.name === 'rooms').value
        expect(rooms).toBe(step.intervals.items.filter((item) => item.state === 'active').length)
        expect(rooms).toBeGreaterThanOrEqual(0)
        expect(step.intervals.cursor).toBeGreaterThanOrEqual(last)
        last = step.intervals.cursor
      }
    }
  })

  it('lets a meeting that ends at 3 hand its room to one that starts at 3', () => {
    expect(lineSweep.trace({ meetings: [[1, 3], [3, 5]] }).result.answer).toEqual([1, 1])
    expect(lineSweep.trace({ meetings: [[1, 4], [3, 5]] }).result.answer).toEqual([2, 3])
  })
})

describe('matrix-walk', () => {
  const pick = wellSpread(3001)
  const grids = []
  for (let rows = 1; rows <= 4; rows += 1) for (let columns = 1; columns <= 4; columns += 1) for (let round = 0; round < 8; round += 1) grids.push(Array.from({ length: rows }, () => Array.from({ length: columns }, () => pick(0, 99))))

  it('reads in spiral order exactly as walking and turning at each wall or read place does', () => {
    for (const grid of grids) {
      valid(matrixWalk, { grid, way: 'spiral' })
      expect(matrixWalk.trace({ grid, way: 'spiral' }).result.answer, JSON.stringify(grid)).toEqual(spiralByWalking(grid))
    }
  })

  it('turns a quarter clockwise exactly as moving row r, column c to row c, column rows − 1 − r does', () => {
    for (const grid of grids) expect(matrixWalk.trace({ grid, way: 'turn' }).result.answer, JSON.stringify(grid)).toEqual(turnedByIndex(grid))
  })

  it('reads every place once, one a step, and fills the new list or grid one place a step', () => {
    for (const grid of grids) {
      for (const way of ['spiral', 'turn']) {
        const steps = matrixWalk.trace({ grid, way }).steps.filter((step) => step.grid.rows.flat().some((cell) => cell.state === 'active'))
        expect(steps).toHaveLength(grid.length * grid[0].length)
        const read = steps.map((step) => step.grid.rows.flatMap((row, r) => row.map((cell, c) => (cell.state === 'active' ? `${r},${c}` : null))).find(Boolean))
        expect(new Set(read).size).toBe(read.length)
        steps.forEach((step, k) => expect(step.dp.rows.flat().filter((value) => value !== null)).toHaveLength(k + 1))
      }
    }
  })
})

describe('fenwick', () => {
  const pick = wellSpread(3101)
  const inputs = numberLists(LIST, 3102, 300).map((values) => ({ values, commands: fenwickCommands(values.length, pick) }))

  it('prints the sums that adding up the values directly gives, over random commands', () => {
    for (const input of inputs) {
      valid(fenwick, input)
      expect(fenwick.trace(input).result.answer, JSON.stringify(input)).toEqual(fenwickByPlainSums(input.values, input.commands))
    }
  })

  it('keeps in tree[i] the total of the values from i − (i & -i) + 1 to i, whenever no add is half done', () => {
    for (const input of inputs.slice(0, 80)) {
      for (const step of fenwick.trace(input).steps.filter((candidate) => ['built', 'stop', 'print', 'refuse'].includes(candidate.operation))) {
        const [values, tree] = step.grid.rows.map((row) => row.map((cell) => cell.value))
        tree.forEach((total, k) => {
          const i = k + 1
          expect(total).toBe(values.slice(i - (i & -i), i).reduce((sum, value) => sum + value, 0))
        })
      }
    }
  })

  it('shows i, -i and i & -i in binary, the result being what JavaScript works out', () => {
    for (const input of inputs.slice(0, 80)) {
      for (const step of fenwick.trace(input).steps.filter((candidate) => candidate.bits)) {
        const [i, minus, result] = step.bits.rows
        expect(minus.value).toBe(-i.value)
        expect(result.value).toBe(i.value & -i.value)
        expect(result.digits.filter((digit) => digit === 1)).toHaveLength(1)
        expect(2 ** step.bits.column).toBe(result.value)
      }
    }
  })
})

describe('segment-tree', () => {
  const pick = wellSpread(3201)
  const inputs = numberLists(LIST, 3202, 300).map((values) => ({ values, commands: segmentCommands(values.length, pick) }))

  /** The stretch each place holds, read from its note: 3 or 0–3. */
  const stretchOf = (note) => note.split('–').map(Number)

  it('prints the sums that adding up the values directly gives, over random commands', () => {
    for (const input of inputs) {
      valid(segmentTree, input)
      expect(segmentTree.trace(input).result.answer, JSON.stringify(input)).toEqual(segmentByPlainSums(input.values, input.commands))
    }
  })

  it('holds in every place the total of its stretch, once built and after every command', () => {
    for (const input of inputs.slice(0, 80)) {
      const steps = segmentTree.trace(input).steps
      // After the top call has its answer (building, a sum or a change finished), or between commands.
      const settled = steps.filter((step, k) => (step.calls.length === 1 && step.calls[0].state === 'returning') || (step.calls.length === 0 && k > 0))
      expect(settled.length).toBeGreaterThan(0)
      for (const step of settled) {
        const values = step.array.cells.map((cell) => cell.value)
        for (const node of step.bintree.nodes) {
          const [lo, hi = lo] = stretchOf(node.note)
          expect(node.value).toBe(values.slice(lo, hi + 1).reduce((sum, value) => sum + value, 0))
        }
      }
    }
  })

  it('starts and finishes calls one at a time, the last started finishing first, and finishes them all', () => {
    for (const input of inputs.slice(0, 80)) {
      const { steps } = segmentTree.trace(input)
      let previous = []
      for (const step of steps) {
        const now = step.calls.map((frame) => frame.id)
        const kept = now.filter((id) => previous.includes(id))
        expect(previous.slice(0, kept.length)).toEqual(kept)
        expect(previous.length - kept.length).toBeLessThanOrEqual(1)
        expect(now.length - kept.length).toBeLessThanOrEqual(1)
        if (now.length) expect(['active', 'returning']).toContain(step.calls.at(-1).state)
        previous = now
      }
      expect(steps.at(-1).calls).toEqual([])
    }
  })

  it('looks at no more than four places a level for a sum', () => {
    for (const input of inputs) {
      const { nodes } = segmentTree.trace(input).steps.at(-1).tree
      const levels = Math.ceil(Math.log2(input.values.length)) + 1
      const topOf = (node) => (node.parent === null ? node : topOf(nodes.find((other) => other.id === node.parent)))
      for (const top of nodes.filter((node) => node.parent === null && node.label.startsWith('sum('))) {
        expect(nodes.filter((node) => topOf(node) === top).length).toBeLessThanOrEqual(4 * levels)
      }
    }
  })
})

describe('the words of the advanced patterns visualizers', () => {
  // Terms taught by the lessons after each visualizer's own (lessons 27 to 32 of step 14), which it may not use yet.
  const LATER = [
    [27, ['interval merging']],
    [28, ['inversion']],
    [29, ['sweep line']],
    [30, ['spiral order', 'transpose']],
    [31, ['Fenwick tree', 'binary indexed tree', 'lowest set bit']],
    [32, ['segment tree', 'range query', 'point update']],
    [33, ['time limit']],
    [34, ['greatest common divisor', 'GCD', 'Euclidean algorithm', 'prime number', 'sieve of Eratosthenes', 'modular arithmetic', 'fast exponentiation']],
    [35, ['stress testing']],
  ]
  const LESSON = { 'merge-intervals': 27, inversions: 28, 'line-sweep': 29, 'matrix-walk': 30, fenwick: 31, 'segment-tree': 32 }
  const pattern = (term) => new RegExp(`(^|[^A-Za-z0-9-])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|es|d|ed|ing)?(?![A-Za-z0-9])`, 'i')

  it.each(Object.entries(LESSON))('%s uses no term a later lesson teaches', (id, lesson) => {
    const definition = DEFINITIONS[id]
    const shown = [definition.title, ...definition.inputs.flatMap((field) => [field.label, field.hint, ...(field.options ?? []).map((option) => option.label)]), ...definition.presets.map((preset) => preset.label), definition.complexity.time, definition.complexity.space]
    for (const input of [...definition.presets.map((preset) => preset.input), ...patternCases[id].inputs]) {
      const trace = definition.trace(input)
      shown.push(trace.result.text, trace.counted, ...trace.steps.map((step) => step.note))
    }
    const text = shown.join('\n')
    for (const [number, terms] of LATER) {
      if (number <= lesson) continue
      for (const term of terms) expect(text, term).not.toMatch(pattern(term))
    }
  })
})
