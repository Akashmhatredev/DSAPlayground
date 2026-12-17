// Three variants of binary search on sorted numbers that may repeat, from the
// lesson on binary search patterns: the first position of a value, the last
// position, and the insertion point (where the value would go to keep the
// numbers sorted). Each keeps halving the search range, but does not stop at
// the first match.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The sorted numbers',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 15,
  increasing: 'Binary search only works on sorted numbers.',
  repeats: true,
  hint: 'From 0 to 15 whole numbers from 0 to 99, smallest first, repeats allowed, separated by commas.',
}
const TARGET = { name: 'target', label: 'The value to look for', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }
const VARIANT = {
  name: 'variant',
  label: 'The question',
  kind: 'choice',
  options: [
    { value: 'first', label: 'Where does it first appear?' },
    { value: 'last', label: 'Where does it last appear?' },
    { value: 'insert', label: 'Where would it go? (insertion point)' },
  ],
  hint: 'The first and last positions are -1 when the value is not there.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

const CODE = {
  first: `function firstPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  let answer = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      answer = middle
      high = middle - 1
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}
`,
  last: `function lastPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  let answer = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      answer = middle
      low = middle + 1
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}
`,
  insert: `function insertionPoint(numbers, target) {
  let low = 0
  let high = numbers.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}
`,
}
const NAME = { first: 'firstPosition', last: 'lastPosition', insert: 'insertionPoint' }

function trace({ numbers, target, variant }) {
  const call = `console.log(${NAME[variant]}([${formatField(NUMBERS, numbers)}], ${target}))`
  const code = `${CODE[variant]}\n${call}\n`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const all = numbers.map((unused, index) => index)
  let looks = 0
  const step = (line, operation, note, { low, high, middle = null, answer, ...array }) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { low, high, ...(middle === null ? {} : { middle }), ...(answer === undefined ? {} : { answer }) },
      array: {
        name: 'numbers',
        items: numbers,
        discarded: all.filter((index) => index < low || index > (variant === 'insert' ? high - 1 : high)),
        // Only positions that exist get a label, except that the insertion point may be just past the end, drawn as a ghost.
        pointers: Object.fromEntries(
          Object.entries({ low, high, ...(middle === null ? {} : { middle }) }).filter(([, index]) => (index >= 0 && index < numbers.length) || (variant === 'insert' && index === numbers.length)),
        ),
        outside: variant === 'insert' && (low === numbers.length || high === numbers.length) ? numbers.length : null,
        ...array,
      },
    })

  let low = 0
  let high = variant === 'insert' ? numbers.length : numbers.length - 1
  let answer = variant === 'insert' ? undefined : -1
  recorder.step({ line: at(call), operation: 'call', note: variant === 'insert' ? `Where would ${target} go, to keep the numbers sorted?` : `Where does ${target} ${variant} appear?`, array: { name: 'numbers', items: numbers } })
  step(at('let high ='), 'start', variant === 'insert' ? `The answer is somewhere from position 0 to position ${numbers.length}, just past the end. low and high mark that range.` : numbers.length ? `The search range is all of it: low is 0 and high is ${high}. answer starts at -1, meaning not found yet.` : 'The array is empty: low is 0 and high is -1, so the range is empty already.', { low, high, answer })
  while (variant === 'insert' ? low < high : low <= high) {
    const middle = Math.floor((low + high) / 2)
    looks += 1
    const value = numbers[middle]
    step(at('const middle ='), 'middle', `The middle of positions ${low} to ${variant === 'insert' ? high - 1 : high} is ${middle}, holding ${value}. Look ${looks}.`, { low, high, middle, answer, active: [middle] })
    if (variant === 'insert') {
      if (value < target) {
        low = middle + 1
        step(at('low = middle + 1'), 'go right', `${value} is less than ${target}, so ${target} goes after position ${middle}: low moves to ${low}.`, { low, high, compared: [middle] })
      } else {
        high = middle
        step(at('high = middle', at('} else {')), 'go left', `${value} is not less than ${target}, so ${target} could go at ${middle} or before: high moves to ${high}.`, { low, high, compared: [middle] })
      }
      continue
    }
    if (value === target) {
      answer = middle
      if (variant === 'first') {
        high = middle - 1
        step(at('high = middle - 1'), 'found', `${value} is ${target}. Remember position ${middle}, but an earlier copy could exist: keep looking to the left, high moves to ${high}.`, { low, high, answer, changed: [middle] })
      } else {
        low = middle + 1
        step(at('low = middle + 1'), 'found', `${value} is ${target}. Remember position ${middle}, but a later copy could exist: keep looking to the right, low moves to ${low}.`, { low, high, answer, changed: [middle] })
      }
    } else if (value < target) {
      low = middle + 1
      step(at('low = middle + 1', at('} else if (numbers[middle] < target)')), 'go right', `${value} is less than ${target}: everything up to position ${middle} is too small. low moves to ${low}.`, { low, high, answer, compared: [middle] })
    } else {
      high = middle - 1
      step(at('high = middle - 1', at('} else {')), 'go left', `${value} is more than ${target}: everything from position ${middle} on is too big. high moves to ${high}.`, { low, high, answer, compared: [middle] })
    }
  }
  const result = variant === 'insert' ? low : answer
  step(at(variant === 'insert' ? 'return low' : 'return answer'), 'return', variant === 'insert' ? `low and high have met at ${low}: ${target} would go at position ${low}.` : answer === -1 ? `The range is empty and ${target} was never seen: give back -1.` : `The range is empty. The ${variant} position seen was ${answer}: give it back.`, { low, high, answer, ...(result >= 0 && result < numbers.length ? { changed: [result] } : {}) })
  recorder.step({ line: at(call), operation: 'print', note: `Print the answer, ${result}.`, array: { name: 'numbers', items: numbers, ...(result >= 0 && result < numbers.length ? { done: [result] } : {}) }, printed: [String(result)] })

  const what = variant === 'insert' ? `The insertion point of ${target} is ${result}` : result === -1 ? `Not there: ${target} does not appear, so the answer is -1` : `The ${variant} position of ${target} is ${result}`
  return recorder.finish({ answer: result, text: `${what}. ${plural(looks, 'look')} at a middle value, for ${plural(numbers.length, 'number')}.` }, { counted: `${plural(looks, 'look')} at a middle value.` })
}

