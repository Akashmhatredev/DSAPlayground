// Heaps kept in an array, written once as real code: insert (sift up), take
// the top (sift down), build a heap from any array, and check the heap rule.
// A min-heap keeps the smallest value on top, a max-heap the largest. The
// value at position i has its children at 2i + 1 and 2i + 2, and its parent
// at Math.floor((i - 1) / 2).
//
// Each operation counts what it does as it goes:
//   compared  two values compared
//   swapped   two values exchanging places
// and can describe its steps, which gives traces for the heap visualizers
// and the heap lab.
import { createRecorder } from './trace'

const silent = () => {}
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`
export const list = (values) => `[${values.join(', ')}]`

/** How a kind of heap compares: `above(a, b)` is true when a belongs above b. */
export const KINDS = Object.freeze({
  min: { label: 'Min-heap: the smallest on top', sign: '<=', strict: '<', word: 'smaller', top: 'smallest', above: (a, b) => a < b },
  max: { label: 'Max-heap: the largest on top', sign: '>=', strict: '>', word: 'bigger', top: 'largest', above: (a, b) => a > b },
})

export const KIND_FIELD = {
  name: 'kind',
  label: 'Which value goes on top',
  kind: 'choice',
  options: Object.entries(KINDS).map(([value, kind]) => ({ value, label: kind.label })),
  hint: 'A min-heap always has its smallest value on top; a max-heap its largest.',
}

// ------------------------------------------------------------ the code

export const insertCode = (kind) => `function insert(heap, value) {
  heap.push(value)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent] ${KINDS[kind].sign} heap[i]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}
