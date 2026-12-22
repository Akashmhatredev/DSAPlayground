// The operators that work on binary digits, from their lesson. &, | and ^
// are worked out column by column, right to left, as a sum on paper is; ~
// flips all 32 digits JavaScript keeps, which makes a negative number; the
// shifts move every digit along, one place at a time.
import { binary, differences, ones, plural } from '../bitsOps'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const A = { name: 'a', label: 'a', kind: 'number', min: 0, max: 255, hint: 'A whole number from 0 to 255, so that it fits in 8 binary digits.' }
const OPERATOR = {
  name: 'operator',
  label: 'The operator',
  kind: 'choice',
  options: [
    { value: '&', label: 'a & b: AND, 1 where both digits are 1' },
    { value: '|', label: 'a | b: OR, 1 where either digit is 1' },
    { value: '^', label: 'a ^ b: XOR, 1 where the digits differ' },
    { value: '~', label: '~a: NOT, every digit flipped' },
    { value: '<<', label: 'a << by: left shift' },
    { value: '>>', label: 'a >> by: right shift' },
    { value: '>>>', label: 'a >>> by: right shift, filling with 0' },
  ],
  hint: 'b is used by &, | and ^; by is used by the 3 shifts.',
}
const B = { name: 'b', label: 'b', kind: 'number', min: 0, max: 255, hint: 'A whole number from 0 to 255, used by &, | and ^.' }
const BY = { name: 'by', label: 'by', kind: 'number', min: 0, max: 7, hint: 'How many places to move the digits, from 0 to 7, used by <<, >> and >>>.' }

const PAIRS = ['&', '|', '^']
const SHIFTS = ['<<', '>>', '>>>']
const NAMES = { '&': 'AND', '|': 'OR', '^': 'XOR' }

/** The operator, worked out by JavaScript itself. */
function apply(operator, a, b, by) {
  if (operator === '&') return a & b
  if (operator === '|') return a | b
  if (operator === '^') return a ^ b
  if (operator === '~') return ~a
  if (operator === '<<') return a << by
  if (operator === '>>') return a >> by
  return a >>> by
}

/** Why one column of a & b, a | b or a ^ b gives the digit it does. */
function rule(operator, x, y) {
  if (operator === '&') return x && y ? 'Both are 1, so AND gives 1' : 'They are not both 1, so AND gives 0'
  if (operator === '|') return x || y ? 'At least one is 1, so OR gives 1' : 'Neither is 1, so OR gives 0'
  return x !== y ? 'They differ, so XOR gives 1' : 'They are the same, so XOR gives 0'
}

function pairTrace({ a, b, operator }) {
  const code = `const a = ${a}
const b = ${b}
const result = a ${operator} b
console.log(result)`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const label = `a ${operator} b`
  const result = apply(operator, a, b)
  const step = (line, operation, note, variables, bits, printed = []) => recorder.step({ line, operation, note, variables, bits: { width: 8, ...bits }, printed })

  step(at(`const a = ${a}`), 'start', `a is ${a}: in 8 binary digits, ${binary(a, 8)}.`, { a }, { rows: [{ label: 'a', value: a }] })
  step(at(`const b = ${b}`), 'start', `b is ${b}: ${binary(b, 8)}. Write it under a, digit under digit, as a sum is written on paper.`, { a, b }, { rows: [{ label: 'a', value: a }, { label: 'b', value: b }] })
  let gave = 0
  for (let position = 0; position < 8; position += 1) {
    const x = Math.floor(a / 2 ** position) % 2
    const y = Math.floor(b / 2 ** position) % 2
    const digit = Math.floor(result / 2 ** position) % 2
    gave += digit
    // The digits of the result worked out so far: the ones at this position and to its right.
    const soFar = result % 2 ** (position + 1)
    step(
      at(`const result = a ${operator} b`),
      'column',
      `${position === 0 ? `${NAMES[operator]} works on each column on its own, right to left, with nothing carried. ` : ''}The column worth ${2 ** position}: a has ${x} and b has ${y}. ${rule(operator, x, y)}.`,
      { a, b },
      { rows: [{ label: 'a', value: a }, { label: 'b', value: b }, { label, value: soFar, role: 'result' }], operator, column: position, changed: [position] },
    )
  }
  step(
    at('console.log(result)'),
    'print',
    `Every column is done: ${binary(result, 8)} is ${result}, so ${a} ${operator} ${b} is ${result}. Print ${result}.`,
    { a, b, result },
    { rows: [{ label: 'a', value: a }, { label: 'b', value: b }, { label, value: result, role: 'result' }], operator },
    [String(result)],
  )
  return recorder.finish(
    { answer: result, text: `The result of ${a} ${operator} ${b} is ${result}.` },
    { counted: `${plural(8, 'column')}, each worked out on its own; ${plural(gave, 'column')} gave 1.` },
  )
}

