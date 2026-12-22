// The bit manipulation and number theory visualizers, checked against
// JavaScript's own operators over every input their fields allow (or many
// hundreds), and against separate ways of working the answer out: a recursive
// list of subsets, a plain loop for the greatest common divisor, trial
// division for the primes and BigInt for powers. Their words are checked too:
// no term a later lesson teaches.
import { describe, expect, it } from 'vitest'
import binaryConvert from '@/visualizers/definitions/binary-convert'
import bitTricks from '@/visualizers/definitions/bit-tricks'
import bitwiseOps from '@/visualizers/definitions/bitwise-ops'
import gcd from '@/visualizers/definitions/gcd'
import modPower from '@/visualizers/definitions/mod-power'
import sieve from '@/visualizers/definitions/sieve'
import singleNumber from '@/visualizers/definitions/single-number'
import subsetMasks from '@/visualizers/definitions/subset-masks'
import cases from './cases/bits-numbers'
import { numberLists, wellSpread, words } from './cases/helpers'

const range = (from, to) => Array.from({ length: to - from + 1 }, (unused, index) => from + index)
const EVERY_BYTE = range(0, 255)
// b for the operators that take two numbers: the edges, alternating digits, and a spread between.
const SOME_BYTES = [0, 1, 2, 7, 15, 16, 85, 99, 127, 128, 170, 200, 240, 254, 255]

describe('binary-convert', () => {
  it('writes every number from 0 to 255 as JavaScript does, and adds the digits back up to it', () => {
    for (const n of EVERY_BYTE) {
      const { result, steps } = binaryConvert.trace({ n })
      expect(result.answer, String(n)).toEqual([n.toString(2), n])
      expect(parseInt(result.answer[0], 2)).toBe(n)
      // One division for each digit, each remainder the next digit from the right.
      const divisions = steps.filter((step) => step.operation === 'divide')
      expect(divisions).toHaveLength(n === 0 ? 0 : n.toString(2).length)
      divisions.forEach((step, position) => {
        const found = step.bits.rows.find((row) => row.label === 'digits')
        expect(found.value).toBe(n % 2 ** (position + 1))
        expect(step.bits.column).toBe(position)
      })
    }
  })
})

describe('bitwise-ops', () => {
  const js = { '&': (a, b) => a & b, '|': (a, b) => a | b, '^': (a, b) => a ^ b }

  it.each(['&', '|', '^'])('gives a %s b as JavaScript does, filling the result in column by column from the right', (operator) => {
    for (const a of EVERY_BYTE) {
      for (const b of SOME_BYTES) {
        const { result, steps } = bitwiseOps.trace({ a, operator, b, by: 0 })
        expect(result.answer, `${a} ${operator} ${b}`).toBe(js[operator](a, b))
        const columns = steps.filter((step) => step.operation === 'column')
        expect(columns.map((step) => step.bits.column)).toEqual(range(0, 7))
        for (const step of columns) {
          const row = step.bits.rows.find((one) => one.role === 'result')
          expect(row.value).toBe(js[operator](a, b) % 2 ** (step.bits.column + 1))
          expect(step.bits.changed).toEqual([step.bits.column])
        }
      }
    }
  })

  it('gives ~a as JavaScript does, a negative number shown in all 32 digits', () => {
    for (const a of EVERY_BYTE) {
      const { result, steps } = bitwiseOps.trace({ a, operator: '~', b: 0, by: 0 })
      expect(result.answer).toBe(~a)
      expect(result.answer).toBeLessThan(0)
      expect(result.answer).toBe(-a - 1)
      const row = steps.at(-1).bits.rows.find((one) => one.role === 'result')
      expect(steps.at(-1).bits.width).toBe(32)
      expect(row.digits.join('')).toBe((~a >>> 0).toString(2))
      expect(row.digits[0]).toBe(1)
    }
  })

  it.each(['<<', '>>', '>>>'])('gives a %s by as JavaScript does, one step for each place, and nothing falls off the left', (operator) => {
    const js = { '<<': (a, by) => a << by, '>>': (a, by) => a >> by, '>>>': (a, by) => a >>> by }[operator]
    for (const a of EVERY_BYTE) {
      for (const by of range(0, 7)) {
        const { result, steps } = bitwiseOps.trace({ a, operator, b: 0, by })
        expect(result.answer, `${a} ${operator} ${by}`).toBe(js(a, by))
        const moves = steps.filter((step) => step.operation === 'shift')
        expect(moves).toHaveLength(Math.max(by, 1))
        moves.forEach((step, index) => {
          const row = step.bits.rows.find((one) => one.role === 'result')
          expect(row.value).toBe(js(a, by === 0 ? 0 : index + 1))
          expect(row.value).toBeLessThan(2 ** 16)
        })
      }
    }
  })
})

