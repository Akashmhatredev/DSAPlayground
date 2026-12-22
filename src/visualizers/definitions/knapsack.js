// The knapsack, from its lesson: each item has a weight and a value, the bag
// holds a limited weight, and each item goes in once or not at all. The table
// has a row for each number of items considered (0 to n) and a column for
// each room (0 to the capacity); each place reads the place above (the item
// left out) and, when the item fits, the place above and to the left by its
// weight (the item put in). Walking back up the table names the items taken.
import { lineFinder } from '../codeLines'
import { gridText, inWords, plural, randomList } from '../dpOps'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const ITEMS = {
  name: 'items',
  label: 'The items: weight, then value',
  kind: 'number-grid',
  min: 1,
  max: 20,
  maxRows: 4,
  minColumns: 2,
  maxColumns: 2,
  hint: 'From 1 to 4 items, each a weight and a value from 1 to 20, with a slash between the items: 2 3 / 3 4 / 4 5.',
}
const CAPACITY = { name: 'capacity', label: 'The room in the bag', kind: 'number', min: 1, max: 6, hint: 'The most weight the bag holds, from 1 to 6.' }

function trace({ items, capacity }) {
  const code = `function knapsack(items, capacity) {
  const best = []
  for (let i = 0; i <= items.length; i++) {
    best.push([])
    for (let c = 0; c <= capacity; c++) {
      if (i === 0) {
        best[i].push(0)
      } else {
        const [weight, value] = items[i - 1]
        let most = best[i - 1][c]
        if (weight <= c) {
          most = Math.max(most, best[i - 1][c - weight] + value)
        }
        best[i].push(most)
      }
    }
  }
  return best
}

const items = ${gridText(items)}
const capacity = ${capacity}
const best = knapsack(items, capacity)
console.log('Best value: ' + best[items.length][capacity])
let c = capacity
for (let i = items.length; i >= 1; i--) {
  if (best[i][c] !== best[i - 1][c]) {
    console.log('Take item ' + i)
    c = c - items[i - 1][0]
  }
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const n = items.length
  const best = []
  const printed = []
  const table = () => Array.from({ length: n + 1 }, (unused, i) => Array.from({ length: capacity + 1 }, (alsoUnused, c) => best[i]?.[c] ?? null))
  const step = (line, operation, note, variables, extra = {}) =>
    recorder.step({ line, operation, note, variables, dp: { name: 'best: a row for each number of items, a column for each room', rows: table(), ...extra }, printed: [...printed] })
  const itemWords = (i) => `item ${i} (weight ${items[i - 1][0]}, value ${items[i - 1][1]})`

  best.push(Array(capacity + 1).fill(0))
  step(at('best[i].push(0)'), 'fill', `Row 0 is for no items at all: whatever the room, the best value is 0. Every other row adds one more item, ${plural(n, 'item')} in all.`, { capacity }, { done: best[0].map((unused, c) => [0, c]) })
  let filled = capacity + 1
  for (let i = 1; i <= n; i += 1) {
    const [weight, value] = items[i - 1]
    best.push([])
    for (let c = 0; c <= capacity; c += 1) {
      const above = best[i - 1][c]
      let most = above
      let note
      if (weight <= c) {
        const rest = best[i - 1][c - weight]
        most = Math.max(above, rest + value)
        const choice = rest + value > above ? `Putting it in is better: ${most}.` : rest + value === above ? `Both give ${most}.` : `Leaving it out is better: ${most}.`
        note = `Room ${c}, ${itemWords(i)}: leave it out and keep ${above}, from the place above; or put it in: its ${value}, plus ${rest} from the ${c - weight} of room it leaves, is ${rest + value}. ${choice}`
      } else {
        note = `Room ${c}, ${itemWords(i)}: it weighs more than ${c}, so it cannot go in. Keep the best without it, from the place above: ${above}.`
      }
      best[i].push(most)
      filled += 1
      step(at('best[i].push(most)'), 'fill', note, { capacity, i, c, weight, value, most }, { active: [i, c], reads: weight <= c ? [[i - 1, c], [i - 1, c - weight]] : [[i - 1, c]] })
    }
  }

  const total = best[n][capacity]
  printed.push(`Best value: ${total}`)
  step(
    at("console.log('Best value: ' + best[items.length][capacity])"),
    'print',
    `The table is full. The bottom right place, all ${plural(n, 'item')} with room ${capacity}, is the best value: ${total}. Print it, then walk back up the table to find the items.`,
    { capacity, total },
    { path: [[n, capacity]] },
  )

  const taken = []
  const path = [[n, capacity]]
  let c = capacity
  for (let i = n; i >= 1; i -= 1) {
    if (best[i][c] !== best[i - 1][c]) {
      taken.push(i)
      printed.push(`Take item ${i}`)
      const weight = items[i - 1][0]
      step(
        at("console.log('Take item ' + i)"),
        'take',
        `Row ${i}, room ${c}: ${best[i][c]} is more than ${best[i - 1][c]} in the row above, so item ${i} must be in the bag. Its weight ${weight} leaves room ${c - weight} for the items before it.`,
        { capacity, i, c },
        { active: [i, c], reads: [[i - 1, c]], path: [...path] },
      )
      c -= weight
    } else {
      step(at('if (best[i][c] !== best[i - 1][c])'), 'leave', `Row ${i}, room ${c}: ${best[i][c]}, the same as in the row above. The best here does not need item ${i}: leave it out.`, { capacity, i, c }, { active: [i, c], reads: [[i - 1, c]], path: [...path] })
    }
    path.push([i - 1, c])
  }
  const chosen = [...taken].reverse()
  const weight = chosen.reduce((sum, i) => sum + items[i - 1][0], 0)
  step(
    at('for (let i = items.length; i >= 1; i--)'),
    'done',
    chosen.length
      ? `The walk reached row 0. ${chosen.length === 1 ? 'Item' : 'Items'} ${inWords(chosen.map(String))}: weight ${weight} of the ${capacity} allowed, value ${total}.`
      : `The walk reached row 0 without taking anything: no item fits in a room of ${capacity}.`,
    { capacity, total },
    { path },
  )

  return recorder.finish(
    {
      answer: [total, ...taken],
      text: chosen.length ? `The best value is ${total}, from ${chosen.length === 1 ? 'item' : 'items'} ${inWords(chosen.map(String))}, weighing ${weight} in all.` : `The best value is ${total}: no item fits in a room of ${capacity}.`,
    },
    { counted: `${plural(filled, 'place')} filled, then ${plural(n, 'row')} checked on the walk back.` },
  )
}

export default {
  id: 'knapsack',
  title: 'The knapsack: the best value for every room',
  views: ['dp', 'variables'],
  inputs: [ITEMS, CAPACITY],
  presets: [
    {
      label: 'The example',
      input: {
        items: [
          [2, 3],
          [3, 4],
          [4, 5],
        ],
        capacity: 5,
      },
    },
    {
      label: 'The most valuable item is not best',
      input: {
        items: [
          [1, 6],
          [2, 10],
          [3, 12],
        ],
        capacity: 5,
      },
    },
    { label: 'A single item that fits', input: { items: [[3, 7]], capacity: 4 } },
    {
      label: 'Nothing fits',
      input: {
        items: [
          [8, 9],
          [7, 20],
        ],
        capacity: 6,
      },
    },
    {
      label: 'The largest table',
      input: {
        items: [
          [1, 1],
          [3, 4],
          [4, 5],
          [5, 7],
        ],
        capacity: 6,
      },
    },
  ],
  random: () => ({ items: randomList(1, 4, () => [randomInteger(1, 7), randomInteger(1, 20)]), capacity: randomInteger(2, 6) }),
  complexity: {
    time: 'Every place of the table, one for each item and each room, is filled once from at most two others: the work grows with the items times the room.',
    space: 'The table keeps one best value for each number of items and each room: memory grows with the items times the room.',
  },
  trace,
}
