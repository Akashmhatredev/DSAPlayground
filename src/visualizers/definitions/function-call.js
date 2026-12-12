// A function being called and returning: `largest` from the fifth lesson.
// The function's own variables are shown apart from the program's, appear
// when it is called and disappear when it returns.
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'numbers',
  label: 'The list passed to largest',
  kind: 'number-list',
  min: -99,
  max: 99,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers, separated by commas.',
}

const PROGRAM = 'The program'
const INSIDE = 'Inside largest'

function trace({ numbers }) {
  const list = `[${formatField(FIELD, numbers)}]`
  const code = `function largest(numbers) {
  let best = numbers[0]

  for (const number of numbers) {
    if (number > best) {
      best = number
    }
  }

  return best
}

const result = largest(${list})
console.log(result)
`
  const recorder = createRecorder({ code })
  const name = 'numbers'
  const done = []

  recorder.step({
    line: 1,
    operation: 'define',
    note: 'The function largest is created. Nothing inside it runs yet.',
    scopes: [{ title: PROGRAM, variables: {} }],
  })

  recorder.step({
    line: 13,
    operation: 'call',
    note: `A function call. The argument ${list} goes into the parameter numbers, and the program jumps inside the function.`,
    scopes: [
      { title: PROGRAM, variables: {} },
      { title: INSIDE, variables: { numbers } },
    ],
    array: { name, items: numbers },
  })

  // From here on this is the function body, run for real.
  let best = numbers[0]
  recorder.step({
    line: 2,
    operation: 'declare',
    note: `best starts as the first item of the list, ${best}.`,
    scopes: [
      { title: PROGRAM, variables: {} },
      { title: INSIDE, variables: { numbers, best } },
    ],
    array: { name, items: numbers, active: [0] },
  })

  for (const [index, number] of numbers.entries()) {
    const bigger = number > best
    recorder.step({
      line: 5,
      operation: 'compare',
      note: `number holds ${number}. Is ${number} bigger than ${best}? ${bigger ? 'Yes.' : 'No, so best stays as it is.'}`,
      scopes: [
        { title: PROGRAM, variables: {} },
        { title: INSIDE, variables: { numbers, best, number } },
      ],
      active: ['best'],
      array: { name, items: numbers, compared: [index], done: [...done], pointers: { number: index } },
    })

    if (bigger) {
      best = number
      recorder.step({
        line: 6,
        operation: 'assign',
        note: `Assign ${number} to best.`,
        scopes: [
          { title: PROGRAM, variables: {} },
          { title: INSIDE, variables: { numbers, best, number } },
        ],
        array: { name, items: numbers, changed: [index], done: [...done], pointers: { number: index } },
      })
    }
    done.push(index)
  }

  recorder.step({
    line: 10,
    operation: 'return',
    note: `The loop has ended. return hands back ${best} and ends the function.`,
    scopes: [
      { title: PROGRAM, variables: {} },
      { title: INSIDE, variables: { numbers, best } },
    ],
    active: ['best'],
    array: { name, items: numbers, done: [...done] },
  })

  const result = best
  recorder.step({
    line: 13,
    operation: 'assign',
    note: `Back in the program. The call is replaced by its return value, so result is assigned ${result}. The variables of the function are gone.`,
    scopes: [{ title: PROGRAM, variables: { result } }],
  })

  recorder.step({
    line: 14,
    operation: 'print',
    note: `Print what result holds: ${result}.`,
    scopes: [{ title: PROGRAM, variables: { result } }],
    active: ['result'],
    printed: [String(result)],
  })

  return recorder.finish({ answer: result, text: `largest(${list}) returned ${result}.` })
}

export default {
  id: 'function-call',
  title: 'A function call and its return value',
  views: ['variables', 'array'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { numbers: [4, 9, 2, 7] } },
    { label: 'Two numbers', input: { numbers: [12, 5] } },
    { label: 'Just one', input: { numbers: [6] } },
    { label: 'Negative numbers', input: { numbers: [-5, -2, -9] } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(3, 6) }, () => randomInteger(1, 30)) }),
  complexity: {
    time: 'The call costs what the loop inside it costs: one iteration for each number in the list.',
    space: 'The function has three variables of its own while it runs. They are thrown away when it returns.',
  },
  trace,
}
