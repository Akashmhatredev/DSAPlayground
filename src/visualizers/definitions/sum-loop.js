// A loop adding up a list: the basket from the fourth lesson, for any prices.
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'prices',
  label: 'Prices',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 8,
  hint: 'Up to 8 whole numbers from 0 to 99, separated by commas. Leave it empty for an empty basket.',
}

function trace({ prices }) {
  const code = `const prices = [${formatField(FIELD, prices)}]
let total = 0

for (const price of prices) {
  total = total + price
}

console.log(total)
`
  const recorder = createRecorder({ code })
  const name = 'prices'
  const done = []

  recorder.step({
    line: 1,
    operation: 'declare',
    note: prices.length === 0 ? 'The list of prices is empty.' : `The list holds ${prices.length === 1 ? '1 price' : `${prices.length} prices`}.`,
    variables: {},
    array: { name, items: prices },
  })

  let total = 0
  recorder.step({
    line: 2,
    operation: 'declare',
    note: 'total starts at 0, because nothing has been added yet.',
    variables: { total },
    array: { name, items: prices },
  })

  for (const [index, price] of prices.entries()) {
    recorder.step({
      line: 4,
      operation: 'next item',
      note: `Iteration ${index + 1}: price holds the next item, ${price}.`,
      variables: { total, price },
      array: { name, items: prices, active: [index], done: [...done], pointers: { price: index } },
    })

    const before = total
    total = total + price
    done.push(index)
    recorder.step({
      line: 5,
      operation: 'add',
      note: `The loop body: ${before} + ${price} is ${total}. Assign ${total} to total.`,
      variables: { total, price },
      active: ['price'],
      array: { name, items: prices, done: [...done], pointers: { price: index } },
    })
  }

  recorder.step({
    line: 4,
    operation: 'loop ends',
    note: prices.length === 0 ? 'There are no items, so the loop body never runs.' : 'No items are left, so the loop ends.',
    variables: { total },
    array: { name, items: prices, done: [...done] },
  })

  recorder.step({
    line: 8,
    operation: 'print',
    note: `Print what total holds: ${total}.`,
    variables: { total },
    active: ['total'],
    array: { name, items: prices, done: [...done] },
    printed: [String(total)],
  })

  return recorder.finish({ answer: total, text: `The prices add up to ${total}.` })
}

export default {
  id: 'sum-loop',
  title: 'A loop adding up a list',
  views: ['array', 'variables'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { prices: [3, 5, 2] } },
    { label: 'An empty basket', input: { prices: [] } },
    { label: 'One item', input: { prices: [7] } },
    { label: 'Six items', input: { prices: [1, 2, 3, 4, 5, 6] } },
    { label: 'Free items', input: { prices: [0, 0, 4] } },
  ],
  random: () => ({ prices: Array.from({ length: randomInteger(2, 6) }, () => randomInteger(1, 20)) }),
  complexity: {
    time: 'One iteration for each item. Twice as many items means twice as many additions.',
    space: 'Two variables, however long the list is.',
  },
  trace,
}