describe('bit-tricks', () => {
  it('tests, sets, clears and flips every bit of every number as JavaScript does', () => {
    for (const n of EVERY_BYTE) {
      for (const k of range(0, 7)) {
        const mask = 1 << k
        expect(bitTricks.trace({ n, k, trick: 'test' }).result.answer).toBe((n & mask) !== 0)
        expect(bitTricks.trace({ n, k, trick: 'set' }).result.answer).toBe(n | mask)
        expect(bitTricks.trace({ n, k, trick: 'clear' }).result.answer).toBe(n & ~mask)
        expect(bitTricks.trace({ n, k, trick: 'flip' }).result.answer).toBe(n ^ mask)
      }
    }
  })

  it('tells every power of two from 0 to 255, and no other number', () => {
    const powers = range(0, 7).map((k) => 2 ** k)
    for (const n of EVERY_BYTE) {
      expect(bitTricks.trace({ n, k: 0, trick: 'power' }).result.answer, String(n)).toBe(n > 0 && (n & (n - 1)) === 0)
      expect(bitTricks.trace({ n, k: 0, trick: 'power' }).result.answer).toBe(powers.includes(n))
    }
  })

  it('counts the 1s of every number, one round of n & (n - 1) for each', () => {
    for (const n of EVERY_BYTE) {
      const ones = [...n.toString(2)].filter((digit) => digit === '1').length
      const { result, steps } = bitTricks.trace({ n, k: 0, trick: 'count' })
      expect(result.answer).toBe(ones)
      const rounds = steps.filter((step) => step.operation === 'remove')
      expect(rounds).toHaveLength(ones)
      // Each round takes away exactly the rightmost 1.
      let left = n
      for (const step of rounds) {
        left = left & (left - 1)
        expect(step.bits.rows.find((row) => row.role === 'result').value).toBe(left)
      }
    }
  })
})

describe('single-number', () => {
  const pick = wellSpread(1411)
  const lists = [
    ...numberLists({ min: 0, max: 15, minItems: 1, maxItems: 8 }, 1412, 300),
    // The shape the trick is for: pairs, and one number without a partner.
    ...Array.from({ length: 200 }, () => {
      const numbers = [pick(0, 15)]
      for (let pair = pick(0, 3); pair > 0; pair -= 1) {
        const x = pick(0, 15)
        numbers.splice(pick(0, numbers.length), 0, x, x)
      }
      return numbers
    }),
  ]

  it('gives the XOR of every number, as JavaScript does', () => {
    for (const numbers of lists) {
      expect(singleNumber.trace({ numbers }).result.answer[0], JSON.stringify(numbers)).toBe(numbers.reduce((total, x) => total ^ x, 0))
    }
  })

  it('names the number left over only when exactly one number has no partner, and says so honestly otherwise', () => {
    for (const numbers of lists) {
      const counts = new Map()
      for (const x of numbers) counts.set(x, (counts.get(x) ?? 0) + 1)
      const unpaired = [...counts].filter(([, times]) => times % 2 === 1).map(([x]) => x)
      const { result } = singleNumber.trace({ numbers })
      expect([...result.answer[1]].sort((a, b) => a - b)).toEqual([...unpaired].sort((a, b) => a - b))
      if (unpaired.length === 1) {
        expect(result.answer[0]).toBe(unpaired[0])
        expect(result.text).toContain('the one number without a partner')
      } else {
        expect(result.text).not.toContain('the one number without a partner')
      }
    }
  })
})

