// The single number, from the lesson on XOR patterns: XOR every number into
// one running value. x ^ x is 0 and x ^ 0 is x, so numbers that come in pairs
// cancel out and only the numbers without a partner are left in it. The
// answer is "the number left over" only when exactly one number has none.
import { binary, listed, ones, plural } from '../bitsOps'
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = { name: 'numbers', label: 'The numbers', kind: 'number-list', min: 0, max: 15, minItems: 1, maxItems: 8, hint: '1 to 8 whole numbers from 0 to 15, so that each fits in 4 binary digits: 4, 1, 2, 1, 2.' }
const WIDTH = 4

function trace({ numbers }) {
  const code = `function singleNumber(numbers) {
  let result = 0
  for (const x of numbers) {
    result = result ^ x
  }
  return result
}

console.log(singleNumber([${formatField(NUMBERS, numbers)}]))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  const step = (line, operation, note, { index = null, done = 0, bits }) =>
    recorder.step({
      line,
      operation,
      note,
      variables: index === null ? { result } : { result, x: numbers[index] },
      array: { name: 'numbers', items: numbers, active: index === null ? [] : [index], done: Array.from({ length: done }, (unused, position) => position) },
      bits: { width: WIDTH, ...bits },
      printed: [...printed],
    })

  let result = 0
  // How many times each number has been XORed in so far.
  const seen = new Map()
  step(at('let result = 0'), 'start', `XOR all ${plural(numbers.length, 'number')} into result, starting from 0. A number XORed with itself gives 0, so numbers that come in pairs will cancel out.`, { bits: { rows: [{ label: 'result', value: 0 }] } })
  numbers.forEach((x, index) => {
    const before = result
    result = result ^ x
    const times = seen.get(x) ?? 0
    seen.set(x, times + 1)
    let why
    if (x === 0) why = `XOR with 0 changes nothing: every digit of 0 is 0. result stays ${result}.`
    else if (times % 2 === 1) why = `${x} came before, so this flips the same digits back: the two ${x}s cancel out. ${before} ^ ${x} = ${result}.`
    else if (times > 0) why = `${x} came before, but those cancelled in pairs, so this one counts again. ${before} ^ ${x} = ${result}.`
    else why = `Each 1 in ${x} (${binary(x, WIDTH)}) flips the digit of result above it. ${before} ^ ${x} = ${result}.`
    step(at('result = result ^ x'), 'xor', why, {
      index,
      done: index,
      bits: { rows: [{ label: 'result', value: before }, { label: 'x', value: x }, { label: 'result ^ x', value: result, role: 'result' }], operator: '^', changed: ones(x, WIDTH) },
    })
  })

  // The numbers that came an odd number of times: the only ones left in result.
  const unpaired = [...seen.entries()].filter(([, times]) => times % 2 === 1).map(([x]) => x).sort((a, b) => a - b)
  let summary
  if (unpaired.length === 1) {
    const [left] = unpaired
    const times = seen.get(left)
    const others = seen.size > 1 ? 'every other number came an even number of times and cancelled out' : ''
    if (times === 1) summary = seen.size === 1 ? `There was only ${left}, so result is ${left}: nothing to cancel.` : `${others[0].toUpperCase()}${others.slice(1)}, so result, ${result}, is the one number left over.`
    else summary = `${left} came ${times} times, and all but one of them cancelled in pairs${others ? `; ${others}` : ''}. So result, ${result}, is the one number left over.`
  } else if (unpaired.length === 0) {
    summary = 'Every number came an even number of times, so they all cancelled out: result is 0, and no number is left over.'
  } else {
    summary = `${listed(unpaired.map(String))} each have no partner, so result, ${result}, is ${unpaired.join(' ^ ')}, a mix of them. The trick names the number left over only when exactly one number has no partner.`
  }
  step(at('return result'), 'return', summary, { done: numbers.length, bits: { rows: [{ label: 'result', value: result, role: 'result' }] } })
  printed.push(String(result))
  step(at('console.log(singleNumber('), 'print', `Print ${result}, the XOR of every number.`, { done: numbers.length, bits: { rows: [{ label: 'result', value: result, role: 'result' }] } })

  let text
  if (unpaired.length === 1) text = `XOR of them all is ${result}: the one number without a partner.`
  else if (unpaired.length === 0) text = `XOR of them all is ${result}: every number has a partner, so none is left over.`
  else text = `XOR of them all is ${result}, which mixes ${listed(unpaired.map(String))}: more than one number has no partner.`
  return recorder.finish({ answer: [result, unpaired], text }, { counted: `${plural(numbers.length, 'XOR')}, one for each number, with a single value kept: result.` })
}

export default {
  id: 'single-number',
  title: 'The single number: XOR them all, and pairs cancel out',
  views: ['bits', 'array', 'variables'],
  inputs: [NUMBERS],
  presets: [
    { label: 'The example', input: { numbers: [4, 1, 2, 1, 2] } },
    { label: 'Two numbers without a partner', input: { numbers: [3, 5, 3, 6] } },
    { label: 'Every number paired', input: { numbers: [7, 9, 9, 7] } },
    { label: 'A number three times', input: { numbers: [6, 6, 6, 2, 2] } },
    { label: 'Just one number', input: { numbers: [11] } },
  ],
  random: () => {
    // Mostly the shape the trick is for: pairs, and one number without a partner.
    if (Math.random() < 0.6) {
      const pairs = randomInteger(0, 3)
      const numbers = [randomInteger(0, 15)]
      for (let pair = 0; pair < pairs; pair += 1) {
        const x = randomInteger(0, 15)
        numbers.push(x, x)
      }
      for (let index = numbers.length - 1; index > 0; index -= 1) {
        const other = randomInteger(0, index)
        ;[numbers[index], numbers[other]] = [numbers[other], numbers[index]]
      }
      return { numbers }
    }
    return { numbers: Array.from({ length: randomInteger(1, 8) }, () => randomInteger(0, 15)) }
  },
  complexity: {
    time: 'One XOR for each number, each a single instruction: the work grows in step with the length of the list.',
    space: 'A single value, result, however long the list is: no Map of counts is needed.',
  },
  trace,
}
