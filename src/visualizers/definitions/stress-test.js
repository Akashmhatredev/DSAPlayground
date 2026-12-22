// Stress testing, from the lesson on contest habits: a fast function is
// checked against a slow one that is surely right, on many small random
// inputs, until the two disagree. The fast function finds the largest sum
// of a stretch of numbers in one pass; its buggy version starts `best` at 0,
// which is wrong when every number is negative. A tiny random number maker,
// started from a seed, makes the same tests every time.
import { count } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const TESTS = 30

const SEED = { name: 'seed', label: 'Seed', kind: 'number', min: 1, max: 99, hint: 'A whole number from 1 to 99. The same seed always makes the same 30 tests.' }
const VERSION = {
  name: 'version',
  label: 'The fast function',
  kind: 'choice',
  options: [
    { value: 'buggy', label: 'Buggy: best starts at 0' },
    { value: 'fixed', label: 'Fixed: best starts at the first number' },
  ],
  hint: 'The buggy one is wrong only when every number is negative.',
}

const START = { buggy: 'let best = 0', fixed: 'let best = numbers[0]' }

/** The next number of the random number maker the code shows. */
export const nextSeed = (seed) => (seed * 16807) % 2147483647

function trace({ seed: start, version }) {
  const code = `let seed = ${start}

function random(low, high) {
  seed = (seed * 16807) % 2147483647
  return low + (seed % (high - low + 1))
}

function fastBest(numbers) {
  ${START[version]}
  let current = 0
  for (const number of numbers) {
    current = Math.max(number, current + number)
    best = Math.max(best, current)
  }
  return best
}

function slowBest(numbers) {
  let best = -Infinity
  for (let i = 0; i < numbers.length; i++) {
    let sum = 0
    for (let j = i; j < numbers.length; j++) {
      sum = sum + numbers[j]
      best = Math.max(best, sum)
    }
  }
  return best
}

let failed = 0
for (let test = 1; test <= ${TESTS}; test++) {
  const numbers = []
  const size = random(1, 5)
  for (let k = 0; k < size; k++) {
    numbers.push(random(-9, 9))
  }
  const fast = fastBest(numbers)
  const slow = slowBest(numbers)
  if (fast !== slow) {
    console.log('test ' + test + ' fails on ' + numbers.join(' '))
    console.log('fast says ' + fast + ', brute force says ' + slow)
    failed = test
    break
  }
}
if (failed === 0) {
  console.log('all ${TESTS} tests passed')
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  let seed = start
  let reads = 0
  let stretches = 0

  const random = (low, high) => {
    seed = nextSeed(seed)
    return low + (seed % (high - low + 1))
  }
  const fastBest = (numbers) => {
    let best = version === 'buggy' ? 0 : numbers[0]
    let current = 0
    for (const number of numbers) {
      reads += 1
      current = Math.max(number, current + number)
      best = Math.max(best, current)
    }
    return best
  }
  const slowBest = (numbers) => {
    let best = -Infinity
    for (let i = 0; i < numbers.length; i++) {
      let sum = 0
      for (let j = i; j < numbers.length; j++) {
        stretches += 1
        sum = sum + numbers[j]
        best = Math.max(best, sum)
      }
    }
    return best
  }

  recorder.step({
    line: at(`let seed = ${start}`),
    operation: 'start',
    note: `The seed is ${start}. Every number random gives comes from it, so seed ${start} always makes the same ${TESTS} tests. fastBest here starts best at ${version === 'buggy' ? '0' : 'the first number'}.`,
    variables: { seed },
    printed: [],
  })

  let failed = 0
  let last = null
  let test = 1
  for (; test <= TESTS; test++) {
    const numbers = []
    const size = random(1, 5)
    for (let k = 0; k < size; k++) numbers.push(random(-9, 9))
    const fast = fastBest(numbers)
    const slow = slowBest(numbers)
    const shown = `Test ${test} makes ${count(size, 'number')}: ${numbers.join(', ')}.`
    if (fast === slow) {
      recorder.step({
        line: at('if (fast !== slow)'),
        operation: 'test',
        note: `${shown} fastBest says ${fast} and slowBest, trying every stretch, says ${slow}: they agree.`,
        variables: { seed, test, fast, slow },
        array: { name: 'numbers', items: numbers },
        printed: [...printed],
      })
      continue
    }
    failed = test
    last = { numbers, fast, slow }
    printed.push(`test ${test} fails on ${numbers.join(' ')}`, `fast says ${fast}, brute force says ${slow}`)
    const why = numbers.every((number) => number < 0) ? ' Every number is negative, so the best stretch is below 0, but best started at 0 and nothing beat it.' : ''
    recorder.step({
      line: at("console.log('fast says '"),
      operation: 'disagree',
      note: `${shown} fastBest says ${fast} but slowBest says ${slow}: they disagree!${why} Print the test.`,
      variables: { seed, test, fast, slow },
      array: { name: 'numbers', items: numbers, active: numbers.map((unused, index) => index) },
      printed: [...printed],
    })
    break
  }

  if (failed) {
    recorder.step({ line: at('    break'), operation: 'stop', note: `Stop at the first disagreement: test ${failed} is a small input that shows the bug.`, variables: { seed, test: failed, failed }, printed: [...printed] })
  } else {
    printed.push(`all ${TESTS} tests passed`)
    recorder.step({
      line: at(`console.log('all ${TESTS} tests passed')`),
      operation: 'print',
      note: version === 'buggy' ? `All ${TESTS} tests agree, yet fastBest is still wrong: no test had only negative numbers.` : `All ${TESTS} tests agree: fastBest gave the same answer as brute force every time.`,
      variables: { seed, failed },
      printed: [...printed],
    })
  }

  const tests = failed || TESTS
  const result = last
    ? { answer: [failed, last.fast, last.slow], text: `Test ${failed} of ${TESTS} found a disagreement: on ${last.numbers.join(', ')}, fastBest says ${last.fast} but the largest sum is ${last.slow}.` }
    : {
        answer: [TESTS, 'all passed'],
        text:
          version === 'buggy'
            ? `All ${TESTS} tests passed, yet this fastBest is still wrong: no test had only negative numbers, the one case where starting best at 0 fails.`
            : `All ${TESTS} tests passed: fastBest and brute force agreed every time.`,
      }
  return recorder.finish(result, { counted: `${count(tests, 'test')} run: fastBest read ${count(reads, 'number')} and slowBest added up ${count(stretches, 'stretch', 'stretches')}.` })
}

export default {
  id: 'stress-test',
  title: 'Stress testing: a fast function checked against brute force',
  views: ['array', 'variables'],
  inputs: [SEED, VERSION],
  presets: [
    { label: 'The example', input: { seed: 7, version: 'buggy' } },
    { label: 'The fixed version', input: { seed: 7, version: 'fixed' } },
    { label: 'A bug that hides for a while', input: { seed: 17, version: 'buggy' } },
    { label: 'A seed that misses the bug', input: { seed: 39, version: 'buggy' } },
  ],
  random: () => ({ seed: randomInteger(1, 99), version: randomInteger(0, 1) === 0 ? 'buggy' : 'fixed' }),
  complexity: {
    time: 'Each test runs fastBest, about n steps, and slowBest, which adds up every stretch, about n × n ÷ 2 sums: with at most 30 tests of at most 5 numbers, a few hundred steps in all.',
    space: 'One small list of numbers at a time, and a few numbers: the seed, the two answers and the test number.',
  },
  trace,
}
