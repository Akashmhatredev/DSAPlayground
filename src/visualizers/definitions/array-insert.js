// Inserting into the middle of an array: every item after the position moves
// one place to the right, one shift at a time. The same operation as the
// array lab, and the live example on the landing page.
import { randomInteger } from '../inputs'
import { operationTrace } from '../arrayOps'

const NUMBERS = {
  name: 'numbers',
  label: 'The array',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 8,
  hint: 'Up to 8 whole numbers from 0 to 99, separated by commas. Leave it empty for an empty array.',
}
const INDEX = { name: 'index', label: 'Insert at position', kind: 'number', min: -1, max: 9, hint: 'A whole number from -1 to 9.' }
const VALUE = { name: 'value', label: 'The value to insert', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

export default {
  id: 'array-insert',
  title: 'Inserting into an array',
  views: ['array', 'variables'],
  inputs: [NUMBERS, INDEX, VALUE],
  presets: [
    { label: 'The example', input: { numbers: [4, 9, 2, 7], index: 1, value: 5 } },
    { label: 'At the front', input: { numbers: [4, 9, 2, 7], index: 0, value: 5 } },
    { label: 'At the end', input: { numbers: [4, 9, 2, 7], index: 4, value: 5 } },
    { label: 'A long array, at the front', input: { numbers: [3, 8, 1, 6, 9, 2, 7], index: 0, value: 5 } },
    { label: 'Into an empty array', input: { numbers: [], index: 0, value: 5 } },
    { label: 'Too far', input: { numbers: [4, 9, 2, 7], index: 6, value: 5 } },
  ],
  random: () => {
    const numbers = Array.from({ length: randomInteger(2, 7) }, () => randomInteger(1, 50))
    return { numbers, index: randomInteger(0, numbers.length), value: randomInteger(0, 99) }
  },
  complexity: {
    time: 'Every item from the position onwards moves one place: n − i moves and one write. At the front everything moves; at the end nothing does.',
    space: 'Three variables: the position, the value and the counter of the loop. The array is changed where it is.',
  },
  trace: ({ numbers, index, value }) => operationTrace('insert', numbers, { index, value }),
}
