// Every arrangement of a list, by backtracking: fill the arrangement one place
// at a time, trying each item not used yet, and undo each choice once
// everything that can follow it has been explored.
import { formatField, randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'items',
  label: 'The items',
  kind: 'number-list',
  min: 1,
  max: 9,
  minItems: 1,
  maxItems: 3,
  hint: 'From 1 to 3 whole numbers from 1 to 9. 3 items already give 6 arrangements and 16 calls.',
}

const LINE = { check: 2, print: 3, choose: 12, undo: 13, end: 15, first: 19 }

const shown = (list) => `[${list.join(', ')}]`

function trace({ items }) {
  const code = `function arrange(items, used, current) {
  if (current.length === items.length) {
    console.log(\`[\${current.join(', ')}]\`)
    return
  }
  for (let i = 0; i < items.length; i++) {
    if (used[i]) {
      continue
    }
    used[i] = true
    current.push(items[i])
    arrange(items, used, current)
    current.pop()
    used[i] = false
  }
}

const items = [${formatField(FIELD, items)}]
arrange(items, items.map(() => false), [])
`
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const used = items.map(() => false)
  const current = []
  const printed = []
  const step = (line, operation, note, active = null) =>
    recorder.step({
      line,
      operation,
      note,
      ...calls.snapshot(),
      array: { name: 'items', items, done: used.flatMap((taken, index) => (taken ? [index] : [])), active: active === null ? [] : [active], pointers: active === null ? {} : { i: active } },
      variables: { current, used },
      printed,
    })

  function arrange(choice, how, line) {
    const id = calls.call('arrange', { current: [...current] }, { label: shown(current), choice })
    if (current.length === items.length) {
      printed.push(shown(current))
      calls.returning(id)
      step(LINE.print, 'print', `${how} Every place is filled: ${shown(current)} is one arrangement. Print it.`)
      calls.leave(id, undefined, { state: 'solution' })
      return
    }
    step(line, 'call', `${how} ${current.length === 0 ? 'Nothing is placed yet.' : `So far: ${shown(current)}.`} Try each item that is not used yet for place ${current.length}.`)

    for (let i = 0; i < items.length; i += 1) {
      if (used[i]) continue
      used[i] = true
      current.push(items[i])
      arrange(`put ${items[i]}`, `Item ${i}, which is ${items[i]}, is free: use it next.`, LINE.choose)
      current.pop()
      used[i] = false
      step(LINE.undo, 'undo', `Every arrangement that starts ${shown([...current, items[i]])} has been printed. Undo: take ${items[i]} back out, so it is free again.`, i)
    }

    calls.returning(id)
    step(LINE.end, 'return', `Every free item has been tried in place ${current.length}. This call is finished.`)
    calls.leave(id)
  }

  arrange('', 'The program calls arrange with nothing placed and nothing used.', LINE.first)
  step(LINE.first, 'end', `Every call has finished: ${printed.length} ${printed.length === 1 ? 'arrangement was' : 'arrangements were'} printed.`)

  return recorder.finish(
    { answer: [...printed], text: printed.length === 1 ? `There is 1 arrangement: ${printed[0]}.` : `There are ${printed.length} arrangements, starting with ${printed[0]} and ending with ${printed.at(-1)}.` },
    { counted: `${calls.made} ${calls.made === 1 ? 'call' : 'calls'}, ${printed.length} of them complete arrangements.` },
  )
}

export default {
  id: 'permutations',
  title: 'Every arrangement: choose, explore, undo',
  views: ['choices', 'array', 'calls'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { items: [1, 2, 3] } },
    { label: 'One item', input: { items: [7] } },
    { label: 'Two items', input: { items: [1, 2] } },
    { label: 'Two the same', input: { items: [4, 4, 5] } },
  ],
  random: () => ({ items: Array.from({ length: randomInteger(2, 3) }, () => randomInteger(1, 9)) }),
  complexity: {
    time: 'A list of n items has n × (n − 1) × ... × 1 arrangements, n factorial, and each one is built and printed: factorial time.',
    space: 'The calls open at once are one for each place filled so far, plus current and used: the memory grows in step with the number of items.',
  },
  trace,
}
