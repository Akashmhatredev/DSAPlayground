// Binary search in a sorted array that has been turned round at one point,
// such as 6 8 9 1 3 4, from the lesson on binary search patterns. One half of
// any range is still in order, and checking whether the target lies in that
// half decides which half to keep.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The sorted numbers, before turning',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 15,
  increasing: 'The array must be sorted before it is turned.',
  hint: 'From 1 to 15 different whole numbers from 0 to 99, smallest first, separated by commas.',
}
const TURN = { name: 'turn', label: 'Turn it by', kind: 'number', min: 0, max: 14, hint: 'A whole number from 0 to 14: how many numbers move from the front to the back.' }
const TARGET = { name: 'target', label: 'The value to look for', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

/** The sorted numbers turned round: the first `turn` of them (counted round) move to the back. */
export function turned(numbers, turn) {
  const by = turn % numbers.length
  return [...numbers.slice(by), ...numbers.slice(0, by)]
}

function trace({ numbers: sorted, turn, target }) {
  const numbers = turned(sorted, turn)
  const call = `console.log(search([${numbers.join(', ')}], ${target}))`
  const code = `function search(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      return middle
    }
    if (numbers[low] <= numbers[middle]) {
      if (numbers[low] <= target && target < numbers[middle]) {
        high = middle - 1
      } else {
        low = middle + 1
      }
    } else {
      if (numbers[middle] < target && target <= numbers[high]) {
        low = middle + 1
      } else {
        high = middle - 1
      }
    }
  }
  return -1
}

${call}
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const all = numbers.map((unused, index) => index)
  let looks = 0
  const step = (line, operation, note, low, high, middle = null, array = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { low, high, ...(middle === null ? {} : { middle }) },
      array: { name: 'numbers', items: numbers, discarded: all.filter((index) => index < low || index > high), pointers: { ...(low < numbers.length ? { low } : {}), ...(high >= 0 ? { high } : {}), ...(middle === null ? {} : { middle }) }, ...array },
    })

  recorder.step({ line: at(call), operation: 'call', note: `The sorted numbers, turned by ${turn % sorted.length}: they rise, drop once, then rise again. Look for ${target}.`, array: { name: 'numbers', items: numbers } })
  let low = 0
  let high = numbers.length - 1
  step(at('let high ='), 'start', `The search range is positions 0 to ${high}.`, low, high)
  let result = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    looks += 1
    step(at('const middle ='), 'middle', `The middle of ${low} to ${high} is ${middle}, holding ${numbers[middle]}. Look ${looks}.`, low, high, middle, { active: [middle] })
    if (numbers[middle] === target) {
      result = middle
      step(at('return middle'), 'found', `${numbers[middle]} is ${target}: give back ${middle}.`, low, high, middle, { changed: [middle] })
      break
    }
    if (numbers[low] <= numbers[middle]) {
      const inside = numbers[low] <= target && target < numbers[middle]
      const range = low === middle ? `position ${low}` : `positions ${low} to ${middle}`
      step(at('if (numbers[low] <= target && target < numbers[middle])'), 'check', `${numbers[low]} ≤ ${numbers[middle]}, so the left part, ${range}, is in order. ${inside ? `${target} is between ${numbers[low]} and ${numbers[middle]}, so it can only be there.` : `${target} is not between ${numbers[low]} and ${numbers[middle]}, so it can only be in the right part.`}`, low, high, middle, { compared: [low, middle] })
      if (inside) {
        high = middle - 1
        step(at('high = middle - 1'), 'go left', `Keep the left part: high moves to ${high}.`, low, high, middle)
      } else {
        low = middle + 1
        step(at('low = middle + 1'), 'go right', `Keep the right part: low moves to ${low}.`, low, high, middle)
      }
    } else {
      const inside = numbers[middle] < target && target <= numbers[high]
      step(at('if (numbers[middle] < target && target <= numbers[high])'), 'check', `${numbers[low]} > ${numbers[middle]}: the drop is in the left part, so the right part, positions ${middle} to ${high}, is in order. ${inside ? `${target} is between ${numbers[middle]} and ${numbers[high]}, so it can only be there.` : `${target} is not between ${numbers[middle]} and ${numbers[high]}, so it can only be in the left part.`}`, low, high, middle, { compared: [middle, high] })
      if (inside) {
        low = middle + 1
        step(at('low = middle + 1', at('if (numbers[middle] < target')), 'go right', `Keep the right part: low moves to ${low}.`, low, high, middle)
      } else {
        high = middle - 1
        step(at('high = middle - 1', at('if (numbers[middle] < target')), 'go left', `Keep the left part: high moves to ${high}.`, low, high, middle)
      }
    }
  }
  if (result === -1) step(at('return -1'), 'none', `The range is empty: ${target} is not in the array. Give back -1.`, low, high)
  recorder.step({ line: at(call), operation: 'print', note: `Print the answer, ${result}.`, array: { name: 'numbers', items: numbers, ...(result >= 0 ? { done: [result] } : {}) }, printed: [String(result)] })

  return recorder.finish(
    { answer: result, text: `${result === -1 ? `Not there: ${target} is not in the array, so the answer is -1` : `Found ${target} at position ${result}`}. ${plural(looks, 'look')} at a middle value, for ${plural(numbers.length, 'number')}.` },
    { counted: `${plural(looks, 'look')} at a middle value.` },
  )
}

export default {
  id: 'rotated-search',
  title: 'Binary search in a sorted array that has been turned round',
  views: ['array', 'variables'],
  inputs: [NUMBERS, TURN, TARGET],
  presets: [
    { label: 'The example', input: { numbers: [1, 3, 4, 6, 8, 9], turn: 3, target: 3 } },
    { label: 'Not turned at all', input: { numbers: [1, 3, 4, 6, 8, 9], turn: 0, target: 8 } },
    { label: 'Not there', input: { numbers: [1, 3, 4, 6, 8, 9], turn: 2, target: 5 } },
    { label: 'One number', input: { numbers: [7], turn: 0, target: 7 } },
    { label: 'Fifteen numbers', input: { numbers: [2, 5, 9, 12, 17, 20, 23, 31, 38, 40, 44, 52, 60, 71, 85], turn: 11, target: 9 } },
  ],
  random: () => {
    const chosen = new Set()
    const length = randomInteger(1, 15)
    while (chosen.size < length) chosen.add(randomInteger(0, 99))
    const numbers = [...chosen].sort((a, b) => a - b)
    return { numbers, turn: randomInteger(0, 14), target: Math.random() < 0.7 ? numbers[randomInteger(0, length - 1)] : randomInteger(0, 99) }
  },
  complexity: {
    time: 'Each look throws away half of the range, as in plain binary search: about log₂ n looks.',
    space: 'Three positions, whatever the length.',
  },
  trace,
}
