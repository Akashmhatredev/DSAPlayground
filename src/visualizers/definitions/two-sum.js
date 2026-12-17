// Two numbers that add up to a target, from the lesson on hashing patterns:
// checking every pair (brute force) or one pass with a Map of the numbers
// already seen. The other way is run too, without recording, so its work can
// be counted beside this one's.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { createRecorder, formatValue } from '../trace'

const NUMBERS = { name: 'numbers', label: 'The numbers', kind: 'number-list', min: -20, max: 20, minItems: 0, maxItems: 8, hint: 'From 0 to 8 whole numbers from -20 to 20, separated by commas.' }
const TARGET = { name: 'target', label: 'The target', kind: 'number', min: -40, max: 40, hint: 'A whole number from -40 to 40.' }
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'map', label: 'One pass, with a Map' },
    { value: 'pairs', label: 'Brute force: every pair' },
  ],
  hint: 'Both give a right answer; count the work each one does.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

/** The brute-force way, counting the pairs it adds up. */
export function pairsWay(numbers, target, record = () => {}) {
  let sums = 0
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      sums += 1
      const hit = numbers[i] + numbers[j] === target
      record(i, j, hit, sums)
      if (hit) return { answer: [i, j], work: sums }
    }
  }
  return { answer: 'no pair', work: sums }
}

/** The one-pass way, counting its look-ups in the Map. */
export function mapWay(numbers, target, record = () => {}) {
  const seen = new Map()
  let lookups = 0
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    lookups += 1
    const hit = seen.has(needed)
    record(i, needed, hit, seen, lookups)
    if (hit) return { answer: [seen.get(needed), i], work: lookups }
    seen.set(numbers[i], i)
    record(i, needed, null, seen, lookups)
  }
  return { answer: 'no pair', work: lookups }
}

