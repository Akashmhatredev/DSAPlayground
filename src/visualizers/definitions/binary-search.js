// Binary search: halving the part of a sorted array the value could be in.
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The sorted array',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 15,
  increasing: 'Binary search only works on a sorted array.',
  hint: 'From 1 to 15 whole numbers from 0 to 99, in order, smallest first, each once.',
}
const TARGET = { name: 'target', label: 'The value to find', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

const code = (list, target) => `const items = [${list}]
const target = ${target}

function binarySearch(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) {
      return middle
    } else if (items[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}

console.log(binarySearch(items, target))
`

const name = 'items'
const looks = (count) => `${count} ${count === 1 ? 'look' : 'looks'}`
const positions = (first, last) => (first === last ? `position ${first}` : `positions ${first} to ${last}`)
/** The positions outside the search range: ruled out. */
const outside = (length, low, high) => Array.from({ length }, (unused, index) => index).filter((index) => index < low || index > high)
/** The pointers that point at real positions: low and high can step past either end. */
const marks = (length, pointers) => Object.fromEntries(Object.entries(pointers).filter(([, index]) => index >= 0 && index < length))

/** How many looks a linear search from the front takes for the same value, counted by doing it. */
function linearLooks(numbers, target) {
  let count = 0
  for (const number of numbers) {
    count += 1
    if (number === target) break
  }
  return count
}

function trace({ numbers, target }) {
  const recorder = createRecorder({ code: code(formatField(NUMBERS, numbers), target) })
  const n = numbers.length
  const array = (extra) => ({ name, items: numbers, ...extra })

  recorder.step({ line: 1, operation: 'declare', note: `A sorted array of ${n === 1 ? '1 item' : `${n} items`}: every item is bigger than the one before.`, variables: {}, array: array() })
  recorder.step({ line: 2, operation: 'declare', note: `The value to find is ${target}.`, variables: { target }, array: array() })

  let low = 0
  let high = n - 1
  recorder.step({
    line: 6,
    operation: 'declare',
    note: `The search range starts as the whole array: low is 0 and high is ${high}. ${target} can only be somewhere from low to high.`,
    variables: { target, low, high },
    array: array({ pointers: { low, high } }),
  })

  let count = 0
  let found = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    count += 1
    const value = numbers[middle]
    recorder.step({
      line: 8,
      operation: 'middle',
      note: `The search range is ${positions(low, high)}. Its middle is position ${middle}, (${low} + ${high}) ÷ 2 rounded down. Look at it: ${value}.`,
      variables: { target, low, high, middle },
      active: ['middle'],
      array: array({ compared: [middle], discarded: outside(n, low, high), pointers: { low, middle, high } }),
    })
    if (value === target) {
      found = middle
      recorder.step({
        line: 10,
        operation: 'found',
        note: `${value} is the value wanted. Return ${middle}.`,
        variables: { target, low, high, middle },
        active: ['middle'],
        array: array({ changed: [middle], discarded: outside(n, middle, middle), pointers: { middle } }),
      })
      break
    }
    if (value < target) {
      const ruled = positions(low, middle)
      low = middle + 1
      recorder.step({
        line: 12,
        operation: 'go right',
        note: `${value} is smaller than ${target}. The array is sorted, so everything before it is smaller too: rule out ${ruled}. low moves to ${low}.`,
        variables: { target, low, high, middle },
        active: ['low'],
        array: array({ discarded: outside(n, low, high), pointers: marks(n, { low, high }) }),
      })
    } else {
      const ruled = positions(middle, high)
      high = middle - 1
      recorder.step({
        line: 14,
        operation: 'go left',
        note: `${value} is bigger than ${target}. The array is sorted, so everything after it is bigger too: rule out ${ruled}. high moves to ${high}.`,
        variables: { target, low, high, middle },
        active: ['high'],
        array: array({ discarded: outside(n, low, high), pointers: marks(n, { low, high }) }),
      })
    }
  }

  if (found === -1) {
    recorder.step({
      line: 17,
      operation: 'return',
      note: `low (${low}) is now past high (${high}): the search range is empty, so ${target} is not in the array. Return -1.`,
      variables: { target, low, high },
      array: array({ discarded: outside(n, 0, -1) }),
    })
  }

  const printed = [String(found)]
  recorder.step({
    line: 20,
    operation: 'print',
    note: `Print what binarySearch returned: ${found}.`,
    variables: { target },
    array: array(found === -1 ? { discarded: outside(n, 0, -1) } : { changed: [found], discarded: outside(n, found, found) }),
    printed,
  })

  const linear = linearLooks(numbers, target)
  return recorder.finish(
    {
      answer: found,
      text:
        found === -1
          ? `The value ${target} is not in the array, so the answer is -1. Binary search showed that in ${looks(count)}; a linear search would have needed ${looks(linear)}.`
          : `The value ${target} is at position ${found}, so the answer is ${found}. Binary search took ${looks(count)}; a linear search from the front would have taken ${looks(linear)}.`,
    },
    { counted: `${looks(count)}, each at the middle of what was left. A linear search, run on the same array, takes ${looks(linear)}.` },
  )
}

/** A sorted array of different numbers, for "Surprise me". */
function sortedNumbers(length) {
  const chosen = new Set()
  while (chosen.size < length) chosen.add(randomInteger(0, 99))
  return [...chosen].sort((a, b) => a - b)
}

export default {
  id: 'binary-search',
  title: 'Binary search: halving the search range',
  views: ['array', 'variables'],
  inputs: [NUMBERS, TARGET],
  presets: [
    { label: 'The example', input: { numbers: [3, 8, 12, 19, 27, 33, 41, 56], target: 33 } },
    { label: 'Found at once', input: { numbers: [3, 8, 12, 19, 27, 33, 41, 56], target: 19 } },
    { label: 'Not there', input: { numbers: [3, 8, 12, 19, 27, 33, 41, 56], target: 20 } },
    { label: 'Fifteen items', input: { numbers: [2, 5, 9, 14, 20, 27, 35, 44, 50, 58, 63, 71, 80, 88, 97], target: 80 } },
    { label: 'One item', input: { numbers: [42], target: 42 } },
  ],
  random: () => {
    const numbers = sortedNumbers(randomInteger(4, 15))
    return { numbers, target: randomInteger(0, 3) === 0 ? randomInteger(0, 99) : numbers[randomInteger(0, numbers.length - 1)] }
  },
  complexity: {
    time: 'Every look halves the search range, so doubling the array adds only one look: 15 items take at most 4.',
    space: 'Three variables, low, high and middle, however many items there are.',
  },
  trace,
}
