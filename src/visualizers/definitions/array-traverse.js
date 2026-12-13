// Visiting every item of an array in turn, for one of three jobs.
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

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

const JOBS = [
  { value: 'sum', label: 'Add them up' },
  { value: 'largest', label: 'Find the largest' },
  { value: 'count', label: 'Count one value' },
]
const JOB = { name: 'job', label: 'The job', kind: 'choice', options: JOBS, hint: 'Every job visits the items in the same order.' }
const TARGET = { name: 'target', label: 'The value to count', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99. Used only when counting.' }

const PROGRAMS = {
  sum: (list) => `const items = [${list}]
let total = 0

for (let i = 0; i < items.length; i++) {
  total = total + items[i]
}

console.log(total)
`,
  largest: (list) => `const items = [${list}]
let largest = items[0]

for (let i = 1; i < items.length; i++) {
  if (items[i] > largest) {
    largest = items[i]
  }
}

console.log(largest)
`,
  count: (list, target) => `const items = [${list}]
const target = ${target}
let count = 0

for (let i = 0; i < items.length; i++) {
  if (items[i] === target) {
    count = count + 1
  }
}

console.log(count)
`,
}

const name = 'items'
const before = (i) => Array.from({ length: i }, (unused, index) => index)

function sum(items, recorder) {
  let total = 0
  recorder.step({ line: 2, operation: 'declare', note: 'total starts at 0, because nothing has been added yet.', variables: { total }, array: { name, items } })
  for (let i = 0; i < items.length; i++) {
    const was = total
    total = total + items[i]
    recorder.step({
      line: 5,
      operation: 'visit',
      note: `Visit position ${i}: ${was} + ${items[i]} is ${total}.`,
      variables: { total, i },
      active: ['i'],
      array: { name, items, active: [i], done: before(i), pointers: { i } },
    })
  }
  recorder.step({ line: 8, operation: 'print', note: `Every item has been visited once. Print the total, ${total}.`, variables: { total }, active: ['total'], array: { name, items, done: before(items.length) }, printed: [String(total)] })
  return { answer: total, text: `The items add up to ${total}.` }
}

function largest(items, recorder) {
  let best = items[0]
  recorder.step({
    line: 2,
    operation: 'declare',
    note: `The largest so far starts as the item at position 0, ${best}.`,
    variables: { largest: best },
    array: { name, items, done: [0] },
  })
  if (items.length === 1) {
    recorder.step({ line: 4, operation: 'loop ends', note: 'There is only one item, so the loop has nothing more to visit.', variables: { largest: best }, array: { name, items, done: [0] } })
  }
  for (let i = 1; i < items.length; i++) {
    if (items[i] > best) {
      const was = best
      best = items[i]
      recorder.step({
        line: 6,
        operation: 'new largest',
        note: `Visit position ${i}: ${items[i]} is bigger than ${was}, so it is the largest so far.`,
        variables: { largest: best, i },
        array: { name, items, changed: [i], done: before(i), pointers: { i } },
      })
    } else {
      recorder.step({
        line: 5,
        operation: 'compare',
        note: `Visit position ${i}: ${items[i]} is not bigger than ${best}. Keep ${best}.`,
        variables: { largest: best, i },
        active: ['i'],
        array: { name, items, compared: [i], done: before(i), pointers: { i } },
      })
    }
  }
  recorder.step({ line: 10, operation: 'print', note: `Every item has been visited once. Print the largest, ${best}.`, variables: { largest: best }, active: ['largest'], array: { name, items, done: before(items.length) }, printed: [String(best)] })
  return { answer: best, text: `The largest item is ${best}.` }
}

function count(items, recorder, target) {
  let found = 0
  recorder.step({ line: 2, operation: 'declare', note: `Count how many items are ${target}.`, variables: { target }, array: { name, items } })
  recorder.step({ line: 3, operation: 'declare', note: 'count starts at 0.', variables: { target, count: found }, array: { name, items } })
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      found = found + 1
      recorder.step({
        line: 7,
        operation: 'match',
        note: `Visit position ${i}: it holds ${target}. Add 1: count is ${found}.`,
        variables: { target, count: found, i },
        array: { name, items, changed: [i], done: before(i), pointers: { i } },
      })
    } else {
      recorder.step({
        line: 6,
        operation: 'compare',
        note: `Visit position ${i}: ${items[i]} is not ${target}.`,
        variables: { target, count: found, i },
        active: ['i'],
        array: { name, items, compared: [i], done: before(i), pointers: { i } },
      })
    }
  }
  recorder.step({ line: 11, operation: 'print', note: `Every item has been visited once. Print the count, ${found}.`, variables: { target, count: found }, active: ['count'], array: { name, items, done: before(items.length) }, printed: [String(found)] })
  return { answer: found, text: `The value ${target} appears ${found === 1 ? 'once' : `${found} times`}: the count is ${found}.` }
}

function trace({ numbers, job, target }) {
  const recorder = createRecorder({ code: PROGRAMS[job](formatField(NUMBERS, numbers), target) })
  recorder.step({
    line: 1,
    operation: 'declare',
    note: `An array of ${numbers.length === 1 ? '1 item' : `${numbers.length} items`}, to be visited from position 0 to position ${numbers.length - 1}.`,
    variables: {},
    array: { name, items: numbers },
  })
  const result = job === 'sum' ? sum(numbers, recorder) : job === 'largest' ? largest(numbers, recorder) : count(numbers, recorder, target)
  return recorder.finish(result)
}

export default {
  id: 'array-traverse',
  title: 'Visiting every item',
  views: ['array', 'variables'],
  inputs: [NUMBERS, JOB, TARGET],
  presets: [
    { label: 'The example: add up', input: { numbers: [4, 9, 2, 7], job: 'sum', target: 7 } },
    { label: 'Find the largest', input: { numbers: [4, 9, 2, 7], job: 'largest', target: 7 } },
    { label: 'Count the 7s', input: { numbers: [7, 3, 7, 7, 1], job: 'count', target: 7 } },
    { label: 'One item', input: { numbers: [6], job: 'largest', target: 6 } },
    { label: 'Eight items', input: { numbers: [3, 8, 1, 6, 9, 2, 7, 4], job: 'sum', target: 0 } },
  ],
  random: () => {
    const numbers = Array.from({ length: randomInteger(2, 8) }, () => randomInteger(1, 9))
    return { numbers, job: JOBS[randomInteger(0, 2)].value, target: numbers[randomInteger(0, numbers.length - 1)] }
  },
  complexity: {
    time: 'One visit for each item, whatever the job: twice as many items means twice as many visits.',
    space: 'Two or three variables, however many items there are.',
  },
  trace,
}
