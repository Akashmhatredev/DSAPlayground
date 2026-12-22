// Tracer test cases for the strings visualizers of step 14: the four pattern
// matchers and the stress test. See helpers.js and the cases in
// visualizer-tracers.test.js for the shape of a case:
// { inputs, answer(input), mostSteps(input), codeShows?(input), exhaustive?, changesList? }.
//
// Every answer here is worked out another way: the matchers' with
// JavaScript's own indexOf, the stress test's by adding up every slice.
import { wellSpread, words } from './helpers'

/** Every place `pattern` starts in `text`, overlapping ones included, found with indexOf. */
export function everyStart(text, pattern) {
  const found = []
  for (let from = text.indexOf(pattern); from !== -1; from = text.indexOf(pattern, from + 1)) found.push(from)
  return found
}

/** Texts and patterns: the smallest and largest allowed, awkward ones, and many over two or three letters, so that matches and overlaps are common. */
export function textsAndPatterns(seed, count = 60) {
  const made = [
    { text: 'a', pattern: 'a' },
    { text: 'a', pattern: 'b' },
    { text: 'a', pattern: 'aaaaa' },
    { text: 'aaaaaaaaaaaa', pattern: 'a' },
    { text: 'aaaaaaaaaaaa', pattern: 'aaaaa' },
    { text: 'aaaaaaaaaaab', pattern: 'aaaab' },
    { text: 'abababababab', pattern: 'ababa' },
    { text: 'abracadabra', pattern: 'abra' },
    { text: 'the cat sat', pattern: 'at' },
    { text: 'a b a b a b', pattern: 'b a' },
    { text: 'Abc abc ABC', pattern: 'abc' },
    { text: 'hello world', pattern: 'xyz' },
    { text: 'abcd', pattern: 'abcde' },
    { text: 'zzzzzzzzzzzz', pattern: 'zz' },
  ]
  const pick = wellSpread(seed)
  const texts = words({ minLength: 1, maxLength: 12, letters: 'ab' }, seed + 1, count).concat(words({ minLength: 1, maxLength: 12, letters: 'abc' }, seed + 2, count))
  for (const [index, text] of texts.entries()) {
    if (made.length >= count) break
    const length = pick(1, 5)
    // Half the time a piece of the text, so that it is found; otherwise any word over the same letters.
    if (index % 2 === 0 && length <= text.length) {
      const start = pick(0, text.length - length)
      made.push({ text, pattern: text.slice(start, start + length) })
    } else made.push({ text, pattern: words({ minLength: length, maxLength: length, letters: index % 4 === 1 ? 'ab' : 'abc' }, seed + index, 1)[0] })
  }
  return made
}

const windows = ({ text, pattern }) => Math.max(text.length - pattern.length + 1, 0)
const searchShown = ({ text, pattern }) => [`search('${text}', '${pattern}')`]

/** The stress test's random number maker, as the code writes it. */
function maker(seed) {
  let state = seed
  return (low, high) => {
    state = (state * 16807) % 2147483647
    return low + (state % (high - low + 1))
  }
}

/** The largest sum of a stretch, by adding up every slice. */
const largestSum = (numbers) => Math.max(...numbers.flatMap((unused, start) => numbers.slice(start).map((unused2, length) => numbers.slice(start, start + length + 1).reduce((total, number) => total + number, 0))))

export default {
  'naive-match': {
    inputs: textsAndPatterns(601),
    answer: ({ text, pattern }) => everyStart(text, pattern),
    // A start and a print, and at each shift up to m comparisons and a find.
    mostSteps: (input) => 3 + windows(input) * (input.pattern.length + 1),
    codeShows: searchShown,
  },
  kmp: {
    inputs: textsAndPatterns(607),
    answer: ({ text, pattern }) => everyStart(text, pattern),
    // At most 2m − 2 comparisons build the table, at most 2n search, and each find is one more step.
    mostSteps: ({ text, pattern }) => 4 + 2 * pattern.length + 3 * text.length,
    codeShows: searchShown,
  },
  'rabin-karp': {
    inputs: textsAndPatterns(613).flatMap((pair, index) => [{ ...pair, modulus: index % 2 ? 101 : 7 }, ...(index % 3 === 0 ? [{ ...pair, modulus: index % 2 ? 7 : 101 }] : [])]),
    answer: ({ text, pattern }) => everyStart(text, pattern),
    // Each window: its hash, and when it equals the pattern's, a step for that, up to m comparisons and a find.
    mostSteps: (input) => 4 + windows(input) * (input.pattern.length + 3),
    codeShows: ({ text, pattern, modulus }) => [`search('${text}', '${pattern}', ${modulus})`],
  },
  'z-algorithm': {
    inputs: textsAndPatterns(617),
    answer: ({ text, pattern }) => everyStart(text, pattern),
    // s has n + m + 1 letters: at most 2 comparisons a letter, a reuse and a record each, and five steps around them.
    mostSteps: ({ text, pattern }) => 5 + 4 * (text.length + pattern.length + 1),
    codeShows: searchShown,
  },
  'stress-test': {
    inputs: Array.from({ length: 99 }, (unused, index) => index + 1).flatMap((seed) => ['buggy', 'fixed'].map((version) => ({ seed, version }))),
    exhaustive: true,
    answer: ({ seed, version }) => {
      const random = maker(seed)
      for (let test = 1; test <= 30; test += 1) {
        const numbers = Array.from({ length: random(1, 5) }, () => 0).map(() => random(-9, 9))
        const truth = largestSum(numbers)
        // Starting best at 0 answers the larger of 0 and the truth.
        const fast = version === 'buggy' ? Math.max(0, truth) : truth
        if (fast !== truth) return [test, fast, truth]
      }
      return [30, 'all passed']
    },
    mostSteps: () => 33,
    codeShows: ({ seed, version }) => [`let seed = ${seed}`, version === 'buggy' ? 'let best = 0' : 'let best = numbers[0]'],
  },
}
