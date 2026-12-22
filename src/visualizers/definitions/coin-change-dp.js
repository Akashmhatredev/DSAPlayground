// Coin change with a table, from its lesson: fewest[a] is the fewest coins
// that make the amount a, the smallest of fewest[a - coin] + 1 over the coins
// that fit, or Infinity (drawn ∞) when no coin leaves an amount that can be
// made. Walking back from the amount names the coins.
import { lineFinder } from '../codeLines'
import { inWords, listText, plural, randomList } from '../dpOps'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const COINS = { name: 'coins', label: 'The coins', kind: 'number-list', min: 1, max: 10, minItems: 1, maxItems: 4, hint: 'From 1 to 4 coin values, each from 1 to 10, such as 1, 3, 4. Each may be used again and again.' }
const AMOUNT = { name: 'amount', label: 'The amount', kind: 'number', min: 0, max: 12, hint: 'A whole number from 0 to 12.' }

const shown = (value) => (value === Infinity ? 'Infinity' : String(value))
const coinsWord = (value) => (value === Infinity ? 'cannot be made' : plural(value, 'coin'))

function trace({ coins, amount }) {
  const code = `function fewestCoins(coins, amount) {
  const fewest = [0]
  for (let a = 1; a <= amount; a++) {
    fewest.push(Infinity)
    for (const coin of coins) {
      if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
        fewest[a] = fewest[a - coin] + 1
      }
    }
  }
  return fewest
}

const coins = ${listText(coins)}
const amount = ${amount}
const fewest = fewestCoins(coins, amount)
if (fewest[amount] === Infinity) {
  console.log(amount + ' cannot be made')
} else {
  console.log('Fewest coins: ' + fewest[amount])
  let left = amount
  while (left > 0) {
    for (const coin of coins) {
      if (coin <= left && fewest[left - coin] === fewest[left] - 1) {
        console.log('Use ' + coin)
        left = left - coin
        break
      }
    }
  }
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const fewest = [0]
  const printed = []
  let tries = 0
  const step = (line, operation, note, variables, extra = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      dp: { name: 'fewest: the fewest coins that make each amount', rows: [Array.from({ length: amount + 1 }, (unused, a) => (a < fewest.length ? fewest[a] : null))], ...extra },
      printed: [...printed],
    })

  step(at('const fewest = [0]'), 'start', amount === 0 ? 'The amount 0 needs 0 coins: there is nothing to pay. That is the amount asked for, so the row is done.' : `The amount 0 needs 0 coins: there is nothing to pay. Every larger amount, up to ${amount}, is worked out from the smaller ones.`, { coins: [...coins], amount }, { active: [0, 0] })
  for (let a = 1; a <= amount; a += 1) {
    fewest.push(Infinity)
    const tried = []
    for (const coin of coins) {
      if (coin > a) continue
      tries += 1
      const left = a - coin
      tried.push({ coin, left, before: fewest[left] })
      if (fewest[left] + 1 < fewest[a]) fewest[a] = fewest[left] + 1
    }
    const reads = [...new Set(tried.map(({ left }) => left))].map((left) => [0, left])
    let note
    if (tried.length === 0) {
      note = `Amount ${a}: no coin is ${a} or less, so nothing fits. It cannot be made: Infinity.`
    } else {
      const each = tried.map(({ coin, left, before }) => `${coin} leaves ${left} (${coinsWord(before)})`)
      const verdict =
        fewest[a] === Infinity
          ? `${tried.length === 1 ? 'What is left cannot' : 'None of what is left can'} be made, so neither can ${a}: Infinity.`
          : `Best: ${coinsWord(fewest[a] - 1)} for what is left, plus this one, makes ${plural(fewest[a], 'coin')}.`
      note = `Amount ${a}: try each coin that fits. ${inWords([...new Set(each)])}. ${verdict}`
    }
    step(at(fewest[a] === Infinity ? 'fewest.push(Infinity)' : 'fewest[a] = fewest[a - coin] + 1'), 'fill', note, { coins: [...coins], amount, a, 'fewest[a]': fewest[a] }, { active: [0, a], reads })
  }

  const best = fewest[amount]
  if (best === Infinity) {
    printed.push(`${amount} cannot be made`)
    step(at("console.log(amount + ' cannot be made')"), 'print', `fewest[${amount}] is Infinity: no mix of these coins makes ${amount}. Say so.`, { amount }, { path: [[0, amount]] })
    return recorder.finish(
      { answer: ['cannot be made'], text: `The amount ${amount} cannot be made from the coins ${inWords(coins.map(String))}.` },
      { counted: `${plural(amount + 1, 'place')} filled, with ${plural(tries, 'coin')} tried in all.` },
    )
  }

  printed.push(`Fewest coins: ${best}`)
  step(at("console.log('Fewest coins: ' + fewest[amount])"), 'print', best === 0 ? 'fewest[0] is 0: print it. There is nothing to pay, so no coin is used.' : `fewest[${amount}] is ${best}: print it. Now walk back from ${amount} to name the coins.`, { amount, best }, { path: [[0, amount]] })
  const used = []
  const path = [[0, amount]]
  let left = amount
  while (left > 0) {
    for (const coin of coins) {
      if (coin <= left && fewest[left - coin] === fewest[left] - 1) {
        used.push(coin)
        printed.push(`Use ${coin}`)
        path.push([0, left - coin])
        const after = left - coin
        step(
          at("console.log('Use ' + coin)"),
          'use coin',
          `${left} needs ${plural(fewest[left], 'coin')}, and ${coin} leaves ${after}, which needs ${plural(fewest[after], 'coin')}: one fewer. So use a ${coin}${after === 0 ? '. Nothing is left to pay' : ` and go on from ${after}`}.`,
          { amount, left: after, coin },
          { active: [0, left], reads: [[0, after]], path: [...path] },
        )
        left = after
        break
      }
    }
  }

  return recorder.finish(
    {
      answer: [best, ...used],
      text: best === 0 ? 'The amount 0 needs 0 coins: there is nothing to pay.' : `The fewest coins for ${amount} is ${best}: ${inWords(used.map(String))}.`,
    },
    { counted: `${plural(amount + 1, 'place')} filled, with ${plural(tries, 'coin')} tried in all, then ${plural(used.length, 'coin')} named on the walk back.` },
  )
}

export default {
  id: 'coin-change-dp',
  title: 'Coin change: the fewest coins for every amount',
  views: ['dp', 'variables'],
  inputs: [COINS, AMOUNT],
  presets: [
    { label: 'The example: 1, 3 and 4 make 6', input: { coins: [1, 3, 4], amount: 6 } },
    { label: 'An amount that cannot be made', input: { coins: [4, 6], amount: 7 } },
    { label: 'Nothing to pay', input: { coins: [2, 5], amount: 0 } },
    { label: 'Only coins of 1', input: { coins: [1], amount: 5 } },
    { label: 'The largest amount', input: { coins: [1, 5, 6, 9], amount: 12 } },
  ],
  random: () => ({ coins: randomList(1, 4, () => randomInteger(1, 10)), amount: randomInteger(1, 12) }),
  complexity: {
    time: 'Each amount up to the target tries every coin once: the work grows with the amount times the number of coins.',
    space: 'The row keeps one answer for every amount from 0 up: memory in step with the amount.',
  },
  trace,
}
