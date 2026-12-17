// The sorts and searches of step 9, and heap sort (step 12), checked against the truth: every sort
// against JavaScript's own, its stability, its counts against the formulas,
// the searches against indexOf, the arrangements, the offer to put a list in
// order, and the comparison of two sorts kept in step by their work.
import { describe, expect, it } from 'vitest'
import binarySearch from '@/visualizers/definitions/binary-search'
import builtinSort from '@/visualizers/definitions/builtin-sort'
import linearSearch from '@/visualizers/definitions/linear-search'
import { ARRANGEMENT_IDS, arrange } from '@/visualizers/arrangements'
import { BIG_SIZES, COMPARE_DEFAULTS, bigTable, compareRun, describeRace, framesOf, seeded, sideAt, workOf } from '@/visualizers/explorers/compareModel'
import { parseField, parseInput } from '@/visualizers/inputs'
import { HEAP_SORT, SORT_IDS, SORTS, countsInWords, equalOrder, equalOrderText, runSort, sortById, sortCode, sortTrace, tagged } from '@/visualizers/sorts'
import { runProgram } from './content/runner'

const ascending = (numbers) => [...numbers].sort((a, b) => a - b)
// Heap sort is checked like the six, though it is kept out of SORTS: the sorting
// module's lessons, which compare the six, come before the word "heap".
const EVERY_ID = [...SORT_IDS, HEAP_SORT.id]
const EVERY_SORT = [...SORTS, HEAP_SORT]

/** Arrays to sort: the awkward ones by hand, then many repeatable random ones. */
function arraysToSort(largest) {
  const pick = seeded(17)
  const made = [[], [5 % (largest + 1)], [2, 1].map((n) => n % (largest + 1)), Array(6).fill(3 % (largest + 1))]
  for (let length = 1; length <= 12; length += 1) {
    made.push(Array.from({ length }, (unused, index) => index % (largest + 1)))
    made.push(Array.from({ length }, (unused, index) => (length - index) % (largest + 1)))
    for (let round = 0; round < 12; round += 1) made.push(Array.from({ length }, () => pick(0, largest)))
  }
  made.push(Array.from({ length: 40 }, () => pick(0, largest)))
  return made
}

