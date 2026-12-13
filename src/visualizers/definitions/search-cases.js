// Looking for a number in a list, twice over, counting the steps each time.
//
// The same list and the same code can take one step or one step for every
// item, depending on what is being looked for. That is the difference
// between a best case and a worst case.
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The list to search',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 99, separated by commas.',
}

const FIRST = { name: 'first', label: 'Look for this first', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }
const SECOND = { name: 'second', label: 'Then look for this', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99. Try one that is not in the list.' }

const PROGRAM = 'The program'
const INSIDE = 'Inside stepsToFind'
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function trace({ numbers, first, second }) {
  const code = `const numbers = [${formatField(NUMBERS, numbers)}]

function stepsToFind(target) {
  let steps = 0
  for (const number of numbers) {
    steps = steps + 1
    if (number === target) {
      return steps
    }
  }
  return steps
}

console.log(stepsToFind(${first}))
console.log(stepsToFind(${second}))
`
  const recorder = createRecorder({ code })
  const name = 'numbers'
  const printed = []
  const findings = []

  recorder.step({
    line: 1,
    operation: 'declare',
    note: `The list holds ${plural(numbers.length, 'number')}. It stays the same for both searches.`,
    scopes: [{ title: PROGRAM, variables: {} }],
    array: { name, items: numbers },
  })

  /** The function itself: looks at each number in turn and counts the looks. */
  function stepsToFind(target, line) {
    const scopes = (variables) => [
      { title: PROGRAM, variables: {} },
      { title: INSIDE, variables },
    ]
    let steps = 0
    recorder.step({
      line: 4,
      operation: 'call',
      printed: [...printed],
      note: `Line ${line} calls stepsToFind(${target}). Inside the function, steps starts at 0.`,
      scopes: scopes({ target, steps }),
      array: { name, items: numbers },
    })

    const seen = []
    for (const [index, number] of numbers.entries()) {
      steps = steps + 1
      recorder.step({
        line: 6,
        operation: 'count',
        printed: [...printed],
        note: `Look at position ${index}, which holds ${number}. That is step ${steps}.`,
        scopes: scopes({ target, steps, number }),
        array: { name, items: numbers, active: [index], done: [...seen], pointers: { number: index } },
      })

      if (number === target) {
        recorder.step({
          line: 8,
          operation: 'found',
          printed: [...printed],
          note: `${number} is ${target}. Found it, so the function returns ${steps} without looking at the rest.`,
          scopes: scopes({ target, steps, number }),
          active: ['steps'],
          array: { name, items: numbers, changed: [index], done: [...seen], pointers: { number: index } },
        })
        return { steps, found: true }
      }

      seen.push(index)
      recorder.step({
        line: 7,
        operation: 'compare',
        printed: [...printed],
        note: `${number} is not ${target}, so carry on to the next number.`,
        scopes: scopes({ target, steps, number }),
        active: ['number', 'target'],
        array: { name, items: numbers, compared: [index], done: [...seen.slice(0, -1)], pointers: { number: index } },
      })
    }

    recorder.step({
      line: 11,
      operation: 'not found',
      printed: [...printed],
      note: `Every number has been looked at and none of them is ${target}. The function returns ${steps}: one step for each item.`,
      scopes: scopes({ target, steps }),
      active: ['steps'],
      array: { name, items: numbers, done: [...seen] },
    })
    return { steps, found: false }
  }

  for (const [target, line] of [
    [first, 14],
    [second, 15],
  ]) {
    const finding = stepsToFind(target, line)
    findings.push({ target, ...finding })
    printed.push(String(finding.steps))
    recorder.step({
      line,
      operation: 'print',
      note: `Print what the function returned: ${finding.steps}.`,
      scopes: [{ title: PROGRAM, variables: {} }],
      array: { name, items: numbers },
      printed: [...printed],
    })
  }

  const describe = ({ target, steps, found }) =>
    found ? `Finding ${target} took ${plural(steps, 'step')}.` : `Looking for ${target} took ${plural(steps, 'step')}, and it is not in the list.`

  return recorder.finish({ answer: findings.map((finding) => finding.steps), text: findings.map(describe).join(' ') })
}

export default {
  id: 'search-cases',
  title: 'The same search, a lucky input and an unlucky one',
  views: ['array', 'variables'],
  inputs: [NUMBERS, FIRST, SECOND],
  presets: [
    { label: 'Best and worst', input: { numbers: [4, 9, 2, 7, 5], first: 4, second: 8 } },
    { label: 'First and last', input: { numbers: [4, 9, 2, 7, 5], first: 4, second: 5 } },
    { label: 'In the middle', input: { numbers: [4, 9, 2, 7, 5], first: 2, second: 7 } },
    { label: 'One item', input: { numbers: [6], first: 6, second: 1 } },
    { label: 'Eight items', input: { numbers: [3, 8, 1, 6, 9, 2, 7, 4], first: 3, second: 5 } },
  ],
  random: () => {
    const numbers = Array.from({ length: randomInteger(3, 7) }, () => randomInteger(1, 30))
    return { numbers, first: numbers[randomInteger(0, numbers.length - 1)], second: randomInteger(1, 30) }
  },
  complexity: {
    time: 'At best one step, when the number is first. At worst one step for every item, when it is last or not there at all.',
    space: 'Three variables inside the function, however long the list is.',
  },
  trace,
}
