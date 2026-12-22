// Tracer test cases for the bits-numbers visualizers of step 14. See helpers.js
// and the cases in visualizer-tracers.test.js for the shape of a case:
// { inputs, answer(input), mostSteps(input), codeShows?(input), exhaustive?, changesList? }.
//
// Each answer is worked out a different way from the tracer's own code: digit
// by digit with division where the tracer uses an operator, arithmetic where
// it shifts, counting where it XORs, doubling a list of subsets where it
// counts masks, a plain loop for the greatest common divisor, trial division
// for the primes and BigInt powers for square and multiply.
import { numberLists, wellSpread, words } from './helpers'

/** The binary digit of n at a position, by division. */
const digit = (n, position) => Math.floor(n / 2 ** position) % 2
const onesIn = (n) => [...n.toString(2)].filter((one) => one === '1').length

const PAIRS = ['&', '|', '^']
const SHIFTS = ['<<', '>>', '>>>']
const OPERATORS = [...PAIRS, '~', ...SHIFTS]

/** a & b, a | b and a ^ b, column by column with division, never the operators themselves. */
function byColumns(operator, a, b) {
  let total = 0
  for (let position = 0; position < 8; position += 1) {
    const x = digit(a, position)
    const y = digit(b, position)
    const one = operator === '&' ? x === 1 && y === 1 : operator === '|' ? x === 1 || y === 1 : x !== y
    if (one) total += 2 ** position
  }
  return total
}

function operatorAnswer({ a, operator, b, by }) {
  if (PAIRS.includes(operator)) return byColumns(operator, a, b)
  if (operator === '~') return -a - 1
  // a is never negative here, so both right shifts divide and round down.
  return operator === '<<' ? a * 2 ** by : Math.floor(a / 2 ** by)
}

function trickAnswer({ n, k, trick }) {
  const has = digit(n, k) === 1
  if (trick === 'test') return has
  if (trick === 'set') return has ? n : n + 2 ** k
  if (trick === 'clear') return has ? n - 2 ** k : n
  if (trick === 'flip') return has ? n - 2 ** k : n + 2 ** k
  if (trick === 'power') return [1, 2, 4, 8, 16, 32, 64, 128].includes(n)
  return onesIn(n)
}

/** The XOR of a list, by counting the 1s in each column, and the numbers that come an odd number of times. */
function singleAnswer({ numbers }) {
  let result = 0
  for (let position = 0; position < 4; position += 1) {
    if (numbers.filter((x) => digit(x, position) === 1).length % 2 === 1) result += 2 ** position
  }
  const unpaired = [...new Set(numbers)].filter((x) => numbers.filter((y) => y === x).length % 2 === 1).sort((x, y) => x - y)
  return [result, unpaired]
}

/** Every subset, made by doubling the list once for each item: the new half holds the item. */
function subsetsByDoubling(items) {
  let subsets = [[]]
  for (const item of items) subsets = subsets.concat(subsets.map((subset) => subset.concat(item)))
  return subsets
}

/** The greatest common divisor by a plain loop: the largest number that divides both. */
function gcdByLoop(a, b) {
  let best = 1
  for (let d = 1; d <= Math.min(a, b); d += 1) if (a % d === 0 && b % d === 0) best = d
  return best
}

/** The primes up to n, each found by trial division. */
function primesByTrial(n) {
  const primes = []
  for (let m = 2; m <= n; m += 1) {
    let prime = true
    for (let d = 2; d < m; d += 1) if (m % d === 0) prime = false
    if (prime) primes.push(m)
  }
  return primes
}

const bitwiseInputs = (() => {
  const pick = wellSpread(1401)
  const made = []
  for (const operator of OPERATORS) {
    made.push({ a: 0, operator, b: 0, by: 0 }, { a: 255, operator, b: 255, by: 7 }, { a: 255, operator, b: 0, by: 1 }, { a: 0, operator, b: 255, by: 7 })
    for (let round = 0; round < 7; round += 1) made.push({ a: pick(0, 255), operator, b: pick(0, 255), by: pick(0, 7) })
  }
  return made
})()

const trickInputs = (() => {
  const pick = wellSpread(1402)
  const made = []
  for (const trick of ['test', 'set', 'clear', 'flip', 'power', 'count']) {
    made.push({ n: 0, k: 0, trick }, { n: 255, k: 7, trick }, { n: 128, k: 7, trick }, { n: 1, k: 0, trick })
    for (let round = 0; round < 8; round += 1) made.push({ n: pick(0, 255), k: pick(0, 7), trick })
  }
  return made
})()

const singleInputs = (() => {
  const pick = wellSpread(1403)
  const shaped = Array.from({ length: 20 }, () => {
    const numbers = [pick(0, 15)]
    for (let pair = pick(0, 3); pair > 0; pair -= 1) {
      const x = pick(0, 15)
      numbers.splice(pick(0, numbers.length), 0, x)
      numbers.splice(pick(0, numbers.length), 0, x)
    }
    return numbers
  })
  return [...numberLists({ min: 0, max: 15, minItems: 1, maxItems: 8 }, 1404, 40), ...shaped].map((numbers) => ({ numbers }))
})()