describe('the sorts', () => {
  it('are the six this module teaches, in the order it teaches them', () => {
    expect(SORT_IDS).toEqual(['bubble', 'selection', 'insertion', 'merge', 'quick', 'counting'])
    expect(SORTS.map((sort) => sort.lesson)).toEqual(['bubble-sort', 'selection-sort', 'insertion-sort', 'merge-sort', 'quick-sort', 'counting-sort'])
    expect(sortById('merge').label).toBe('Merge sort')
    expect(sortById('bogo')).toBeNull()
  })

  it.each(EVERY_ID.map((id) => [id]))('"%s" sorts exactly as JavaScript’s own sort does, on every array tried', (id) => {
    const largest = id === 'counting' ? 9 : 99
    for (const numbers of arraysToSort(largest)) {
      expect(runSort(id, numbers, { largest }).values, JSON.stringify(numbers)).toEqual(ascending(numbers))
    }
  })

  it.each(EVERY_ID.map((id) => [id]))('"%s" leaves the array it was given untouched', (id) => {
    const numbers = Object.freeze([5, 3, 9, 3, 1])
    expect(() => runSort(id, numbers)).not.toThrow()
    expect(numbers).toEqual([5, 3, 9, 3, 1])
  })

  it.each(SORTS.filter((sort) => sort.stable).map((sort) => [sort.id]))('"%s" is stable: equal values always keep their order', (id) => {
    for (const numbers of arraysToSort(id === 'counting' ? 9 : 5)) {
      expect(equalOrder(runSort(id, numbers).items).kept, JSON.stringify(numbers)).toBe(true)
    }
  })

  it.each(EVERY_SORT.filter((sort) => !sort.stable).map((sort) => [sort.id]))('"%s" is not stable: some array changes the order of equal values', (id) => {
    const broken = arraysToSort(5).find((numbers) => !equalOrder(runSort(id, numbers).items).kept)
    expect(broken).toBeDefined()
  })

  it('makes the counts the formulas promise', () => {
    for (let n = 1; n <= 16; n += 1) {
      const sorted = Array.from({ length: n }, (unused, index) => index + 1)
      const reversed = [...sorted].reverse()
      const pairs = (n * (n - 1)) / 2

      // Bubble sort on a reversed array compares and swaps every pair; on a sorted one it makes one pass.
      expect(runSort('bubble', reversed).counts).toEqual({ comparisons: pairs, swaps: pairs, writes: 0 })
      expect(runSort('bubble', sorted).counts).toEqual({ comparisons: Math.max(n - 1, 0), swaps: 0, writes: 0 })
      // Selection sort always compares every pair, whatever the order.
      expect(runSort('selection', sorted).counts.comparisons).toBe(pairs)
      expect(runSort('selection', reversed).counts.comparisons).toBe(pairs)
      expect(runSort('selection', reversed).counts.swaps).toBeLessThanOrEqual(n - 1)
      // Insertion sort: one comparison per card when sorted, every pair when reversed.
      expect(runSort('insertion', sorted).counts.comparisons).toBe(n - 1)
      expect(runSort('insertion', reversed).counts).toEqual({ comparisons: pairs, swaps: 0, writes: pairs + n - 1 })
      // Merge sort never needs more than about n × log₂ n comparisons.
      expect(runSort('merge', reversed).counts.comparisons).toBeLessThanOrEqual(n * Math.ceil(Math.log2(n || 1)))
      // Quick sort with the last item as the pivot is at its worst on a sorted array.
      expect(runSort('quick', sorted).counts.comparisons).toBe(pairs)
      // Counting sort compares nothing; it writes n counts, k block starts, and two writes per placing.
      expect(runSort('counting', reversed.map((value) => value % 10)).counts).toEqual({ comparisons: 0, swaps: 0, writes: 3 * n + 9 })
    }
  })

  it('tags only values that appear more than once, a, b, c in the order they start in', () => {
    expect(tagged([5, 3, 5, 1, 5])).toEqual([
      { value: 5, tag: 'a' },
      { value: 3, tag: '' },
      { value: 5, tag: 'b' },
      { value: 1, tag: '' },
      { value: 5, tag: 'c' },
    ])
  })

  it('says in words whether equal values kept their order', () => {
    expect(equalOrderText(runSort('merge', [5, 8, 5, 2]).items)).toBe(' Equal values kept the order they started in: 5a before 5b.')
    expect(equalOrderText(runSort('selection', [5, 8, 5, 2]).items)).toBe(' Equal values changed order: 5b now comes before 5a.')
    expect(equalOrderText(runSort('selection', [3, 1, 2]).items)).toBe('')
    expect(countsInWords({ comparisons: 1, swaps: 0, writes: 2 })).toBe('1 comparison, 0 swaps and 2 writes')
  })
})

