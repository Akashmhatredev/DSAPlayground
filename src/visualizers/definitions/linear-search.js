// Linear search: looking at every position in turn until the value turns up.
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The array',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 99, separated by commas. Any order.',
}
const TARGET = { name: 'target', label: 'The value to find', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

const code = (list, target) => `const items = [${list}]
const target = ${target}

function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
  return -1
}

console.log(linearSearch(items, target))
`

const name = 'items'
const upTo = (count) => Array.from({ length: count }, (unused, index) => index)
const looks = (count) => `${count} ${count === 1 ? 'look' : 'looks'}`

function trace({ numbers, target }) {
  const recorder = createRecorder({ code: code(formatField(NUMBERS, numbers), target) })
  const variables = { target }

  recorder.step({ line: 1, operation: 'declare', note: `An array of ${numbers.length === 1 ? '1 item' : `${numbers.length} items`}, in no particular order.`, variables: {}, array: { name, items: numbers } })
  recorder.step({ line: 2, operation: 'declare', note: `The value to find is ${target}.`, variables, array: { name, items: numbers } })
  recorder.step({ line: 13, operation: 'call', note: 'Call linearSearch. It starts at position 0 and works along.', variables, array: { name, items: numbers } })

  let found = -1
  let count = 0
  for (let i = 0; i < numbers.length; i++) {
    count += 1
    if (numbers[i] === target) {
      found = i
      recorder.step({
        line: 6,
        operation: 'compare',
        note: `Look at position ${i}: it holds ${numbers[i]}, which is the value wanted.`,
        variables: { target, i },
        active: ['i'],
        array: { name, items: numbers, changed: [i], discarded: upTo(i), pointers: { i } },
      })
      recorder.step({
        line: 7,
        operation: 'return',
        note: `Return ${i}, the position where ${target} was found. The rest of the array is never looked at.`,
        variables: { target, i },
        active: ['i'],
        array: { name, items: numbers, changed: [i], discarded: upTo(i), pointers: { i } },
      })
      break
    }
    recorder.step({
      line: 6,
      operation: 'compare',
      note: `Look at position ${i}: it holds ${numbers[i]}, not ${target}. Move on.`,
      variables: { target, i },
      active: ['i'],
      array: { name, items: numbers, compared: [i], discarded: upTo(i), pointers: { i } },
    })
  }

  if (found === -1) {
    recorder.step({
      line: 10,
      operation: 'return',
      note: `Every position has been looked at and none holds ${target}. Return -1, which means “not found”.`,
      variables: { target },
      array: { name, items: numbers, discarded: upTo(numbers.length) },
    })
  }

  const printed = [String(found)]
  recorder.step({ line: 13, operation: 'print', note: `Print what linearSearch returned: ${found}.`, variables, array: { name, items: numbers, ...(found === -1 ? { discarded: upTo(numbers.length) } : { changed: [found], discarded: upTo(found) }) }, printed })

  return recorder.finish(
    {
      answer: found,
      text:
        found === -1
          ? `The value ${target} is not in the array, so the answer is -1. Finding that out took ${looks(count)}: every position.`
          : `The value ${target} is at position ${found}, so the answer is ${found}. It took ${looks(count)} to find it.`,
    },
    { counted: `${looks(count)}, one comparison each: ${found === -1 ? 'every position, because the value is not there' : `positions 0 to ${found}`}.` },
  )
}

export default {
  id: 'linear-search',
  title: 'Linear search: one position at a time',
  views: ['array', 'variables'],
  inputs: [NUMBERS, TARGET],
  presets: [
    { label: 'The example', input: { numbers: [4, 9, 2, 7], target: 2 } },
    { label: 'Found first', input: { numbers: [4, 9, 2, 7], target: 4 } },
    { label: 'Found last', input: { numbers: [4, 9, 2, 7], target: 7 } },
    { label: 'Not there', input: { numbers: [4, 9, 2, 7], target: 5 } },
    { label: 'Two of them', input: { numbers: [3, 8, 5, 8, 1], target: 8 } },
  ],
  random: () => {
    const numbers = Array.from({ length: randomInteger(3, 8) }, () => randomInteger(0, 99))
    return { numbers, target: randomInteger(0, 2) === 0 ? randomInteger(0, 99) : numbers[randomInteger(0, numbers.length - 1)] }
  },
  complexity: {
    time: 'Up to one look for each item: twice as many items can mean twice as many looks. A value near the front is found quickly.',
    space: 'Only the counter, however many items there are.',
  },
  trace,
}