const gcdInputs = (() => {
  const pick = wellSpread(1405)
  const made = [
    [1, 1],
    [999, 999],
    [1, 999],
    [999, 1],
    [987, 610],
    [610, 987],
    [48, 18],
    [18, 48],
    [35, 64],
    [100, 25],
  ]
  while (made.length < 60) {
    const d = pick(1, 30)
    made.push(pick(0, 1) ? [pick(1, 999), pick(1, 999)] : [d * pick(1, Math.floor(999 / d)), d * pick(1, Math.floor(999 / d))])
  }
  return made.map(([a, b]) => ({ a, b }))
})()

const modPowerInputs = (() => {
  const pick = wellSpread(1406)
  const made = [
    { base: 0, exponent: 0, mod: 2 },
    { base: 20, exponent: 30, mod: 1000 },
    { base: 0, exponent: 30, mod: 2 },
    { base: 20, exponent: 0, mod: 1000 },
    { base: 1, exponent: 30, mod: 999 },
    { base: 3, exponent: 13, mod: 100 },
    { base: 2, exponent: 16, mod: 1000 },
    { base: 17, exponent: 5, mod: 7 },
    { base: 19, exponent: 30, mod: 997 },
    { base: 2, exponent: 10, mod: 1000 },
  ]
  while (made.length < 60) made.push({ base: pick(0, 20), exponent: pick(0, 30), mod: pick(2, 1000) })
  return made
})()

const quoted = (text) => `[${[...text].map((item) => `'${item}'`).join(', ')}]`

export default {
  'binary-convert': {
    exhaustive: true,
    inputs: Array.from({ length: 256 }, (unused, n) => ({ n })),
    answer: ({ n }) => [n.toString(2), n],
    mostSteps: ({ n }) => 4 + 2 * n.toString(2).length,
    codeShows: ({ n }) => [`toBinary(${n})`],
  },
  'bitwise-ops': {
    inputs: bitwiseInputs,
    answer: operatorAnswer,
    mostSteps: ({ operator, by }) => (PAIRS.includes(operator) ? 11 : operator === '~' ? 4 : 3 + Math.max(by, 1)),
    codeShows: ({ a, operator, b, by }) => (PAIRS.includes(operator) ? [`const a = ${a}`, `const b = ${b}`, `a ${operator} b`] : operator === '~' ? [`const a = ${a}`, '~a'] : [`const a = ${a}`, `a ${operator} ${by}`]),
  },
  'bit-tricks': {
    inputs: trickInputs,
    answer: trickAnswer,
    mostSteps: ({ n, trick }) => ({ test: 4, set: 4, flip: 4, clear: 5, power: 5 })[trick] ?? 3 + onesIn(n),
    codeShows: ({ n, k, trick }) =>
      ({ test: [`const n = ${n}`, `const k = ${k}`, '(n & mask) !== 0'], set: [`const n = ${n}`, `const k = ${k}`, 'n | mask'], clear: [`const n = ${n}`, `const k = ${k}`, 'n & ~mask'], flip: [`const n = ${n}`, `const k = ${k}`, 'n ^ mask'], power: [`const n = ${n}`, '(n & (n - 1)) === 0'] })[trick] ?? [`let n = ${n}`, 'n = n & (n - 1)'],
  },
  'single-number': {
    inputs: singleInputs,
    answer: singleAnswer,
    mostSteps: ({ numbers }) => numbers.length + 3,
  },
  'subset-masks': {
    inputs: ['a', 'h', 'abcd', 'hhhh', 'aa', ...words({ minLength: 1, maxLength: 4, letters: 'abcdefgh' }, 1407, 50)].map((items) => ({ items })),
    answer: ({ items }) => [2 ** items.length, ...subsetsByDoubling([...items]).map((subset) => `{${subset.join(', ')}}`)],
    mostSteps: ({ items }) => 2 ** items.length + 2,
    codeShows: ({ items }) => [`const items = ${quoted(items)}`],
  },
  gcd: {
    inputs: gcdInputs,
    answer: ({ a, b }) => gcdByLoop(a, b),
    mostSteps: ({ a, b }) => 4 + 2 * Math.ceil(Math.log2(Math.max(a, b) + 1)),
    codeShows: ({ a, b }) => [`gcd(${a}, ${b})`],
  },
  sieve: {
    exhaustive: true,
    inputs: Array.from({ length: 39 }, (unused, index) => ({ n: index + 2 })),
    answer: ({ n }) => primesByTrial(n),
    mostSteps: ({ n }) => 4 + Math.floor(Math.sqrt(n)),
    codeShows: ({ n }) => [`sieve(${n})`],
  },
  'mod-power': {
    inputs: modPowerInputs,
    answer: ({ base, exponent, mod }) => Number(BigInt(base) ** BigInt(exponent) % BigInt(mod)),
    mostSteps: ({ exponent }) => (exponent === 0 ? 3 : 3 + 2 * exponent.toString(2).length),
    codeShows: ({ base, exponent, mod }) => [`modPower(${base}, ${exponent}, ${mod})`],
  },
}