describe('sortTrace', () => {
  it.each(EVERY_ID.map((id) => [id]))('"%s": the code it shows really runs and prints the sorted array', (id) => {
    for (const numbers of [[5, 1, 4, 2, 8], [3, 3, 1], [9], [8, 7, 6, 5, 4, 3, 2, 1]]) {
      const trace = sortTrace(id, numbers)
      const { printed, error } = runProgram(trace.code)

      expect(error).toBeNull()
      expect(printed).toEqual([`[${ascending(numbers).join(', ')}]`])
      expect(trace.steps.at(-1).printed).toEqual(printed)
    }
  })

  it.each(EVERY_ID.map((id) => [id]))('"%s": its running counts only ever grow, and end at the counts of the run', (id) => {
    const numbers = [7, 2, 9, 4, 3, 8, 5, 2]
    const trace = sortTrace(id, numbers)
    const works = trace.steps.map((step) => workOf(step.counts))

    expect(works).toEqual([...works].sort((a, b) => a - b))
    expect(trace.steps.at(-1).counts).toEqual(runSort(id, numbers).counts)
    expect(trace.counted).toMatch(/counted at the moment the code did it\.$/)
  })

  it('draws equal values with their tags, and marks every bar done at the end', () => {
    const trace = sortTrace('bubble', [5, 1, 5])
    const last = trace.steps.at(-1).bars

    expect(last.bars.map((bar) => `${bar.value}${bar.tag}`)).toEqual(['1', '5a', '5b'])
    expect(last.bars.every((bar) => bar.state === 'done')).toBe(true)
  })

  it('shows merge sort’s merged items in a second row, under the part being merged', () => {
    const merging = sortTrace('merge', [4, 3, 2, 1]).steps.find((step) => step.operation === 'compare and take' && step.bars.range[0] === 2)

    expect(merging.bars.helper.name).toBe('merged')
    expect(merging.bars.helper.offset).toBe(2)
    expect(merging.bars.helper.cells.map((cell) => (cell.empty ? null : cell.value))).toEqual([1, null])
    expect(merging.bars.bars.filter((bar) => bar.state === 'muted').map((bar) => bar.index)).toEqual([0, 1])
  })

  it('marks quick sort’s pivot and the boundary of the smaller items', () => {
    const step = sortTrace('quick', [7, 2, 9, 4, 5]).steps.find((candidate) => candidate.operation === 'choose pivot')

    expect(step.bars.bars.find((bar) => bar.state === 'pivot').value).toBe(5)
    expect(step.bars.boundary).toBe(0)
  })

  it('holds insertion sort’s card to one side while the bigger items shift', () => {
    const step = sortTrace('insertion', [7, 2]).steps.find((candidate) => candidate.operation === 'shift')

    expect(step.bars.held).toEqual({ name: 'card', value: 2, tag: '' })
    expect(step.bars.bars.map((bar) => bar.value)).toEqual([7, 7])
  })

  it('writes the learner’s numbers and counting sort’s range into the code', () => {
    expect(sortCode('bubble', [4, 2])).toMatch(/^const items = \[4, 2\]\n/)
    expect(sortCode('counting', [4, 2], { largest: 20 })).toContain('const largest = 20')
  })
})

describe('heap sort', () => {
  it('is kept apart from the six sorts the sorting module teaches, and found by its id', () => {
    expect(SORT_IDS).not.toContain('heap')
    expect(sortById('heap')).toBe(HEAP_SORT)
    expect(HEAP_SORT.stable).toBe(false)
  })

  it('never makes more than 2 comparisons per level per sift: within 2n log₂ n + 2n', () => {
    for (let size = 1; size <= 64; size += 1) {
      const numbers = Array.from({ length: size }, (unused, index) => (index * 37) % 101)
      const { comparisons } = runSort('heap', numbers).counts
      expect(comparisons, `${size}`).toBeLessThanOrEqual(2 * size * Math.ceil(Math.log2(size + 1)) + 2 * size)
    }
  })

  it('records the heap beside the bars in every step, and its size shrinks as the sorted end grows', () => {
    const trace = sortTrace('heap', [40, 70, 20, 90, 10, 60])
    const sizes = trace.steps.map((step) => step.heap?.size)
    expect(sizes.every((size) => typeof size === 'number')).toBe(true)
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a))
    expect(sizes.at(-1)).toBeLessThanOrEqual(1)
  })
})

