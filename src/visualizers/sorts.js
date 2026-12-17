// Putting an array in order, seven ways (heap sort the seventh), each written once as real code.
//
// Every sort here is ordinary JavaScript working on a copy of the array. Three
// counters go up as it works, at the moment the code does the thing counted:
//
//   comparisons  two items compared with each other (a < b). Checks on
//                positions, such as j >= 0, are not comparisons of items.
//   swaps        two items exchanging places
//   writes       a value put into a position of an array other than by a
//                swap: a shift, a merge, a placing, and in counting sort the
//                updates to its counters, which are its real work
//
// Nothing is looked up from a formula; the tests check the counts against
// the formulas. Equal values are told apart by a tag ('a', 'b', …) given in
// the order they start in, so that a learner can see whether a sort keeps
// them in that order. The tags are only for the picture: the code compares
// values, and the program shown is the program that ran.
//
// Each sort can describe its steps as it goes, which gives a trace for the
// visualizer shell. Run without that, it only counts, which is how the
// comparison of sorts measures much bigger arrays.
import { createRecorder, formatValue } from './trace'

const silent = () => {}
const list = (values) => `[${values.join(', ')}]`
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`
const range = (first, last) => (first === last ? `position ${first}` : `positions ${first} to ${last}`)
const upTo = (count) => Array.from({ length: count }, (unused, index) => index)
const cap = (text) => `${text[0].toUpperCase()}${text.slice(1)}`
const between = (first, last) => (last < first ? [] : Array.from({ length: last - first + 1 }, (unused, offset) => first + offset))

/** The sorts, in the order they are taught. `stable` is checked by the tests, not trusted. */
export const SORTS = Object.freeze([
  { id: 'bubble', label: 'Bubble sort', lesson: 'bubble-sort', stable: true },
  { id: 'selection', label: 'Selection sort', lesson: 'selection-sort', stable: false },
  { id: 'insertion', label: 'Insertion sort', lesson: 'insertion-sort', stable: true },
  { id: 'merge', label: 'Merge sort', lesson: 'merge-sort', stable: true },
  { id: 'quick', label: 'Quick sort', lesson: 'quick-sort', stable: false },
  { id: 'counting', label: 'Counting sort', lesson: 'counting-sort', stable: true },
])

export const SORT_IDS = Object.freeze(SORTS.map((sort) => sort.id))

/**
 * Heap sort, taught later, with heaps. It is kept apart from SORTS, which
 * holds the six the sorting module teaches and compares: lessons before the
 * heaps lessons cannot name it.
 */
export const HEAP_SORT = Object.freeze({ id: 'heap', label: 'Heap sort', lesson: 'heap-sort', stable: false })

/** The sort with this id, or null. */
export function sortById(id) {
  return [...SORTS, HEAP_SORT].find((sort) => sort.id === id) ?? null
}

// ---------------------------------------------------------------- equal values

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'

/**
 * The numbers as items { value, tag }. A value that appears more than once is
 * tagged a, b, c… in the order its copies start in; a value that appears once
 * has no tag.
 */
export function tagged(numbers) {
  const total = new Map()
  for (const value of numbers) total.set(value, (total.get(value) ?? 0) + 1)
  const seen = new Map()
  return numbers.map((value) => {
    if (total.get(value) === 1) return { value, tag: '' }
    const copies = seen.get(value) ?? 0
    seen.set(value, copies + 1)
    return { value, tag: LETTERS[copies] }
  })
}

/** How an item is written in a note: 5, or 5a when it has equal values. */
export const nameOf = (item) => `${item.value}${item.tag}`

/**
 * Whether equal values are still in the order they started in. Returns
 * { duplicates, kept, groups }: groups are the tags of each repeated value,
 * in the order they are now.
 */
export function equalOrder(items) {
  const groups = new Map()
  for (const item of items) {
    if (!item.tag) continue
    if (!groups.has(item.value)) groups.set(item.value, [])
    groups.get(item.value).push(item)
  }
  const listed = [...groups.values()]
  const kept = listed.every((group) => group.every((item, index) => item.tag === LETTERS[index]))
  return { duplicates: listed.length > 0, kept, groups: listed }
}

/** A sentence about the order of equal values, or '' when there are none. */
export function equalOrderText(items) {
  const { duplicates, kept, groups } = equalOrder(items)
  if (!duplicates) return ''
  if (kept) return ` Equal values kept the order they started in: ${groups.map((group) => group.map(nameOf).join(' before ')).join(', ')}.`
  const moved = groups.find((group) => group.some((item, index) => item.tag !== LETTERS[index]))
  return ` Equal values changed order: ${moved.map(nameOf).join(' now comes before ')}.`
}

/** The counts in words: "6 comparisons, 4 swaps and 0 writes". */
export function countsInWords({ comparisons, swaps, writes }) {
  return `${plural(comparisons, 'comparison')}, ${plural(swaps, 'swap')} and ${plural(writes, 'write')}`
}

// ---------------------------------------------------------------- the code

const PROGRAMS = {
  heap: (values) => `const items = ${list(values)}