describe('subset-masks', () => {
  /** Every subset, by the recursion of the subsets lesson: leave the first item out, or take it. */
  const subsetsOf = (items) => {
    if (items.length === 0) return [[]]
    const rest = subsetsOf(items.slice(1))
    return [...rest, ...rest.map((subset) => [items[0], ...subset])]
  }
  const key = (subset) => [...subset].sort().join('')
  const texts = ['a', 'ab', 'abc', 'abcd', 'aa', 'hhhh', ...words({ minLength: 1, maxLength: 4, letters: 'abcdefgh' }, 1413, 200)]

  it('makes the same subsets as the recursion, each once, 2ⁿ of them', () => {
    for (const text of texts) {
      const [total, ...made] = subsetMasks.trace({ items: text }).result.answer
      expect(total).toBe(2 ** text.length)
      const fromMasks = made.map((subset) => key(subset.slice(1, -1).split(', ').filter(Boolean))).sort()
      expect(fromMasks, text).toEqual(subsetsOf([...text]).map(key).sort())
    }
  })

  it('takes, for every mask, the items whose digits are 1', () => {
    for (const text of texts) {
      const steps = subsetMasks.trace({ items: text }).steps.filter((step) => step.operation === 'mask')
      expect(steps.map((step) => step.bits.rows[0].value)).toEqual(range(0, 2 ** text.length - 1))
      for (const step of steps) {
        const mask = step.bits.rows[0].value
        const chosen = [...text].filter((item, i) => (mask & (1 << i)) !== 0)
        expect(step.scopes[0].variables.find((variable) => variable.name === 'subset').value).toEqual(chosen)
      }
    }
  })
})

describe('gcd', () => {
  const byLoop = (a, b) => Math.max(...range(1, Math.min(a, b)).filter((d) => a % d === 0 && b % d === 0))
  const pick = wellSpread(1414)
  const pairs = [...range(1, 40).flatMap((a) => range(1, 40).map((b) => [a, b])), ...Array.from({ length: 300 }, () => [pick(1, 999), pick(1, 999)])]

  it("gives the same answer as trying every number, by Euclid's way", () => {
    for (const [a, b] of pairs) expect(gcd.trace({ a, b }).result.answer, `${a}, ${b}`).toBe(byLoop(a, b))
  })

  it('counts the tries of the slow way by running it', () => {
    for (const [a, b] of pairs.slice(-60)) {
      let tries = 0
      for (let d = Math.min(a, b); d >= 1; d -= 1) {
        tries += 1
        if (a % d === 0 && b % d === 0) break
      }
      expect(gcd.trace({ a, b }).counted).toContain(`${tries} ${tries === 1 ? 'try' : 'tries'}`)
    }
  })
})

describe('sieve', () => {
  const isPrime = (m) => m >= 2 && range(2, m - 1).every((d) => m % d !== 0)

  it('finds the same primes as trial division, for every n it allows', () => {
    for (const n of range(2, 40)) expect(sieve.trace({ n }).result.answer).toEqual(range(2, n).filter(isPrime))
  })

  it('crosses out only numbers that are not prime, and stops once p × p is past n', () => {
    for (const n of range(2, 40)) {
      const { steps } = sieve.trace({ n })
      for (const step of steps) for (const cell of step.array.cells) if (cell.state === 'changed') expect(isPrime(cell.value)).toBe(false)
      const primesUsed = steps.filter((step) => step.operation === 'cross out').map((step) => step.array.pointers[0].index)
      expect(primesUsed).toEqual(range(2, n).filter((p) => isPrime(p) && p * p <= n))
    }
  })
})

describe('mod-power', () => {
  it('gives the same answer as BigInt powers, for every base and exponent', () => {
    for (const mod of [2, 3, 7, 10, 100, 997, 1000]) {
      for (const base of range(0, 20)) {
        for (const exponent of range(0, 30)) {
          const expected = Number(BigInt(base) ** BigInt(exponent) % BigInt(mod))
          expect(modPower.trace({ base, exponent, mod }).result.answer, `${base} ${exponent} ${mod}`).toBe(expected)
        }
      }
    }
  })

  it('counts both ways by running them: one square per binary digit and one more per 1, against exponent multiplications', () => {
    for (const exponent of range(1, 30)) {
      const digits = exponent.toString(2)
      const ones = [...digits].filter((digit) => digit === '1').length
      const { counted } = modPower.trace({ base: 3, exponent, mod: 100 })
      expect(counted).toContain(`made ${digits.length + ones} multiplications`)
      expect(counted).toContain(`makes ${exponent} multiplication`)
    }
  })
})

// ------------------------------------------------------------ the words

