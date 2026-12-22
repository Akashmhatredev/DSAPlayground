// The everyday bit tricks, from their lesson: a mask with a single 1 at
// place k tests, sets, clears or flips that one digit; n & (n - 1) removes the
// rightmost 1, which tells a power of two (a single 1) and counts the 1s.
import { binary, differences, digitAt, ones, plural } from '../bitsOps'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const N = { name: 'n', label: 'n', kind: 'number', min: 0, max: 255, hint: 'A whole number from 0 to 255, so that it fits in 8 binary digits.' }
const K = { name: 'k', label: 'k', kind: 'number', min: 0, max: 7, hint: 'The place of the bit, from 0 (the rightmost, worth 1) to 7 (worth 128). Used by the first 4 tricks.' }
const TRICK = {
  name: 'trick',
  label: 'The trick',
  kind: 'choice',
  options: [
    { value: 'test', label: 'Test bit k: is it 1?' },
    { value: 'set', label: 'Set bit k: make it 1' },
    { value: 'clear', label: 'Clear bit k: make it 0' },
    { value: 'flip', label: 'Flip bit k' },
    { value: 'power', label: 'Is n a power of two?' },
    { value: 'count', label: 'Count the 1s with n & (n - 1)' },
  ],
  hint: 'k is used by test, set, clear and flip.',
}

const WIDTH = 8
const MASKED = ['test', 'set', 'clear', 'flip']

const EXPRESSION = { test: '(n & mask) !== 0', set: 'n | mask', clear: 'n & ~mask', flip: 'n ^ mask' }
const USED = { test: '2 operators, << and &, and 1 comparison', set: '2 operators, << and |', clear: '3 operators, <<, ~ and &', flip: '2 operators, << and ^' }

function maskTrace({ n, k, trick }) {
  const code = `const n = ${n}
const k = ${k}
const mask = 1 << k
console.log(${EXPRESSION[trick]})`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const mask = 1 << k
  const had = digitAt(n, k)
  const printLine = at('console.log(')
  const step = (line, operation, note, variables, bits, printed = []) => recorder.step({ line, operation, note, variables, bits: { width: WIDTH, ...bits }, printed })
  const nRow = { label: 'n', value: n }
  const maskRow = { label: 'mask', value: mask }

  step(at(`const n = ${n}`), 'start', `n is ${n}: in 8 binary digits, ${binary(n, WIDTH)}.`, { n }, { rows: [nRow] })
  step(
    at('const mask = 1 << k'),
    'mask',
    `mask is 1 << ${k}: a single 1 moved ${plural(k, 'place')} left, ${binary(mask, WIDTH)}. It picks out bit ${k}, the digit worth ${mask}, which is ${had} in n.`,
    { n, k, mask },
    { rows: [nRow, maskRow], column: k },
  )

  let answer
  let text
  if (trick === 'test') {
    const kept = n & mask
    answer = kept !== 0
    step(
      printLine,
      'and',
      `n & mask keeps only bit ${k} of n, as mask has 0 everywhere else. ${had ? `n has a 1 there, so n & mask is ${kept}, not 0` : 'n has a 0 there, so n & mask is 0'}.`,
      { n, k, mask },
      { rows: [nRow, maskRow, { label: 'n & mask', value: kept, role: 'result' }], operator: '&', column: k, changed: [k] },
    )
    step(printLine, 'print', `${kept} !== 0 is ${answer}: bit ${k} of ${n} is ${had}. Print ${answer}.`, { n, k, mask }, { rows: [nRow, maskRow, { label: 'n & mask', value: kept, role: 'result' }], operator: '&', column: k }, [String(answer)])
    text = `Testing bit ${k} of ${n} gives ${answer}: that digit is ${had}.`
  } else if (trick === 'clear') {
    const flipped = ~mask
    answer = n & flipped
    const notRow = { label: '~mask', value: flipped }
    step(
      printLine,
      'not',
      `~mask flips every digit of mask: 1 everywhere except bit ${k}. In all 32 digits it is ${flipped}, a negative number, but only the 8 on the right matter here.`,
      { n, k, mask },
      { rows: [nRow, notRow], column: k },
    )
    step(
      printLine,
      'and',
      `n & ~mask keeps every digit of n except bit ${k}, which becomes 0. ${had ? `It was 1, so ${n} loses ${mask} and becomes ${answer}` : `It was 0 already, so n stays ${n}`}.`,
      { n, k, mask },
      { rows: [nRow, notRow, { label: 'n & ~mask', value: answer, role: 'result' }], operator: '&', column: k, changed: [k] },
    )
    step(printLine, 'print', `Print ${answer}: ${n} with bit ${k} cleared.`, { n, k, mask }, { rows: [nRow, notRow, { label: 'n & ~mask', value: answer, role: 'result' }], operator: '&' }, [String(answer)])
    text = `Clearing bit ${k} of ${n} gives ${answer}.`
  } else {
    const operator = trick === 'set' ? '|' : '^'
    answer = trick === 'set' ? n | mask : n ^ mask
    const label = `n ${operator} mask`
    const why =
      trick === 'set'
        ? `n | mask turns bit ${k} on and leaves every other digit alone, as OR with 0 changes nothing. ${had ? `It was 1 already, so n stays ${n}` : `It was 0, so ${n} gains ${mask} and becomes ${answer}`}.`
        : `n ^ mask flips bit ${k} and leaves every other digit alone, as XOR with 0 changes nothing. ${had ? `It was 1, so ${n} loses ${mask} and becomes ${answer}` : `It was 0, so ${n} gains ${mask} and becomes ${answer}`}.`
    step(printLine, trick === 'set' ? 'or' : 'xor', why, { n, k, mask }, { rows: [nRow, maskRow, { label, value: answer, role: 'result' }], operator, column: k, changed: [k] })
    step(printLine, 'print', `Print ${answer}: ${n} with bit ${k} ${trick === 'set' ? 'set' : 'flipped'}.`, { n, k, mask }, { rows: [nRow, maskRow, { label, value: answer, role: 'result' }], operator }, [String(answer)])
    text = `${trick === 'set' ? 'Setting' : 'Flipping'} bit ${k} of ${n} gives ${answer}.`
  }
  return recorder.finish({ answer, text }, { counted: `${USED[trick]}, whatever n is: no loop.` })
}

