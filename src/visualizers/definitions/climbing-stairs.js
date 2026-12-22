// Climbing stairs, from its lesson: the number of ways to reach stair i is
// the sum of the ways to reach each stair one last step could come from. A
// row of answers is filled from stair 0 up, each place adding the places it
// reads, which are drawn with arrows.
import { lineFinder } from '../codeLines'
import { inWords, plural } from '../dpOps'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const N = { name: 'n', label: 'Stairs', kind: 'number', min: 1, max: 12, hint: 'A whole number of stairs from 1 to 12.' }
const MOST = {
  name: 'most',
  label: 'The steps you may take',
  kind: 'choice',
  options: [
    { value: 2, label: 'Steps of 1 or 2 stairs' },
    { value: 3, label: 'Steps of 1, 2 or 3 stairs' },
  ],
  hint: 'The largest step decides how many earlier stairs each answer adds up.',
}

function trace({ n, most }) {
  const code = `function climb(n, most) {
  const ways = [1]
  for (let i = 1; i <= n; i++) {
    let total = 0
    for (let size = 1; size <= most && size <= i; size++) {
      total = total + ways[i - size]
    }
    ways.push(total)
  }
  return ways[n]
}

console.log(climb(${n}, ${most}))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const ways = [1]
  const printed = []
  let additions = 0
  const step = (line, operation, note, variables, extra = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      dp: { name: 'ways: the ways to reach stair i', rows: [Array.from({ length: n + 1 }, (unused, i) => (i < ways.length ? ways[i] : null))], ...extra },
      printed: [...printed],
    })

  step(at('const ways = [1]'), 'start', `Stair 0 is the bottom, where you stand already: there is 1 way to be there, by taking no step at all. Every step climbs ${most === 2 ? '1 or 2' : '1, 2 or 3'} stairs.`, { n, most, ways: [1] }, { active: [0, 0] })
  for (let i = 1; i <= n; i += 1) {
    let total = 0
    const from = []
    for (let size = 1; size <= most && size <= i; size += 1) {
      total += ways[i - size]
      from.push(i - size)
      if (size > 1) additions += 1
    }
    ways.push(total)
    const parts = from.map((stair) => ways[stair])
    const sum = parts.length === 1 ? `${parts[0]}` : `${parts.join(' + ')} is ${total}`
    const reason =
      from.length === 1
        ? `The last step into stair ${i} can only come from stair ${from[0]}, so it has the same number of ways: ${sum}.`
        : `The last step into stair ${i} comes from stairs ${inWords(from.map(String))}. Add up their ways: ${sum}.`
    step(at('ways.push(total)'), 'fill', reason, { n, most, ways: [...ways], i, total }, { active: [0, i], reads: from.map((stair) => [0, stair]) })
  }
  printed.push(String(ways[n]))
  step(at(`console.log(climb(${n}, ${most}))`), 'print', `Every stair is filled, each from the ones before it. Stair ${n} has ${plural(ways[n], 'way')}: print ${ways[n]}.`, { n, most, ways: [...ways] }, { path: [[0, n]] })

  return recorder.finish(
    { answer: ways[n], text: `There ${ways[n] === 1 ? 'is 1 way' : `are ${ways[n]} ways`} to climb ${plural(n, 'stair')} taking steps of ${most === 2 ? '1 or 2' : '1, 2 or 3'}.` },
    { counted: `${plural(n, 'place')} filled after stair 0, with ${plural(additions, 'addition')} in all.` },
  )
}

export default {
  id: 'climbing-stairs',
  title: 'Climbing stairs: each answer adds the ones below it',
  views: ['dp', 'variables'],
  inputs: [N, MOST],
  presets: [
    { label: 'The example: 5 stairs, steps of 1 or 2', input: { n: 5, most: 2 } },
    { label: '5 stairs, steps of 1, 2 or 3', input: { n: 5, most: 3 } },
    { label: 'A single stair', input: { n: 1, most: 2 } },
    { label: 'The most stairs', input: { n: 12, most: 3 } },
  ],
  random: () => ({ n: randomInteger(2, 12), most: randomInteger(2, 3) }),
  complexity: {
    time: 'Each stair adds up at most 3 earlier answers, once: the work grows in step with the number of stairs.',
    space: 'The row keeps one answer for every stair: memory in step with the number of stairs.',
  },
  trace,
}
