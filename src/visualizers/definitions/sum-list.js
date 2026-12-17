// Adding up a list with a function that calls itself, from the lesson on the
// base case and the recursive case. Each call adds one item to the total of
// the items after it; a call that is past the end returns 0 without calling
// again, and that is the base case.
import { formatField, randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'numbers',
  label: 'The list to add up',
  kind: 'number-list',
  min: -99,
  max: 99,
  minItems: 0,
  maxItems: 6,
  hint: 'From 0 to 6 whole numbers, separated by commas. Each one adds a call.',
}

const LINE = { start: 1, check: 2, base: 3, recursive: 5, first: 8, print: 9 }

function trace({ numbers }) {
  const list = `[${formatField(FIELD, numbers)}]`
  const code = `function sumFrom(numbers, index) {
  if (index === numbers.length) {
    return 0
  }
  return numbers[index] + sumFrom(numbers, index + 1)
}

const total = sumFrom(${list}, 0)
console.log(total)
`
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const done = []
  const step = (line, operation, note, index = null) =>
    recorder.step({
      line,
      operation,
      note,
      ...calls.snapshot(),
      array: { name: 'numbers', items: numbers, done: [...done], active: index !== null && index < numbers.length ? [index] : [], pointers: index !== null && index < numbers.length ? { index } : {} },
      printed: [],
    })

  function sumFrom(index) {
    const id = calls.call('sumFrom', { index }, { label: `sumFrom(numbers, ${index})` })
    step(
      index === 0 ? LINE.first : LINE.recursive,
      'call',
      index === 0
        ? `The program calls sumFrom with the list and index 0: add up the whole list.`
        : `sumFrom(numbers, ${index - 1}) needs the total of the items from index ${index} on, so it calls sumFrom(numbers, ${index}) and waits.`,
      index,
    )

    const base = index === numbers.length
    step(LINE.check, 'compare', `Is index ${index} equal to the length, ${numbers.length}? ${base ? 'Yes: there are no items left. This is the base case.' : 'No: there are items left, so this is the recursive case.'}`, index)

    if (base) {
      calls.returning(id, 0)
      step(LINE.base, 'return', 'The base case returns 0: the total of no items at all. It calls nothing, so the calls stop here.', index)
      calls.leave(id, 0)
      return 0
    }

    const rest = sumFrom(index + 1)
    const total = numbers[index] + rest
    done.push(index)
    calls.returning(id, total)
    step(LINE.recursive, 'return', `sumFrom(numbers, ${index + 1}) gave back ${rest}. Add the item at index ${index}: ${numbers[index]} + ${rest} is ${total}. Return ${total}.`, index)
    calls.leave(id, total)
    return total
  }

  const total = sumFrom(0)
  recorder.step({
    line: LINE.print,
    operation: 'print',
    note: `Every call has finished. total holds ${total}: print it.`,
    ...calls.snapshot(),
    array: { name: 'numbers', items: numbers, done: [...done] },
    printed: [String(total)],
  })

  return recorder.finish(
    { answer: total, text: `The numbers add up to ${total}, worked out by ${numbers.length + 1} calls of sumFrom.` },
    { counted: `${numbers.length + 1} calls: one for each item, and one more for the base case.` },
  )
}

export default {
  id: 'sum-list',
  title: 'Adding up a list: the base case and the recursive case',
  views: ['array', 'calls'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { numbers: [3, 5, 2] } },
    { label: 'An empty list', input: { numbers: [] } },
    { label: 'One item', input: { numbers: [8] } },
    { label: 'Negative numbers', input: { numbers: [4, -6, 1, -2] } },
    { label: 'Six items', input: { numbers: [1, 2, 3, 4, 5, 6] } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(2, 5) }, () => randomInteger(1, 20)) }),
  complexity: {
    time: 'One call for each item, plus one for the base case, each doing a fixed amount of work: the work grows in step with the length of the list.',
    space: 'Every call waits for the one after it, so as many calls are open at once as there are items, plus one.',
  },
  trace,
}
