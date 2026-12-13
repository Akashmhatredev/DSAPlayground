// The things that can be done to an array, each written once as real code.
//
// Every operation is ordinary JavaScript working on a copy of the array. Two
// counters go up as it works:
//
//   moved    a value copied from one position to another (a shift)
//   visited  a position read or written for any other reason
//
// Their sum is the operation's step count, so the number a learner is shown
// is the number of elements the code really moved or visited. Nothing is
// looked up from a formula: the tests check the counts against the formulas.
//
// Each operation can also describe its steps as it goes, which gives a trace
// for the visualizer shell, and has the program it runs, so that the code on
// screen is the code that ran. The array lab and several lesson visualizers
// are built on these.
import { createRecorder, formatValue } from './trace'

const silent = () => {}
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`
const list = (items) => `[${items.join(', ')}]`
const range = (items) => (items.length === 0 ? 'The array is empty, so it has no positions at all.' : `The positions run from 0 to ${items.length - 1}.`)

/**
 * The operations, in the order they are offered. `needs` says which of index
 * and value each one takes. `growth` is its worst case; `cost` says in words
 * how its steps depend on the array.
 */
export const OPERATIONS = Object.freeze([
  {
    id: 'get',
    label: 'Read a position',
    needs: ['index'],
    growth: 'constant',
    cost: 'One step, wherever the position is: the computer works out where it is and goes straight there.',
  },
  {
    id: 'set',
    label: 'Change a position',
    needs: ['index', 'value'],
    growth: 'constant',
    cost: 'One step, wherever the position is.',
  },
  {
    id: 'insert',
    label: 'Insert at a position',
    needs: ['index', 'value'],
    growth: 'linear',
    cost: 'Every item from the position onwards moves one place right: n − i moves, then one write. Inserting at the front moves everything.',
  },
  {
    id: 'delete',
    label: 'Delete at a position',
    needs: ['index'],
    growth: 'linear',
    cost: 'Every item after the position moves one place left: n − i − 1 moves, then the last place is given up.',
  },
  {
    id: 'push',
    label: 'Add to the end',
    needs: ['value'],
    growth: 'constant',
    cost: 'One step: nothing has to move, because nothing comes after the end.',
  },
  {
    id: 'pop',
    label: 'Remove from the end',
    needs: [],
    growth: 'constant',
    cost: 'One step: nothing has to move.',
  },
  {
    id: 'find',
    label: 'Find a value',
    needs: ['value'],
    growth: 'linear',
    cost: 'One step for each item looked at, until the value turns up. If it is not there, every item is looked at.',
  },
])

export const OPERATION_IDS = Object.freeze(OPERATIONS.map((operation) => operation.id))

/** The operation with this id, or null. */
export function operationById(id) {
  return OPERATIONS.find((operation) => operation.id === id) ?? null
}

// ---------------------------------------------------------------- the code

const PROGRAMS = {
  get: ({ items, index }) => `const items = ${list(items)}
const index = ${index}

if (index >= 0 && index < items.length) {
  console.log(items[index])
} else {
  console.log('There is no position ' + index)
}
`,

  set: ({ items, index, value }) => `const items = ${list(items)}
const index = ${index}
const value = ${value}

if (index >= 0 && index < items.length) {
  items[index] = value
} else {
  console.log('There is no position ' + index)
}

console.log(items)
`,

  insert: ({ items, index, value }) => `const items = ${list(items)}
const index = ${index}
const value = ${value}

if (index >= 0 && index <= items.length) {
  for (let i = items.length; i > index; i--) {
    items[i] = items[i - 1]
  }
  items[index] = value
} else {
  console.log('There is no position ' + index)
}

console.log(items)
`,

  delete: ({ items, index }) => `const items = ${list(items)}
const index = ${index}

if (index >= 0 && index < items.length) {
  for (let i = index; i < items.length - 1; i++) {
    items[i] = items[i + 1]
  }
  items.pop()
} else {
  console.log('There is no position ' + index)
}

console.log(items)
`,

  push: ({ items, value }) => `const items = ${list(items)}
const value = ${value}

