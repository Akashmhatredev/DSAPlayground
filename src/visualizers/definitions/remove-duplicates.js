// Removing repeats from sorted numbers in place, from the lesson on two
// pointers moving the same way: a read pointer that looks at every number,
// and a write pointer that marks where the next new number goes. Or the slow
// way: deleting each repeat, which shifts everything after it.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { createRecorder, formatValue } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The sorted numbers',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 10,
  increasing: 'Repeats can only be found side by side when the numbers are sorted.',
  repeats: true,
  hint: 'From 0 to 10 whole numbers from 0 to 99, smallest first, repeats allowed, separated by commas.',
}
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'pointers', label: 'A read pointer and a write pointer' },
    { value: 'shift', label: 'Delete each repeat, shifting the rest' },
  ],
  hint: 'Both leave each number once; count the values each one copies.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

export function pointersWay(given) {
  const numbers = [...given]
  let writes = 0
  if (numbers.length === 0) return { numbers, count: 0, work: 0 }
  let write = 1
  for (let read = 1; read < numbers.length; read++) {
    if (numbers[read] !== numbers[write - 1]) {
      numbers[write] = numbers[read]
      writes += 1
      write++
    }
  }
  return { numbers, count: write, work: writes }
}

export function shiftWay(given) {
  const numbers = [...given]
  let moves = 0
  let i = 1
  while (i < numbers.length) {
    if (numbers[i] === numbers[i - 1]) {
      for (let k = i; k < numbers.length - 1; k++) {
        numbers[k] = numbers[k + 1]
        moves += 1
      }
      numbers.pop()
    } else i++
  }
  return { numbers, count: numbers.length, work: moves }
}

