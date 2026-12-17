// A number to a power three ways, from the lesson comparing recursion with
// loops: a function that calls itself once per multiplication, a loop that
// does the same multiplications in one call, and a function that calls itself
// on half the exponent, which needs far fewer calls.
import { randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const BASE = { name: 'base', label: 'base', kind: 'number', min: 1, max: 9, hint: 'A whole number from 1 to 9.' }
const EXPONENT = { name: 'exponent', label: 'exponent', kind: 'number', min: 0, max: 12, hint: 'A whole number from 0 to 12.' }
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'recursive', label: 'Calling itself, one less each time' },
    { value: 'loop', label: 'A loop' },
    { value: 'halving', label: 'Calling itself on half the exponent' },
  ],
}

function recursive(base, exponent) {
  const code = `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  return base * power(base, exponent - 1)
}

console.log(power(${base}, ${exponent}))
`
  const LINE = { check: 2, base: 3, call: 5, first: 8 }
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  let deepest = 0
  const step = (line, operation, note, variables) => {
    deepest = Math.max(deepest, calls.depth)
    recorder.step({ line, operation, note, ...calls.snapshot(), variables, printed: [] })
  }

  function power(e) {
    const id = calls.call('power', { base, exponent: e })
    step(e === exponent ? LINE.first : LINE.call, 'call', e === exponent ? `The program calls power(${base}, ${e}).` : `power(${base}, ${e + 1}) calls power(${base}, ${e}) and waits: one more call open.`, { base, exponent: e })
    if (e === 0) {
      calls.returning(id, 1)
      step(LINE.base, 'return', 'exponent is 0: the base case. Anything to the power 0 is 1, so return 1.', { base, exponent: e })
      calls.leave(id, 1)
      return 1
    }
    const rest = power(e - 1)
    const result = base * rest
    calls.returning(id, result)
    step(LINE.call, 'return', `power(${base}, ${e - 1}) gave back ${rest}. ${base} × ${rest} is ${result}: return ${result}.`, { base, exponent: e })
    calls.leave(id, result)
    return result
  }

  const answer = power(exponent)
  recorder.step({ line: LINE.first, operation: 'print', note: `Every call has finished. Print ${answer}.`, ...calls.snapshot(), variables: {}, printed: [String(answer)] })
  return { recorder, answer, counted: `${calls.made} calls of power, ${deepest} open at once at the deepest point, and ${exponent} ${exponent === 1 ? 'multiplication' : 'multiplications'}.` }
}

function loop(base, exponent) {
  const code = `function power(base, exponent) {
  let result = 1
  for (let i = 0; i < exponent; i++) {
    result = result * base
  }
  return result
}

console.log(power(${base}, ${exponent}))
`
  const LINE = { start: 1, result: 2, loop: 3, multiply: 4, return: 6, first: 9 }
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const step = (line, operation, note, variables) => recorder.step({ line, operation, note, ...calls.snapshot(), variables, printed: [] })

  const id = calls.call('power', { base, exponent })
  step(LINE.first, 'call', `The program calls power(${base}, ${exponent}). This is the only call there will be.`, { base, exponent })
  let result = 1
  step(LINE.result, 'declare', 'result starts at 1.', { base, exponent, result })
  for (let i = 0; i < exponent; i += 1) {
    const before = result
    result = result * base
    step(LINE.multiply, 'multiply', `Iteration ${i + 1} of ${exponent}: ${before} × ${base} is ${result}. Still one call open.`, { base, exponent, result, i })
  }
  calls.returning(id, result)
  step(LINE.return, 'return', `The loop has run ${exponent} ${exponent === 1 ? 'time' : 'times'}. Return ${result}.`, { base, exponent, result })
  calls.leave(id, result)
  recorder.step({ line: LINE.first, operation: 'print', note: `Print the answer, ${result}.`, ...calls.snapshot(), variables: {}, printed: [String(result)] })
  return { recorder, answer: result, counted: `1 call of power and ${exponent} loop ${exponent === 1 ? 'iteration' : 'iterations'}, with ${exponent} ${exponent === 1 ? 'multiplication' : 'multiplications'}.` }
}

