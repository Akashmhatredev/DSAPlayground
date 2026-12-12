// The "largest so far" method from the first lesson, followed in plain steps.
// No code is shown: the panel holds the numbered steps themselves.
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const STEPS = `Remember the first number as the largest so far.
Look at the next number.
If it is bigger than the largest so far, remember it instead.
If there are numbers left, go back to step 2.
The number you are remembering is the answer.
`

function trace({ numbers }) {
  const recorder = createRecorder({ code: STEPS, language: 'text' })
  const scope = 'What you are remembering'
  const seen = []

  let largest = numbers[0]
  seen.push(0)
  recorder.step({
    line: 1,
    operation: 'remember',
    note: `The first number is ${largest}. Remember it as the largest so far.`,
    scopes: [{ title: scope, variables: { 'largest so far': largest } }],
    array: { name: 'the numbers', items: numbers, changed: [0], pointers: { 'looking at': 0 } },
  })

  for (let position = 1; position < numbers.length; position += 1) {
    const number = numbers[position]
    const done = [...seen]

    recorder.step({
      line: 2,
      operation: 'look',
      note: `Look at the next number: ${number}.`,
      scopes: [{ title: scope, variables: { 'largest so far': largest } }],
      array: { name: 'the numbers', items: numbers, active: [position], done, pointers: { 'looking at': position } },
    })

    if (number > largest) {
      const old = largest
      largest = number
      recorder.step({
        line: 3,
        operation: 'remember',
        note: `${number} is bigger than ${old}, so forget ${old} and remember ${number} instead.`,
        scopes: [{ title: scope, variables: { 'largest so far': largest } }],
        array: { name: 'the numbers', items: numbers, changed: [position], done, pointers: { 'looking at': position } },
      })
    } else {
      recorder.step({
        line: 3,
        operation: 'compare',
        note: `${number} is not bigger than ${largest}, so keep remembering ${largest}.`,
        scopes: [{ title: scope, variables: { 'largest so far': largest } }],
        active: ['largest so far'],
        array: { name: 'the numbers', items: numbers, compared: [position], done, pointers: { 'looking at': position } },
      })
    }
    seen.push(position)

    const left = numbers.length - position - 1
    recorder.step({
      line: 4,
      operation: 'check',
      note: left > 0 ? `There ${left === 1 ? 'is 1 number' : `are ${left} numbers`} left, so go back to step 2.` : 'No numbers are left.',
      scopes: [{ title: scope, variables: { 'largest so far': largest } }],
      array: { name: 'the numbers', items: numbers, done: [...seen], pointers: { 'looking at': position } },
    })
  }

  recorder.step({
    line: 5,
    operation: 'answer',
    note: `Every number has been looked at. The answer is ${largest}.`,
    scopes: [{ title: scope, variables: { 'largest so far': largest } }],
    active: ['largest so far'],
    array: { name: 'the numbers', items: numbers, done: numbers.map((unused, index) => index) },
  })

  return recorder.finish({ answer: largest, text: `The largest number is ${largest}.` })
}

export default {
  id: 'largest-steps',
  title: 'Finding the largest number, step by step',
  views: ['array', 'variables'],
  inputs: [
    {
      name: 'numbers',
      label: 'Numbers',
      kind: 'number-list',
      min: -99,
      max: 99,
      minItems: 1,
      maxItems: 8,
      hint: 'From 1 to 8 whole numbers, separated by commas.',
    },
  ],
  presets: [
    { label: 'The example', input: { numbers: [4, 9, 2, 7] } },
    { label: 'Largest first', input: { numbers: [9, 4, 2, 7] } },
    { label: 'Largest last', input: { numbers: [2, 4, 7, 9] } },
    { label: 'All the same', input: { numbers: [5, 5, 5] } },
    { label: 'Just one', input: { numbers: [6] } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(3, 7) }, () => randomInteger(1, 30)) }),
  complexity: {
    time: 'One look at each number. Twice as many numbers means twice as much work.',
    space: 'One remembered number, however long the list is.',
  },
  trace,
}
