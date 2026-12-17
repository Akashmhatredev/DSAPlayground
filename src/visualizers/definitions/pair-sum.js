// A pair with a target sum in sorted numbers, from the lesson on two pointers
// at opposite ends: one pointer at each end, moving towards each other, or
// brute force, every pair. The other way is counted too, on the same numbers.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { createRecorder, formatValue } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The sorted numbers',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 10,
  increasing: 'Both ways rely on the numbers being sorted.',
  repeats: true,
  hint: 'From 0 to 10 whole numbers from 0 to 99, smallest first, separated by commas.',
}
const TARGET = { name: 'target', label: 'The target sum', kind: 'number', min: 0, max: 198, hint: 'A whole number from 0 to 198.' }
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'pointers', label: 'Two pointers, from both ends' },
    { value: 'pairs', label: 'Brute force: every pair' },
  ],
  hint: 'Both find the same pair; count the sums each one works out.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

export function pointersWay(numbers, target, record = () => {}) {
  let left = 0
  let right = numbers.length - 1
  let sums = 0
  while (left < right) {
    const sum = numbers[left] + numbers[right]
    sums += 1
    record({ left, right, sum, sums })
    if (sum === target) return { answer: [numbers[left], numbers[right]], work: sums, left, right }
    if (sum < target) left++
    else right--
  }
  return { answer: 'no pair', work: sums, left, right }
}

export function pairsWay(numbers, target, record = () => {}) {
  let sums = 0
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      sums += 1
      const hit = numbers[i] + numbers[j] === target
      record({ i, j, hit, sums })
      if (hit) return { answer: [numbers[i], numbers[j]], work: sums }
    }
  }
  return { answer: 'no pair', work: sums }
}