for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
  siftDown(items, i, items.length)
}
for (let end = items.length - 1; end > 0; end--) {
  const held = items[0]
  items[0] = items[end]
  items[end] = held
  siftDown(items, 0, end)
}

console.log(items)

function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}
`,

  bubble: (values) => `const items = ${list(values)}

for (let end = items.length - 1; end > 0; end--) {
  let swapped = false
  for (let i = 0; i < end; i++) {
    if (items[i] > items[i + 1]) {
      const held = items[i]
      items[i] = items[i + 1]
      items[i + 1] = held
      swapped = true
    }
  }
  if (!swapped) {
    break
  }
}

console.log(items)
`,

  selection: (values) => `const items = ${list(values)}

for (let i = 0; i < items.length - 1; i++) {
  let smallest = i
  for (let j = i + 1; j < items.length; j++) {
    if (items[j] < items[smallest]) {
      smallest = j
    }
  }
  if (smallest !== i) {
    const held = items[i]
    items[i] = items[smallest]
    items[smallest] = held
  }
}

console.log(items)
`,

  insertion: (values) => `const items = ${list(values)}

for (let i = 1; i < items.length; i++) {
  const card = items[i]
  let j = i - 1
  while (j >= 0 && items[j] > card) {
    items[j + 1] = items[j]
    j = j - 1
  }
  items[j + 1] = card
}

console.log(items)
`,

  merge: (values) => `const items = ${list(values)}

function mergeSort(left, right) {
  if (right - left < 2) {
    return
  }
  const middle = Math.floor((left + right) / 2)
  mergeSort(left, middle)
  mergeSort(middle, right)
  merge(left, middle, right)
}

function merge(left, middle, right) {
  const merged = []
  let a = left
  let b = middle
  while (a < middle && b < right) {
    if (items[a] <= items[b]) {
      merged.push(items[a])
      a = a + 1
    } else {
      merged.push(items[b])
      b = b + 1
    }
  }
  while (a < middle) {
    merged.push(items[a])
    a = a + 1
  }
  while (b < right) {
    merged.push(items[b])
    b = b + 1
  }
  for (let k = 0; k < merged.length; k++) {
    items[left + k] = merged[k]
  }
}

mergeSort(0, items.length)
console.log(items)
`,

  quick: (values) => `const items = ${list(values)}

function quickSort(low, high) {
  if (low >= high) {
    return
  }
  const place = partition(low, high)
  quickSort(low, place - 1)
  quickSort(place + 1, high)
}

function partition(low, high) {
  const pivot = items[high]
  let boundary = low
  for (let i = low; i < high; i++) {
    if (items[i] < pivot) {
      const held = items[i]
      items[i] = items[boundary]
      items[boundary] = held
      boundary = boundary + 1
    }
  }
  const held = items[high]
  items[high] = items[boundary]
  items[boundary] = held
  return boundary
}

quickSort(0, items.length - 1)
console.log(items)
`,

  counting: (values, largest) => `const items = ${list(values)}
const largest = ${largest}

const counts = new Array(largest + 1).fill(0)
for (const item of items) {
  counts[item] = counts[item] + 1
}

const starts = new Array(largest + 1).fill(0)
for (let value = 1; value <= largest; value++) {
  starts[value] = starts[value - 1] + counts[value - 1]
}

const result = new Array(items.length)
for (const item of items) {
  result[starts[item]] = item
  starts[item] = starts[item] + 1
}

