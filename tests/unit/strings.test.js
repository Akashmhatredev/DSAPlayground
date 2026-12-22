// The pattern matchers of step 14 (naive-match, kmp, rabin-karp,
// z-algorithm) and the stress test, checked beyond the shared tracer
// harness: every matcher against an indexOf search on many random texts,
// the tables they show against their definitions, and the counts they
// state against counts made here.
import { describe, expect, it } from 'vitest'
import kmp from '@/visualizers/definitions/kmp'
import naiveMatch from '@/visualizers/definitions/naive-match'
import rabinKarp from '@/visualizers/definitions/rabin-karp'
import stressTest from '@/visualizers/definitions/stress-test'
import zAlgorithm from '@/visualizers/definitions/z-algorithm'
import { naiveSearch } from '@/visualizers/stringsOps'
import cases, { everyStart } from './cases/strings'
import { wellSpread } from './cases/helpers'
import { runProgram } from './content/runner'

const MATCHERS = { 'naive-match': naiveMatch, kmp, 'rabin-karp': rabinKarp, 'z-algorithm': zAlgorithm }

/** Many repeatable random texts and patterns over a few letters, so that matches and overlaps are common. */
function randomPairs(seed, count) {
  const pick = wellSpread(seed)
  const pools = ['ab', 'aab', 'abc', 'a b', 'aB']
  const word = (pool, length) => Array.from({ length }, () => pool[pick(0, pool.length - 1)]).join('')
  const tidy = (text) => text.trim() || 'a'
  return Array.from({ length: count }, (unused, index) => {
    const pool = pools[index % pools.length]
    const text = tidy(word(pool, pick(1, 12)))
    const length = pick(1, 5)
    if (pick(0, 1) === 0 && length <= text.length) {
      const start = pick(0, text.length - length)
      return { text, pattern: tidy(text.slice(start, start + length)) }
    }
    return { text, pattern: tidy(word(pool, length)) }
  })
}

const pairs = randomPairs(701, 500)
const inputFor = (id, pair, index) => (id === 'rabin-karp' ? { ...pair, modulus: index % 2 ? 7 : 101 } : pair)

/** Every pattern of 1 to 5 letters over a and b: 62 of them. */
const everyPattern = Array.from({ length: 5 }, (unused, length) => length + 1).flatMap((length) =>
  Array.from({ length: 2 ** length }, (unused, number) => [...number.toString(2).padStart(length, '0')].map((digit) => (digit === '0' ? 'a' : 'b')).join('')),
)

/** The fall-back table by its definition: for each j, the longest proper prefix of pattern[0..j] that is also an ending of it. */
const fallBackByDefinition = (pattern) =>
  [...pattern].map((unused, j) => {
    const piece = pattern.slice(0, j + 1)
    for (let length = j; length > 0; length -= 1) if (piece.slice(0, length) === piece.slice(piece.length - length)) return length
    return 0
  })

/** The Z values of s by their definition: how many letters from i match the start of s, with z[0] left at 0. */
const zByDefinition = (s) =>
  [...s].map((unused, i) => {
    if (i === 0) return 0
    let length = 0
    while (i + length < s.length && s.slice(0, length + 1) === s.slice(i, i + length + 1)) length += 1
    return length
  })

/** A window's hash written out in full: each letter's value times a power of 31, added up, then the remainder. BigInt keeps it exact. */
function hashByDefinition(window, q) {
  const value = (char) => BigInt('abcdefghijklmnopqrstuvwxyz '.indexOf(char.toLowerCase()) + 1)
  const total = [...window].reduce((sum, char, index) => sum + value(char) * 31n ** BigInt(window.length - 1 - index), 0n)
  return Number(total % BigInt(q))
}

describe.each(Object.entries(MATCHERS))('the matcher "%s"', (id, definition) => {
  it('finds every place the pattern starts, overlapping ones included, as indexOf does', () => {
    for (const [index, pair] of pairs.entries()) {
      expect(definition.trace(inputFor(id, pair, index)).result.answer, JSON.stringify(pair)).toEqual(everyStart(pair.text, pair.pattern))
    }
  })

  it('shows code that prints the same places when it is really run', () => {
    for (const [index, pair] of pairs.slice(0, 120).entries()) {
      const trace = definition.trace(inputFor(id, pair, index))
      const found = everyStart(pair.text, pair.pattern)
      expect(runProgram(trace.code).printed, JSON.stringify(pair)).toEqual([found.length ? `found at ${found.join(', ')}` : 'not found'])
    }
  })

  it('tries texts where the pattern is found more than once, and overlaps', () => {
    const counts = pairs.map(({ text, pattern }) => everyStart(text, pattern))
    expect(counts.filter((found) => found.length >= 2).length).toBeGreaterThan(50)
    expect(counts.filter((found) => found.some((start, index) => index > 0 && start - found[index - 1] < 3)).length).toBeGreaterThan(20)
    expect(counts.filter((found) => found.length === 0).length).toBeGreaterThan(50)
  })
})