describe('the searches', () => {
  const sortedArrays = [[], [5], [2, 9], [1, 4, 6, 8, 10, 13, 17], Array.from({ length: 15 }, (unused, index) => index * 7)]

  it('binary search answers exactly as indexOf does, for every value present and many absent', () => {
    for (const numbers of sortedArrays) {
      const targets = [...numbers, -1, 100, ...numbers.map((value) => value + 1)].filter((target) => target >= 0 && target <= 99)
      for (const target of targets) expect(binarySearch.trace({ numbers, target }).result.answer, `${target} in ${numbers}`).toBe(numbers.indexOf(target))
    }
  })

  it('binary search only ever looks at a middle inside the search range, and inside the array', () => {
    for (const numbers of sortedArrays) {
      for (const target of [numbers[0] ?? 0, numbers.at(-1) ?? 0, 50, 0, 99]) {
        for (const step of binarySearch.trace({ numbers, target }).steps.filter((candidate) => candidate.operation === 'middle')) {
          const values = Object.fromEntries(step.scopes[0].variables.map((variable) => [variable.name, variable.value]))
          expect(values.middle).toBeGreaterThanOrEqual(values.low)
          expect(values.middle).toBeLessThanOrEqual(values.high)
          expect(values.middle).toBeLessThan(numbers.length)
        }
      }
    }
  })

  it('binary search needs at most ⌊log₂ n⌋ + 1 looks, and crosses out what it has ruled out', () => {
    const numbers = Array.from({ length: 15 }, (unused, index) => index * 7)
    for (const target of [...numbers, 50]) {
      const trace = binarySearch.trace({ numbers, target })
      expect(trace.steps.filter((step) => step.operation === 'middle').length).toBeLessThanOrEqual(4)
    }
    const step = binarySearch.trace({ numbers: [3, 8, 12, 19, 27, 33, 41, 56], target: 33 }).steps.find((candidate) => candidate.operation === 'go right')
    expect(step.array.cells.filter((cell) => cell.state === 'discarded').map((cell) => cell.index)).toEqual([0, 1, 2, 3])
  })

  it('binary search compares its looks with a linear search on the same array', () => {
    expect(binarySearch.trace({ numbers: [3, 8, 12, 19, 27, 33, 41, 56], target: 33 }).result.text).toBe(
      'The value 33 is at position 5, so the answer is 5. Binary search took 2 looks; a linear search from the front would have taken 6 looks.',
    )
  })

  it('linear search answers as indexOf does, and looks at every position for a missing value', () => {
    const numbers = [4, 9, 2, 7, 9]
    for (const target of [4, 9, 2, 7, 5]) expect(linearSearch.trace({ numbers, target }).result.answer).toBe(numbers.indexOf(target))
    expect(linearSearch.trace({ numbers, target: 5 }).counted).toMatch(/^5 looks/)
  })
})

describe('the built-in sort, watched through its comparator', () => {
  it('records one step for each question the engine really asks', () => {
    let asked = 0
    ;[10, 9, 1, 25, 100].slice().sort((a, b) => {
      asked += 1
      return a - b
    })
    const trace = builtinSort.trace({ numbers: [10, 9, 1, 25, 100], comparator: 'ascending' })

    expect(trace.steps.filter((step) => step.operation === 'compare')).toHaveLength(asked)
    expect(trace.steps.at(-1).counts.comparisons).toBe(asked)
  })

  it('shows the trap: with no comparator, numbers are put in order as text', () => {
    const trace = builtinSort.trace({ numbers: [10, 9, 1, 25, 100], comparator: 'none' })

    expect(trace.result.answer).toEqual([1, 10, 100, 25, 9])
    expect(trace.code).toContain('items.sort()')
    expect(trace.steps.some((step) => /As text, the first characters that differ are/.test(step.note))).toBe(true)
  })
})

describe('arrangements', () => {
  const pick = () => seeded(5)

  it('makes arrays of the size asked for, inside the limits, in each arrangement', () => {
    for (const kind of ARRANGEMENT_IDS) {
      for (const size of [1, 2, 5, 8, 16]) {
        const numbers = arrange(kind, size, { min: 1, max: 20, pick: pick() })
        expect(numbers, kind).toHaveLength(size)
        for (const value of numbers) expect(value >= 1 && value <= 20, kind).toBe(true)
      }
    }
  })

  it('makes each arrangement what its name says', () => {
    const sorted = arrange('sorted', 10, { min: 1, max: 99, pick: pick() })
    const reversed = arrange('reversed', 10, { min: 1, max: 99, pick: pick() })
    const nearly = arrange('nearly', 10, { min: 1, max: 99, pick: pick() })
    const duplicates = arrange('duplicates', 10, { min: 1, max: 99, pick: pick() })

    expect(sorted).toEqual(ascending(sorted))
    expect(reversed).toEqual(ascending(reversed).reverse())
    // Exactly one pair of neighbours is the wrong way round.
    expect(nearly.filter((value, index) => index > 0 && nearly[index - 1] > value)).toHaveLength(1)
    expect(new Set(duplicates).size).toBeLessThanOrEqual(3)
  })
})

