// Variables being declared, read and assigned: the basket total from the
// second lesson, with the learner's own numbers.
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

function trace({ price, quantity, newQuantity }) {
  const code = `const price = ${price}
let quantity = ${quantity}
let total = price * quantity
console.log(total)

quantity = ${newQuantity}
total = price * quantity
console.log(total)
`
  const recorder = createRecorder({ code })
  const printed = []
  const variables = {}

  variables.price = price
  recorder.step({
    line: 1,
    operation: 'declare',
    note: `Declare price and assign it ${price}. It is a const, so it will hold ${price} for the whole program.`,
    variables,
  })

  variables.quantity = quantity
  recorder.step({
    line: 2,
    operation: 'declare',
    note: `Declare quantity and assign it ${quantity}. It is a let, so it can be given a new value later.`,
    variables,
  })

  variables.total = variables.price * variables.quantity
  recorder.step({
    line: 3,
    operation: 'declare',
    note: `The right-hand side is worked out first: ${price} × ${quantity} is ${variables.total}. Then total is declared and assigned ${variables.total}.`,
    variables,
    active: ['price', 'quantity'],
  })

  printed.push(String(variables.total))
  recorder.step({
    line: 4,
    operation: 'print',
    note: `Print what total holds: ${variables.total}.`,
    variables,
    active: ['total'],
    printed,
  })

  const before = variables.total
  variables.quantity = newQuantity
  recorder.step({
    line: 6,
    operation: 'assign',
    note:
      newQuantity === quantity
        ? `Assign ${newQuantity} to quantity. It held ${quantity} already, so nothing looks different.`
        : `Assign ${newQuantity} to quantity. The ${quantity} is gone. Notice that total still holds ${before}: it does not update by itself.`,
    variables,
    printed,
  })

  variables.total = variables.price * variables.quantity
  recorder.step({
    line: 7,
    operation: 'assign',
    note: `Work the sum out again with the new quantity: ${price} × ${newQuantity} is ${variables.total}. Assign that to total.`,
    variables,
    active: ['price', 'quantity'],
    printed,
  })

  printed.push(String(variables.total))
  recorder.step({
    line: 8,
    operation: 'print',
    note: `Print what total holds now: ${variables.total}.`,
    variables,
    active: ['total'],
    printed,
  })

  return recorder.finish({ answer: [...printed], text: `The program printed ${printed[0]} and then ${printed[1]}.` })
}

const number = (name, label, max) => ({ name, label, kind: 'number', min: 0, max })

export default {
  id: 'basket-total',
  title: 'Variables holding and changing values',
  views: ['variables'],
  inputs: [
    { ...number('price', 'Price', 999), hint: 'A whole number from 0 to 999.' },
    { ...number('quantity', 'Quantity at first', 99), hint: 'A whole number from 0 to 99.' },
    { ...number('newQuantity', 'Quantity afterwards', 99), hint: 'A whole number from 0 to 99.' },
  ],
  presets: [
    { label: 'The example', input: { price: 40, quantity: 2, newQuantity: 3 } },
    { label: 'Nothing in the basket', input: { price: 40, quantity: 0, newQuantity: 5 } },
    { label: 'Quantity stays the same', input: { price: 15, quantity: 4, newQuantity: 4 } },
    { label: 'A free item', input: { price: 0, quantity: 3, newQuantity: 9 } },
  ],
  random: () => ({ price: randomInteger(1, 60), quantity: randomInteger(1, 9), newQuantity: randomInteger(1, 9) }),
  complexity: {
    time: 'Seven lines, each a small fixed amount of work. Bigger numbers do not make it slower.',
    space: 'Three variables, so three places in memory.',
  },
  trace,
}