function trace({ numbers, target, method }) {
  const call = `console.log(pairWithSum([${formatField(NUMBERS, numbers)}], ${target}))`
  const code =
    method === 'pointers'
      ? `function pairWithSum(numbers, target) {
  let left = 0
  let right = numbers.length - 1
  while (left < right) {
    const sum = numbers[left] + numbers[right]
    if (sum === target) {
      return [numbers[left], numbers[right]]
    }
    if (sum < target) {
      left++
    } else {
      right--
    }
  }
  return 'no pair'
}

${call}
`
      : `function pairWithSum(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [numbers[i], numbers[j]]
      }
    }
  }
  return 'no pair'
}

${call}
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const ruledOut = (left, right) => numbers.map((unused, index) => index).filter((index) => index < left || index > right)
  recorder.step({ line: at(call), operation: 'call', note: `Look for two numbers that add up to ${target}.`, array: { name: 'numbers', items: numbers } })

  let outcome
  if (method === 'pointers') {
    recorder.step({ line: at('let right = numbers.length - 1'), operation: 'start', note: numbers.length < 2 ? 'There are fewer than two numbers, so there is no pair to try.' : `left starts at the smallest number, ${numbers[0]}, and right at the largest, ${numbers.at(-1)}.`, variables: { left: 0, right: numbers.length - 1 }, array: { name: 'numbers', items: numbers, pointers: numbers.length ? { left: 0, right: numbers.length - 1 } : {} } })
    outcome = pointersWay(numbers, target, ({ left, right, sum, sums }) => {
      const verdict = sum === target ? `That is ${target}.` : sum < target ? `Too small. Every pair with ${numbers[left]} is at most this big, because right holds the largest number left: move left up.` : `Too big. Every pair with ${numbers[right]} is at least this big, because left holds the smallest number left: move right down.`
      recorder.step({
        line: at(sum === target ? 'return [numbers[left], numbers[right]]' : sum < target ? 'left++' : 'right--'),
        operation: sum === target ? 'found' : sum < target ? 'move left' : 'move right',
        note: `${numbers[left]} + ${numbers[right]} = ${sum}. ${verdict} ${plural(sums, 'sum')} so far.`,
        variables: { left, right, sum },
        array: { name: 'numbers', items: numbers, [sum === target ? 'changed' : 'compared']: [left, right], discarded: ruledOut(left, right), pointers: { left, right } },
      })
    })
    if (outcome.answer === 'no pair') recorder.step({ line: at("return 'no pair'"), operation: 'none', note: numbers.length < 2 ? 'Give back no pair.' : `left and right have met, so every number has been ruled out. No pair adds up to ${target}.`, variables: { left: outcome.left, right: outcome.right }, array: { name: 'numbers', items: numbers, discarded: numbers.map((unused, index) => index) } })
  } else {
    outcome = pairsWay(numbers, target, ({ i, j, hit, sums }) =>
      recorder.step({
        line: at(hit ? 'return [numbers[i], numbers[j]]' : 'if (numbers[i] + numbers[j] === target)'),
        operation: hit ? 'found' : 'add pair',
        note: `${numbers[i]} + ${numbers[j]} = ${numbers[i] + numbers[j]}. ${hit ? `That is ${target}.` : `Not ${target}.`} ${plural(sums, 'sum')} so far.`,
        variables: { i, j },
        array: { name: 'numbers', items: numbers, [hit ? 'changed' : 'compared']: [i, j], pointers: { i, j } },
      }),
    )
    if (outcome.answer === 'no pair') recorder.step({ line: at("return 'no pair'"), operation: 'none', note: `Every pair has been tried. None adds up to ${target}.`, array: { name: 'numbers', items: numbers } })
  }
  const printed = [outcome.answer === 'no pair' ? 'no pair' : formatValue(outcome.answer)]
  recorder.step({ line: at(call), operation: 'print', note: `Print the answer, ${printed[0]}.`, array: { name: 'numbers', items: numbers }, printed })

  const other = method === 'pointers' ? pairsWay(numbers, target) : pointersWay(numbers, target)
  const mine = `${plural(outcome.work, 'sum')} worked out`
  const theirs = `${plural(other.work, 'sum')} for ${method === 'pointers' ? 'brute force' : 'two pointers'}`
  return recorder.finish(
    { answer: outcome.answer, text: `${outcome.answer === 'no pair' ? `The answer is no pair: nothing adds up to ${target}` : `The pair is ${outcome.answer[0]} and ${outcome.answer[1]}: ${outcome.answer[0]} + ${outcome.answer[1]} = ${target}`}. This way: ${mine}. On the same numbers: ${theirs}.` },
    { counted: `This way: ${mine}. The other way: ${theirs}.` },
  )
}

const sortedRandom = () => Array.from({ length: randomInteger(2, 10) }, () => randomInteger(0, 40)).sort((a, b) => a - b)

export default {
  id: 'pair-sum',
  title: 'A pair with a target sum: two pointers or every pair',
  views: ['array', 'variables'],
  inputs: [NUMBERS, TARGET, METHOD],
  presets: [
    { label: 'The example', input: { numbers: [1, 3, 4, 6, 8, 11], target: 10, method: 'pointers' } },
    { label: 'The example, brute force', input: { numbers: [1, 3, 4, 6, 8, 11], target: 10, method: 'pairs' } },
    { label: 'No pair', input: { numbers: [1, 2, 4, 7], target: 4, method: 'pointers' } },
    { label: 'Two equal numbers', input: { numbers: [2, 5, 5, 9], target: 10, method: 'pointers' } },
    { label: 'Ten numbers, brute force', input: { numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], target: 19, method: 'pairs' } },
    { label: 'Too few numbers', input: { numbers: [7], target: 14, method: 'pointers' } },
  ],
  random: () => {
    const numbers = sortedRandom()
    // Near the sum of the ends, so that a pair is often there, and never outside the target's limits.
    const target = Math.min(198, Math.max(0, numbers[0] + numbers.at(-1) + randomInteger(-6, 6)))
    return { numbers, target, method: Math.random() < 0.6 ? 'pointers' : 'pairs' }
  },
  complexity: {
    time: 'Two pointers: each sum rules out a number for good, so at most n − 1 sums. Brute force: up to n × (n − 1) ÷ 2 sums.',
    space: 'Both ways need only two positions and a sum, whatever the length.',
  },
  trace,
}