function notTrace({ a }) {
  const code = `const a = ${a}
const result = ~a
console.log(result)`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const result = ~a
  const rest = result + 2 ** 31
  const step = (line, operation, note, variables, rows, extra = {}, printed = []) => recorder.step({ line, operation, note, variables, bits: { width: 32, rows, ...extra }, printed })
  const both = [{ label: 'a', value: a }, { label: '~a', value: result, role: 'result' }]

  step(
    at(`const a = ${a}`),
    'start',
    `a is ${a}. For these operators JavaScript keeps a whole number in 32 binary digits, so here is a in all 32: ${plural(32 - ones(a, 32).length, 'zero')} and ${plural(ones(a, 32).length, 'one')}.`,
    { a },
    [{ label: 'a', value: a }],
  )
  step(at('const result = ~a'), 'flip', 'NOT flips every one of the 32 digits: each 0 becomes 1, and each 1 becomes 0. Now the leftmost digit is 1.', { a }, both, { operator: '~', changed: differences(a, result, 32) })
  step(
    at('const result = ~a'),
    'read',
    `How is that read? In two's complement, the way JavaScript keeps these numbers, the leftmost of the 32 places is worth -2147483648 instead of 2147483648, so a 1 there makes the number negative. The other digits add up to ${rest}, and -2147483648 + ${rest} is ${result}.`,
    { a, result },
    both,
    { operator: '~' },
  )
  step(at('console.log(result)'), 'print', `Print ${result}. Flipping every digit always gives -a - 1: here ${a === 0 ? '0' : `-${a}`} - 1 = ${result}.`, { a, result }, both, { operator: '~' }, [String(result)])
  return recorder.finish({ answer: result, text: `The result of ~${a} is ${result}: every one of the 32 digits flipped, read in two's complement.` }, { counted: `${plural(32, 'digit')} flipped, ${plural(ones(a, 32).length, 'one')} to 0 and ${plural(32 - ones(a, 32).length, 'zero')} to 1.` })
}

