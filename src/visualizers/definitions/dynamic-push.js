// Pushing into an array that has to grow. The storage has a fixed number of
// places; when it is full, a bigger one is made and every value is copied
// across. Counting the copies shows why pushing is still cheap on average.
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const VALUES = {
  name: 'values',
  label: 'The values to push, in order',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 99, separated by commas.',
}
const CAPACITY = {
  name: 'capacity',
  label: 'Places to start with',
  kind: 'number',
  min: 1,
  max: 4,
  hint: 'A whole number from 1 to 4: how many places the storage has before it first grows.',
}

const plural = (count, word, many = `${word}s`) => `${count} ${count === 1 ? word : many}`

function trace({ values, capacity: start }) {
  const pushes = values.map((value) => `push(${value})`).join('\n')
  const code = `let capacity = ${start}
let storage = new Array(capacity)
let length = 0
let copies = 0

function push(value) {
  if (length === capacity) {
    capacity = capacity * 2
    const bigger = new Array(capacity)
    for (let i = 0; i < length; i++) {
      bigger[i] = storage[i]
      copies = copies + 1
    }
    storage = bigger
  }
  storage[length] = value
  length = length + 1
}

${pushes}

console.log(length)
console.log(capacity)
console.log(copies)
`
  const recorder = createRecorder({ code })
  const firstPush = 20
  const printLine = firstPush + values.length + 1

  let capacity = start
  let storage = new Array(capacity)
  let length = 0
  let copies = 0
  const stored = () => storage.slice(0, length)
  const view = (extra = {}) => ({ name: 'storage', items: stored(), capacity, ...extra })

  recorder.step({ line: 1, operation: 'declare', note: `The storage will have ${plural(capacity, 'place')} to begin with.`, variables: { capacity }, array: null })
  recorder.step({
    line: 2,
    operation: 'make storage',
    note: `Make the storage: ${plural(capacity, 'empty place')}, side by side.`,
    variables: { capacity },
    array: view(),
  })
  recorder.step({ line: 4, operation: 'declare', note: 'No values yet, and no copies made yet.', variables: { capacity, length, copies }, array: view() })

  values.forEach((value, call) => {
    const line = firstPush + call
    recorder.step({
      line,
      operation: 'push',
      note: `push(${value}): add ${value} to the end. ${length === capacity ? 'Every place is taken.' : `There ${capacity - length === 1 ? 'is 1 empty place' : `are ${capacity - length} empty places`}.`}`,
      variables: { capacity, length, copies, value },
      active: ['value'],
      array: view(),
    })

    if (length === capacity) {
      capacity = capacity * 2
      const bigger = new Array(capacity)
      recorder.step({
        line: 9,
        operation: 'grow',
        note: `The storage is full, and it cannot be stretched. Make a bigger one with ${capacity} places: twice as many.`,
        variables: { capacity, length, copies, value, storage: stored() },
        array: { name: 'bigger', items: [], capacity },
      })
      for (let i = 0; i < length; i++) {
        bigger[i] = storage[i]
        copies = copies + 1
        recorder.step({
          line: 11,
          operation: 'copy',
          note: `Copy ${storage[i]} from position ${i} of the old storage into the new one. That is ${plural(copies, 'copy', 'copies')} in all so far.`,
          variables: { capacity, length, copies, value, i, storage: stored() },
          active: ['i'],
          array: { name: 'bigger', items: bigger.slice(0, i + 1), capacity, changed: [i] },
        })
      }
      storage = bigger
      recorder.step({
        line: 14,
        operation: 'switch',
        note: 'From now on the new storage is the storage. The old one is no longer used.',
        variables: { capacity, length, copies, value },
        array: view(),
      })
    } else {
      recorder.step({ line: 7, operation: 'room', note: 'There is room, so nothing has to be copied.', variables: { capacity, length, copies, value }, array: view() })
    }

    storage[length] = value
    length = length + 1
    recorder.step({
      line: 16,
      operation: 'write',
      note: `Put ${value} in position ${length - 1}. The array now holds ${plural(length, 'value')}.`,
      variables: { capacity, length, copies, value },
      array: view({ changed: [length - 1] }),
    })
  })

  const printed = [String(length), String(capacity), String(copies)]
  recorder.step({ line: printLine, operation: 'print', note: `Print the length: ${length}.`, variables: { capacity, length, copies }, array: view(), printed: printed.slice(0, 1) })
  recorder.step({ line: printLine + 1, operation: 'print', note: `Print the number of places: ${capacity}.`, variables: { capacity, length, copies }, array: view(), printed: printed.slice(0, 2) })
  recorder.step({
    line: printLine + 2,
    operation: 'print',
    note: `Print the copies: ${copies}. That is fewer than 2 for each value pushed.`,
    variables: { capacity, length, copies },
    active: ['copies'],
    array: view(),
    printed,
  })

  return recorder.finish({
    answer: [length, capacity, copies],
    text: `After ${plural(length, 'push', 'pushes')}, the storage has ${plural(capacity, 'place')}, and growing it took ${plural(copies, 'copy', 'copies')}.`,
  })
}

export default {
  id: 'dynamic-push',
  title: 'Pushing into an array that has to grow',
  views: ['array', 'variables'],
  inputs: [VALUES, CAPACITY],
  presets: [
    { label: 'The example', input: { values: [4, 9, 2, 7, 5], capacity: 2 } },
    { label: 'Starting with 1 place', input: { values: [4, 9, 2, 7, 5, 1, 8, 3], capacity: 1 } },
    { label: 'Room for everything', input: { values: [4, 9, 2], capacity: 4 } },
    { label: 'Exactly full', input: { values: [4, 9, 2, 7], capacity: 2 } },
    { label: 'One value', input: { values: [6], capacity: 1 } },
  ],
  random: () => ({ values: Array.from({ length: randomInteger(3, 8) }, () => randomInteger(1, 50)), capacity: randomInteger(1, 3) }),
  complexity: {
    time: 'Most pushes take one step. A push into a full array copies every value first, but that happens less and less often, so the copies come to fewer than 2 for each push.',
    space: 'The storage has at most twice as many places as there are values, so the memory grows in step with the array.',
  },
  trace,
}
