// Turning any array into a heap where it is, from the lesson on building a
// heap: sift down each value that has children, from the last of them back to
// the top. Most values are near the bottom and sift only a little, so this
// takes about n steps, fewer than inserting the values one at a time.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { KINDS, KIND_FIELD, plural, siftDown, siftDownCode } from '../heapOps'
import { createRecorder } from '../trace'

const ITEMS = { name: 'items', label: 'The array', kind: 'number-list', min: 0, max: 99, minItems: 0, maxItems: 8, hint: 'From 0 to 8 whole numbers from 0 to 99, separated by commas.' }

function trace({ items: given, kind }) {
  const code = `function buildHeap(heap) {
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    siftDown(heap, i)
  }
}

${siftDownCode(kind)}
const heap = [${formatField(ITEMS, given)}]
buildHeap(heap)
console.log(heap.join(' '))
`
  const at = lineFinder(code)
  const sift = at('function siftDown(')
  const lines = { compare: at('if (best === i)', sift), stop: at('return', sift), swap: at('heap[best] = held', sift) }
  const recorder = createRecorder({ code })
  const heap = [...given]
  const counts = { compared: 0, swapped: 0 }
  const printed = []
  const step = (line, operation, note, extra = {}) => recorder.step({ line, operation, note, heap: { name: 'heap', kind, items: heap, ...extra }, printed: [...printed] })

  const lastParent = Math.floor(heap.length / 2) - 1
  step(at('const heap = ['), 'declare', heap.length < 2 ? `An array of ${plural(heap.length, 'value')}: already a heap, as there is no pair to put in order.` : `An array in no particular order. Positions ${lastParent + 1} to ${heap.length - 1} have no children, so each is already a little heap of its own. Start at position ${lastParent}, the last one with children.`)
  for (let i = lastParent; i >= 0; i--) {
    step(at('siftDown(heap, i)'), 'sift', `Sift ${heap[i]}, at position ${i}, down. Everything below it is already a heap, so once it settles, the subtree from position ${i} is a heap too.`, { active: [i], pointers: { i } })
    siftDown(heap, i, kind, counts, (key, operation, note, drawing) => step(lines[key], operation, note, drawing))
  }
  printed.push(heap.join(' '))
  step(at("console.log(heap.join(' '))"), 'print', heap.length ? `Print the heap: ${heap.join(' ')}. The ${KINDS[kind].top}, ${heap[0]}, is on top.` : 'Print the heap: it is empty, so the line is blank.')

  // Count what inserting one at a time would cost on the same values, for comparison.
  const byInserting = { compared: 0, swapped: 0 }
  {
    const other = []
    for (const value of given) {
      other.push(value)
      let index = other.length - 1
      while (index > 0) {
        const parent = Math.floor((index - 1) / 2)
        byInserting.compared += 1
        if (!KINDS[kind].above(other[index], other[parent])) break
        ;[other[index], other[parent]] = [other[parent], other[index]]
        byInserting.swapped += 1
        index = parent
      }
    }
  }
  return recorder.finish(
    { answer: [...heap], text: heap.length ? `The heap is ${heap.join(', ')}, built where it was with ${plural(counts.swapped, 'swap')} and ${plural(counts.compared, 'comparison')}. Inserting the same values one at a time took ${plural(byInserting.swapped, 'swap')} and ${plural(byInserting.compared, 'comparison')}.` : 'The array was empty, so the heap is empty.' },
    { counted: `${plural(counts.compared, 'comparison')} and ${plural(counts.swapped, 'swap')}.` },
  )
}

export default {
  id: 'build-heap',
  title: 'Building a heap where it is: sifting down from the last parent',
  views: ['heap'],
  inputs: [ITEMS, KIND_FIELD],
  presets: [
    { label: 'The example', input: { items: [9, 4, 7, 1, 8, 2, 6], kind: 'min' } },
    { label: 'An empty array', input: { items: [], kind: 'min' } },
    { label: 'Already a heap', input: { items: [1, 2, 3, 4, 5, 6, 7], kind: 'min' } },
    { label: 'The worst order', input: { items: [8, 7, 6, 5, 4, 3, 2, 1], kind: 'min' } },
    { label: 'Largest on top', input: { items: [9, 4, 7, 1, 8, 2, 6], kind: 'max' } },
  ],
  random: () => ({ items: Array.from({ length: randomInteger(2, 8) }, () => randomInteger(0, 99)), kind: Math.random() < 0.5 ? 'min' : 'max' }),
  complexity: {
    time: 'Half the values have no children and need nothing; a quarter sift at most one level, an eighth at most two. In all, fewer than n swaps and 2n comparisons: O(n).',
    space: 'It works inside the array, with a couple of positions to remember.',
  },
  trace,
}