describe('a list that must be in order', () => {
  const field = { name: 'numbers', label: 'The sorted array', kind: 'number-list', min: 0, max: 99, minItems: 1, maxItems: 15, increasing: 'Binary search only works on a sorted array.' }

  it('is accepted when it is in order, each number once', () => {
    expect(parseField(field, '2, 5, 9')).toEqual({ value: [2, 5, 9] })
  })

  it('is explained when it is not, and a fix is offered, never applied', () => {
    expect(parseField(field, '4, 9, 2')).toEqual({
      error: 'Binary search only works on a sorted array. The numbers must be in order, smallest first, each once, and here 9 comes before 2.',
      fix: { label: 'Put them in order', value: [2, 4, 9] },
    })
    expect(parseField(field, '2, 5, 5')).toEqual({
      error: 'Binary search only works on a sorted array. The numbers must be in order, smallest first, each once, and here 5 appears more than once.',
      fix: { label: 'Put them in order, each once', value: [2, 5] },
    })
    const parsed = parseInput([field], { numbers: '4, 9, 2' })
    expect(parsed.valid).toBe(false)
    expect(parsed.fixes.numbers.value).toEqual([2, 4, 9])
  })
})

describe('the comparison of two sorts', () => {
  const run = compareRun('insertion', 'merge', COMPARE_DEFAULTS.start)

  it('runs both sorts for real on the same array', () => {
    for (const side of [run.left, run.right]) {
      expect(side.trace.result.answer).toEqual(ascending(COMPARE_DEFAULTS.start))
      expect(side.work).toBe(workOf(runSort(side.id, COMPARE_DEFAULTS.start, { largest: 20 }).counts))
    }
  })

  it('keeps both in step by work: at every tick each shows its last step that has done no more operations than the tick', () => {
    expect(run.ticks).toBe(Math.max(run.left.work, run.right.work) + 1)
    for (let tick = 0; tick < run.ticks; tick += 1) {
      for (const side of [run.left, run.right]) {
        const now = sideAt(side, tick)
        const position = side.trace.steps.indexOf(now.step)
        const next = side.trace.steps[position + 1]

        expect(now.work).toBe(workOf(now.step.counts))
        expect(now.work).toBeLessThanOrEqual(tick)
        if (next) expect(workOf(next.counts)).toBeGreaterThan(tick)
        expect(now.finished).toBe(tick >= side.work)
      }
    }
  })

  it('finishes correctly when one needs less work: it stays on its last step while the other goes on', () => {
    const [first, second] = run.left.work < run.right.work ? [run.left, run.right] : [run.right, run.left]
    expect(first.work).toBeLessThan(second.work)

    const atEnd = sideAt(first, run.ticks - 1)
    expect(atEnd.step).toBe(first.trace.steps.at(-1))
    expect(atEnd.step.printed).toEqual([`[${ascending(COMPARE_DEFAULTS.start).join(', ')}]`])
    expect(sideAt(second, run.ticks - 1).step).toBe(second.trace.steps.at(-1))
    expect(describeRace(run)).toMatch(new RegExp(`^${first.label} finished first, after ${first.work} operations`))
  })

  it('shows a step that did several operations for as many ticks', () => {
    const frames = framesOf(sortTrace('merge', [4, 3, 2, 1], { largest: 20 }))
    const copyBack = frames.filter((frame, index) => index > 0 && frame === frames[index - 1])
    expect(copyBack.length).toBeGreaterThan(0)
    expect(frames).toHaveLength(workOf(runSort('merge', [4, 3, 2, 1]).counts) + 1)
  })

  it('counts the same two sorts on bigger arrays, the same every time', () => {
    const table = bigTable('bubble', 'merge', 'random')

    expect(table.map((row) => row.size)).toEqual([...BIG_SIZES])
    expect(bigTable('bubble', 'merge', 'random')).toEqual(table)
    // Quadratic against n log n: by 1,024 items bubble sort does far more work.
    expect(table.at(-1).left.work).toBeGreaterThan(10 * table.at(-1).right.work)
    // Quick sort with the last item as the pivot is quadratic on sorted data, where merge sort is not.
    const sorted = bigTable('quick', 'merge', 'sorted').at(-1)
    expect(sorted.left.comparisons).toBeGreaterThan(20 * sorted.right.comparisons)
  })
})