function trace({ numbers, target, method }) {
  const list = `[${formatField(NUMBERS, numbers)}]`
  const code =
    method === 'map'
      ? `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return 'no pair'
}

console.log(twoSum(${list}, ${target}))
`
      : `function twoSum(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [i, j]
      }
    }
  }
  return 'no pair'
}

console.log(twoSum(${list}, ${target}))
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  const mapOf = (seen, states = {}) => [{ name: 'seen', kind: 'map', entries: [...seen].map(([key, value]) => ({ key, value, state: states[key] })) }]

  recorder.step({ line: at('console.log(twoSum('), 'operation': 'call', note: `Look for two numbers that add up to ${target}.`, array: { name: 'numbers', items: numbers }, ...(method === 'map' ? { maps: mapOf(new Map()) } : {}) })
  let outcome
  if (method === 'pairs') {
    outcome = pairsWay(numbers, target, (i, j, hit, sums) =>
      recorder.step({
        line: at(hit ? 'return [i, j]' : 'if (numbers[i] + numbers[j] === target)'),
        operation: hit ? 'found' : 'add pair',
        note: `${numbers[i]} + ${numbers[j]} = ${numbers[i] + numbers[j]}. ${hit ? `That is ${target}: give back positions ${i} and ${j}.` : `Not ${target}. ${plural(sums, 'pair')} tried so far.`}`,
        variables: { i, j },
        array: { name: 'numbers', items: numbers, [hit ? 'changed' : 'compared']: [i, j], pointers: { i, j } },
      }),
    )
  } else {
    const seen = new Map()
    recorder.step({ line: at('const seen = new Map()'), operation: 'declare', note: 'An empty Map: it will map each number already passed to its position.', array: { name: 'numbers', items: numbers }, maps: mapOf(seen) })
    outcome = mapWay(numbers, target, (i, needed, hit, current, lookups) => {
      if (hit === null) {
        recorder.step({ line: at('seen.set(numbers[i], i)'), operation: 'remember', note: `Remember ${numbers[i]} at position ${i}, in case a later number needs it.`, variables: { i, needed }, array: { name: 'numbers', items: numbers, done: [], pointers: { i } }, maps: mapOf(current, { [numbers[i]]: 'changed' }) })
        return
      }
      recorder.step({
        line: at('if (seen.has(needed))'),
        operation: 'look up',
        note: `${numbers[i]} needs ${target} - ${numbers[i]} = ${needed}. Has ${needed} been seen? ${hit ? `Yes, at position ${current.get(needed)}.` : 'No.'} One look-up: ${plural(lookups, 'look-up')} so far.`,
        variables: { i, needed },
        array: { name: 'numbers', items: numbers, active: [i], ...(hit ? { changed: [current.get(needed), i] } : {}), pointers: { i } },
        maps: mapOf(current, hit ? { [needed]: 'found' } : {}),
      })
    })
    if (Array.isArray(outcome.answer)) recorder.step({ line: at('return [seen.get(needed), i]'), operation: 'found', note: `Give back positions ${outcome.answer[0]} and ${outcome.answer[1]}: ${numbers[outcome.answer[0]]} + ${numbers[outcome.answer[1]]} = ${target}.`, array: { name: 'numbers', items: numbers, changed: outcome.answer }, maps: mapOf(new Map(numbers.slice(0, outcome.answer[1]).map((value, index) => [value, index])), { [target - numbers[outcome.answer[1]]]: 'found' }) })
  }
  if (!Array.isArray(outcome.answer)) recorder.step({ line: at("return 'no pair'"), operation: 'none', note: `Every ${method === 'map' ? 'number was checked' : 'pair was tried'}, and none adds up to ${target}.`, array: { name: 'numbers', items: numbers } })
  printed.push(formatValue(outcome.answer).replace(/^'(.*)'$/, '$1'))
  recorder.step({ line: at('console.log(twoSum('), operation: 'print', note: `Print the answer, ${printed[0]}.`, array: { name: 'numbers', items: numbers, changed: Array.isArray(outcome.answer) ? outcome.answer : [] }, printed: [...printed] })

  const other = method === 'map' ? pairsWay(numbers, target) : mapWay(numbers, target)
  const mine = method === 'map' ? `${plural(outcome.work, 'look-up')} in the Map` : `${plural(outcome.work, 'pair')} added up`
  const theirs = method === 'map' ? `${plural(other.work, 'pair')} for brute force` : `${plural(other.work, 'look-up')} for the Map`
  return recorder.finish(
    {
      answer: outcome.answer,
      text: `${Array.isArray(outcome.answer) ? `Positions ${outcome.answer[0]} and ${outcome.answer[1]}: ${numbers[outcome.answer[0]]} + ${numbers[outcome.answer[1]]} = ${target}` : `The answer is no pair: nothing adds up to ${target}`}. This way: ${mine}. On the same numbers: ${theirs}.`,
    },
    { counted: `This way: ${mine}. The other way, on the same numbers: ${theirs}.` },
  )
}

export default {
  id: 'two-sum',
  title: 'Two numbers that add up to a target',
  views: ['array', 'map', 'variables'],
  inputs: [NUMBERS, TARGET, METHOD],
  presets: [
    { label: 'The example', input: { numbers: [3, 8, 1, 6, 4], target: 10, method: 'map' } },
    { label: 'The example, brute force', input: { numbers: [3, 8, 1, 6, 4], target: 10, method: 'pairs' } },
    { label: 'No pair', input: { numbers: [1, 2, 3], target: 20, method: 'map' } },
    { label: 'The same number twice', input: { numbers: [3, 5, 3], target: 6, method: 'map' } },
    { label: 'A pair at the end', input: { numbers: [1, 2, 3, 4, 5, 6, 7, 8], target: 15, method: 'pairs' } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(2, 8) }, () => randomInteger(-9, 12)), target: randomInteger(-10, 20), method: Math.random() < 0.5 ? 'map' : 'pairs' }),
  complexity: {
    time: 'With the Map, one look-up for each number: the work grows in step with the length. Brute force tries every pair: about n × n ÷ 2 of them.',
    space: 'The Map holds up to one entry for every number. Brute force needs only two counters.',
  },
  trace,
}