function halving(base, exponent) {
  const code = `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = power(base, Math.floor(exponent / 2))
  if (exponent % 2 === 0) {
    return half * half
  }
  return half * half * base
}

console.log(power(${base}, ${exponent}))
`
  const LINE = { base: 3, call: 5, even: 7, odd: 9, first: 12 }
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  let deepest = 0
  let multiplications = 0
  const step = (line, operation, note, variables) => {
    deepest = Math.max(deepest, calls.depth)
    recorder.step({ line, operation, note, ...calls.snapshot(), variables, printed: [] })
  }

  function power(e, parent) {
    const id = calls.call('power', { base, exponent: e })
    step(parent === null ? LINE.first : LINE.call, 'call', parent === null ? `The program calls power(${base}, ${e}).` : `power(${base}, ${parent}) calls power(${base}, ${e}): half of ${parent}, rounded down.`, { base, exponent: e })
    if (e === 0) {
      calls.returning(id, 1)
      step(LINE.base, 'return', 'exponent is 0: the base case. Return 1.', { base, exponent: e })
      calls.leave(id, 1)
      return 1
    }
    const half = power(Math.floor(e / 2), e)
    let result
    if (e % 2 === 0) {
      result = half * half
      multiplications += 1
      calls.returning(id, result)
      step(LINE.even, 'return', `half is ${half}. ${e} is even, so ${base} to the ${e} is half × half: ${half} × ${half} is ${result}.`, { base, exponent: e, half })
    } else {
      result = half * half * base
      multiplications += 2
      calls.returning(id, result)
      step(LINE.odd, 'return', `half is ${half}. ${e} is odd, so one more ${base} is needed: ${half} × ${half} × ${base} is ${result}.`, { base, exponent: e, half })
    }
    calls.leave(id, result)
    return result
  }

  const answer = power(exponent, null)
  recorder.step({ line: LINE.first, operation: 'print', note: `Every call has finished. Print ${answer}.`, ...calls.snapshot(), variables: {}, printed: [String(answer)] })
  return { recorder, answer, counted: `${calls.made} calls of power, ${deepest} open at once at the deepest point, and ${multiplications} ${multiplications === 1 ? 'multiplication' : 'multiplications'}.` }
}

function trace({ base, exponent, method }) {
  const run = { recursive, loop, halving }[method] ?? recursive
  const { recorder, answer, counted } = run(base, exponent)
  return recorder.finish({ answer, text: `Raising ${base} to the power ${exponent} gives ${answer}.` }, { counted })
}

export default {
  id: 'power',
  title: 'A number to a power: calling itself, a loop, and halving',
  views: ['calls', 'variables'],
  inputs: [BASE, EXPONENT, METHOD],
  presets: [
    { label: 'The example, calling itself', input: { base: 2, exponent: 5, method: 'recursive' } },
    { label: 'The example, with a loop', input: { base: 2, exponent: 5, method: 'loop' } },
    { label: 'The example, by halving', input: { base: 2, exponent: 5, method: 'halving' } },
    { label: 'Exponent 0', input: { base: 7, exponent: 0, method: 'recursive' } },
    { label: 'The largest, by halving', input: { base: 9, exponent: 12, method: 'halving' } },
  ],
  random: () => ({ base: randomInteger(2, 9), exponent: randomInteger(1, 12), method: ['recursive', 'loop', 'halving'][randomInteger(0, 2)] }),
  complexity: {
    time: 'Calling itself and the loop both multiply once for each step of the exponent: linear. Halving needs about two multiplications each time the exponent halves: logarithmic.',
    space: 'Calling itself keeps one call open for each step of the exponent; halving keeps about one for each halving; the loop needs only its one call.',
  },
  trace,
}