function shiftTrace({ a, operator, by }) {
  const code = `const a = ${a}
const result = a ${operator} ${by}
console.log(result)`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const left = operator === '<<'
  const result = apply(operator, a, 0, by)
  const step = (line, operation, note, variables, rows, extra = {}, printed = []) => recorder.step({ line, operation, note, variables, bits: { width: 16, rows, ...extra }, printed })
  const fill = { '<<': 'A 0 comes in on the right each time.', '>>': 'Each time, the digit that comes in on the left is a copy of the leftmost digit, the sign: 0 here, as a is not negative.', '>>>': 'Each time, a 0 comes in on the left, whatever the sign.' }[operator]

  step(at(`const a = ${a}`), 'start', `a is ${a}: ${binary(a, 16)} in 16 binary digits, room enough that nothing falls off the left.`, { a }, [{ label: 'a', value: a }])
  step(
    at(`const result = a ${operator} ${by}`),
    'rule',
    `${operator} moves every digit of a ${plural(by, 'place')} to the ${left ? 'left' : 'right'}. ${fill}${left ? '' : ' Digits moved past the right end are lost.'}`,
    { a },
    [{ label: 'a', value: a }],
    { operator },
  )
  let now = a
  if (by === 0) {
    step(at(`const result = a ${operator} ${by}`), 'shift', `Moving by 0 places moves nothing: the result is a itself, ${a}.`, { a }, [{ label: 'a', value: a }, { label: `a ${operator} 0`, value: a, role: 'result' }], { operator })
  }
  for (let moved = 1; moved <= by; moved += 1) {
    const before = now
    now = apply(operator, a, 0, moved)
    const lost = left ? null : before % 2
    step(
      at(`const result = a ${operator} ${by}`),
      'shift',
      left
        ? `Move every digit 1 ${moved === 1 ? '' : 'more '}place left: each digit is worth twice as much, so ${before} doubles to ${now}.`
        : `Move every digit 1 ${moved === 1 ? '' : 'more '}place right: the rightmost digit, ${lost}, falls off, and each digit is worth half as much. ${before} becomes ${now}, which is ${before} ÷ 2 rounded down.`,
      { a },
      [{ label: 'a', value: a }, { label: `a ${operator} ${moved}`, value: now, role: 'result' }],
      { operator, changed: differences(before, now, 16) },
    )
  }
  const factor = 2 ** by
  step(
    at('console.log(result)'),
    'print',
    by === 0 ? `Moving 0 places changes nothing. Print ${result}.` : left ? `Moving ${plural(by, 'place')} left multiplies by ${factor}: ${a} × ${factor} = ${result}. Print ${result}.` : `Moving ${plural(by, 'place')} right divides by ${factor} and rounds down: ${a} ÷ ${factor} is ${result}. Print ${result}.`,
    { a, result },
    [{ label: 'a', value: a }, { label: `a ${operator} ${by}`, value: result, role: 'result' }],
    { operator },
    [String(result)],
  )
  return recorder.finish(
    { answer: result, text: `The result of ${a} ${operator} ${by} is ${result}.` },
    { counted: by === 0 ? 'No digit moved: a shift by 0 places.' : `Every digit moved ${plural(by, 'place')} ${left ? 'left' : 'right'}, ${left ? `doubling the number ${plural(by, 'time')}` : `halving it, rounded down, ${plural(by, 'time')}`}.` },
  )
}

function trace(input) {
  if (PAIRS.includes(input.operator)) return pairTrace(input)
  if (input.operator === '~') return notTrace(input)
  return shiftTrace(input)
}

const OPERATORS = OPERATOR.options.map((option) => option.value)

export default {
  id: 'bitwise-ops',
  title: 'The bitwise operators, digit by digit',
  views: ['bits', 'variables'],
  inputs: [A, OPERATOR, B, BY],
  presets: [
    { label: 'The example: 12 & 10', input: { a: 12, operator: '&', b: 10, by: 1 } },
    { label: 'OR: 12 | 10', input: { a: 12, operator: '|', b: 10, by: 1 } },
    { label: 'XOR: 12 ^ 10', input: { a: 12, operator: '^', b: 10, by: 1 } },
    { label: 'NOT: ~5 is negative', input: { a: 5, operator: '~', b: 0, by: 0 } },
    { label: 'Left shift: 13 << 2', input: { a: 13, operator: '<<', b: 0, by: 2 } },
    { label: 'Right shift: 13 >> 2', input: { a: 13, operator: '>>', b: 0, by: 2 } },
    { label: 'XOR with itself: 255 ^ 255', input: { a: 255, operator: '^', b: 255, by: 0 } },
  ],
  random: () => ({ a: randomInteger(0, 255), operator: OPERATORS[randomInteger(0, OPERATORS.length - 1)], b: randomInteger(0, 255), by: randomInteger(0, 7) }),
  complexity: {
    time: 'Each operator is a single instruction for the computer, which works on all 32 digits at once: the time does not grow with the numbers. The steps here go column by column only so that you can follow them.',
    space: 'One number for the result: the memory does not grow with the numbers.',
  },
  trace,
}
