// Every subset of a list, by backtracking: for each item, first take it and
// explore, then undo that choice and explore without it. Each complete set of
// choices is one subset, printed when every item has been decided.
import { formatField, randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'items',
  label: 'The items',
  kind: 'number-list',
  min: 1,
  max: 9,
  minItems: 0,
  maxItems: 4,
  hint: 'From 0 to 4 whole numbers from 1 to 9. Each one doubles the number of subsets.',
}

const LINE = { start: 1, check: 2, print: 3, take: 6, takeCall: 7, undo: 8, skipCall: 9, first: 12 }

const shown = (list) => `[${list.join(', ')}]`

function trace({ items }) {
  const code = `function subsets(items, index, chosen) {
  if (index === items.length) {
    console.log(\`[\${chosen.join(', ')}]\`)
    return
  }
  chosen.push(items[index])
  subsets(items, index + 1, chosen)
  chosen.pop()
  subsets(items, index + 1, chosen)
}

subsets([${formatField(FIELD, items)}], 0, [])
`
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const chosen = []
  const printed = []
  const step = (line, operation, note, index) =>
    recorder.step({
      line,
      operation,
      note,
      ...calls.snapshot(),
      array: { name: 'items', items, active: index < items.length ? [index] : [], done: Array.from({ length: Math.min(index, items.length) }, (unused, position) => position) },
      variables: { index, chosen },
      printed,
    })

  function subsets(index, choice, how) {
    const id = calls.call('subsets', { index }, { label: shown(chosen), choice })
    if (index === items.length) {
      printed.push(shown(chosen))
      calls.returning(id)
      step(LINE.print, 'print', `${how} Every item has been decided, so ${shown(chosen)} is one complete subset: print it.`, index)
      calls.leave(id, undefined, { state: 'solution' })
      return
    }
    step(index === 0 && chosen.length === 0 && choice === '' ? LINE.first : choice.startsWith('take') ? LINE.takeCall : LINE.skipCall, 'call', `${how} Now decide about item ${index}, which is ${items[index]}.`, index)

    chosen.push(items[index])
    subsets(index + 1, `take ${items[index]}`, `Choose to take ${items[index]}: chosen is ${shown(chosen)}. Explore everything that can follow.`)

    chosen.pop()
    step(LINE.undo, 'undo', `Back from every subset that takes ${items[index]}. Undo that choice: chosen is ${shown(chosen)} again.`, index)
    subsets(index + 1, `leave ${items[index]}`, `Now explore everything that leaves ${items[index]} out.`)
    calls.returning(id)
    step(LINE.skipCall, 'return', `Both choices for ${items[index]} have been explored, so this call is finished.`, index)
    calls.leave(id)
  }

  subsets(0, '', 'The program calls subsets with index 0 and nothing chosen.')
  step(LINE.first, 'end', `Every choice has been explored and every call has finished: ${printed.length} ${printed.length === 1 ? 'subset was' : 'subsets were'} printed.`, items.length)

  return recorder.finish(
    { answer: [...printed], text: printed.length === 1 ? `There is 1 subset: ${printed[0]}, the empty one.` : `There are ${printed.length} subsets, starting with ${printed[0]} and ending with ${printed.at(-1)}.` },
    { counted: `${calls.made} ${calls.made === 1 ? 'call' : 'calls'}: ${printed.length} complete ${printed.length === 1 ? 'subset' : 'subsets'}, and ${calls.made - printed.length} calls that made a choice.` },
  )
}

export default {
  id: 'subsets',
  title: 'Every subset: take it, or leave it',
  views: ['choices', 'array', 'calls'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { items: [1, 2, 3] } },
    { label: 'No items', input: { items: [] } },
    { label: 'One item', input: { items: [5] } },
    { label: 'Four items', input: { items: [1, 2, 3, 4] } },
    { label: 'The same item twice', input: { items: [2, 2] } },
  ],
  random: () => ({ items: Array.from({ length: randomInteger(1, 4) }, () => randomInteger(1, 9)) }),
  complexity: {
    time: 'Every item doubles the number of subsets, so the calls grow exponentially: 2 to the power of the number of items complete subsets, each printed.',
    space: 'Only the choices on the current path are open at once: one call for each item, plus chosen, which holds at most every item.',
  },
  trace,
}