`

// The heap lab names it moveDown: it is opened in the first heap lesson, two
// lessons before "sift down" is taught.
export const siftDownCode = (kind, name = 'siftDown') => `function ${name}(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let best = i
    if (left < heap.length && heap[left] ${KINDS[kind].strict} heap[best]) {
      best = left
    }
    if (right < heap.length && heap[right] ${KINDS[kind].strict} heap[best]) {
      best = right
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}
`

export const extractCode = (name = 'siftDown') => `function extractTop(heap) {
  if (heap.length === 0) {
    return 'empty'
  }
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    ${name}(heap, 0)
  }
  return top
}
`

export const makeHeapCode = `function makeHeap(values) {
  const heap = []
  for (const value of values) {
    insert(heap, value)
  }
  return heap
}
`

// ------------------------------------------------------------ the operations

/**
 * Sifts the value at `i` up. `record(line, operation, note, drawing)` is
 * called for each step, where line is a key: 'compare', 'stop' or 'swap'.
 */
export function siftUp(heap, i, kind, counts, record = silent) {
  const { above, word } = KINDS[kind]
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    counts.compared += 1
    if (!above(heap[i], heap[parent])) {
      record('stop', 'compare', `Compare ${heap[i]} with its parent, ${heap[parent]}, at position ${parent}: ${heap[i]} is not ${word}, so it stays. The heap rule holds again.`, { compared: [i, parent], pointers: { i, parent } })
      return
    }
    record('compare', 'compare', `Compare ${heap[i]} with its parent, ${heap[parent]}, at position ${parent} = ⌊(${i} − 1) ÷ 2⌋: ${heap[i]} is ${word}, so they swap.`, { compared: [i, parent], pointers: { i, parent } })
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    counts.swapped += 1
    record('swap', 'swap', `Swap: ${heap[parent]} moves up to position ${parent}, ${heap[i]} down to ${i}.`, { changed: [i, parent], pointers: { i: parent } })
    i = parent
  }
  record('top', 'top', `${heap[0]} has reached the top, position 0: there is no parent left to compare with.`, { changed: [0] })
}

/** Sifts the value at `i` down, within the first `size` positions. */
export function siftDown(heap, i, kind, counts, record = silent, size = heap.length) {
  const { above, top } = KINDS[kind]
  for (;;) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let best = i
    const looked = []
    if (left < size) {
      counts.compared += 1
      looked.push(left)
      if (above(heap[left], heap[best])) best = left
    }
    if (right < size) {
      counts.compared += 1
      looked.push(right)
      if (above(heap[right], heap[best])) best = right
    }
    if (looked.length === 0) {
      record('stop', 'no children', `${heap[i]} at position ${i} has no children: it can go no lower.`, { active: [i], pointers: { i } })
      return
    }
    const children = looked.map((index) => `${heap[index]} at ${index}`).join(' and ')
    if (best === i) {
      record('stop', 'compare', `Compare ${heap[i]} with its ${looked.length === 1 ? 'child' : 'children'}, ${children}: it is already the ${top} of them, so it stays. The heap rule holds.`, { compared: looked, active: [i], pointers: { i } })
      return
    }
    record('compare', 'compare', `Compare ${heap[i]} with its ${looked.length === 1 ? 'child' : 'children'}, ${children} (positions 2 × ${i} + 1${looked.length > 1 ? ` and 2 × ${i} + 2` : ''}): the ${top} is ${heap[best]}.`, { compared: looked, active: [i], pointers: { i } })
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    counts.swapped += 1
    record('swap', 'swap', `Swap: ${heap[i]} moves up to position ${i}, ${heap[best]} down to ${best}. Keep going from there.`, { changed: [i, best], pointers: { i: best } })
    i = best
  }
}

/** A heap made by inserting each value in turn, as makeHeap does. */
export function makeHeap(values, kind) {
  const heap = []
  const counts = { compared: 0, swapped: 0 }
  for (const value of values) {
    heap.push(value)
    siftUp(heap, heap.length - 1, kind, counts)
  }
  return heap
}

/** True when every value is above, or equal to, none of its parent's: the heap rule. */
export function isHeap(values, kind) {
  return values.every((value, index) => index === 0 || !KINDS[kind].above(value, values[Math.floor((index - 1) / 2)]))
}

/** The snapshot of a heap for recorder.step. */
export const heapSnapshot = (items, kind, extra = {}) => ({ name: 'heap', kind, items: [...items], ...extra })

/** A trace recorder for heap programs whose lines are found by text. */
export function heapRecorder(code) {
  return createRecorder({ code })
}

/**
 * A trace of one command on a heap kept as it is: 'insert' (with a value),
 * 'extract' or 'peek'. The heap is written into the code as it stands, so
 * the run starts from it. Returns { trace, heap, counts, printed }.
 */
export function heapCommandTrace(start, kind, command, value) {
  const line = command === 'insert' ? `insert(heap, ${value})` : command === 'extract' ? 'console.log(extractTop(heap))' : 'console.log(peek(heap))'
  const functions = command === 'insert' ? insertCode(kind) : command === 'extract' ? `${extractCode('moveDown')}\n${siftDownCode(kind, 'moveDown')}` : `function peek(heap) {\n  if (heap.length === 0) {\n    return 'empty'\n  }\n  return heap[0]\n}\n`
  const code = `${functions}\nconst heap = ${list(start)}\n${line}\nconsole.log(heap.join(' '))\n`
  const lines = code.split('\n')
  const at = (text, from = 1) => lines.findIndex((entry, index) => index >= from - 1 && entry.includes(text)) + 1
  const recorder = createRecorder({ code })
  const heap = [...start]
  const counts = { compared: 0, swapped: 0 }
  const printed = []
  const step = (lineNumber, operation, note, extra = {}) => recorder.step({ line: lineNumber, operation, note, heap: heapSnapshot(heap, kind, extra), printed: [...printed] })
  const top = KINDS[kind].top
  step(at('const heap ='), 'declare', heap.length ? `The heap as you left it, with the ${top}, ${heap[0]}, on top.` : 'The heap is empty.')
  if (command === 'insert') {
    heap.push(value)
    step(at('heap.push(value)'), 'insert', `Put ${value} at the end, position ${heap.length - 1}.`, { changed: [heap.length - 1] })
    const keys = { compare: at(`if (heap[parent] ${KINDS[kind].sign} heap[i])`), stop: at('return'), swap: at('heap[parent] = held'), top: at('while (i > 0)') }
    siftUp(heap, heap.length - 1, kind, counts, (key, operation, note, drawing) => step(keys[key], operation, note, drawing))
  } else if (heap.length === 0) {
    printed.push('empty')
    step(at(line), 'empty', `The heap is empty, so there is nothing to ${command === 'peek' ? 'read' : 'take'}. Print empty.`)
  } else if (command === 'peek') {
    printed.push(String(heap[0]))
    step(at('return heap[0]'), 'peek', `The ${top} is always at position 0: read ${heap[0]} without changing anything.`, { found: [0] })
  } else {
    const first = heap[0]
    step(at('const top = heap[0]'), 'take', `Take the top, ${first}.`, { found: [0] })
    const last = heap.pop()
    if (heap.length > 0) {
      heap[0] = last
      step(at('heap[0] = last'), 'move last', `Put the last value, ${last}, on top, then swap it down until the heap property holds again.`, { changed: [0] })
      const sift = at('function moveDown(')
      const keys = { compare: at('if (best === i)', sift), stop: at('return', sift), swap: at('heap[best] = held', sift) }
      siftDown(heap, 0, kind, counts, (key, operation, note, drawing) => step(keys[key], operation, note, drawing))
    }
    printed.push(String(first))
    step(at(line), 'print', `Print ${first}.`)
  }
  printed.push(heap.join(' '))
  step(at("console.log(heap.join(' '))"), 'print', heap.length ? `Print the heap: ${heap.join(' ')}.` : 'Print the heap: it is empty.')
  return {
    trace: recorder.finish({ answer: [...heap], text: heap.length ? `The heap now holds ${heap.join(', ')}, with ${heap[0]} on top.` : 'The heap is now empty.' }),
    heap,
    counts,
    printed,
  }
}
