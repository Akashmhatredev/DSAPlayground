// Reading one locker: the first array lesson. Any position can be asked for,
// including one that does not exist, to show what JavaScript gives back then.
import { formatField, randomInteger } from '../inputs'
import { createRecorder, formatValue } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'What the lockers hold',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 99, separated by commas.',
}

const INDEX = {
  name: 'index',
  label: 'The position to read',
  kind: 'number',
  min: -3,
  max: 10,
  hint: 'A whole number from -3 to 10. Try one that is too big.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function trace({ numbers, index }) {
  const code = `const lockers = [${formatField(NUMBERS, numbers)}]
const index = ${index}

console.log(lockers[index])
console.log(lockers.length)
`
  const recorder = createRecorder({ code })
  const name = 'lockers'
  const last = numbers.length - 1
  const exists = index >= 0 && index <= last

  recorder.step({
    line: 1,
    operation: 'declare',
    note: `An array of ${plural(numbers.length, 'value')}. Each one sits in a numbered position, and the first position is 0.`,
    variables: {},
    array: { name, items: numbers },
  })

  recorder.step({
    line: 2,
    operation: 'declare',
    note: `index holds ${index}: the position to read.`,
    variables: { index },
    array: { name, items: numbers, ...(exists ? { pointers: { index } } : {}) },
  })

  const value = numbers[index]
  const printed = [formatValue(value)]
  recorder.step({
    line: 4,
    operation: exists ? 'read' : 'no such position',
    note: exists
      ? `Position ${index} is ${plural(index, 'place')} from the start, so the computer goes straight there. It holds ${value}. One step.`
      : `There is no position ${index}: the positions run from 0 to ${last}. JavaScript does not stop. It gives undefined, which means “no value”.`,
    variables: { index },
    active: ['index'],
    array: exists ? { name, items: numbers, active: [index], pointers: { index } } : { name, items: numbers, outside: index, pointers: { index } },
    printed,
  })

  recorder.step({
    line: 5,
    operation: 'length',
    note: `length is the number of values: ${numbers.length}. The last position is always one less, ${last}.`,
    variables: { index },
    array: { name, items: numbers, active: [last] },
    printed: [...printed, String(numbers.length)],
  })

  return recorder.finish({
    answer: value,
    text: exists ? `lockers[${index}] is ${value}.` : `lockers[${index}] is undefined, because there is no position ${index}.`,
  })
}

export default {
  id: 'array-access',
  title: 'Reading a locker by its number',
  views: ['array', 'variables'],
  inputs: [NUMBERS, INDEX],
  presets: [
    { label: 'The example', input: { numbers: [4, 9, 2, 7], index: 2 } },
    { label: 'The first', input: { numbers: [4, 9, 2, 7], index: 0 } },
    { label: 'The last', input: { numbers: [4, 9, 2, 7], index: 3 } },
    { label: 'One too far', input: { numbers: [4, 9, 2, 7], index: 4 } },
    { label: 'Below zero', input: { numbers: [4, 9, 2, 7], index: -1 } },
  ],
  random: () => {
    const numbers = Array.from({ length: randomInteger(2, 8) }, () => randomInteger(1, 50))
    return { numbers, index: randomInteger(-1, numbers.length) }
  },
  complexity: {
    time: 'One step, whichever position is asked for. The computer works out where it is and goes straight there.',
    space: 'One variable for the position, however many values there are.',
  },
  trace,
}
