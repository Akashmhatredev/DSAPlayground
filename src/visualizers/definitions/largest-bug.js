// Code with a bug, for the tracing lesson: it looks for the largest number
// but starts from 0 instead of from the first item. The trace is of the code
// exactly as written, bug included, and the result says honestly whether the
// answer it printed is right.
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'numbers',
  label: 'Numbers',
  kind: 'number-list',
  min: -99,
  max: 99,
  minItems: 0,
  maxItems: 8,
  hint: 'Up to 8 whole numbers from -99 to 99, separated by commas. Negative numbers are allowed.',
}

function trace({ numbers }) {
  const code = `const numbers = [${formatField(FIELD, numbers)}]
let best = 0

for (const number of numbers) {
  if (number > best) {
    best = number
  }
}

console.log(best)
`
  const recorder = createRecorder({ code })
  const name = 'numbers'
  const done = []

  recorder.step({
    line: 1,
    operation: 'declare',
    note: numbers.length === 0 ? 'The list is empty.' : `The list holds ${numbers.length === 1 ? '1 number' : `${numbers.length} numbers`}.`,
    variables: {},
    array: { name, items: numbers },
  })

  let best = 0
  recorder.step({
    line: 2,
    operation: 'declare',
    note: 'best starts at 0. Keep an eye on this line.',
    variables: { best },
    array: { name, items: numbers },
  })

  for (const [index, number] of numbers.entries()) {
    const bigger = number > best
    recorder.step({
      line: 5,
      operation: 'compare',
      note: `number holds ${number}. Is ${number} bigger than ${best}? ${bigger ? 'Yes.' : 'No, so best stays at ' + best + '.'}`,
      variables: { best, number },
      active: ['best'],
      array: { name, items: numbers, compared: [index], done: [...done], pointers: { number: index } },
    })

    if (bigger) {
      best = number
      recorder.step({
        line: 6,
        operation: 'assign',
        note: `Assign ${number} to best.`,
        variables: { best, number },
        array: { name, items: numbers, changed: [index], done: [...done], pointers: { number: index } },
      })
    }
    done.push(index)
  }

  recorder.step({
    line: 10,
    operation: 'print',
    note: `The loop has ended. Print what best holds: ${best}.`,
    variables: { best },
    active: ['best'],
    array: { name, items: numbers, done: [...done] },
    printed: [String(best)],
  })

  // The truth, worked out separately, to judge the answer the code gave.
  if (numbers.length === 0) {
    return recorder.finish({
      answer: best,
      correct: false,
      text: 'The code printed 0, but the list is empty: there is no largest number at all. The 0 came from the starting value.',
    })
  }

  const truth = Math.max(...numbers)
  const correct = best === truth
  return recorder.finish({
    answer: best,
    correct,
    text: correct
      ? `The code printed ${best}, and ${best} really is the largest. The bug did not show with this list.`
      : `The code printed ${best}, but the largest number in the list is ${truth}. You have found the bug.`,
  })
}

export default {
  id: 'largest-bug',
  title: 'Tracing code that has a bug',
  views: ['array', 'variables'],
  inputs: [FIELD],
  presets: [
    { label: 'It looks fine', input: { numbers: [4, 9, 2] } },
    { label: 'All negative', input: { numbers: [-5, -2, -9] } },
    { label: 'One negative number', input: { numbers: [-3] } },
    { label: 'Mixed', input: { numbers: [-4, 6, -1] } },
    { label: 'An empty list', input: { numbers: [] } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(2, 6) }, () => randomInteger(-20, 20)) }),
  complexity: {
    time: 'One iteration for each number. The bug does not change how much work is done, only whether the answer is right.',
    space: 'Two variables, however long the list is.',
  },
  trace,
}
