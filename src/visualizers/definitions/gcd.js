// The greatest common divisor, from the lesson on number theory: Euclid's
// way replaces (a, b) with (b, a % b) until b is 0, because any number that
// divides a and b also divides a % b. Compared, in the count, with trying
// every number down from the smaller of the two.
import { plural } from '../bitsOps'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const A = { name: 'a', label: 'a', kind: 'number', min: 1, max: 999, hint: 'A whole number from 1 to 999.' }
const B = { name: 'b', label: 'b', kind: 'number', min: 1, max: 999, hint: 'A whole number from 1 to 999.' }

/** How many numbers the slow way tries, counting down from the smaller of a and b until one divides both. */
function triesDown(a, b) {
  let tries = 0
  let divisions = 0
  for (let d = Math.min(a, b); d >= 1; d--) {
    tries += 1
    divisions += 1
    if (a % d !== 0) continue
    divisions += 1
    if (b % d === 0) return { tries, divisions, found: d }
  }
  return { tries, divisions, found: 1 }
}

function trace({ a: givenA, b: givenB }) {
  const code = `function gcd(a, b) {
  while (b !== 0) {
    const r = a % b
    a = b
    b = r
  }
  return a
}

console.log(gcd(${givenA}, ${givenB}))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  // a, b, and then each remainder: every pair of neighbours is an (a, b) the loop held.
  const seen = [givenA, givenB]
  const printed = []
  let a = givenA
  let b = givenB
  const step = (line, operation, note, { changed = [], extra = {} } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { a, b, ...extra },
      array: { name: 'a, b, then each remainder', items: seen, pointers: { a: seen.length - 2, b: seen.length - 1 }, changed, done: seen.length > 2 ? Array.from({ length: seen.length - 2 }, (unused, index) => index) : [] },
      printed: [...printed],
    })

  step(
    at(`console.log(gcd(${givenA}, ${givenB}))`),
    'start',
    `Find the greatest common divisor of ${givenA} and ${givenB}: the largest number that divides both exactly. Euclid's way replaces (a, b) with (b, a % b) until b is 0.`,
  )
  let rounds = 0
  while (b !== 0) {
    const r = a % b
    const before = [a, b]
    a = b
    b = r
    rounds += 1
    seen.push(r)
    let why
    if (before[0] < before[1]) why = `${before[0]} % ${before[1]} is ${r}: ${before[1]} does not fit into ${before[0]} at all. So this round just swaps them: (a, b) becomes (${a}, ${b}).`
    else if (r === 0) why = `${before[0]} % ${before[1]} is 0: ${before[1]} divides ${before[0]} exactly. (a, b) becomes (${a}, 0).`
    else why = `${before[0]} % ${before[1]} is ${r}, as ${before[0]} = ${Math.floor(before[0] / before[1])} × ${before[1]} + ${r}. A number that divides ${before[0]} and ${before[1]} also divides ${r}, so (a, b) becomes (${a}, ${b}).`
    step(at('b = r'), 'remainder', why, { changed: [seen.length - 1], extra: { r } })
  }
  step(at('return a'), 'return', `b is 0, so the loop stops. a, ${a}, divides every number in the row before it, ${givenA} and ${givenB} among them. Return ${a}.`)
  printed.push(String(a))
  step(at(`console.log(gcd(${givenA}, ${givenB}))`), 'print', `Print ${a}, the greatest common divisor of ${givenA} and ${givenB}.`)

  const slow = triesDown(givenA, givenB)
  return recorder.finish(
    { answer: a, text: `The greatest common divisor of ${givenA} and ${givenB} is ${a}.` },
    {
      counted: `Euclid's way took ${plural(rounds, 'division')}. Trying every number down from ${Math.min(givenA, givenB)} until one divides both took ${plural(slow.tries, 'try', 'tries')} and ${plural(slow.divisions, 'division')}.`,
    },
  )
}

export default {
  id: 'gcd',
  title: "The greatest common divisor, Euclid's way",
  views: ['variables', 'array'],
  inputs: [A, B],
  presets: [
    { label: 'The example: 48 and 18', input: { a: 48, b: 18 } },
    { label: 'The smaller one first: 18 and 48', input: { a: 18, b: 48 } },
    { label: 'Nothing in common: 35 and 64', input: { a: 35, b: 64 } },
    { label: 'One divides the other: 100 and 25', input: { a: 100, b: 25 } },
    { label: 'The slowest pair: 987 and 610', input: { a: 987, b: 610 } },
    { label: 'The same number twice', input: { a: 7, b: 7 } },
  ],
  random: () => ({ a: randomInteger(1, 999), b: randomInteger(1, 999) }),
  complexity: {
    time: 'Every two rounds, a at least halves, so the rounds grow with the number of digits: about log n of them. Trying every number down from the smaller one can take n tries.',
    space: 'Three numbers, a, b and r, however big they are.',
  },
  trace,
}
