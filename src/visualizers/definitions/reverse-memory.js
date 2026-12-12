// The memory meter: turning a list round, in two ways.
//
// One way swaps the items where they are and needs only a few variables. The
// other builds a second list and needs as many new cells as there are items.
// The learner steps through one of them; the meter shows the other beside it.
import { formatField, randomInteger } from '../inputs'
import { memoryOverTime } from '../memory'
import { createRecorder, formatValue } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The list to turn round',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 99, separated by commas.',
}

const METHODS = [
  { value: 'in-place', label: 'Swap the items where they are' },
  { value: 'copy', label: 'Build a second list' },
]

const METHOD = {
  name: 'method',
  label: 'How to do it',
  kind: 'choice',
  options: METHODS,
  hint: 'The meter shows the other way beside the one you choose.',
}

const labelOf = (method) => METHODS.find((entry) => entry.value === method).label
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function inPlace(given) {
  const numbers = [...given]
  const code = `const numbers = [${formatField(NUMBERS, numbers)}]
let left = 0
let right = numbers.length - 1

while (left < right) {
  const held = numbers[left]
  numbers[left] = numbers[right]
  numbers[right] = held
  left = left + 1
  right = right - 1
}

console.log(numbers)
`
  const recorder = createRecorder({ code })
  const name = 'numbers'
  const pointers = (left, right) => ({ left, right })

  recorder.step({ line: 1, operation: 'declare', note: `The input: a list of ${plural(numbers.length, 'item')}. It is not extra memory: it was there already.`, variables: {}, array: { name, items: numbers } })

  let left = 0
  recorder.step({ line: 2, operation: 'declare', note: 'left marks the first position. One extra cell.', variables: { left }, array: { name, items: numbers, pointers: { left } } })

  let right = numbers.length - 1
  recorder.step({ line: 3, operation: 'declare', note: `right marks the last position, ${right}. Two extra cells.`, variables: { left, right }, array: { name, items: numbers, pointers: pointers(left, right) } })

  const done = []
  while (left < right) {
    recorder.step({
      line: 5,
      operation: 'check',
      note: `left is ${left} and right is ${right}. They have not met, so the loop body runs.`,
      variables: { left, right },
      active: ['left', 'right'],
      array: { name, items: numbers, compared: [left, right], done: [...done], pointers: pointers(left, right) },
    })

    const held = numbers[left]
    recorder.step({
      line: 6,
      operation: 'hold',
      note: `Keep ${held} safe in held, because the next line writes over it. Three extra cells.`,
      variables: { left, right, held },
      array: { name, items: numbers, active: [left], done: [...done], pointers: pointers(left, right) },
    })

    numbers[left] = numbers[right]
    recorder.step({
      line: 7,
      operation: 'write',
      note: `Position ${left} takes the value from position ${right}: ${numbers[left]}.`,
      variables: { left, right, held },
      array: { name, items: numbers, changed: [left], active: [right], done: [...done], pointers: pointers(left, right) },
    })

    numbers[right] = held
    recorder.step({
      line: 8,
      operation: 'write',
      note: `Position ${right} takes the value that was kept safe: ${held}. The two items have swapped.`,
      variables: { left, right, held },
      active: ['held'],
      array: { name, items: numbers, changed: [right], done: [...done], pointers: pointers(left, right) },
    })
    done.push(left, right)

    left = left + 1
    right = right - 1
    recorder.step({
      line: 10,
      operation: 'move',
      note: 'Move both marks one place towards the middle. held is no longer needed, so its cell is given back.',
      variables: { left, right },
      array: { name, items: numbers, done: [...done], pointers: pointers(left, right) },
    })
  }

  recorder.step({
    line: 5,
    operation: 'loop ends',
    note:
      left === right
        ? `left and right have met at position ${left}. The middle item stays where it is, and the loop ends.`
        : 'left has passed right, so every pair has been swapped and the loop ends.',
    variables: { left, right },
    active: ['left', 'right'],
    array: { name, items: numbers, done: numbers.map((unused, index) => index) },
  })

  recorder.step({
    line: 13,
    operation: 'print',
    note: 'Print the list. It was turned round without ever needing more than three extra cells.',
    variables: { left, right },
    array: { name, items: numbers, done: numbers.map((unused, index) => index) },
    printed: [formatValue(numbers)],
  })

  return { recorder, answer: numbers }
}

