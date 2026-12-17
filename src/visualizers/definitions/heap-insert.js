// Building a heap one insert at a time, from the first lesson on heaps: each
// new value goes at the end of the array, the bottom of the tree, and swaps
// with its parent for as long as it belongs above it (sifting up).
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { KINDS, KIND_FIELD, insertCode, plural, siftUp } from '../heapOps'
import { createRecorder } from '../trace'

const VALUES = { name: 'values', label: 'The values, inserted in this order', kind: 'number-list', min: 0, max: 99, minItems: 0, maxItems: 8, hint: 'From 0 to 8 whole numbers from 0 to 99, separated by commas.' }

function trace({ values, kind }) {
  const code = `${insertCode(kind)}
const heap = []
${values.map((value) => `insert(heap, ${value})`).join('\n')}
console.log(heap.join(' '))
`
  const at = lineFinder(code)
  const lines = { compare: at(`if (heap[parent] ${KINDS[kind].sign} heap[i])`), stop: at('return'), swap: at('heap[parent] = held'), top: at('while (i > 0)') }
  const recorder = createRecorder({ code })
  const heap = []
  const counts = { compared: 0, swapped: 0 }
  const printed = []
  const step = (line, operation, note, extra = {}) => recorder.step({ line, operation, note, heap: { name: 'heap', kind, items: heap, ...extra }, printed: [...printed] })

  step(at('const heap = []'), 'declare', `An empty array: the heap. It will keep the ${KINDS[kind].top} value at position 0, the top.`)
  values.forEach((value) => {
    heap.push(value)
    step(at('heap.push(value)'), 'insert', `insert(heap, ${value}): put ${value} at the end, position ${heap.length - 1}, the next free place at the bottom of the tree.`, { changed: [heap.length - 1] })
    siftUp(heap, heap.length - 1, kind, counts, (key, operation, note, drawing) => step(lines[key], operation, note, drawing))
  })
  printed.push(heap.join(' '))
  step(at("console.log(heap.join(' '))"), 'print', heap.length ? `Print the array: ${heap.join(' ')}. The ${KINDS[kind].top}, ${heap[0]}, is on top.` : 'Print the array: it is empty, so the line is blank.')

  return recorder.finish(
    { answer: [...heap], text: heap.length ? `The heap holds ${heap.join(', ')}, with ${heap[0]} on top: ${plural(counts.compared, 'comparison')} and ${plural(counts.swapped, 'swap')} for ${plural(values.length, 'insert')}.` : 'No values went in, so the heap is empty.' },
    { counted: `${plural(counts.compared, 'comparison')} and ${plural(counts.swapped, 'swap')}.` },
  )
}

export default {
  id: 'heap-insert',
  title: 'Inserting into a heap: up from the bottom',
  views: ['heap'],
  inputs: [VALUES, KIND_FIELD],
  presets: [
    { label: 'The example', input: { values: [7, 3, 9, 1, 5], kind: 'min' } },
    { label: 'Nothing', input: { values: [], kind: 'min' } },
    { label: 'The same, largest on top', input: { values: [7, 3, 9, 1, 5], kind: 'max' } },
    { label: 'Getting smaller', input: { values: [8, 7, 6, 5, 4, 3, 2, 1], kind: 'min' } },
    { label: 'Getting bigger', input: { values: [1, 2, 3, 4, 5, 6, 7, 8], kind: 'min' } },
  ],
  random: () => ({ values: Array.from({ length: randomInteger(2, 8) }, () => randomInteger(0, 99)), kind: Math.random() < 0.5 ? 'min' : 'max' }),
  complexity: {
    time: 'A new value climbs at most one level per swap, and a heap of n values has about log₂ n levels: each insert is O(log n).',
    space: 'The array itself, one place per value. Inserting needs only a position to remember.',
  },
  trace,
}
