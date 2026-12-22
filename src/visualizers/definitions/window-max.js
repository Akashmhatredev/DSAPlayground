// The sliding window maximum, from the lesson on monotonic queues: slide a
// window of k numbers along and give the largest in each. A queue of
// positions keeps their numbers falling from the front to the back: a new
// number first pops every number at the back that is not bigger (they can
// never be the largest again), and the front is dropped once it has left the
// window. The largest in the window is then always at the front.
import { count, listInWords } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = { name: 'numbers', label: 'The numbers', kind: 'number-list', min: 0, max: 20, minItems: 1, maxItems: 8, hint: 'From 1 to 8 whole numbers from 0 to 20, separated by commas.' }
const SIZE = { name: 'k', label: 'Numbers in the window, k', kind: 'number', min: 1, max: 4, hint: 'A whole number from 1 to 4. A k bigger than the number of numbers leaves no window at all.' }

function trace({ numbers, k }) {
  const call = `const result = windowMax([${numbers.join(', ')}], ${k})`
  const code = `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] <= i - k) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
    }
  }
  return result
}

${call}
console.log('[' + result.join(', ') + ']')`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const n = numbers.length
  const result = []
  const queue = []
  const printed = []
  let pops = 0
  let drops = 0
  const step = (line, operation, note, variables, { i = null, compared = null, removed = null, pushed = false, front = false } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { k, result, ...variables },
      array: {
        name: 'numbers',
        items: numbers,
        active: i === null ? [] : [i],
        compared: compared === null ? [] : [compared],
        done: front && queue.length ? [queue[0]] : [],
        pointers: i === null ? {} : { i },
        window: i === null ? null : { from: Math.max(0, i - k + 1), to: i, label: i >= k - 1 ? 'window' : 'filling' },
      },
      queue: { name: 'queue', items: queue, bothEnds: true, changed: pushed ? [queue.length - 1] : [], found: front && queue.length ? [0] : [], removed },
      printed: [...printed],
    })

  step(
    at(call),
    'call',
    k > n ? `A window of ${k}, but there are only ${count(n, 'number')}: no window fits, so the result will be empty.` : `Slide a window of ${k} along ${count(n, 'number')}, and find the largest in each window.`,
    {},
  )
  for (let i = 0; i < n; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      const back = queue.pop()
      pops += 1
      step(
        at('queue.pop()'),
        'pop back',
        `${numbers[i]} at position ${i} is at least as big as ${numbers[back]}, at position ${back} at the back of the queue. ${numbers[back]} can never be the largest while ${numbers[i]} is in the window: pop it.`,
        { i },
        { i, compared: back, removed: { value: back, name: 'popped from the back', from: 'back' } },
      )
    }
    const back = queue.length > 0 ? queue[queue.length - 1] : null
    queue.push(i)
    const why = back === null ? 'The queue is empty.' : `${numbers[back]} at position ${back}, at the back, is bigger than ${numbers[i]}, so it stays.`
    const first = i === 0 ? ' From the front to the back, the numbers at the positions in the queue always fall: this is a monotonic queue.' : ''
    step(at('queue.push(i)'), 'push', `${why} Push position ${i} at the back.${first}`, { i }, { i, pushed: true })
    if (queue[0] <= i - k) {
      const old = queue.shift()
      drops += 1
      step(
        at('queue.shift()'),
        'drop front',
        `Position ${old}, at the front, is no longer in the window ${i - k + 1} to ${i}: drop it from the front.`,
        { i },
        { i, removed: { value: old, name: 'dropped from the front', from: 'front' } },
      )
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
      step(
        at('result.push(numbers[queue[0]])'),
        'largest',
        `The window ${i - k + 1} to ${i} is full. Its largest is at the front of the queue: position ${queue[0]}, holding ${numbers[queue[0]]}. Add ${numbers[queue[0]]} to the result.`,
        { i },
        { i, front: true },
      )
    }
  }
  step(at('return result'), 'return', k > n ? 'The loop never reached a full window: give back an empty result.' : `Every window has been seen: give back ${listInWords(result.map(String))}.`, {})
  printed.push(`[${result.join(', ')}]`)
  step(at("console.log('[' + result.join(', ') + ']')"), 'print', `Print the result: [${result.join(', ')}].`, {})

  return recorder.finish(
    {
      answer: [...result],
      text: k > n ? `There is no window: k is ${k}, but there are only ${count(n, 'number')}.` : `The largest in each window of ${k}: ${listInWords(result.map(String))}.`,
    },
    { counted: `${count(n, 'position')} pushed, ${pops} popped from the back and ${drops} dropped from the front: each position joins and leaves the queue at most once.` },
  )
}

export default {
  id: 'window-max',
  title: 'The largest in each window, with a monotonic queue',
  views: ['array', 'queue', 'variables'],
  inputs: [NUMBERS, SIZE],
  presets: [
    { label: 'The example', input: { numbers: [1, 3, 0, 2, 5, 3, 6, 7], k: 3 } },
    { label: 'Falling numbers', input: { numbers: [9, 7, 5, 3, 1], k: 2 } },
    { label: 'k longer than the list', input: { numbers: [4, 2], k: 3 } },
    { label: 'A window of one', input: { numbers: [3, 1, 4], k: 1 } },
    { label: 'Equal numbers', input: { numbers: [5, 5, 5, 5], k: 2 } },
    { label: 'Rising numbers', input: { numbers: [1, 2, 3, 4, 5, 6], k: 4 } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(1, 8) }, () => randomInteger(0, 20)), k: randomInteger(1, 4) }),
  complexity: {
    time: 'Each position joins the queue once and leaves it at most once, from the back or the front. Dropping the front with shift moves the rest along, up to about n × k moves on falling numbers; with a front position instead, the work grows in step with the number of numbers, whatever k is.',
    space: 'The result holds one number for each window, and the queue at most k positions.',
  },
  trace,
}