describe('naive-match', () => {
  it('shows one step for every comparison of two letters, as many as the naive search makes', () => {
    for (const pair of pairs.slice(0, 200)) {
      const compared = naiveMatch.trace(pair).steps.filter((step) => step.operation === 'match' || step.operation === 'mismatch')
      // Counted here a second way: at each shift, the letters that match and then the one that does not.
      let expected = 0
      for (let shift = 0; shift + pair.pattern.length <= pair.text.length; shift += 1) {
        let same = 0
        while (same < pair.pattern.length && pair.text[shift + same] === pair.pattern[same]) same += 1
        expected += same === pair.pattern.length ? same : same + 1
      }
      expect(compared.length, JSON.stringify(pair)).toBe(expected)
      expect(naiveSearch(pair.text, pair.pattern).comparisons).toBe(expected)
    }
  })

  it('marks each comparison with the letters really compared', () => {
    for (const pair of pairs.slice(0, 100)) {
      for (const { match, operation } of naiveMatch.trace(pair).steps) {
        if (operation !== 'match' && operation !== 'mismatch') continue
        const same = match.text[match.shift + match.compare] === match.pattern[match.compare]
        expect(same, JSON.stringify(pair)).toBe(operation === 'match')
      }
    }
  })
})

describe('kmp', () => {
  const tableOf = (pattern) => kmp.trace({ text: 'ab', pattern }).steps.find((step) => step.operation === 'table ready').match.table.values

  it('builds the fall-back table its definition gives, for every pattern of a and b', () => {
    for (const pattern of everyPattern) expect(tableOf(pattern), pattern).toEqual(fallBackByDefinition(pattern))
  })

  it('builds the right table for random patterns over three letters and a space', () => {
    const pick = wellSpread(709)
    for (let round = 0; round < 200; round += 1) {
      const pattern = Array.from({ length: pick(1, 5) }, () => 'abc '[pick(0, 2 + (round % 2))]).join('').trim() || 'a'
      expect(tableOf(pattern), pattern).toEqual(fallBackByDefinition(pattern))
    }
  })

  it('fills the table one place at a time while building it, never changing a place already filled', () => {
    for (const pattern of everyPattern) {
      const full = fallBackByDefinition(pattern)
      for (const step of kmp.trace({ text: 'ab', pattern }).steps) {
        const values = step.match?.table?.values
        if (!values) continue
        const filled = values.filter((value) => value !== null)
        expect(filled, pattern).toEqual(full.slice(0, filled.length))
      }
    }
  })

  it('never moves back in the text while searching', () => {
    for (const pair of pairs) {
      const places = kmp
        .trace(pair)
        .steps.filter((step) => step.match?.table?.under === 'pattern')
        .map((step) => step.scopes[0].variables.find((variable) => variable.name === 'i')?.value)
        .filter(Number.isInteger)
      places.forEach((place, index) => index === 0 || expect(place, JSON.stringify(pair)).toBeGreaterThanOrEqual(places[index - 1]))
    }
  })

  it('states its own comparisons and the naive way’s, both counted by running them', () => {
    for (const pair of pairs.slice(0, 200)) {
      const trace = kmp.trace(pair)
      const compared = trace.steps.filter((step) => ['match', 'mismatch'].includes(step.match?.state)).length
      const naive = naiveSearch(pair.text, pair.pattern).comparisons
      expect(trace.counted, JSON.stringify(pair)).toMatch(new RegExp(`^KMP compared two letters ${compared} times?:`))
      expect(trace.counted).toContain(`The naive way, run on the same text, compared ${naive} time`)
      // Each comparison either moves i on or makes the pattern jump ahead: never more than 2(n + m).
      expect(compared).toBeLessThanOrEqual(2 * (pair.text.length + pair.pattern.length))
    }
  })
})