items.push(value)

console.log(items)
`,

  pop: ({ items }) => `const items = ${list(items)}

if (items.length > 0) {
  items.pop()
} else {
  console.log('The array is empty')
}

console.log(items)
`,

  find: ({ items, value }) => `const items = ${list(items)}
const value = ${value}
let position = -1

for (let i = 0; i < items.length; i++) {
  if (items[i] === value) {
    position = i
    break
  }
}

console.log(position)
`,
}

/** The program an operation runs, with the array and the arguments written into it. */
export function operationCode(id, items, args = {}) {
  return PROGRAMS[id]({ items, ...args })
}

// ------------------------------------------------------- the operations

/*
 * Each one takes (items, args, record) and returns
 *   { items, printed, counts: { moved, visited }, error }
 * `items` is a new array: the one given is never changed. `error` is a
 * sentence when the operation was refused, and null otherwise. `record`,
 * when given, is called with a function that describes the step just taken.
 */
const RUNNERS = {
  get(given, { index }, record) {
    const items = [...given]
    const counts = { moved: 0, visited: 0 }
    const name = 'items'
    record(() => ({ line: 1, operation: 'declare', note: `The array holds ${plural(items.length, 'item')}.`, variables: {}, array: { name, items } }))
    record(() => ({ line: 2, operation: 'declare', note: `The position asked for is ${index}.`, variables: { index }, array: { name, items } }))

    if (index >= 0 && index < items.length) {
      record(() => ({
        line: 4,
        operation: 'check',
        note: `Position ${index} exists: it is between 0 and ${items.length - 1}.`,
        variables: { index },
        active: ['index'],
        array: { name, items, pointers: { index } },
      }))
      counts.visited += 1
      const printed = [formatValue(items[index])]
      record(() => ({
        line: 5,
        operation: 'read',
        note: `Go straight to position ${index} and read what it holds: ${formatValue(items[index])}. One step.`,
        variables: { index },
        array: { name, items, active: [index], pointers: { index } },
        printed,
      }))
      return { items, printed, counts, error: null }
    }

    const printed = [`There is no position ${index}`]
    record(() => ({
      line: 7,
      operation: 'refuse',
      note: `Position ${index} does not exist. ${range(items)} Nothing is read.`,
      variables: { index },
      active: ['index'],
      array: { name, items, outside: index, pointers: { index } },
      printed,
    }))
    return { items, printed, counts, error: `There is no position ${index}. ${range(items)}` }
  },

  set(given, { index, value }, record) {
    const items = [...given]
    const counts = { moved: 0, visited: 0 }
    const name = 'items'
    record(() => ({ line: 1, operation: 'declare', note: `The array holds ${plural(items.length, 'item')}.`, variables: {}, array: { name, items } }))
    record(() => ({ line: 3, operation: 'declare', note: `Put ${value} into position ${index}.`, variables: { index, value }, array: { name, items } }))

    if (index >= 0 && index < items.length) {
      record(() => ({
        line: 5,
        operation: 'check',
        note: `Position ${index} exists: it is between 0 and ${items.length - 1}.`,
        variables: { index, value },
        active: ['index'],
        array: { name, items, pointers: { index } },
      }))
      const old = items[index]
      items[index] = value
      counts.visited += 1
      record(() => ({
        line: 6,
        operation: 'write',
        note: `Go straight to position ${index} and replace ${old} with ${value}. Nothing else moves. One step.`,
        variables: { index, value },
        active: ['value'],
        array: { name, items, changed: [index], pointers: { index } },
      }))
      const printed = [formatValue(items)]
      record(() => ({ line: 11, operation: 'print', note: `Print the array: ${formatValue(items)}.`, variables: { index, value }, array: { name, items }, printed }))
      return { items, printed, counts, error: null }
    }

    const printed = [`There is no position ${index}`, formatValue(items)]
    record(() => ({
      line: 8,
      operation: 'refuse',
      note: `Position ${index} does not exist. ${range(items)} Nothing is changed.`,
      variables: { index, value },
      active: ['index'],
      array: { name, items, outside: index, pointers: { index } },
      printed: printed.slice(0, 1),
    }))
    record(() => ({ line: 11, operation: 'print', note: 'Print the array, just as it was.', variables: { index, value }, array: { name, items }, printed }))
    return { items, printed, counts, error: `There is no position ${index}. ${range(items)}` }
  },

  insert(given, { index, value }, record) {
    const items = [...given]
    const counts = { moved: 0, visited: 0 }
    const name = 'items'
    record(() => ({ line: 1, operation: 'declare', note: `The array holds ${plural(items.length, 'item')}.`, variables: {}, array: { name, items } }))
    record(() => ({ line: 3, operation: 'declare', note: `Insert ${value} at position ${index}.`, variables: { index, value }, array: { name, items } }))

    if (index >= 0 && index <= items.length) {
      const end = items.length
      record(() => ({
        line: 5,
        operation: 'check',
        note:
          index === end
            ? `Position ${index} is just past the end, which is allowed: the new item goes last.`
            : `Position ${index} exists, so there is room to insert there.`,
        variables: { index, value },
        active: ['index'],
        array: { name, items, pointers: index < end ? { index } : {} },
      }))

      if (index === end) {
        record(() => ({
          line: 6,
          operation: 'no shift',
          note: 'Nothing comes after the end, so nothing has to move.',
          variables: { index, value },
          array: { name, items },
        }))
      }

      for (let i = items.length; i > index; i--) {
        items[i] = items[i - 1]
        counts.moved += 1
        const at = i
        const done = counts.moved
        record(() => ({
          line: 7,
          operation: 'shift',
          note: `Copy ${items[at]} from position ${at - 1} to position ${at}. ${done === 1 ? 'Writing one place past the end makes the array one longer. ' : ''}That is ${plural(done, 'move')} so far.`,
          variables: { index, value, i: at },
          active: ['i'],
          array: { name, items, changed: [at], moves: [{ from: at - 1, to: at }], pointers: { i: at, index } },
        }))
      }

      items[index] = value
      counts.visited += 1
      record(() => ({
        line: 9,
        operation: 'write',
        note:
          counts.moved === 0
            ? `Put ${value} at position ${index}. One step in all.`
            : `Position ${index} is free to be written over: put ${value} there. ${plural(counts.moved, 'move')} and one write.`,
        variables: { index, value },
        active: ['value'],
        array: { name, items, changed: [index], pointers: { index } },
      }))
      const printed = [formatValue(items)]
      record(() => ({ line: 14, operation: 'print', note: `Print the array: ${formatValue(items)}.`, variables: { index, value }, array: { name, items }, printed }))
      return { items, printed, counts, error: null }
    }

    const printed = [`There is no position ${index}`, formatValue(items)]
    record(() => ({
      line: 11,
      operation: 'refuse',
      note: `Position ${index} is not a place an item can go. An item can be inserted at positions 0 to ${items.length}. Nothing is changed.`,
      variables: { index, value },
      active: ['index'],
      array: { name, items, outside: index, pointers: { index } },
      printed: printed.slice(0, 1),
    }))
    record(() => ({ line: 14, operation: 'print', note: 'Print the array, just as it was.', variables: { index, value }, array: { name, items }, printed }))
    return { items, printed, counts, error: `An item can be inserted at positions 0 to ${items.length}, not at ${index}.` }
  },

  delete(given, { index }, record) {
    const items = [...given]
    const counts = { moved: 0, visited: 0 }
    const name = 'items'
    record(() => ({ line: 1, operation: 'declare', note: `The array holds ${plural(items.length, 'item')}.`, variables: {}, array: { name, items } }))
    record(() => ({ line: 2, operation: 'declare', note: `Delete the item at position ${index}.`, variables: { index }, array: { name, items } }))

    if (index >= 0 && index < items.length) {
      const gone = items[index]
      record(() => ({
        line: 4,
        operation: 'check',
        note: `Position ${index} exists. It holds ${gone}, which is about to be written over.`,
        variables: { index },
        active: ['index'],
        array: { name, items, active: [index], pointers: { index } },
      }))

      if (index === items.length - 1) {
        record(() => ({
          line: 5,
          operation: 'no shift',
          note: 'It is the last item, so nothing comes after it and nothing has to move.',
          variables: { index },
          array: { name, items, pointers: { index } },
        }))
      }

      for (let i = index; i < items.length - 1; i++) {
        items[i] = items[i + 1]
        counts.moved += 1
        const at = i
        const done = counts.moved
        record(() => ({
          line: 6,
          operation: 'shift',
          note: `Copy ${items[at]} from position ${at + 1} to position ${at}, closing the gap. That is ${plural(done, 'move')} so far.`,
          variables: { index, i: at },
          active: ['i'],
          array: { name, items, changed: [at], moves: [{ from: at + 1, to: at }], pointers: { i: at, index } },
        }))
      }

      const last = items.length - 1
      record(() => ({
        line: 8,
        operation: 'trim',
        note:
          counts.moved === 0
            ? `Give up the last place, which held ${gone}. The array is one shorter.`
            : `The last place now holds a copy of ${items[last]}, which has already moved left. Give it up: the array is one shorter.`,
        variables: { index },
        array: { name, items, active: [last] },
      }))
      items.pop()
      counts.visited += 1
      const printed = [formatValue(items)]
      record(() => ({
        line: 13,
        operation: 'print',
        note: `Print the array: ${formatValue(items)}. ${plural(counts.moved, 'move')} and one place given up.`,
        variables: { index },
        array: { name, items },
        printed,
      }))
      return { items, printed, counts, error: null }
    }

    const printed = [`There is no position ${index}`, formatValue(items)]
    record(() => ({
      line: 10,
      operation: 'refuse',
      note: `Position ${index} does not exist. ${range(items)} Nothing is deleted.`,
      variables: { index },
      active: ['index'],
      array: { name, items, outside: index, pointers: { index } },
      printed: printed.slice(0, 1),
    }))
    record(() => ({ line: 13, operation: 'print', note: 'Print the array, just as it was.', variables: { index }, array: { name, items }, printed }))
    return {
      items,
      printed,
      counts,
      error: items.length === 0 ? 'The array is empty, so there is nothing to delete.' : `There is no position ${index}. ${range(items)}`,
    }
  },

  push(given, { value }, record) {
    const items = [...given]
    const counts = { moved: 0, visited: 0 }
    const name = 'items'
    record(() => ({ line: 1, operation: 'declare', note: `The array holds ${plural(items.length, 'item')}.`, variables: {}, array: { name, items } }))
    record(() => ({ line: 2, operation: 'declare', note: `The value to add is ${value}.`, variables: { value }, array: { name, items } }))
    items.push(value)
    counts.visited += 1
    const at = items.length - 1
    record(() => ({
      line: 4,
      operation: 'push',
      note: `Put ${value} in the next place after the end, position ${at}. Nothing else moves. One step.`,
      variables: { value },
      active: ['value'],
      array: { name, items, changed: [at] },
    }))
    const printed = [formatValue(items)]
    record(() => ({ line: 6, operation: 'print', note: `Print the array: ${formatValue(items)}.`, variables: { value }, array: { name, items }, printed }))
    return { items, printed, counts, error: null }
  },

  pop(given, args, record) {
    const items = [...given]
    const counts = { moved: 0, visited: 0 }
    const name = 'items'
    record(() => ({ line: 1, operation: 'declare', note: `The array holds ${plural(items.length, 'item')}.`, variables: {}, array: { name, items } }))

    if (items.length > 0) {
      const last = items.length - 1
      record(() => ({
        line: 3,
        operation: 'check',
        note: `The array is not empty. Its last item is ${items[last]}, at position ${last}.`,
        variables: {},
        array: { name, items, active: [last] },
      }))
      items.pop()
      counts.visited += 1
      record(() => ({ line: 4, operation: 'pop', note: 'Give up the last place. Nothing else moves. One step.', variables: {}, array: { name, items } }))
      const printed = [formatValue(items)]
      record(() => ({ line: 9, operation: 'print', note: `Print the array: ${formatValue(items)}.`, variables: {}, array: { name, items }, printed }))
      return { items, printed, counts, error: null }
    }

    const printed = ['The array is empty', formatValue(items)]
    record(() => ({
      line: 6,
      operation: 'refuse',
      note: 'The array is empty, so there is no last item to remove. Nothing is changed.',
      variables: {},
      array: { name, items, outside: 0 },
      printed: printed.slice(0, 1),
    }))
    record(() => ({ line: 9, operation: 'print', note: 'Print the array: still empty.', variables: {}, array: { name, items }, printed }))
    return { items, printed, counts, error: 'The array is empty, so there is nothing to remove.' }
  },

  find(given, { value }, record) {
    const items = [...given]
    const counts = { moved: 0, visited: 0 }
    const name = 'items'
    record(() => ({ line: 1, operation: 'declare', note: `The array holds ${plural(items.length, 'item')}.`, variables: {}, array: { name, items } }))
    let position = -1
    record(() => ({
      line: 3,
      operation: 'declare',
      note: `Look for ${value}. position starts at -1, which means “not found yet”.`,
      variables: { value, position },
      array: { name, items },
    }))

    const seen = []
    for (let i = 0; i < items.length; i++) {
      counts.visited += 1
      const at = i
      const looked = counts.visited
      if (items[i] === value) {
        position = i
        record(() => ({
          line: 7,
          operation: 'found',
          note: `Position ${at} holds ${value}. Found it after ${plural(looked, 'look')}, so stop.`,
          variables: { value, position, i: at },
          active: ['i'],
          array: { name, items, changed: [at], done: [...seen], pointers: { i: at } },
        }))
        break
      }
      record(() => ({
        line: 6,
        operation: 'compare',
        note: `Position ${at} holds ${items[at]}, which is not ${value}. Carry on.`,
        variables: { value, position, i: at },
        active: ['i'],
        array: { name, items, compared: [at], done: [...seen], pointers: { i: at } },
      }))
      seen.push(i)
    }

    const printed = [String(position)]
    record(() => ({
      line: 12,
      operation: 'print',
      note:
        position === -1
          ? `${value} is not in the array. Every one of the ${plural(items.length, 'item')} was looked at. Print -1.`
          : `Print the position: ${position}.`,
      variables: { value, position },
      active: ['position'],
      array: { name, items, changed: position === -1 ? [] : [position] },
      printed,
    }))
    return { items, printed, counts, error: null, found: position }
  },
}

/**
 * Runs an operation for real on a copy of `items`. Returns { items, printed,
 * counts: { moved, visited }, steps, error }: the array afterwards (the same
 * values when it was refused), what the program printed, what it did, and
 * why it was refused, if it was.
 */
export function runOperation(id, items, args = {}, record = silent) {
  const outcome = RUNNERS[id](items, args, record)
  return { ...outcome, steps: outcome.counts.moved + outcome.counts.visited }
}

/** A sentence saying what an operation did. */
function resultText(id, items, args, outcome) {
  if (outcome.error) return `Refused, so the array is still ${formatValue(outcome.items)}. ${outcome.error}`
  const { moved, visited } = outcome.counts
  const work = [moved > 0 ? plural(moved, 'move') : null, plural(visited, id === 'find' ? 'look' : 'step')].filter(Boolean).join(' and ')
  if (id === 'get') return `Position ${args.index} holds ${outcome.printed[0]}: ${work}.`
  if (id === 'find') return outcome.found === -1 ? `${args.value} is not in the array: ${work}.` : `${args.value} is at position ${outcome.found}: ${work}.`
  return `The array is now ${formatValue(outcome.items)}: ${work}.`
}

/** Runs an operation for real and records every step, for the visualizer shell. */
export function operationTrace(id, items, args = {}) {
  const recorder = createRecorder({ code: operationCode(id, items, args) })
  const outcome = runOperation(id, items, args, (describe) => recorder.step(describe()))
  return {
    ...recorder.finish({ answer: outcome.items, text: resultText(id, items, args, outcome) }),
    outcome,
  }
}