// The terms of step 14's lessons, in teaching order, and of the graph topics of
// step 13, which sit between lessons 9 and 10. A visualizer may not use a term
// taught after the lesson that shows it.
const LESSON_TERMS = [
  ['greedy algorithm', 'greedy choice'],
  ['interval', 'interval scheduling', 'exchange argument'],
  ['loop invariant'],
  ['counterexample', 'canonical coin system'],
  ['binary number', 'base 2', 'place value', 'least significant bit', 'most significant bit'],
  ['bitwise operator', 'bitwise AND', 'bitwise OR', 'bitwise XOR', 'bitwise NOT', 'left shift', 'right shift', "two's complement"],
  ['set bit', 'power of two'],
  ['parity'],
  ['bitmask'],
  ['dynamic programming', 'overlapping subproblems', 'memoization'],
  ['tabulation', 'top-down', 'bottom-up', 'optimal substructure'],
  ['recurrence relation'],
  ['state transition', 'space optimisation'],
  ['coin change problem'],
  ['knapsack problem', '0/1 knapsack'],
  ['subsequence', 'longest common subsequence', 'LCS'],
  ['longest increasing subsequence', 'LIS'],
  ['edit distance', 'Levenshtein distance'],
  ['lattice path'],
  ['monotonic stack', 'next greater element'],
  ['histogram'],
  ['monotonic queue', 'sliding window maximum'],
  ['pattern matching', 'naive pattern matching'],
  ['KMP algorithm', 'failure function', 'proper prefix'],
  ['rolling hash', 'Rabin–Karp algorithm', 'spurious hit'],
  ['Z-array', 'Z-algorithm'],
  ['interval merging'],
  ['inversion'],
  ['sweep line'],
  ['spiral order', 'transpose'],
  ['Fenwick tree', 'binary indexed tree', 'lowest set bit'],
  ['segment tree', 'range query', 'point update'],
  ['time limit'],
  ['greatest common divisor', 'GCD', 'Euclidean algorithm', 'prime number', 'sieve of Eratosthenes', 'modular arithmetic', 'fast exponentiation'],
  ['stress testing'],
]
const GRAPH_TERMS = [
  'topological order',
  'topological sort',
  'in-degree',
  "Kahn's algorithm",
  'directed acyclic graph',
  'DAG',
  'shortest path',
  "Dijkstra's algorithm",
  'Dijkstra',
  'relaxation',
  'negative weight',
  'Bellman–Ford algorithm',
  'negative cycle',
  'all-pairs shortest paths',
  'Floyd–Warshall algorithm',
  'disjoint set union',
  'union-find',
  'union by size',
  'path compression',
  'spanning tree',
  'minimum spanning tree',
  'MST',
  "Kruskal's algorithm",
  "Prim's algorithm",
]
const BEFORE_DP = ['memo', 'table of answers']

const SHOWN = [
  [binaryConvert, 5, ['bitwise', 'shift', 'set bit', 'parity', 'bitmask', "two's complement"]],
  [bitwiseOps, 6, []],
  [bitTricks, 7, ['parity', 'bitmask']],
  [singleNumber, 8, []],
  [subsetMasks, 9, []],
  [gcd, 34, []],
  [sieve, 34, []],
  [modPower, 34, []],
]

const termPattern = (term) => new RegExp(`(^|[^A-Za-z0-9-])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|es|d|ed|ing)?(?![A-Za-z0-9])`, 'i')

/** Everything a visualizer can say: its title, fields, presets and complexity, and every note, result and count over many runs. */
function everyText(definition) {
  const parts = [definition.title, JSON.stringify(definition.inputs), JSON.stringify(definition.presets.map((preset) => preset.label)), JSON.stringify(definition.complexity)]
  for (const input of [...definition.presets.map((preset) => preset.input), ...cases[definition.id].inputs]) {
    const trace = definition.trace(input)
    parts.push(trace.result.text, trace.counted, ...trace.steps.map((step) => step.note))
  }
  return parts.join('\n')
}

describe('the words of each visualizer', () => {
  it.each(SHOWN.map(([definition, lesson, extra]) => [definition.id, definition, lesson, extra]))('"%s" uses no term a later lesson teaches', (id, definition, lesson, extra) => {
    const banned = [...LESSON_TERMS.slice(lesson).flat(), ...extra, ...(lesson <= 9 ? [...GRAPH_TERMS, ...BEFORE_DP] : [])]
    const text = everyText(definition)
    const used = banned.filter((term) => termPattern(term).test(text))
    expect(used, used.map((term) => text.split('\n').find((line) => termPattern(term).test(line))).join(' | ')).toEqual([])
  })
})
