// Paying an amount with coins, from the lesson that introduces greedy
// algorithms: put the coins in order, largest first, and take each coin for as
// long as it still fits in what is left to pay. The run says honestly when
// this way gets stuck with something left that no coin fits. Whether some
// other mix of coins would have done better is not claimed here: that is the
// question of a later lesson, which counts both.
import { count, listInWords } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const COINS = { name: 'coins', label: 'The coins', kind: 'number-list', min: 1, max: 50, minItems: 1, maxItems: 5, hint: 'From 1 to 5 coin values, each a whole number from 1 to 50, separated by commas. Each coin can be used as often as you like.' }
const AMOUNT = { name: 'amount', label: 'The amount to pay', kind: 'number', min: 0, max: 30, hint: 'A whole number from 0 to 30, so that the coins taken stay easy to count.' }

/** The coins taken, as they are added up: "25 + 1 + 1". */
const sumText = (taken) => taken.join(' + ')

function trace({ coins, amount }) {
  const call = `const [taken, left] = payLargestFirst([${coins.join(', ')}], ${amount})`
  const code = `function payLargestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  const taken = []
  let left = amount
  for (const coin of sorted) {
    while (coin <= left) {
      taken.push(coin)
      left = left - coin
    }
  }
  return [taken, left]
}

${call}
console.log('Coins taken: [' + taken.join(', ') + ']')
console.log('Left to pay: ' + left)`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const sorted = coins.slice().sort((a, b) => b - a)
  const taken = []
  const printed = []
  let left = amount
  let checks = 0
  const step = (line, operation, note, variables, array) => recorder.step({ line, operation, note, variables, array, printed: [...printed] })
  // The coins in order, the ones before `position` finished with, the one at `position` in `state`.
  const sortedArray = (position, state = 'active') => ({
    name: 'sorted',
    items: sorted,
    done: Array.from({ length: Math.min(position, sorted.length) }, (unused, index) => index),
    [state]: position < sorted.length ? [position] : [],
    pointers: position < sorted.length ? { coin: position } : {},
  })

  step(
    at(call),
    'call',
    amount === 0
      ? `Pay 0 with coins of ${listInWords(coins.map(String))}. There is nothing to pay, but the code still runs.`
      : `Pay ${amount} with coins of ${listInWords(coins.map(String))}. Each time, take the largest coin that still fits.`,
    { amount },
    { name: 'coins', items: coins },
  )
  step(
    at('const sorted = coins.slice()'),
    'sort',
    sorted.length === 1 ? `Copy the coins: with one coin, ${sorted[0]}, the order is already settled.` : `Copy the coins and put them in order, largest first: ${sorted.join(', ')}. The largest coin is tried first.`,
    { amount },
    { name: 'sorted', items: sorted },
  )
  step(at('let left = amount'), 'start', `Nothing is taken yet, so all ${amount} is left to pay.`, { amount, taken, left }, { name: 'sorted', items: sorted })

  for (const [position, coin] of sorted.entries()) {
    const takenBefore = taken.length
    while (coin <= left) {
      checks += 1
      const before = left
      taken.push(coin)
      left = left - coin
      step(
        at('left = left - coin'),
        'take',
        `${coin} fits in the ${before} left: take it. ${before} - ${coin} = ${left} left to pay.`,
        { amount, taken, left, coin },
        sortedArray(position, 'changed'),
      )
    }
    checks += 1
    const next = position + 1 < sorted.length ? ` Move on to the next coin, ${sorted[position + 1]}.` : ' That was the last coin.'
    step(
      at('while (coin <= left)'),
      left === 0 ? 'not needed' : 'too big',
      left === 0
        ? `Nothing is left to pay, so ${taken.length > takenBefore ? `no more ${coin}s are` : `${coin} is not`} needed.${next}`
        : `${coin} is more than the ${left} left: it does not fit.${next}`,
      { amount, taken, left, coin },
      sortedArray(position, 'active'),
    )
  }

  const paid = left === 0
  step(
    at('return [taken, left]'),
    'return',
    paid
      ? amount === 0
        ? 'Every coin has been tried and nothing was needed. Give back no coins, and 0 left.'
        : `Every coin has been tried and 0 is left: ${amount} = ${sumText(taken)}, ${count(taken.length, 'coin')}.`
      : `Every coin has been tried, but ${left} is left and every coin is bigger than that. This way cannot pay ${amount} exactly.`,
    { amount, taken, left },
    sortedArray(sorted.length, 'active'),
  )
  printed.push(`Coins taken: [${taken.join(', ')}]`)
  step(at("console.log('Coins taken: ["), 'print', `Print the coins taken: ${taken.length === 0 ? 'none' : taken.join(', ')}.`, { taken, left }, sortedArray(sorted.length, 'active'))
  printed.push(`Left to pay: ${left}`)
  step(at("console.log('Left to pay: '"), 'print', `Print what is left to pay: ${left}.`, { taken, left }, sortedArray(sorted.length, 'active'))

  let text
  if (amount === 0) text = 'There is nothing to pay, so 0 coins are taken and 0 is left.'
  else if (paid) text = `Taking the largest coin that fits pays ${amount} with ${count(taken.length, 'coin')}: ${sumText(taken)}.`
  else if (taken.length === 0) text = `Taking the largest coin that fits takes 0 coins: every coin is bigger than ${amount}, so this way cannot pay it.`
  else text = `Taking the largest coin that fits takes ${count(taken.length, 'coin')}, ${sumText(taken)}, then gets stuck with ${left} left: this way cannot pay ${amount} exactly.`

  return recorder.finish(
    { answer: [taken.length, left, ...taken], text },
    { counted: `${count(checks, 'check')} of whether a coin fits, and ${count(taken.length, 'coin')} taken.` },
  )
}

export default {
  id: 'greedy-coins',
  title: 'Paying with coins: always take the largest coin that fits',
  views: ['array', 'variables'],
  inputs: [COINS, AMOUNT],
  presets: [
    { label: 'The example', input: { coins: [1, 5, 10, 25], amount: 28 } },
    { label: 'Stuck with some left', input: { coins: [5, 10], amount: 7 } },
    { label: 'Nothing to pay', input: { coins: [1, 5, 10], amount: 0 } },
    { label: 'Only one kind of coin', input: { coins: [1], amount: 30 } },
    { label: 'Every coin too big', input: { coins: [20, 50], amount: 15 } },
    { label: 'The same coin twice', input: { coins: [2, 5, 2], amount: 9 } },
  ],
  random: () => ({ coins: Array.from({ length: randomInteger(1, 5) }, () => (Math.random() < 0.7 ? randomInteger(1, 12) : randomInteger(1, 50))), amount: randomInteger(0, 30) }),
  complexity: {
    time: 'Putting the coins in order, then one check for every coin taken and one more for each coin in the list: the work grows with the amount and the number of coins.',
    space: 'A sorted copy of the coins and the list of coins taken, which grows with the amount.',
  },
  trace,
}