function trace({ numbers: given, method }) {
  const list = `[${formatField(NUMBERS, given)}]`
  const code =
    method === 'pointers'
      ? `function removeDuplicates(numbers) {
  if (numbers.length === 0) {
    return 0
  }
  let write = 1
  for (let read = 1; read < numbers.length; read++) {
    if (numbers[read] !== numbers[write - 1]) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return write
}

const numbers = ${list}
const count = removeDuplicates(numbers)
console.log(numbers.slice(0, count))
`
      : `function removeDuplicates(numbers) {
  let i = 1
  while (i < numbers.length) {
    if (numbers[i] === numbers[i - 1]) {
      for (let k = i; k < numbers.length - 1; k++) {
        numbers[k] = numbers[k + 1]
      }
      numbers.pop()
    } else {
      i++
    }
  }
  return numbers.length
}

const numbers = ${list}
const count = removeDuplicates(numbers)
console.log(numbers.slice(0, count))
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const numbers = [...given]
  const kept = (count) => Array.from({ length: count }, (unused, index) => index)
  // Labels only for positions that exist: write can reach just past the end once every number is new.
  const inRange = (pointers) => Object.fromEntries(Object.entries(pointers).filter(([, index]) => index < numbers.length))
  recorder.step({ line: at('const count = removeDuplicates(numbers)'), operation: 'call', note: `Remove the repeats from ${plural(numbers.length, 'number')}, changing the array where it is.`, array: { name: 'numbers', items: numbers } })

  let count
  let work = 0
  if (method === 'pointers') {
    if (numbers.length === 0) {
      recorder.step({ line: at('return 0'), operation: 'empty', note: 'The array is empty: there are no numbers to keep. Give back 0.', array: { name: 'numbers', items: numbers } })
      count = 0
    } else {
      let write = 1
      recorder.step({ line: at('let write = 1'), operation: 'start', note: `The first number, ${numbers[0]}, is always kept. write marks position 1, where the next new number will go.`, variables: { write }, array: { name: 'numbers', items: numbers, done: [0], pointers: inRange({ write }) } })
      for (let read = 1; read < numbers.length; read++) {
        const fresh = numbers[read] !== numbers[write - 1]
        recorder.step({
          line: at('if (numbers[read] !== numbers[write - 1])'),
          operation: 'compare',
          note: `read is at ${numbers[read]}. The last number kept is ${numbers[write - 1]}. ${fresh ? 'They differ: a new number.' : 'They are the same: a repeat, so skip it.'}`,
          variables: { read, write },
          array: { name: 'numbers', items: numbers, compared: [read, write - 1], done: kept(write), pointers: inRange({ read, write }) },
        })
        if (fresh) {
          numbers[write] = numbers[read]
          work += 1
          recorder.step({ line: at('numbers[write] = numbers[read]'), operation: 'write', note: `Copy ${numbers[read]} to position ${write}, and move write on to ${write + 1}. ${plural(work, 'value')} copied so far.`, variables: { read, write }, array: { name: 'numbers', items: numbers, changed: [write], done: kept(write), pointers: inRange({ read, write }) } })
          write++
        }
      }
      count = write
      recorder.step({ line: at('return write'), operation: 'return', note: `read has passed every number. The first ${plural(write, 'position')}, up to write, hold each number once. Whatever is after them is left over.`, variables: { write }, array: { name: 'numbers', items: numbers, done: kept(write), discarded: numbers.map((unused, index) => index).filter((index) => index >= write) } })
    }
  } else {
    let i = 1
    while (i < numbers.length) {
      const repeat = numbers[i] === numbers[i - 1]
      recorder.step({ line: at('if (numbers[i] === numbers[i - 1])'), operation: 'compare', note: `Is ${numbers[i]} at position ${i} the same as ${numbers[i - 1]} before it? ${repeat ? 'Yes: delete it.' : 'No: keep it and move on.'}`, variables: { i }, array: { name: 'numbers', items: numbers, compared: [i - 1, i], pointers: inRange({ i }) } })
      if (repeat) {
        for (let k = i; k < numbers.length - 1; k++) {
          numbers[k] = numbers[k + 1]
          work += 1
          recorder.step({ line: at('numbers[k] = numbers[k + 1]'), operation: 'shift', note: `Shift ${numbers[k]} from position ${k + 1} to ${k}. ${plural(work, 'value')} moved so far.`, variables: { i, k }, array: { name: 'numbers', items: numbers, changed: [k], moves: [{ from: k + 1, to: k }], pointers: inRange({ i, k }) } })
        }
        numbers.pop()
        recorder.step({ line: at('numbers.pop()'), operation: 'trim', note: `Give up the last place: the array is ${plural(numbers.length, 'number')} long now.`, variables: { i }, array: { name: 'numbers', items: numbers, pointers: i < numbers.length ? { i } : {} } })
      } else i++
    }
    count = numbers.length
    recorder.step({ line: at('return numbers.length'), operation: 'return', note: `No repeats are left. Give back the length, ${count}.`, array: { name: 'numbers', items: numbers, done: kept(count) } })
  }
  const kept_ = numbers.slice(0, count)
  const printed = [formatValue(kept_)]
  recorder.step({ line: at('console.log(numbers.slice(0, count))'), operation: 'print', note: `Print the first ${plural(count, 'number')}: ${printed[0]}.`, array: { name: 'numbers', items: numbers, done: kept(count) }, printed })

  const other = method === 'pointers' ? shiftWay(given) : pointersWay(given)
  const mine = method === 'pointers' ? `${plural(work, 'value')} copied` : `${plural(work, 'value')} shifted`
  const theirs = method === 'pointers' ? `${plural(other.work, 'value')} shifted by deleting each repeat` : `${plural(other.work, 'value')} copied with two pointers`
  return recorder.finish(
    { answer: kept_, text: `${kept_.length ? `Each number once: ${kept_.join(', ')}` : 'Nothing to keep: the array was empty'}. This way: ${mine}. The other way: ${theirs}.` },
    { counted: `This way: ${mine}. The other way: ${theirs}.` },
  )
}

export default {
  id: 'remove-duplicates',
  title: 'Removing repeats in place: a read pointer and a write pointer',
  views: ['array', 'variables'],
  inputs: [NUMBERS, METHOD],
  presets: [
    { label: 'The example', input: { numbers: [1, 1, 2, 3, 3, 3, 4], method: 'pointers' } },
    { label: 'The example, deleting', input: { numbers: [1, 1, 2, 3, 3, 3, 4], method: 'shift' } },
    { label: 'An empty array', input: { numbers: [], method: 'pointers' } },
    { label: 'No repeats', input: { numbers: [2, 4, 6, 8], method: 'pointers' } },
    { label: 'All the same', input: { numbers: [5, 5, 5, 5, 5, 5], method: 'shift' } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(2, 10) }, () => randomInteger(0, 6)).sort((a, b) => a - b), method: Math.random() < 0.6 ? 'pointers' : 'shift' }),
  complexity: {
    time: 'Two pointers: one pass, each number read once and copied at most once. Deleting each repeat shifts everything after it, up to about n × n ÷ 2 moves.',
    space: 'Both change the array where it is, with a couple of positions to remember.',
  },
  trace,
}