function byCopying(given) {
  const numbers = [...given]
  const code = `const numbers = [${formatField(NUMBERS, numbers)}]
const reversed = []

for (let i = numbers.length - 1; i >= 0; i--) {
  reversed.push(numbers[i])
}

console.log(reversed)
`
  const recorder = createRecorder({ code })
  const name = 'numbers'

  recorder.step({ line: 1, operation: 'declare', note: `The input: a list of ${plural(numbers.length, 'item')}. It is not extra memory: it was there already.`, variables: {}, array: { name, items: numbers } })

  const reversed = []
  recorder.step({ line: 2, operation: 'declare', note: 'A second list, empty for now. It takes no cells until something is put in it.', variables: { reversed }, array: { name, items: numbers } })

  const done = []
  let i = numbers.length - 1
  for (; i >= 0; i--) {
    recorder.step({
      line: 4,
      operation: 'next item',
      note: `i is ${i}: the loop works backwards from the last position.`,
      variables: { reversed, i },
      active: ['i'],
      array: { name, items: numbers, active: [i], done: [...done], pointers: { i } },
    })

    reversed.push(numbers[i])
    done.push(i)
    recorder.step({
      line: 5,
      operation: 'copy',
      note: `Add ${numbers[i]} to the end of the second list. It now holds ${plural(reversed.length, 'item')}: one more extra cell.`,
      variables: { reversed, i },
      array: { name, items: numbers, done: [...done], pointers: { i } },
    })
  }

  recorder.step({
    line: 4,
    operation: 'loop ends',
    note: 'i has gone below 0, so every item has been copied and the loop ends.',
    variables: { reversed },
    array: { name, items: numbers, done: [...done] },
  })

  recorder.step({
    line: 8,
    operation: 'print',
    note: `Print the second list. It needed one extra cell for every item: ${numbers.length} of them.`,
    variables: { reversed },
    active: ['reversed'],
    array: { name, items: numbers, done: [...done] },
    printed: [formatValue(reversed)],
  })

  return { recorder, answer: reversed }
}

const RUNNERS = { 'in-place': inPlace, copy: byCopying }
const otherOf = (method) => (method === 'in-place' ? 'copy' : 'in-place')

function finish(method, numbers) {
  const { recorder, answer } = RUNNERS[method](numbers)
  return recorder.finish({ answer, text: `The list turned round is ${formatValue(answer)}.` })
}

function trace({ numbers, method }) {
  const other = otherOf(method)
  const { recorder, answer } = RUNNERS[method](numbers)
  // The other way, run on the same list, so that the meter can show both.
  const beside = finish(other, numbers)

  return recorder.finish(
    { answer, text: `The list turned round is ${formatValue(answer)}.` },
    { memory: { label: labelOf(method), other: { label: labelOf(other), cells: memoryOverTime(beside) } } },
  )
}

export default {
  id: 'reverse-memory',
  title: 'Turning a list round, and the memory it takes',
  views: ['array', 'variables', 'memory'],
  inputs: [NUMBERS, METHOD],
  presets: [
    { label: 'Six items, swapped', input: { numbers: [1, 2, 3, 4, 5, 6], method: 'in-place' } },
    { label: 'Six items, copied', input: { numbers: [1, 2, 3, 4, 5, 6], method: 'copy' } },
    { label: 'Two items', input: { numbers: [7, 3], method: 'in-place' } },
    { label: 'Eight items, copied', input: { numbers: [1, 2, 3, 4, 5, 6, 7, 8], method: 'copy' } },
    { label: 'One item', input: { numbers: [5], method: 'in-place' } },
  ],
  random: () => ({
    numbers: Array.from({ length: randomInteger(2, 8) }, () => randomInteger(1, 50)),
    method: METHODS[randomInteger(0, 1)].value,
  }),
  complexity: {
    time: 'Both ways touch every item once, so the work grows in step with the list.',
    space: 'Swapping needs three extra cells whatever the size. Building a second list needs one extra cell for every item.',
  },
  trace,
}
