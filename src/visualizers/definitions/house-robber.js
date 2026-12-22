// House robber, from its lesson: houses in a row, each holding some money,
// and no two houses next to each other may both be taken. best[i] is the most
// from houses 0 to i: the larger of skipping house i (best[i - 1]) and taking
// it (best[i - 2] + houses[i]). Walking back from the end names the houses taken.
import { lineFinder } from '../codeLines'
import { inWords, listText, plural, randomList } from '../dpOps'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const HOUSES = { name: 'houses', label: 'The money in each house', kind: 'number-list', min: 0, max: 20, minItems: 1, maxItems: 8, hint: 'From 1 to 8 houses, each holding from 0 to 20, such as 2, 7, 9, 3, 1.' }

function trace({ houses }) {
  const code = `function bestUpTo(best, i) {
  if (i < 0) {
    return 0
  }
  return best[i]
}

function rob(houses) {
  const best = []
  for (let i = 0; i < houses.length; i++) {
    const skip = bestUpTo(best, i - 1)
    const take = bestUpTo(best, i - 2) + houses[i]
    best.push(Math.max(skip, take))
  }
  console.log('Best total: ' + best[houses.length - 1])
  let i = houses.length - 1
  while (i >= 0) {
    if (best[i] === bestUpTo(best, i - 1)) {
      i = i - 1
    } else {
      console.log('Take house ' + i + ': ' + houses[i])
      i = i - 2
    }
  }
}

rob(${listText(houses)})`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const n = houses.length
  const best = []
  const taken = []
  const printed = []
  const upTo = (i) => (i < 0 ? 0 : best[i])
  const step = (line, operation, note, variables, { active = null, reads = [], house = null, path = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      dp: { name: 'best: the most from houses 0 to i', rows: [Array.from({ length: n }, (unused, i) => (i < best.length ? best[i] : null))], active, reads, path },
      array: { name: 'houses', items: houses, active: house === null ? [] : [house], done: [...taken], pointers: house === null ? {} : { i: house } },
      printed: [...printed],
    })

  for (let i = 0; i < n; i += 1) {
    const skip = upTo(i - 1)
    const take = upTo(i - 2) + houses[i]
    best.push(Math.max(skip, take))
    const skipWords = i === 0 ? 'Skip it and there is nothing yet: 0.' : `Skip it and keep the best up to house ${i - 1}: ${skip}.`
    const takeWords = i <= 1 ? `Take it: ${houses[i]}${i === 1 ? ', as house 0 next to it must then be left' : ''}.` : `Take it and add the best up to house ${i - 2}: ${upTo(i - 2)} + ${houses[i]} is ${take}.`
    const choice = take > skip ? `Taking it is better: ${take}.` : take === skip ? `Both give ${skip}.` : `Skipping it is better: ${skip}.`
    step(at('best.push(Math.max(skip, take))'), 'fill', `House ${i} holds ${houses[i]}. ${skipWords} ${takeWords} ${choice}`, { i, skip, take }, { active: [0, i], reads: [i - 1, i - 2].filter((place) => place >= 0).map((place) => [0, place]), house: i })
  }

  const total = best[n - 1]
  printed.push(`Best total: ${total}`)
  step(at("console.log('Best total: ' + best[houses.length - 1])"), 'print', `The row is full. The last place, ${total}, is the most from all ${plural(n, 'house')}: print it. Now walk back from the last house to see which houses give it.`, { total }, { path: [[0, n - 1]] })

  const path = []
  let i = n - 1
  while (i >= 0) {
    path.push([0, i])
    if (best[i] === upTo(i - 1)) {
      const before = i === 0 ? 'with no house at all' : `the best up to house ${i - 1}, without it`
      const then = i === 0 ? 'leave it, and the walk ends' : `leave it and look at house ${i - 1}`
      step(at('i = i - 1'), 'skip', `At house ${i}, best is ${best[i]}, the same as ${before}. House ${i} is not needed: ${then}.`, { i }, { active: [0, i], reads: i > 0 ? [[0, i - 1]] : [], house: i, path: [...path] })
      i -= 1
    } else {
      taken.push(i)
      printed.push(`Take house ${i}: ${houses[i]}`)
      const next = i - 2 < 0 ? 'No house is left before it.' : `House ${i - 1} is next to it, so jump to house ${i - 2}.`
      step(at("console.log('Take house ' + i + ': ' + houses[i])"), 'take', `At house ${i}, best is ${best[i]}, more than ${upTo(i - 1)} without it: house ${i} was taken. ${next}`, { i }, { active: [0, i], reads: i > 0 ? [[0, i - 1]] : [], house: i, path: [...path] })
      i -= 2
    }
  }
  const chosen = [...taken].reverse()
  const ringed = chosen.map((house) => [0, house])
  const doneNote =
    chosen.length === 0
      ? 'The walk is done. Every house holds 0, so no house is worth taking.'
      : chosen.length === 1
        ? `The walk is done. House ${chosen[0]} alone gives ${total}.`
        : `The walk is done. Houses ${inWords(chosen.map(String))} add up to ${total}, and no two of them are next to each other.`
  step(at('while (i >= 0)'), 'done', doneNote, { total }, { path: ringed })

  return recorder.finish(
    { answer: [total, ...chosen], text: chosen.length ? `The best total is ${total}, from ${chosen.length === 1 ? 'house' : 'houses'} ${inWords(chosen.map(String))}.` : `The best total is ${total}: no house is worth taking.` },
    { counted: `${plural(n, 'place')} filled, each by comparing 2 choices, then ${plural(path.length, 'house')} looked at on the walk back.` },
  )
}

export default {
  id: 'house-robber',
  title: 'House robber: the best total, house by house',
  views: ['dp', 'array', 'variables'],
  inputs: [HOUSES],
  presets: [
    { label: 'The example', input: { houses: [2, 7, 9, 3, 1] } },
    { label: 'Big houses side by side', input: { houses: [5, 20, 20, 5] } },
    { label: 'A single house', input: { houses: [8] } },
    { label: 'Every other house', input: { houses: [10, 1, 10, 1, 10, 1] } },
    { label: 'All empty', input: { houses: [0, 0, 0] } },
  ],
  random: () => ({ houses: randomList(2, 8, () => randomInteger(0, 20)) }),
  complexity: {
    time: 'Each house is filled once by comparing two choices, and the walk back looks at each house at most once: the work grows in step with the number of houses.',
    space: 'The row keeps one best total for every house: memory in step with the number of houses.',
  },
  trace,
}