function powerTrace({ n }) {
  const code = `const n = ${n}
console.log(n > 0 && (n & (n - 1)) === 0)`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printLine = at('console.log(')
  const step = (line, operation, note, bits, printed = []) => recorder.step({ line, operation, note, variables: { n }, bits: { width: WIDTH, ...bits }, printed })
  const nRow = { label: 'n', value: n }

  step(at(`const n = ${n}`), 'start', `n is ${n}: in 8 binary digits, ${binary(n, WIDTH)}. A power of two is a single 1 with only 0s after it, such as 1, 2, 4 or 8.`, { rows: [nRow] })
  if (n === 0) {
    step(printLine, 'compare', 'n > 0 is false: 0 has no 1 at all, so it is not a power of two. && stops here, without working out the rest.', { rows: [nRow] })
    step(printLine, 'print', 'Print false: 0 is not a power of two.', { rows: [nRow] }, ['false'])
    return recorder.finish({ answer: false, text: 'The answer for 0 is false: 0 is not a power of two.' }, { counted: '1 comparison, n > 0; the rest was never worked out.' })
  }
  const below = n - 1
  const both = n & below
  const answer = both === 0
  const rows = [nRow, { label: 'n - 1', value: below }]
  step(printLine, 'compare', `n > 0 is true, so && goes on to the second test.`, { rows: [nRow] })
  step(
    printLine,
    'subtract',
    `n - 1 is ${below}: ${binary(below, WIDTH)}. Taking 1 away turns the rightmost 1 of n into 0${n % 2 === 1 ? '' : ', and every 0 to its right into 1'}.`,
    { rows, changed: [], column: ones(n, WIDTH)[0] },
  )
  step(
    printLine,
    'and',
    answer
      ? `n & (n - 1) is 0: the two share no 1. That happens only when the 1 just taken away was the only one, so ${n} is a power of two.`
      : `n & (n - 1) is ${both}, not 0: n has another 1 besides the rightmost one, so ${n} is not a power of two.`,
    { rows: [...rows, { label: 'n & (n - 1)', value: both, role: 'result' }], operator: '&', changed: differences(n, both, WIDTH) },
  )
  step(printLine, 'print', `Print ${answer}: ${n} ${answer ? 'is' : 'is not'} a power of two.`, { rows: [...rows, { label: 'n & (n - 1)', value: both, role: 'result' }], operator: '&' }, [String(answer)])
  return recorder.finish(
    { answer, text: `The answer for ${n} is ${answer}: ${n} ${answer ? 'is' : 'is not'} a power of two, as ${binary(n, WIDTH)} has ${plural(ones(n, WIDTH).length, 'one')}.` },
    { counted: '1 comparison, 1 subtraction and 1 &, whatever n is: no loop.' },
  )
}