describe('rabin-karp', () => {
  const windowsOf = ({ text, pattern }) => Array.from({ length: Math.max(text.length - pattern.length + 1, 0) }, (unused, shift) => text.slice(shift, shift + pattern.length))

  it('shows under each window the hash worked out in full', () => {
    for (const [index, pair] of pairs.entries()) {
      const q = index % 2 ? 7 : 101
      const last = rabinKarp.trace({ ...pair, modulus: q }).steps.at(-1)
      const expected = windowsOf(pair).map((window) => hashByDefinition(window, q))
      expect(last.match.table.values.slice(0, expected.length), JSON.stringify(pair)).toEqual(expected)
      expect(last.match.table.values.slice(expected.length).every((value) => value === null)).toBe(true)
      // With no window to hash, the code stops before it hashes the pattern.
      const p = last.scopes[0].variables.find((variable) => variable.name === 'p')
      if (expected.length) expect(p.value).toBe(hashByDefinition(pair.pattern, q))
      else expect(p).toBeUndefined()
    }
  })

  it('reads letters only in windows whose hash equals the pattern’s, and calls every false alarm a spurious hit', () => {
    for (const [index, pair] of pairs.entries()) {
      const q = index % 2 ? 7 : 101
      const trace = rabinKarp.trace({ ...pair, modulus: q })
      const p = hashByDefinition(pair.pattern, q)
      const windows = windowsOf(pair)
      const equal = windows.map((window, shift) => [window, shift]).filter(([window]) => hashByDefinition(window, q) === p)
      const spurious = equal.filter(([window]) => window !== pair.pattern).map(([, shift]) => shift)
      const readAt = new Set(trace.steps.filter((step) => step.match.state === 'match' || step.match.state === 'mismatch').map((step) => step.match.shift))

      expect([...readAt].sort((a, b) => a - b), JSON.stringify(pair)).toEqual(equal.map(([, shift]) => shift))
      expect(trace.steps.filter((step) => step.operation === 'spurious hit').map((step) => step.match.shift)).toEqual(spurious)
      if (windows.length) expect(trace.counted).toContain(`${spurious.length} spurious hit`)
    }
  })

  it('has spurious hits to show with the small remainder, and in its preset for them', () => {
    const spurious = (input) => rabinKarp.trace(input).steps.filter((step) => step.operation === 'spurious hit').length
    expect(spurious(rabinKarp.presets.find((preset) => preset.label.includes('spurious')).input)).toBeGreaterThan(0)
    expect(pairs.filter((pair) => spurious({ ...pair, modulus: 7 }) > 0).length).toBeGreaterThan(50)
  })
})

describe('z-algorithm', () => {
  const zOf = (pair) =>
    zAlgorithm
      .trace(pair)
      .steps.find((step) => step.operation === 'read z')
      .match.table.values

  it('works out the Z values their definition gives, for every pattern of a and b on several texts', () => {
    for (const pattern of everyPattern) {
      for (const text of ['abababab', 'aabbaabb', 'b', 'aaaaaaaaaaaa']) expect(zOf({ text, pattern }), `${pattern} ${text}`).toEqual(zByDefinition(`${pattern}|${text}`))
    }
  })

  it('works out the right Z values on random texts', () => {
    for (const pair of pairs) expect(zOf(pair), JSON.stringify(pair)).toEqual(zByDefinition(`${pair.pattern}|${pair.text}`))
  })

  it('only ever draws a box that really matches the start of s', () => {
    for (const pair of pairs.slice(0, 200)) {
      for (const step of zAlgorithm.trace(pair).steps) {
        const { text: s, window } = step.match
        if (!window) continue
        expect(s.slice(window[0], window[1] + 1), JSON.stringify(pair)).toBe(s.slice(0, window[1] - window[0] + 1))
      }
    }
  })

  it('compares no letter that the box already vouches for', () => {
    for (const pair of pairs.slice(0, 200)) {
      const s = `${pair.pattern}|${pair.text}`
      // Each comparison is of a letter not yet compared at its shift, so there are at most two for each position of s.
      const compared = zAlgorithm.trace(pair).steps.filter((step) => step.match.state === 'match' || step.match.state === 'mismatch')
      expect(compared.length, JSON.stringify(pair)).toBeLessThanOrEqual(2 * s.length)
      const seen = new Set(compared.map((step) => `${step.match.shift} ${step.match.compare}`))
      expect(seen.size).toBe(compared.length)
    }
  })
})

