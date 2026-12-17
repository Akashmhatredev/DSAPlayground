// Heap sort, from the lesson on it: build a heap with the largest value on
// top, then again and again swap the top to the end of the heap part and sift
// the new top down. Written once in ../sorts.js, which counts its comparisons
// and swaps; drawn as a tree and an array together.
import { arrange } from '../arrangements'
import { randomInteger } from '../inputs'
import { DUPLICATES, SORTED, arrangementPresets, numbersField } from '../sortDefinition'
import { sortTrace } from '../sorts'

const FIELD = numbersField()

export default {
  id: 'heap-sort',
  title: 'Heap sort: the largest to the end, again and again',
  views: ['heap', 'variables'],
  inputs: [FIELD],
  presets: [{ label: 'The example', input: { numbers: [40, 70, 20, 90, 10, 60] } }, ...arrangementPresets({ sorted: SORTED, duplicates: DUPLICATES })],
  random: () => ({ numbers: arrange('random', randomInteger(3, 8), { min: 1, max: 99 }) }),
  arrange: { field: 'numbers', minSize: 2, maxSize: 8 },
  complexity: {
    time: 'Building the heap takes about n steps. Each of the n − 1 swaps to the end is followed by a sift down of at most log₂ n levels: O(n log n) in every case.',
    space: 'It works inside the array, with a few positions to remember.',
  },
  trace: ({ numbers }) => {
    const { outcome, ...trace } = sortTrace('heap', numbers, { largest: 99 })
    return trace
  },
}