console.log(result)
`,
}

/** The largest value counting sort allows when none is given: the values run from 0 to 9. */
export const COUNTING_LARGEST = 9

/** The program a sort runs, with the learner's numbers in it. */
export function sortCode(id, values, { largest = COUNTING_LARGEST } = {}) {
  return PROGRAMS[id](values, largest)
}

/** The line of a program that contains `text`, counting from 1. There must be exactly one. */
function lineFinder(code) {
  const lines = code.split('\n')
  return (text, from = 1) => {
    const found = lines.findIndex((line, index) => index >= from - 1 && line.includes(text))
    if (found === -1) throw new Error(`No line contains "${text}".`)
    return found + 1
  }
}

// Each program's lines, found by what they say, so that the line numbers
// cannot drift away from the code.
const LINES = (() => {
  const of = (id) => lineFinder(sortCode(id, [1]))
  const bubble = of('bubble')
  const selection = of('selection')
  const insertion = of('insertion')
  const merge = of('merge')
  const quick = of('quick')
  const counting = of('counting')
  const heap = of('heap')
  const siftAt = heap('function siftDown(')
  const mergeAt = merge('function merge(')
  const partitionAt = quick('function partition(')
  return {
    heap: {
      start: 1,
      build: heap('siftDown(items, i, items.length)'),
      swapEnd: heap('items[0] = items[end]'),
      shrink: heap('siftDown(items, 0, end)'),
      compare: heap('if (left < size && items[left] > items[largest])', siftAt),
      stop: heap('return', siftAt),
      swap: heap('items[i] = items[largest]', siftAt),
      print: heap('console.log'),
    },
    bubble: {
      start: 1,
      compare: bubble('if (items[i] > items[i + 1])'),
      swap: bubble('items[i] = items[i + 1]'),
      check: bubble('if (!swapped)'),
      stop: bubble('break'),
      print: bubble('console.log'),
    },
    selection: {
      start: 1,
      round: selection('let smallest = i'),
      compare: selection('if (items[j] < items[smallest])'),
      remember: selection('smallest = j'),
      check: selection('if (smallest !== i)'),
      swap: selection('items[i] = items[smallest]'),
      print: selection('console.log'),
    },
    insertion: {
      start: 1,
      take: insertion('const card = items[i]'),
      compare: insertion('while (j >= 0'),
      shift: insertion('items[j + 1] = items[j]'),
      place: insertion('items[j + 1] = card'),
      print: insertion('console.log'),
    },
    merge: {
      start: 1,
      small: merge('return'),
      split: merge('const middle'),
      begin: merge('const merged = []'),
      takeLeft: merge('merged.push(items[a])', mergeAt),
      takeRight: merge('merged.push(items[b])', mergeAt),
      restLeft: merge('merged.push(items[a])', merge('while (a < middle) {')),
      restRight: merge('merged.push(items[b])', merge('while (b < right) {')),
      copy: merge('items[left + k] = merged[k]'),
      call: merge('mergeSort(0, items.length)'),
      print: merge('console.log'),
    },
    quick: {
      start: 1,
      small: quick('if (low >= high)'),
      begin: quick('const pivot = items[high]'),
      compare: quick('if (items[i] < pivot)'),
      swap: quick('items[i] = items[boundary]'),
      place: quick('items[high] = items[boundary]', partitionAt),
      call: quick('quickSort(0, items.length - 1)'),
      print: quick('console.log'),
    },
    counting: {
      start: 1,
      largest: counting('const largest'),
      counts: counting('const counts'),
      count: counting('counts[item] = counts[item] + 1'),
      starts: counting('const starts'),
      block: counting('starts[value] = starts[value - 1] + counts[value - 1]'),
      result: counting('const result'),
      place: counting('result[starts[item]] = item'),
      print: counting('console.log'),
    },
  }
})()

// ---------------------------------------------------------------- the sorts

// Every runner takes the items (already copied and tagged), a `record`
// function and the counts to add to. `record` is given a function that
// describes the step, so that a run that only counts never builds the notes.

function bubble(items, record, counts) {
  const L = LINES.bubble
  const done = []
  const snap = (extra = {}) => ({ name: 'items', items, done, ...extra })
  let pass = 0

  for (let end = items.length - 1; end > 0; end--) {
    let swapped = false
    pass += 1
    for (let i = 0; i < end; i++) {
      counts.comparisons += 1
      const left = items[i]
      const right = items[i + 1]
      const bigger = left.value > right.value
      const opening = i === 0 ? `Pass ${pass} carries the largest of ${range(0, end)} to position ${end}. ` : ''
      record(() => ({
        line: L.compare,
        operation: 'compare',
        note: `${opening}Compare ${nameOf(left)} and ${nameOf(right)}: ${
          bigger ? `${nameOf(left)} is bigger, so they swap.` : left.value === right.value ? 'they are equal, so they stay as they are.' : 'they are already in order.'
        }`,
        variables: { end, i, swapped },
        active: ['i'],
        bars: snap({ compared: [i, i + 1], pointers: { i } }),
        counts: { ...counts },
      }))
      if (bigger) {
        const held = items[i]
        items[i] = items[i + 1]
        items[i + 1] = held
        counts.swaps += 1
        swapped = true
        record(() => ({
          line: L.swap,
          operation: 'swap',
          note: `Swap them: ${nameOf(items[i + 1])} moves right to position ${i + 1}, and ${nameOf(items[i])} moves left to position ${i}.`,
          variables: { end, i, swapped },
          bars: snap({ moved: [i, i + 1] }),
          counts: { ...counts },
        }))
      }
    }
    done.unshift(end)
    if (!swapped) {
      done.splice(0, done.length, ...upTo(items.length))
      record(() => ({
        line: L.stop,
        operation: 'stop early',
        note: `Pass ${pass} made no swaps, so every pair of neighbours is in order. The whole array is sorted: stop early.`,
        variables: { end, swapped },
        active: ['swapped'],
        bars: snap(),
        counts: { ...counts },
      }))
      return
    }
    if (end === 1) done.unshift(0)
    record(() => ({
      line: L.check,
      operation: 'pass ends',
      note:
        end === 1
          ? `Pass ${pass} is over. ${nameOf(items[1])} is in its final place, and so is ${nameOf(items[0])}, the only item left: the whole array is sorted.`
          : `Pass ${pass} is over, with a swap in it, so there may be more to do. ${nameOf(items[end])} has reached position ${end}, its final place.`,
      variables: { end, swapped },
      active: ['swapped'],
      bars: snap(),
      counts: { ...counts },
    }))
  }
}

function selection(items, record, counts) {
  const L = LINES.selection
  const done = []
  const snap = (extra = {}) => ({ name: 'items', items, done, ...extra })

  for (let i = 0; i < items.length - 1; i++) {
    let smallest = i
    record(() => ({
      line: L.round,
      operation: 'round begins',
      note: `Round ${i + 1}: find the smallest item in ${range(i, items.length - 1)}. Start by taking ${nameOf(items[i])}, at position ${i}, as the smallest so far.`,
      variables: { i, smallest },
      bars: snap({ active: [i], pointers: { i, smallest } }),
      counts: { ...counts },
    }))
    for (let j = i + 1; j < items.length; j++) {
      counts.comparisons += 1
      const was = smallest
      const smaller = items[j].value < items[was].value
      if (smaller) smallest = j
      record(() => ({
        line: smaller ? L.remember : L.compare,
        operation: 'compare',
        note: smaller
          ? `Compare ${nameOf(items[j])} with the smallest so far, ${nameOf(items[was])}: smaller, so remember position ${j} instead.`
          : `Compare ${nameOf(items[j])} with the smallest so far, ${nameOf(items[was])}: not smaller, so keep position ${was}.`,
        variables: { i, smallest, j },
        active: ['j'],
        bars: snap({ compared: [j, was], active: [smallest], pointers: { i, j, smallest } }),
        counts: { ...counts },
      }))
    }
    if (smallest !== i) {
      const held = items[i]
      items[i] = items[smallest]
      items[smallest] = held
      counts.swaps += 1
      done.push(i)
      record(() => ({
        line: L.swap,
        operation: 'swap',
        note: `Swap the smallest, ${nameOf(items[i])}, into position ${i}. ${nameOf(items[smallest])} goes to position ${smallest}, where the smallest was. Position ${i} is now final.`,
        variables: { i, smallest },
        bars: snap({ moved: [i, smallest] }),
        counts: { ...counts },
      }))
    } else {
      done.push(i)
      record(() => ({
        line: L.check,
        operation: 'no swap',
        note: `The smallest, ${nameOf(items[i])}, is already at position ${i}, so nothing needs to move. Position ${i} is now final.`,
        variables: { i, smallest },
        active: ['smallest'],
        bars: snap(),
        counts: { ...counts },
      }))
    }
  }
  if (items.length > 0) done.push(items.length - 1)
}

function insertion(items, record, counts) {
  const L = LINES.insertion
  const snap = (extra = {}) => ({ name: 'items', items, ...extra })

  for (let i = 1; i < items.length; i++) {
    const card = items[i]
    let j = i - 1
    record(() => ({
      line: L.take,
      operation: 'pick up',
      note: `Pick up ${nameOf(card)}, the item at position ${i}. ${i === 1 ? 'Position 0 on its own is already in order.' : `${cap(range(0, i - 1))} are already in order among themselves.`}`,
      variables: { i, card: card.value, j },
      bars: snap({ active: [i], boundary: i, held: { name: 'card', value: card } }),
      counts: { ...counts },
    }))
    for (;;) {
      if (j < 0) {
        record(() => ({
          line: L.compare,
          operation: 'front',
          note: `j is ${j}: the front of the array has been reached, so there is nothing left to compare ${nameOf(card)} with.`,
          variables: { i, card: card.value, j },
          active: ['j'],
          bars: snap({ boundary: i, held: { name: 'card', value: card } }),
          counts: { ...counts },
        }))
        break
      }
      counts.comparisons += 1
      const bigger = items[j].value > card.value
      record(() => ({
        line: L.compare,
        operation: 'compare',
        note: bigger
          ? `Is ${nameOf(items[j])} bigger than ${nameOf(card)}? Yes, so it has to make room by moving one place right.`
          : `Is ${nameOf(items[j])} bigger than ${nameOf(card)}? No, so ${nameOf(card)} belongs just after it. Stop looking.`,
        variables: { i, card: card.value, j },
        active: ['j'],
        bars: snap({ compared: [j], boundary: i, held: { name: 'card', value: card }, pointers: { j } }),
        counts: { ...counts },
      }))
      if (!bigger) break
      items[j + 1] = items[j]
      counts.writes += 1
      record(() => ({
        line: L.shift,
        operation: 'shift',
        note: `${nameOf(items[j])} moves one place right, to position ${j + 1}. Position ${j} still holds a copy until something is put over it.`,
        variables: { i, card: card.value, j },
        bars: snap({ moved: [j + 1], boundary: i, held: { name: 'card', value: card }, pointers: { j } }),
        counts: { ...counts },
      }))
      j = j - 1
    }
    items[j + 1] = card
    counts.writes += 1
    const place = j + 1
    record(() => ({
      line: L.place,
      operation: 'put down',
      note:
        place === i
          ? `Put ${nameOf(card)} back at position ${i}, where it was: nothing before it was bigger. ${cap(range(0, i))} are in order.`
          : `Put ${nameOf(card)} down at position ${place}, in the gap the moves made. ${cap(range(0, i))} are in order.`,
      variables: { i, card: card.value, j },
      bars: snap({ moved: [place], boundary: i + 1 }),
      counts: { ...counts },
    }))
  }
}

function merge(items, record, counts) {
  const L = LINES.merge
  const snap = (extra = {}) => ({ name: 'items', items, ...extra })

  function mergeSort(left, right) {
    if (right - left < 2) return
    const middle = Math.floor((left + right) / 2)
    record(() => ({
      line: L.split,
      operation: 'split',
      note: `Split ${range(left, right - 1)} in half: ${range(left, middle - 1)} and ${range(middle, right - 1)}. Each half is put in order first${
        middle - left === 1 && right - middle === 1 ? ', and a half of one item is in order already' : ''
      }.`,
      variables: { left, middle, right },
      bars: snap({ range: [left, right - 1], boundary: middle }),
      counts: { ...counts },
    }))
    mergeSort(left, middle)
    mergeSort(middle, right)
    combine(left, middle, right)
  }

  function combine(left, middle, right) {
    const merged = []
    let a = left
    let b = middle
    const length = right - left
    const view = (extra = {}) =>
      snap({ range: [left, right - 1], boundary: middle, helper: { name: 'merged', items: merged, length, offset: left, ...(extra.helper ?? {}) }, ...extra.bars })
    record(() => ({
      line: L.begin,
      operation: 'merge begins',
      note: `Both halves are in order: ${items.slice(left, middle).map(nameOf).join(', ')} and ${items.slice(middle, right).map(nameOf).join(', ')}. Merge them by taking the smaller front item, again and again.`,
      variables: { left, middle, right, a, b },
      bars: view({ bars: { pointers: { a, b } } }),
      counts: { ...counts },
    }))
    while (a < middle && b < right) {
      counts.comparisons += 1
      const fromLeft = items[a].value <= items[b].value
      const taken = fromLeft ? items[a] : items[b]
      const other = fromLeft ? items[b] : items[a]
      const pair = [a, b]
      merged.push(taken)
      counts.writes += 1
      if (fromLeft) a = a + 1
      else b = b + 1
      const equal = taken.value === other.value
      record(() => ({
        line: fromLeft ? L.takeLeft : L.takeRight,
        operation: 'compare and take',
        note: `Compare ${nameOf(items[pair[0]])} and ${nameOf(items[pair[1]])}: ${
          equal ? `equal, so the one from the left half, ${nameOf(taken)}, goes first.` : `${nameOf(taken)} is smaller, so it goes next.`
        } ${nameOf(other)} waits.`,
        variables: { left, middle, right, a, b },
        bars: view({ bars: { compared: pair, pointers: { a, b } }, helper: { moved: [merged.length - 1] } }),
        counts: { ...counts },
      }))
    }
    while (a < middle) {
      merged.push(items[a])
      counts.writes += 1
      a = a + 1
      record(() => ({
        line: L.restLeft,
        operation: 'take the rest',
        note: `The right half is used up, so ${nameOf(merged.at(-1))} from the left half goes next, without a comparison.`,
        variables: { left, middle, right, a, b },
        bars: view({ bars: { pointers: { a, b } }, helper: { moved: [merged.length - 1] } }),
        counts: { ...counts },
      }))
    }
    while (b < right) {
      merged.push(items[b])
      counts.writes += 1
      b = b + 1
      record(() => ({
        line: L.restRight,
        operation: 'take the rest',
        note: `The left half is used up, so ${nameOf(merged.at(-1))} from the right half goes next, without a comparison.`,
        variables: { left, middle, right, a, b },
        bars: view({ bars: { pointers: { a, b } }, helper: { moved: [merged.length - 1] } }),
        counts: { ...counts },
      }))
    }
    for (let k = 0; k < merged.length; k++) {
      items[left + k] = merged[k]
      counts.writes += 1
    }
    record(() => ({
      line: L.copy,
      operation: 'copy back',
      note: `Copy the ${merged.length} merged items back into ${range(left, right - 1)}, which are now in order: ${plural(merged.length, 'write')}.`,
      variables: { left, middle, right },
      bars: snap({ range: [left, right - 1], moved: between(left, right - 1) }),
      counts: { ...counts },
    }))
  }

  record(() => ({
    line: L.call,
    operation: 'call',
    note:
      items.length < 2
        ? `mergeSort is called on the whole array. ${items.length === 1 ? 'One item is' : 'No items are'} in order already, so there is nothing to do.`
        : `mergeSort is called on the whole array, ${range(0, items.length - 1)}. It calls itself on each half, and on each half of those, until every part has one item.`,
    variables: { left: 0, right: items.length },
    bars: snap(),
    counts: { ...counts },
  }))
  mergeSort(0, items.length)
}

function quick(items, record, counts) {
  const L = LINES.quick
  const done = []
  const snap = (extra = {}) => ({ name: 'items', items, done, ...extra })

  function quickSort(low, high) {
    if (low >= high) {
      if (low === high) {
        done.push(low)
        record(() => ({
          line: L.small,
          operation: 'one item',
          note: `${cap(range(low, high))} holds one item, ${nameOf(items[low])}, so it is already in its final place.`,
          variables: { low, high },
          bars: snap({ range: [low, high] }),
          counts: { ...counts },
        }))
      }
      return
    }
    const place = partition(low, high)
    quickSort(low, place - 1)
    quickSort(place + 1, high)
  }

  function partition(low, high) {
    const pivot = items[high]
    let boundary = low
    record(() => ({
      line: L.begin,
      operation: 'choose pivot',
      note: `Work on ${range(low, high)}. The pivot is the last item, ${nameOf(pivot)}. Items smaller than it will be gathered before the boundary, which starts at position ${low}.`,
      variables: { low, high, pivot: pivot.value, boundary },
      bars: snap({ range: [low, high], pivot: high, boundary }),
      counts: { ...counts },
    }))
    for (let i = low; i < high; i++) {
      counts.comparisons += 1
      const smaller = items[i].value < pivot.value
      record(() => ({
        line: L.compare,
        operation: 'compare',
        note: smaller
          ? `Is ${nameOf(items[i])} smaller than the pivot, ${nameOf(pivot)}? Yes, so it goes before the boundary.`
          : `Is ${nameOf(items[i])} smaller than the pivot, ${nameOf(pivot)}? No, so it stays where it is, after the boundary.`,
        variables: { low, high, pivot: pivot.value, boundary, i },
        active: ['i'],
        bars: snap({ range: [low, high], pivot: high, boundary, compared: [i], pointers: { i, boundary } }),
        counts: { ...counts },
      }))
      if (smaller) {
        const self = i === boundary
        const held = items[i]
        items[i] = items[boundary]
        items[boundary] = held
        counts.swaps += 1
        boundary = boundary + 1
        record(() => ({
          line: L.swap,
          operation: 'swap',
          note: self
            ? `${nameOf(items[i])} is already at the boundary, so it swaps with itself and nothing moves. The boundary moves on to position ${boundary}.`
            : `Swap ${nameOf(items[boundary - 1])} to the boundary, position ${boundary - 1}, and ${nameOf(items[i])} to position ${i}. The boundary moves on to position ${boundary}.`,
          variables: { low, high, pivot: pivot.value, boundary, i },
          active: ['boundary'],
          bars: snap({ range: [low, high], pivot: high, boundary, moved: self ? [i] : [boundary - 1, i], pointers: { i, boundary } }),
          counts: { ...counts },
        }))
      }
    }
    const held = items[high]
    items[high] = items[boundary]
    items[boundary] = held
    counts.swaps += 1
    done.push(boundary)
    const self = boundary === high
    record(() => ({
      line: L.place,
      operation: 'place pivot',
      note: `${
        self ? `The pivot, ${nameOf(items[boundary])}, is already at the boundary, position ${boundary}, so it swaps with itself.` : `Swap the pivot, ${nameOf(items[boundary])}, into the boundary, position ${boundary}.`
      } Everything before it is smaller and nothing after it is: the pivot is in its final place.`,
      variables: { low, high, pivot: pivot.value, boundary },
      bars: snap({ range: [low, high], pivot: boundary, moved: self ? [] : [high] }),
      counts: { ...counts },
    }))
    return boundary
  }

  record(() => ({
    line: L.call,
    operation: 'call',
    note:
      items.length < 2
        ? `quickSort is called on the whole array. ${items.length === 1 ? 'One item is' : 'No items are'} in order already, so there is nothing to do.`
        : `quickSort is called on the whole array, ${range(0, items.length - 1)}. It places one pivot, then calls itself on the part before it and the part after it.`,
    variables: { low: 0, high: items.length - 1 },
    bars: snap(),
    counts: { ...counts },
  }))
  quickSort(0, items.length - 1)
  if (items.length === 1) done.push(0)
}

function counting(items, record, counts, { largest }) {
  const L = LINES.counting
  const original = [...items]
  const result = new Array(items.length)
  const tally = new Array(largest + 1).fill(0)
  const snap = (extra = {}) => ({ name: 'items', items: original, helper: { name: 'result', items: [...result], length: items.length, ...(extra.helper ?? {}) }, ...extra.bars })
  const base = () => ({ largest })

  record(() => ({
    line: L.largest,
    operation: 'declare',
    note: `Every value is a whole number from 0 to ${largest}. Counting sort must know that range before it starts.`,
    variables: base(),
    bars: snap(),
    counts: { ...counts },
  }))
  record(() => ({
    line: L.counts,
    operation: 'declare',
    note: `Make one counter for each possible value, 0 to ${largest}: ${largest + 1} counters, all starting at 0.`,
    variables: { ...base(), counts: [...tally] },
    bars: snap(),
    counts: { ...counts },
  }))
  original.forEach((item, index) => {
    tally[item.value] += 1
    counts.writes += 1
    const now = tally[item.value]
    record(() => ({
      line: L.count,
      operation: 'count',
      note: `Read ${nameOf(item)} and add 1 to counts[${item.value}], which is now ${now}: one write to a counter. No item is compared with another.`,
      variables: { ...base(), counts: [...tally] },
      bars: snap({ bars: { active: [index] } }),
      counts: { ...counts },
    }))
  })
  const starts = new Array(largest + 1).fill(0)
  record(() => ({
    line: L.starts,
    operation: 'declare',
    note: 'Now work out where each value’s block of places starts. The 0s, if there are any, start at position 0.',
    variables: { ...base(), counts: [...tally], starts: [...starts] },
    bars: snap(),
    counts: { ...counts },
  }))
  for (let value = 1; value <= largest; value++) {
    starts[value] = starts[value - 1] + tally[value - 1]
    counts.writes += 1
    record(() => ({
      line: L.block,
      operation: 'add up',
      note: `The ${value}s start at position ${starts[value]}: just after the ${plural(tally[value - 1], 'item')} with value ${value - 1}, which start at ${starts[value - 1]}.`,
      variables: { ...base(), counts: [...tally], starts: [...starts], value },
      active: ['value'],
      bars: snap(),
      counts: { ...counts },
    }))
  }
  record(() => ({
    line: L.result,
    operation: 'declare',
    note: `An empty result array with ${plural(items.length, 'place')}. Each item will go straight to its place in it.`,
    variables: { ...base(), starts: [...starts] },
    bars: snap(),
    counts: { ...counts },
  }))
  original.forEach((item, index) => {
    const place = starts[item.value]
    result[place] = item
    starts[item.value] += 1
    counts.writes += 2
    record(() => ({
      line: L.place,
      operation: 'place',
      note: `Put ${nameOf(item)} into position ${place}, the next free place in the block for ${item.value}, and move that block’s next free place on to ${place + 1}: two writes.`,
      variables: { ...base(), starts: [...starts] },
      bars: snap({ bars: { active: [index] }, helper: { moved: [place] } }),
      counts: { ...counts },
    }))
  })
  items.splice(0, items.length, ...result)
}

/**
 * Heap sort: first turn the array into a heap with the largest value on top
 * (sifting each parent down, from the last parent to the first), then again
 * and again swap the top, the largest left, to the end of the heap part and
 * sift the new top down in the smaller heap. Each step also records the heap,
 * so the tree and the array can be drawn together.
 */
function heap(items, record, counts) {
  const L = LINES.heap
  const done = []
  let size = items.length
  const heapOf = (extra = {}) => ({ name: 'items', kind: 'max', items: items.map((item) => item.value), size, done: [...done], ...extra })
  const snap = (extra = {}) => ({ name: 'items', items, done: [...done], range: size > 0 ? [0, size - 1] : undefined, ...extra })

  function siftDown(start, phase) {
    let i = start
    for (;;) {
      const left = 2 * i + 1
      const right = 2 * i + 2
      let largest = i
      const looked = []
      if (left < size) {
        counts.comparisons += 1
        looked.push(left)
        if (items[left].value > items[largest].value) largest = left
      }
      if (right < size) {
        counts.comparisons += 1
        looked.push(right)
        if (items[right].value > items[largest].value) largest = right
      }
      const at = i
      const biggest = largest
      if (looked.length === 0) {
        record(() => ({
          line: L.stop,
          operation: 'no children',
          note: `${nameOf(items[at])} at position ${at} has no children in the heap part: it can go no lower.`,
          variables: { i: at, size },
          bars: snap({ active: [at] }),
          heap: heapOf({ active: [at] }),
          counts: { ...counts },
        }))
        return
      }
      record(() => ({
        line: biggest === at ? L.stop : L.compare,
        operation: 'compare',
        note:
          biggest === at
            ? `Compare ${nameOf(items[at])} with its ${looked.length === 1 ? 'child' : 'children'}, ${looked.map((index) => nameOf(items[index])).join(' and ')}: none is bigger, so ${nameOf(items[at])} stays. The heap rule holds ${phase}.`
            : `Compare ${nameOf(items[at])} with its ${looked.length === 1 ? 'child' : 'children'}, ${looked.map((index) => nameOf(items[index])).join(' and ')}: the biggest is ${nameOf(items[biggest])}, at position ${biggest}.`,
        variables: { i: at, size, largest: biggest },
        bars: snap({ compared: [at, ...looked], pointers: { i: at } }),
        heap: heapOf({ compared: looked, active: [at] }),
        counts: { ...counts },
      }))
      if (biggest === at) return
      const held = items[at]
      items[at] = items[biggest]
      items[biggest] = held
      counts.swaps += 1
      record(() => ({
        line: L.swap,
        operation: 'swap',
        note: `Swap: ${nameOf(items[at])} moves up to position ${at}, and ${nameOf(items[biggest])} moves down to ${biggest}. Keep sifting it down from there.`,
        variables: { i: biggest, size },
        bars: snap({ moved: [at, biggest] }),
        heap: heapOf({ changed: [at, biggest] }),
        counts: { ...counts },
      }))
      i = biggest
    }
  }

  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    const at = i
    record(() => ({
      line: L.build,
      operation: 'build heap',
      note: `Building the heap: sift ${nameOf(items[at])}, at position ${at}, down until it is bigger than its children. Positions after ${Math.floor(items.length / 2) - 1} have no children, so they need nothing.`,
      variables: { i: at, size },
      bars: snap({ active: [at] }),
      heap: heapOf({ active: [at] }),
      counts: { ...counts },
    }))
    siftDown(i, 'from here down')
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    counts.swaps += 1
    done.unshift(end)
    size = end
    const top = items[end]
    record(() => ({
      line: L.swapEnd,
      operation: 'swap',
      note: `The top, ${nameOf(top)}, is the largest left. Swap it to position ${end}, its final place: the heap part shrinks to positions 0 to ${end - 1}.`,
      variables: { end, size },
      bars: snap({ moved: [0, end] }),
      heap: heapOf({ changed: [0], done: [...done] }),
      counts: { ...counts },
    }))
    siftDown(0, 'again')
  }
  if (items.length > 0) done.unshift(0)
  size = 0
}

const RUNNERS = { bubble, selection, insertion, merge, quick, counting, heap }

/**
 * Runs a sort for real on a copy of the numbers. Returns { items, values,
 * counts }: the items afterwards with their tags, their values, and how many
 * comparisons, swaps and writes it took. `record` receives a function
 * describing each step; leave it out to only count.
 */
export function runSort(id, numbers, { record = silent, largest = COUNTING_LARGEST } = {}) {
  const items = tagged(numbers)
  const counts = { comparisons: 0, swaps: 0, writes: 0 }
  RUNNERS[id](items, record, counts, { largest })
  return { items, values: items.map((item) => item.value), counts }
}

/** Runs a sort for real and records every step, for the visualizer shell. */
export function sortTrace(id, numbers, { largest = COUNTING_LARGEST } = {}) {
  const L = LINES[id]
  const recorder = createRecorder({ code: sortCode(id, numbers, { largest }) })
  const start = tagged(numbers)
  const label = sortById(id).label

  recorder.step({
    line: L.start,
    operation: 'declare',
    note:
      numbers.length === 0
        ? 'The array is empty, so it is already in order.'
        : `An array of ${plural(numbers.length, 'item')}, to be put in order, smallest first, by ${label.toLowerCase()}.${
            equalOrder(start).duplicates ? ' Equal values are labelled a, b and so on, in the order they start in.' : ''
          }`,
    variables: {},
    bars: id === 'counting' ? { name: 'items', items: start, helper: { name: 'result', items: [], length: numbers.length } } : { name: 'items', items: start },
    ...(id === 'heap' ? { heap: { name: 'items', kind: 'max', items: start.map((item) => item.value) } } : {}),
    counts: { comparisons: 0, swaps: 0, writes: 0 },
  })

  const outcome = runSort(id, numbers, { largest, record: (describe) => recorder.step(describe()) })
  const printed = [formatValue(outcome.values)]
  const finalBars =
    id === 'counting'
      ? { name: 'items', items: start, helper: { name: 'result', items: outcome.items, length: numbers.length } }
      : { name: 'items', items: outcome.items, done: upTo(numbers.length) }

  recorder.step({
    line: L.print,
    operation: 'print',
    note: `Every item is in order. Print the ${id === 'counting' ? 'result' : 'array'}: ${formatValue(outcome.values)}.`,
    variables: {},
    bars: finalBars,
    ...(id === 'heap' ? { heap: { name: 'items', kind: 'max', items: outcome.values, size: 0, done: upTo(numbers.length) } } : {}),
    counts: outcome.counts,
    printed,
  })

  const work = countsInWords(outcome.counts)
  return {
    ...recorder.finish(
      { answer: outcome.values, text: `The array is now ${formatValue(outcome.values)}: ${work}.${equalOrderText(outcome.items)}` },
      { counted: `${work[0].toUpperCase()}${work.slice(1)}, each counted at the moment the code did it.` },
    ),
    outcome,
  }
}