describe('stress-test', () => {
  const run = (seed, version) => stressTest.trace({ seed, version })

  it('never finds a disagreement in the fixed version, whatever the seed', () => {
    for (let seed = 1; seed <= 99; seed += 1) expect(run(seed, 'fixed').result.answer, `seed ${seed}`).toEqual([30, 'all passed'])
  })

  it('stops the buggy version at the first test whose numbers are all negative, and shows that test', () => {
    for (let seed = 1; seed <= 99; seed += 1) {
      const { result, steps } = run(seed, 'buggy')
      const shown = steps.filter((step) => step.array).map((step) => step.array.cells.map((cell) => cell.value))
      const first = shown.findIndex((numbers) => numbers.every((number) => number < 0))
      if (first === -1) {
        expect(result.answer, `seed ${seed}`).toEqual([30, 'all passed'])
        expect(result.text).toContain('still wrong')
        continue
      }
      expect(result.answer[0], `seed ${seed}`).toBe(first + 1)
      expect(shown).toHaveLength(first + 1)
      expect(result.answer.slice(1)).toEqual([0, Math.max(...shown[first])])
    }
  })

  it('makes the same tests as the code it shows, number for number', () => {
    for (const seed of [1, 7, 17, 39, 99]) {
      const trace = run(seed, 'fixed')
      const tests = trace.steps.filter((step) => step.array).map((step) => step.array.cells.map((cell) => cell.value))
      // The code shown, made to print each test instead of checking it.
      const printing = trace.code.replace('  const fast = fastBest(numbers)', "  console.log(numbers.join(' '))\n  const fast = fastBest(numbers)")
      const printed = runProgram(printing).printed.filter((line) => line !== 'all 30 tests passed')
      expect(printed, `seed ${seed}`).toEqual(tests.map((numbers) => numbers.join(' ')))
    }
  })

  it('has a preset seed that misses the bug, to show that passing tests prove nothing', () => {
    const preset = stressTest.presets.find((candidate) => candidate.label.includes('misses'))
    expect(stressTest.trace(preset.input).result.answer).toEqual([30, 'all passed'])
    expect(preset.input.version).toBe('buggy')
  })

  it('is tested on every seed and version', () => {
    expect(cases['stress-test'].inputs).toHaveLength(99 * 2)
  })
})

// The words rule: a visualizer may not use a term taught by a lesson after the one that shows it.
const LATER_TERMS = [
  [24, ['KMP', 'KMP algorithm', 'failure function', 'proper prefix']],
  [25, ['rolling hash', 'Rabin–Karp', 'Rabin-Karp', 'Rabin–Karp algorithm', 'spurious hit']],
  [26, ['Z-array', 'Z-algorithm', 'Z algorithm']],
  [27, ['interval merging']],
  [28, ['inversion']],
  [29, ['sweep line']],
  [30, ['spiral order', 'transpose']],
  [31, ['Fenwick tree', 'binary indexed tree', 'lowest set bit']],
  [32, ['segment tree', 'range query', 'point update']],
  [33, ['time limit']],
  [34, ['greatest common divisor', 'GCD', 'Euclidean algorithm', 'prime number', 'sieve of Eratosthenes', 'modular arithmetic', 'fast exponentiation']],
  [35, ['stress testing']],
]
const LESSON = { 'naive-match': 23, kmp: 24, 'rabin-karp': 25, 'z-algorithm': 26, 'stress-test': 35 }
const termPattern = (term) => new RegExp(`(^|[^A-Za-z0-9-])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|es|d|ed|ing)?(?![A-Za-z0-9])`, 'i')

describe.each(Object.entries(LESSON))('the words of "%s"', (id, lesson) => {
  const definition = { ...MATCHERS, 'stress-test': stressTest }[id]

  it('uses no term that a later lesson teaches', () => {
    const inputs = [...definition.presets.map((preset) => preset.input), ...cases[id].inputs.slice(0, 40)]
    const shown = [
      definition.title,
      ...definition.inputs.flatMap((field) => [field.label, field.hint, ...(field.options ?? []).map((option) => option.label)]),
      ...definition.presets.map((preset) => preset.label),
      definition.complexity.time,
      definition.complexity.space,
      ...inputs.flatMap((input) => {
        const trace = definition.trace(input)
        return [trace.result.text, trace.counted, ...trace.steps.flatMap((step) => [step.note, step.operation])]
      }),
    ].join('\n')
    for (const [taught, terms] of LATER_TERMS) {
      if (taught <= lesson) continue
      for (const term of terms) expect(shown, `${term} (lesson ${taught})`).not.toMatch(termPattern(term))
    }
  })
})
