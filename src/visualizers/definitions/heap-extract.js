// Taking the top of a heap, from the lesson on inserting and extracting: the
// top is the answer; the last value moves to the top, and sifts down, swapping
// with its smaller (or bigger) child until the heap rule holds again.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { KINDS, KIND_FIELD, extractCode, insertCode, list, makeHeap, makeHeapCode, plural, siftDown, siftDownCode } from '../heapOps'
import { createRecorder } from '../trace'

const VALUES = { name: 'values', label: 'The values in the heap', kind: 'number-list', min: 0, max: 99, minItems: 0, maxItems: 8, hint: 'From 0 to 8 whole numbers from 0 to 99, separated by commas. makeHeap puts them in heap order first.' }
const TIMES = { name: 'times', label: 'How many times to take the top', kind: 'number', min: 1, max: 8, hint: 'A whole number from 1 to 8.' }

function trace({ values, kind, times }) {
  const code = `${extractCode()}
${siftDownCode(kind)}
const heap = makeHeap(${list(values)})
${Array.from({ length: times }, () => 'console.log(extractTop(heap))').join('\n')}

// Helpers: build a heap by inserting each value.
${makeHeapCode}
${insertCode(kind)}`
  const at = lineFinder(code)
  const sift = at('function siftDown(')
  const lines = { compare: at('if (best === i)', sift), stop: at('return', sift), swap: at('heap[best] = held', sift) }
  const recorder = createRecorder({ code })
  const heap = makeHeap(values, kind)
  const counts = { compared: 0, swapped: 0 }
  const printed = []
  const taken = []
  const first = at('console.log(extractTop(heap))')
  const step = (line, operation, note, extra = {}) => recorder.step({ line, operation, note, heap: { name: 'heap', kind, items: heap, ...extra }, printed: [...printed] })

  step(at('const heap = makeHeap'), 'build', heap.length ? `makeHeap inserts each value in turn. The ${KINDS[kind].top}, ${heap[0]}, is on top.` : 'makeHeap gives back an empty heap.')
  for (let round = 0; round < times; round++) {
    if (heap.length === 0) {
      printed.push('empty')
      step(first + round, 'empty', `extractTop: the heap is empty, so there is no top to take. It hands back 'empty', which is printed.`)
      continue
    }
    const top = heap[0]
    step(at('const top = heap[0]'), 'take', `extractTop: the top, ${top}, is the ${KINDS[kind].top} value. Keep it to hand back.`, { found: [0] })
    const last = heap.pop()
    if (heap.length > 0) {
      heap[0] = last
      step(at('heap[0] = last'), 'move last', `Take the last value, ${last}, off the end and put it on top. The tree keeps its shape, but ${last} is probably in the wrong place: sift it down.`, { changed: [0] })
      siftDown(heap, 0, kind, counts, (key, operation, note, drawing) => step(lines[key], operation, note, drawing))
    } else {
      step(at('if (heap.length > 0)'), 'last one', `That was the only value: the heap is now empty.`)
    }
    taken.push(top)
    printed.push(String(top))
    step(first + round, 'print', `Print ${top}. ${plural(heap.length, 'value')} left in the heap.`)
  }

  return recorder.finish(
    { answer: [...printed], text: `Taken from the top, in order: ${printed.join(', ')}. ${taken.length > 1 ? `Each was the ${KINDS[kind].top} left at the time. ` : ''}${plural(counts.compared, 'comparison')} and ${plural(counts.swapped, 'swap')} to sift down.` },
    { counted: `${plural(counts.compared, 'comparison')} and ${plural(counts.swapped, 'swap')}.` },
  )
}

export default {
  id: 'heap-extract',
  title: 'Taking the top of a heap: down from the top',
  views: ['heap'],
  inputs: [VALUES, KIND_FIELD, TIMES],
  presets: [
    { label: 'The example', input: { values: [7, 3, 9, 1, 5, 8], kind: 'min', times: 3 } },
    { label: 'An empty heap', input: { values: [], kind: 'min', times: 1 } },
    { label: 'Take them all', input: { values: [7, 3, 9, 1, 5, 8], kind: 'min', times: 6 } },
    { label: 'Largest on top', input: { values: [7, 3, 9, 1, 5, 8], kind: 'max', times: 2 } },
    { label: 'More than there are', input: { values: [4, 2], kind: 'min', times: 3 } },
  ],
  random: () => {
    const values = Array.from({ length: randomInteger(2, 8) }, () => randomInteger(0, 99))
    return { values, kind: Math.random() < 0.5 ? 'min' : 'max', times: randomInteger(1, values.length) }
  },
  complexity: {
    time: 'Taking the top is one step; sifting the new top down is at most one swap per level, about log₂ n: O(log n) each time.',
    space: 'The array itself. Sifting needs only a few positions to remember.',
  },
  trace,
}
