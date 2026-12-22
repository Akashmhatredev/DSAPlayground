// When taking the largest coin first fails, from the lesson on when greedy
// fails: run the largest-coin-first way, then find the fewest coins that can
// pay the amount by a breadth-first search over the amounts still to pay
// (each coin a link from one amount to a smaller one), and compare the two.
// The search takes amounts in order of coins used, so the first time it
// reaches 0 it has used the fewest coins. The result says honestly whether the
// first way found the fewest.
import { count, listInWords } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const COINS = { name: 'coins', label: 'The coins', kind: 'number-list', min: 1, max: 20, minItems: 1, maxItems: 4, hint: 'From 1 to 4 coin values, each a whole number from 1 to 20, separated by commas. Each coin can be used as often as you like.' }
const AMOUNT = { name: 'amount', label: 'The amount to pay', kind: 'number', min: 1, max: 20, hint: 'A whole number from 1 to 20, so that the search stays short enough to follow.' }

const pairText = ([left, used]) => `[${left}, ${used}]`

function trace({ coins, amount }) {
  const code = `function largestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count++
    }
  }
  if (left > 0) {
    return 'stuck'
  }
  return count
}

function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return 'none'
}

const coins = [${coins.join(', ')}]
const amount = ${amount}
const greedy = largestFirst(coins, amount)
console.log('Largest first: ' + greedy)
const fewest = fewestCoins(coins, amount)
console.log('Fewest: ' + fewest)`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  const sorted = coins.slice().sort((a, b) => b - a)
  const coinsText = listInWords(coins.map(String))
  let queue = []
  let front = 0
  let program = { amount }
  const step = (line, operation, note, inside, array, { removed = null, changed = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      scopes: inside ? [{ title: 'The program', variables: program }, inside] : [{ title: 'The program', variables: program }],
      array,
      queue: { name: 'queue', items: queue.slice(front), changed, removed },
      printed: [...printed],
    })

  step(at('const greedy = largestFirst(coins, amount)'), 'call', `Coins of ${coinsText}, and ${amount} to pay. First take the largest coin that fits, again and again; then search for the fewest coins, and compare.`, null, { name: 'coins', items: coins })

  // The first way: the largest coin that fits, each time.
  let left = amount
  let used = 0
  let checks = 0
  const greedyScope = () => ({ title: 'Inside largestFirst', variables: { left, count: used } })
  step(
    at('const sorted = coins.slice()'),
    'sort',
    sorted.length === 1 ? `Largest first, with one coin, ${sorted[0]}: nothing to put in order.` : `Largest first: copy the coins and put them in order, largest first: ${sorted.join(', ')}.`,
    greedyScope(),
    { name: 'sorted', items: sorted },
  )
  for (const [position, coin] of sorted.entries()) {
    const before = left
    let times = 0
    checks += 1
    while (coin <= left) {
      left = left - coin
      used += 1
      times += 1
      checks += 1
    }
    const done = Array.from({ length: position }, (unused, index) => index)
    const next = position + 1 < sorted.length ? `Move on to ${sorted[position + 1]}.` : 'That was the last coin.'
    if (times === 0) {
      step(at('while (coin <= left)'), 'too big', `${coin} is more than the ${before} left: it does not fit. ${next}`, greedyScope(), { name: 'sorted', items: sorted, active: [position], done, pointers: { coin: position } })
    } else {
      const taking = times === 1 ? `take it: ${before} - ${coin} = ${left}` : `take it ${times} times: ${before} - ${times} × ${coin} = ${left}`
      step(
        at('count++'),
        'take',
        `${coin} fits in the ${before} left, so ${taking} left to pay, ${count(used, 'coin')} so far. ${left === 0 ? 'Nothing is left to pay.' : `${coin} does not fit in ${left}. ${next}`}`,
        greedyScope(),
        { name: 'sorted', items: sorted, changed: [position], done, pointers: { coin: position } },
      )
    }
  }
  const greedy = left > 0 ? 'stuck' : used
  const allDone = { name: 'sorted', items: sorted, done: sorted.map((unused, index) => index) }
  if (left > 0) step(at("return 'stuck'"), 'stuck', `Every coin has been tried, but ${left} is left and every coin is bigger than that. Give back 'stuck'.`, greedyScope(), allDone)
  else step(at('return count'), 'return', `Every coin has been tried and nothing is left. Largest first used ${count(used, 'coin')}: give back ${used}.`, greedyScope(), allDone)
  program = { amount, greedy }
  printed.push(`Largest first: ${greedy}`)
  step(at("console.log('Largest first: '"), 'print', `Print what largest first found: ${greedy}.`, null, { name: 'coins', items: coins })

  // The second way: a breadth-first search over the amounts still to pay.
  const seen = [amount]
  queue = [[amount, 0]]
  front = 0
  let taken = 0
  let tries = 0
  const searchScope = (variables) => ({ title: 'Inside fewestCoins', variables: { ...variables, seen } })
  step(
    at('const queue = [[amount, 0]]'),
    'start',
    `Now the fewest coins. Search the amounts still to pay, breadth first. Each queue entry is [left to pay, coins used]: start with [${amount}, 0], and mark ${amount} as seen.`,
    searchScope({}),
    { name: 'coins', items: coins },
    { changed: [0] },
  )
  let fewest = 'none'
  while (front < queue.length) {
    const [here, usedHere] = queue[front]
    front++
    taken += 1
    const removed = { value: [here, usedHere], name: 'taken' }
    if (here === 0) {
      fewest = usedHere
      step(
        at('return count', at('function fewestCoins')),
        'found',
        `Take ${pairText([here, usedHere])} from the front: nothing left to pay after ${count(usedHere, 'coin')}. The queue gives amounts in order of coins used, so no way uses fewer. Give back ${usedHere}.`,
        searchScope({ left: here, count: usedHere }),
        { name: 'coins', items: coins },
        { removed },
      )
      break
    }
    const added = []
    const old = []
    const tooBig = []
    const pushed = []
    for (const [position, coin] of coins.entries()) {
      tries += 1
      const next = here - coin
      if (next < 0) tooBig.push(coin)
      else if (seen.includes(next)) old.push(next)
      else {
        seen.push(next)
        queue.push([next, usedHere + 1])
        added.push(next)
        pushed.push(position)
      }
    }
    const parts = [`Take ${pairText([here, usedHere])} from the front: ${here} left after ${count(usedHere, 'coin')}.`]
    if (added.length) parts.push(`One more coin leaves ${listInWords(added.map(String))}: new, so ${added.length === 1 ? 'it joins' : 'they join'} the queue with ${count(usedHere + 1, 'coin')}.`)
    if (old.length) parts.push(`${listInWords([...new Set(old)].map(String))} ${new Set(old).size === 1 ? 'was' : 'were'} seen already.`)
    if (tooBig.length) parts.push(`${listInWords(tooBig.map(String))} ${tooBig.length === 1 ? 'is' : 'are'} more than ${here}.`)
    const waiting = queue.length - front
    step(
      at(added.length ? 'queue.push([next, count + 1])' : 'for (const coin of coins)', at('function fewestCoins')),
      'search',
      parts.join(' '),
      searchScope({ left: here, count: usedHere }),
      { name: 'coins', items: coins, changed: pushed },
      { removed, changed: Array.from({ length: added.length }, (unused, index) => waiting - added.length + index) },
    )
  }
  if (fewest === 'none') {
    step(at("return 'none'"), 'none', `The queue is empty and 0 was never reached: no mix of ${coinsText} pays ${amount}. Give back 'none'.`, searchScope({}), { name: 'coins', items: coins })
  }
  program = { amount, greedy, fewest }
  printed.push(`Fewest: ${fewest}`)

  const correct = greedy === fewest || (greedy === 'stuck' && fewest === 'none')
  let verdict
  if (fewest === 'none') verdict = `Neither way can pay ${amount} with these coins: largest first was right to get stuck.`
  else if (greedy === 'stuck') verdict = `Largest first got stuck, but ${count(fewest, 'coin')} can pay ${amount}: here largest first is wrong.`
  else if (correct) verdict = `Largest first used ${count(greedy, 'coin')}, the fewest there is: here it is right.`
  else verdict = `Largest first used ${count(greedy, 'coin')}, but ${fewest} is enough: here it is wrong.`
  step(at("console.log('Fewest: '"), 'compare', `Print the fewest: ${fewest}. ${verdict}`, null, { name: 'coins', items: coins })

  let text
  if (fewest === 'none') text = `Largest first is stuck, and the search finds no way at all: no mix of ${coinsText} pays ${amount}.`
  else if (greedy === 'stuck') text = `Largest first is stuck, but the fewest coins that pay ${amount} is ${fewest}: these coins and this amount are a counterexample.`
  else if (correct) text = `Largest first uses ${count(greedy, 'coin')}, and the fewest coins that pay ${amount} is also ${fewest}: largest first is right here.`
  else text = `Largest first uses ${count(greedy, 'coin')}, but the fewest coins that pay ${amount} is ${fewest}: these coins and this amount are a counterexample.`

  return recorder.finish(
    { answer: [greedy, fewest], text, correct },
    { counted: `Largest first made ${count(checks, 'check')} of whether a coin fits. The search took ${count(taken, 'amount')} from the queue and tried ${count(tries, 'coin')} on them.` },
  )
}

export default {
  id: 'greedy-vs-best',
  title: 'Largest coin first, checked against the fewest coins',
  views: ['array', 'queue', 'variables'],
  inputs: [COINS, AMOUNT],
  presets: [
    { label: 'The example', input: { coins: [1, 3, 4], amount: 6 } },
    { label: 'Largest first is right', input: { coins: [1, 5, 10], amount: 18 } },
    { label: 'Stuck, but a way exists', input: { coins: [4, 6], amount: 8 } },
    { label: 'No way at all', input: { coins: [4, 6], amount: 7 } },
    { label: 'A big gap', input: { coins: [1, 7, 10], amount: 14 } },
    { label: 'Only ones', input: { coins: [1], amount: 20 } },
  ],
  random: () => ({ coins: Array.from({ length: randomInteger(1, 4) }, () => (Math.random() < 0.7 ? randomInteger(1, 10) : randomInteger(1, 20))), amount: randomInteger(1, 20) }),
  complexity: {
    time: 'Largest first: one check for each coin taken and each coin in the list. The search: each amount from 0 to the amount joins the queue at most once, and tries every coin.',
    space: 'The search keeps each amount it has seen, and the queue can hold them all: memory grows with the amount.',
  },
  trace,
}
