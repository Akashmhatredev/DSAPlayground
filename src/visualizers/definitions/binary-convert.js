// Writing a number in binary, from the lesson on binary numbers: divide by 2
// again and again, and each remainder is the next binary digit, from the
// right. Then check the digits by adding up the place values of the 1s.
import { digitCount, plural } from '../bitsOps'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const N = { name: 'n', label: 'The number', kind: 'number', min: 0, max: 255, hint: 'A whole number from 0 to 255, so that it needs at most 8 binary digits.' }

function trace({ n: given }) {
  const code = `function toBinary(n) {
  if (n === 0) {
    return '0'
  }
  let digits = ''
  while (n > 0) {
    const digit = n % 2
    digits = String(digit) + digits
    n = Math.floor(n / 2)
  }
  return digits
}

function fromBinary(digits) {
  let total = 0
  let place = 1
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] === '1') {
      total = total + place
    }
    place = place * 2
  }
  return total
}

const digits = toBinary(${given})
console.log(digits)
console.log(fromBinary(digits))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const width = digitCount(given)
  const printed = []
  const step = (line, operation, note, variables, bits) => recorder.step({ line, operation, note, variables, bits: { width, ...bits }, printed: [...printed] })

  // Dividing by 2, again and again.
  let n = given
  let digits = ''
  let divisions = 0
  // The number the digits found so far make, and the places they fill.
  const found = () => (digits === '' ? 0 : parseInt(digits, 2))
  const filled = () => Array.from({ length: digits.length }, (unused, position) => position)
  const pictureNow = (column = null) => ({ rows: [{ label: 'n', value: n }, { label: 'digits', value: found(), role: 'result' }], column, changed: filled() })

  step(
    at(`const digits = toBinary(${given})`),
    'start',
    given === 0
      ? 'Write 0 in binary. Dividing by 2 again and again finds the digits, but 0 has nothing to divide.'
      : `Write ${given} in binary. Divide it by 2 again and again: each remainder, 0 or 1, is the next binary digit, starting from the right. No digits are found yet.`,
    { n, digits },
    pictureNow(),
  )
  if (given === 0) {
    digits = '0'
    step(at("return '0'"), 'zero', "n is 0, and 0 in binary is just the digit 0: return '0' at once.", { n, digits }, { rows: [{ label: 'n', value: 0 }, { label: 'digits', value: 0, role: 'result' }], column: 0, changed: [0] })
  } else {
    while (n > 0) {
      const before = n
      const digit = n % 2
      digits = String(digit) + digits
      n = Math.floor(n / 2)
      divisions += 1
      const position = digits.length - 1
      step(
        at('n = Math.floor(n / 2)'),
        'divide',
        `${before} ÷ 2 is ${n}, remainder ${digit}. So the digit worth ${2 ** position} is ${digit}, and digits is now '${digits}'. n becomes ${n}${n === 0 ? ', so the loop stops' : ''}.`,
        { n, digit, digits },
        pictureNow(position),
      )
    }
    step(at('  return digits'), 'return', `Every remainder has been written down, right to left: ${given} in binary is ${digits}. Return '${digits}'.`, { digits }, pictureNow())
  }
  printed.push(digits)
  step(at('console.log(digits)'), 'print', `Print the digits: ${digits}.`, { digits }, { rows: [{ label: 'digits', value: given, role: 'result' }], changed: filled() })

  // The check: add up the place values where the digit is 1.
  let total = 0
  let place = 1
  const added = []
  for (let i = digits.length - 1; i >= 0; i--) {
    const position = digits.length - 1 - i
    const row = { rows: [{ label: 'digits', value: given }], column: position }
    const first = position === 0 ? 'Check the answer by adding up the place values of its 1s, from the right. ' : ''
    if (digits[i] === '1') {
      total = total + place
      added.push(place)
      step(at('total = total + place'), 'add', `${first}The digit worth ${place} is 1: add ${place}, and total is ${total}.`, { digits, i, place, total }, row)
    } else {
      step(at("if (digits[i] === '1')"), 'skip', `${first}The digit worth ${place} is 0: add nothing, and total stays ${total}.`, { digits, i, place, total }, row)
    }
    place = place * 2
  }
  printed.push(String(total))
  const sum = `${added.reverse().join(' + ')} = ${total}`
  step(
    at('console.log(fromBinary(digits))'),
    'print',
    added.length === 0 ? 'No digit is 1, so nothing was added: the total is 0, the number we started from. Print 0.' : `Adding the place values of the 1s gives ${sum}: the number we started from. Print ${total}.`,
    { digits, total },
    { rows: [{ label: 'digits', value: given }] },
  )

  return recorder.finish(
    { answer: [digits, total], text: given === 0 ? 'In binary, 0 is 0: no digit is 1, so no place value is added.' : `In binary, ${given} is ${digits}: ${sum}.` },
    {
      counted: `${divisions === 0 ? 'No division by 2, as 0 is written 0' : `${plural(divisions, 'division')} by 2, one for each of the ${plural(digits.length, 'binary digit')}`}; then ${plural(digits.length, 'place value')} looked at to add ${digits.length === 1 ? 'it' : 'them'} back up.`,
    },
  )
}

export default {
  id: 'binary-convert',
  title: 'Writing a number in binary: divide by 2, keep the remainders',
  views: ['bits', 'variables'],
  inputs: [N],
  presets: [
    { label: 'The example: 13', input: { n: 13 } },
    { label: 'All eight digits 1: 255', input: { n: 255 } },
    { label: 'Zero', input: { n: 0 } },
    { label: 'A 1 and seven 0s: 128', input: { n: 128 } },
    { label: 'One', input: { n: 1 } },
    { label: 'Ones and zeros in turn: 170', input: { n: 170 } },
  ],
  random: () => ({ n: randomInteger(0, 255) }),
  complexity: {
    time: 'One division for each binary digit, and a number n has about log₂ n + 1 of them: the work grows with the number of digits, not with n itself. 8 digits are enough for 255, and 16 for 65535.',
    space: 'The digits themselves: one character for each binary digit of n.',
  },
  trace,
}
