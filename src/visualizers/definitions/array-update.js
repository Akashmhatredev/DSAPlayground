// Changing one locker: the same "change a position" operation as the array lab.
import { randomInteger } from '../inputs'
import { operationTrace } from '../arrayOps'

const NUMBERS = {
  name: 'numbers',
  label: 'The array',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 99, separated by commas.',
}
const INDEX = { name: 'index', label: 'The position to change', kind: 'number', min: -2, max: 9, hint: 'A whole number from -2 to 9.' }
const VALUE = { name: 'value', label: 'The new value', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

export default {
  id: 'array-update',
  title: 'Changing one locker',
  views: ['array', 'variables'],
  inputs: [NUMBERS, INDEX, VALUE],
  presets: [
    { label: 'The example', input: { numbers: [4, 9, 2, 7], index: 2, value: 5 } },
    { label: 'The first', input: { numbers: [4, 9, 2, 7], index: 0, value: 1 } },
    { label: 'The last', input: { numbers: [4, 9, 2, 7], index: 3, value: 8 } },
    { label: 'A long array', input: { numbers: [3, 8, 1, 6, 9, 2, 7, 4], index: 6, value: 0 } },
    { label: 'No such position', input: { numbers: [4, 9, 2, 7], index: 4, value: 5 } },
  ],
  random: () => {
    const numbers = Array.from({ length: randomInteger(2, 8) }, () => randomInteger(1, 50))
    return { numbers, index: randomInteger(0, numbers.length - 1), value: randomInteger(0, 99) }
  },
  complexity: {
    time: 'One step, whichever position is changed. Nothing else in the array moves.',
    space: 'Two variables, for the position and the new value. The array is changed where it is.',
  },
  trace: ({ numbers, index, value }) => operationTrace('set', numbers, { index, value }),
}
