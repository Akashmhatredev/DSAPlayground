// The factorial of n (1 × 2 × ... × n), from the lesson on the call stack.
// Each call waits for the call below it, then multiplies what it gets back by
// its own n: the calls pile up on the way down and the values come back up
// one call at a time.
import { randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'n',
  label: 'n',
  kind: 'number',
  min: 0,
  max: 7,
  hint: 'A whole number from 0 to 7. Each step up adds one call.',
}

const LINE = { start: 1, check: 2, base: 3, call: 5, multiply: 6, first: 9 }

/** n! worked out with a loop, for the sentence at the end. */
const product = (n) => Array.from({ length: n }, (unused, index) => index + 1).reduce((total, factor) => total * factor, 1)

function trace({ n }) {
  const code = `function factorial(n) {
  if (n <= 1) {
    return 1
  }
  const smaller = factorial(n - 1)
  return n * smaller
}

console.log(factorial(${n}))
`
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  let deepest = 0
  const step = (line, operation, note) => {
    deepest = Math.max(deepest, calls.depth)
    recorder.step({ line, operation, note, ...calls.snapshot(), printed: [] })
  }

  function factorial(k) {
    const id = calls.call('factorial', { n: k })
    step(
      k === n ? LINE.first : LINE.call,
      'call',
      k === n
        ? `The program calls factorial(${k}). A frame for it goes on the call stack, holding n = ${k}.`
        : `factorial(${k + 1}) needs factorial(${k}) before it can go on. A new frame goes on top of the call stack, with its own n = ${k}; the frame below waits.`,
    )

    if (k <= 1) {
      step(LINE.check, 'compare', `Is n (${k}) 1 or less? Yes: the base case.`)
      calls.returning(id, 1)
      step(LINE.base, 'return', `factorial(${k}) returns 1. Its frame is about to come off the call stack.`)
      calls.leave(id, 1)
      return 1
    }

    step(LINE.check, 'compare', `Is n (${k}) 1 or less? No: the recursive case.`)
    const smaller = factorial(k - 1)
    step(LINE.call, 'assign', `Back in factorial(${k}), the frame on top again. factorial(${k - 1}) gave back ${smaller}, so smaller is ${smaller}.`)
    const result = k * smaller
    calls.returning(id, result)
    step(LINE.multiply, 'return', `${k} × ${smaller} is ${result}. factorial(${k}) returns ${result} and its frame comes off the call stack.`)
    calls.leave(id, result)
    return result
  }

  const answer = factorial(n)
  recorder.step({ line: LINE.first, operation: 'print', note: `The call stack is empty again. Print ${answer}.`, ...calls.snapshot(), printed: [String(answer)] })

  return recorder.finish(
    { answer, text: `The factorial of ${n} is ${answer}${n > 1 ? `: ${Array.from({ length: n }, (unused, index) => n - index).join(' × ')} = ${product(n)}` : ''}.` },
    { counted: `${calls.made} ${calls.made === 1 ? 'call' : 'calls'}, with at most ${deepest} on the call stack at once.` },
  )
}

export default {
  id: 'factorial',
  title: 'Factorial and the call stack',
  views: ['calls'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { n: 4 } },
    { label: 'n is 1: the base case at once', input: { n: 1 } },
    { label: 'n is 0', input: { n: 0 } },
    { label: 'The largest', input: { n: 7 } },
  ],
  random: () => ({ n: randomInteger(2, 7) }),
  complexity: {
    time: 'One call for each number from n down to 1, each doing one comparison and one multiplication: the work grows in step with n.',
    space: 'The call stack holds one frame for each of those calls at its fullest moment, so the memory grows in step with n too.',
  },
  trace,
}