function countTrace({ n: given }) {
  const code = `let n = ${given}
let count = 0
while (n !== 0) {
  n = n & (n - 1)
  count++
}
console.log(count)`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const step = (line, operation, note, variables, bits, printed = []) => recorder.step({ line, operation, note, variables, bits: { width: WIDTH, ...bits }, printed })
  let n = given
  let count = 0

  step(at('let count = 0'), 'start', `n is ${given}: in 8 binary digits, ${binary(given, WIDTH)}. Count its 1s by taking them away one at a time, the rightmost first.`, { n, count }, { rows: [{ label: 'n', value: n }] })
  while (n !== 0) {
    const before = n
    const below = n - 1
    n = n & below
    count++
    const gone = differences(before, n, WIDTH)[0]
    step(
      at('n = n & (n - 1)'),
      'remove',
      `${before} - 1 is ${below}: the rightmost 1, worth ${2 ** gone}, became 0${gone === 0 ? '' : ', and the 0s to its right became 1s'}. ${before} & ${below} keeps the digits the two share, so that 1 is gone: n is ${n}, and count is ${count}.`,
      { n, count },
      { rows: [{ label: 'n', value: before }, { label: 'n - 1', value: below }, { label: 'n & (n - 1)', value: n, role: 'result' }], operator: '&', column: gone, changed: [gone] },
    )
  }
  step(at('while (n !== 0)'), 'stop', `n is 0: no 1 is left. The loop ran ${plural(count, 'time')}, once for each 1.`, { n, count }, { rows: [{ label: 'n', value: n }] })
  step(at('console.log(count)'), 'print', `Print ${count}: ${given} has ${plural(count, 'one')} in binary.`, { n, count }, { rows: [{ label: 'n at the start', value: given }] }, [String(count)])
  return recorder.finish(
    { answer: count, text: `The number of 1s in ${given} is ${count}: ${binary(given, WIDTH)}.` },
    { counted: `${plural(count, 'round')} of the loop, one for each 1, not one for each of the 8 digits.` },
  )
}

function trace(input) {
  if (MASKED.includes(input.trick)) return maskTrace(input)
  return input.trick === 'power' ? powerTrace(input) : countTrace(input)
}

const TRICKS = TRICK.options.map((option) => option.value)

export default {
  id: 'bit-tricks',
  title: 'Bit tricks: one digit at a time, and n & (n - 1)',
  views: ['bits', 'variables'],
  inputs: [N, K, TRICK],
  presets: [
    { label: 'The example: test bit 2 of 13', input: { n: 13, k: 2, trick: 'test' } },
    { label: 'Set bit 4 of 13', input: { n: 13, k: 4, trick: 'set' } },
    { label: 'Clear bit 0 of 13', input: { n: 13, k: 0, trick: 'clear' } },
    { label: 'Flip bit 1 of 13', input: { n: 13, k: 1, trick: 'flip' } },
    { label: 'Is 16 a power of two?', input: { n: 16, k: 0, trick: 'power' } },
    { label: 'Is 12 a power of two?', input: { n: 12, k: 0, trick: 'power' } },
    { label: 'Count the 1s of 13', input: { n: 13, k: 0, trick: 'count' } },
    { label: 'Count the 1s of 255', input: { n: 255, k: 0, trick: 'count' } },
  ],
  random: () => ({ n: randomInteger(0, 255), k: randomInteger(0, 7), trick: TRICKS[randomInteger(0, TRICKS.length - 1)] }),
  complexity: {
    time: 'Testing, setting, clearing or flipping a bit, and the power of two test, take a fixed handful of operators. Counting the 1s takes one round for each 1, at most 32.',
    space: 'A mask and the result, or a count: a fixed number of values.',
  },
  trace,
}
