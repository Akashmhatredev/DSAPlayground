// The k largest values, from the lesson on priority queues: keep a min-heap of
// the k largest seen so far. Its top is the smallest of them, the one to beat;
// a bigger value replaces the top and sifts down. The heap never holds more
// than k values, however many go past.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { insertCode, plural, siftDown, siftDownCode, siftUp } from '../heapOps'
import { createRecorder } from '../trace'

const NUMBERS = { name: 'numbers', label: 'The numbers', kind: 'number-list', min: 0, max: 99, minItems: 0, maxItems: 8, hint: 'From 0 to 8 whole numbers from 0 to 99, separated by commas.' }
const K = { name: 'k', label: 'How many of the largest, k', kind: 'number', min: 1, max: 8, hint: 'A whole number from 1 to 8.' }

function trace({ numbers, k }) {
  const code = `function topK(numbers, k) {
  const heap = []
  for (const number of numbers) {
    if (heap.length < k) {
      insert(heap, number)
    } else if (number > heap[0]) {
      heap[0] = number
      siftDown(heap, 0)
    }
  }
  return heap
}

const largest = topK([${formatField(NUMBERS, numbers)}], ${k})
console.log(largest.sort((a, b) => b - a).join(' '))

// Helpers: a min-heap's insert and sift down.
${insertCode('min')}
${siftDownCode('min')}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const heap = []
  const counts = { compared: 0, swapped: 0 }
  const printed = []
  const step = (line, operation, note, extra = {}) => recorder.step({ line, operation, note, variables: { k }, array: { name: 'numbers', items: numbers, ...extra.array }, heap: { name: 'heap', kind: 'min', items: heap, ...extra.heap }, printed: [...printed] })

  step(at('const largest = topK('), 'call', `Find the ${k} largest of ${plural(numbers.length, 'number')}. The heap keeps the smallest of the ones kept on top: the one any newcomer has to beat.`)
  numbers.forEach((number, index) => {
    if (heap.length < k) {
      heap.push(number)
      siftUp(heap, heap.length - 1, 'min', counts)
      step(at('insert(heap, number)'), 'insert', `The heap has room: fewer than ${k} values. Insert ${number}; it sifts up to its place. The smallest kept is now ${heap[0]}.`, { array: { active: [index], pointers: { number: index } }, heap: { changed: [heap.indexOf(number)] } })
      return
    }
    counts.compared += 1
    if (number > heap[0]) {
      const beaten = heap[0]
      heap[0] = number
      siftDown(heap, 0, 'min', counts)
      step(at('siftDown(heap, 0)', at('heap[0] = number')), 'replace', `${number} is bigger than ${beaten}, the smallest kept, so ${beaten} is dropped: ${number} takes the top and sifts down. The smallest kept is now ${heap[0]}.`, { array: { changed: [index], pointers: { number: index } }, heap: { found: [heap.indexOf(number)] } })
    } else {
      step(at('} else if (number > heap[0])'), 'skip', `${number} is not bigger than ${heap[0]}, the smallest of the ${k} kept, so it cannot be one of the ${k} largest. Skip it with one comparison.`, { array: { compared: [index], pointers: { number: index } }, heap: { compared: [0] } })
    }
  })
  step(at('return heap'), 'return', `Every number has been seen. The heap holds the ${plural(heap.length, 'largest value')}.`)
  const answer = [...heap].sort((a, b) => b - a)
  printed.push(answer.join(' '))
  step(at('console.log(largest.sort('), 'print', answer.length ? `Put them in order, largest first, and print them: ${answer.join(' ')}.` : 'There were no numbers, so the line printed is blank.')

  return recorder.finish(
    { answer, text: answer.length ? `The ${plural(answer.length, 'largest number')}, largest first: ${answer.join(', ')}. The heap never held more than ${k}.` : 'There were no numbers, so there is nothing to keep.' },
    { counted: `${plural(counts.compared, 'comparison')} and ${plural(counts.swapped, 'swap')}, with at most ${k} values in the heap.` },
  )
}

export default {
  id: 'top-k',
  title: 'The k largest: a small heap of the best so far',
  views: ['array', 'heap', 'variables'],
  inputs: [NUMBERS, K],
  presets: [
    { label: 'The example', input: { numbers: [5, 12, 3, 8, 20, 7, 15, 1], k: 3 } },
    { label: 'No numbers', input: { numbers: [], k: 2 } },
    { label: 'Getting bigger', input: { numbers: [1, 2, 3, 4, 5, 6, 7, 8], k: 3 } },
    { label: 'k bigger than the list', input: { numbers: [4, 9, 2], k: 5 } },
    { label: 'Only the largest', input: { numbers: [5, 12, 3, 8, 20, 7, 15, 1], k: 1 } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(3, 8) }, () => randomInteger(0, 99)), k: randomInteger(1, 4) }),
  complexity: {
    time: 'Each of the n numbers costs at most one comparison and one sift through a heap of k values: O(n log k), less than sorting everything when k is small.',
    space: 'The heap holds at most k values, however many numbers go past.',
  },
  trace,
}
