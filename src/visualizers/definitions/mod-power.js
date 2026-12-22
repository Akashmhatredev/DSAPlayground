// Fast exponentiation, from the lesson on number theory: square and multiply.
// Read the exponent's binary digits from the right; square keeps
// base¹, base², base⁴, base⁸ in turn, and each digit that is 1 multiplies its
// square into the result. Every product is taken mod `mod`, so no number ever
// grows past mod × mod.
import { binary, digitCount, ones, plural } from '../bitsOps'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const BASE = { name: 'base', label: 'base', kind: 'number', min: 0, max: 20, hint: 'A whole number from 0 to 20.' }
const EXPONENT = { name: 'exponent', label: 'exponent', kind: 'number', min: 0, max: 30, hint: 'A whole number from 0 to 30, so that it has at most 5 binary digits.' }
const MOD = { name: 'mod', label: 'mod', kind: 'number', min: 2, max: 1000, hint: 'A whole number from 2 to 1000: the answer is the remainder after dividing by it.' }

const WIDTH = 5
const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** A power written with small raised digits: power(3, 13) is 3¹³. */
const power = (base, exponent) => `${base}${[...String(exponent)].map((digit) => RAISED[digit]).join('')}`

/** The plain way, run for the count: multiply by base, exponent times, taking each product mod mod. */
function oneAtATime(base, exponent, mod) {
  let result = 1 % mod
  let multiplications = 0
  for (let i = 0; i < exponent; i++) {
    result = (result * base) % mod
    multiplications += 1
  }
  return { result, multiplications }
}

function trace({ base, exponent: given, mod }) {
  const code = `function modPower(base, exponent, mod) {
  let result = 1
  let square = base % mod
  while (exponent > 0) {
    if (exponent % 2 === 1) {
      result = (result * square) % mod
    }
    square = (square * square) % mod
    exponent = Math.floor(exponent / 2)
  }
  return result
}

console.log(modPower(${base}, ${given}, ${mod}))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  const step = (line, operation, note, column = null) =>
    recorder.step({ line, operation, note, variables: { result, square, exponent }, bits: { width: WIDTH, rows: [{ label: 'exponent', value: given }], column }, printed: [...printed] })

  let result = 1
  let square = base % mod
  let exponent = given
  const parts = ones(given, WIDTH).map((position) => power(base, 2 ** position))
  step(
    at('console.log(modPower('),
    'start',
    `Work out ${power(base, given)} mod ${mod}: the remainder when ${base} to the power ${given} is divided by ${mod}. ${
      given === 0
        ? 'The exponent is 0, which has no 1 in binary, so nothing will be multiplied in.'
        : `${given} in binary is ${binary(given, digitCount(given))}, so ${power(base, given)} = ${parts.reverse().join(' × ')}.`
    } square starts as ${base} % ${mod} = ${square}.`,
  )
  let position = 0
  let squares = 0
  let multiplies = 0
  while (exponent > 0) {
    const halved = position === 0 ? '' : `exponent is now ${exponent}, so its rightmost digit is the one worth ${2 ** position}. `
    if (exponent % 2 === 1) {
      const before = result
      result = (result * square) % mod
      multiplies += 1
      step(at('result = (result * square) % mod'), 'multiply', `${halved}The digit worth ${2 ** position} is 1, so multiply ${power(base, 2 ** position)} in: ${before} × ${square} = ${before * square}, and mod ${mod} that is ${result}.`, position)
    } else {
      step(at('if (exponent % 2 === 1)'), 'skip', `${halved}The digit worth ${2 ** position} is 0, so ${power(base, 2 ** position)} is not part of the answer: result stays ${result}.`, position)
    }
    const before = square
    square = (square * square) % mod
    squares += 1
    exponent = Math.floor(exponent / 2)
    step(
      at('square = (square * square) % mod'),
      'square',
      `Square: ${before} × ${before} = ${before * before}, and mod ${mod} that is ${square}, which is ${power(base, 2 ** (position + 1))} mod ${mod}. Then halve exponent, rounded down, to ${exponent}${exponent === 0 ? ': no digits are left, so this last square is never used' : ''}.`,
      position,
    )
    position += 1
  }
  step(at('return result'), 'return', given === 0 ? `exponent is 0, so the loop never runs. ${power(base, 0)} is 1, and 1 mod ${mod} is 1: return 1.` : `exponent is 0: every binary digit has been read. Return ${result}.`)
  printed.push(String(result))
  const exact = BigInt(base) ** BigInt(given)
  const shown = exact <= 10n ** 12n ? `${power(base, given)} is ${exact}, which leaves ${result} when divided by ${mod}` : `${power(base, given)} has ${String(exact).length} digits, far too many to work out first; taking mod ${mod} after every multiplication kept every number below ${mod * mod}`
  step(at('console.log(modPower('), 'print', `Print ${result}. ${shown}.`)

  const plain = oneAtATime(base, given, mod)
  return recorder.finish(
    { answer: result, text: `The result is ${result}: ${power(base, given)} leaves ${result} when divided by ${mod}.` },
    {
      counted:
        given === 0
          ? `No multiplication at all: exponent 0 has no digit to read, so result stays 1. Multiplying by ${base} one time after another makes ${plural(plain.multiplications, 'multiplication')} too.`
          : `Square and multiply made ${plural(squares + multiplies, 'multiplication')}: ${plural(squares, 'square')}, one for each binary digit of ${given}, and ${multiplies} into result, one for each 1. Multiplying by ${base} one time after another makes ${plural(plain.multiplications, 'multiplication')}.`,
    },
  )
}

export default {
  id: 'mod-power',
  title: 'A power, mod a number: square and multiply',
  views: ['bits', 'variables'],
  inputs: [BASE, EXPONENT, MOD],
  presets: [
    { label: 'The example: 3 to the power 13, mod 100', input: { base: 3, exponent: 13, mod: 100 } },
    { label: 'The biggest: 20 to the power 30, mod 1000', input: { base: 20, exponent: 30, mod: 1000 } },
    { label: 'Exponent 0', input: { base: 7, exponent: 0, mod: 10 } },
    { label: 'Exponent 16, a single 1', input: { base: 2, exponent: 16, mod: 1000 } },
    { label: 'Base bigger than mod', input: { base: 17, exponent: 5, mod: 7 } },
  ],
  random: () => ({ base: randomInteger(0, 20), exponent: randomInteger(0, 30), mod: randomInteger(2, 1000) }),
  complexity: {
    time: 'One round for each binary digit of the exponent, at most two multiplications in each: about 2 × log₂ n multiplications, against n for multiplying one time after another.',
    space: 'Three numbers, result, square and exponent, each kept below mod by taking the remainder.',
  },
  trace,
}