export default {
  id: 'binary-search-variants',
  title: 'Binary search that keeps going: first, last and insertion point',
  views: ['array', 'variables'],
  inputs: [NUMBERS, TARGET, VARIANT],
  presets: [
    { label: 'The example', input: { numbers: [1, 3, 3, 3, 5, 8, 9], target: 3, variant: 'first' } },
    { label: 'The last 3', input: { numbers: [1, 3, 3, 3, 5, 8, 9], target: 3, variant: 'last' } },
    { label: 'Where 4 would go', input: { numbers: [1, 3, 3, 3, 5, 8, 9], target: 4, variant: 'insert' } },
    { label: 'An empty array', input: { numbers: [], target: 7, variant: 'first' } },
    { label: 'Past the end', input: { numbers: [2, 4, 6], target: 9, variant: 'insert' } },
    { label: 'Not there', input: { numbers: [2, 4, 4, 6], target: 5, variant: 'last' } },
  ],
  random: () => {
    const numbers = Array.from({ length: randomInteger(0, 15) }, () => randomInteger(0, 12)).sort((a, b) => a - b)
    return { numbers, target: randomInteger(0, 13), variant: ['first', 'last', 'insert'][randomInteger(0, 2)] }
  },
  complexity: {
    time: 'Each look halves the range, so about log₂ n looks, even with many copies of the value: the search does not stop at the first match, but it never slows to one step at a time.',
    space: 'Three or four positions, whatever the length.',
  },
  trace,
}
