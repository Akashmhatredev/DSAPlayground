// What a base case is for: the same countdown with it and without it.
//
// With the base case the calls stop at 0. Without it nothing stops them. A
// real run would go on until JavaScript runs out of room for calls and stops
// the program with an error; that is far too many calls to show, so this
// trace stops after MAX_SHOWN calls and says so. The code shown is the real
// code: run as it is, it prints the same lines as the trace and then fails
// with RangeError, which the tests check.
import { randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

/** How many calls the trace shows of a countdown that never stops. */
export const MAX_SHOWN = 10

const START = {
  name: 'start',
  label: 'Count down from',
  kind: 'number',
  min: 1,
  max: 5,
  hint: 'A whole number from 1 to 5.',
}

const VERSION = {
  name: 'version',
  label: 'The function',
  kind: 'choice',
  options: [
    { value: 'with', label: 'With a base case' },
    { value: 'without', label: 'Without a base case' },
  ],
}

function withBaseCase(start) {
  const code = `function countDown(n) {
  if (n === 0) {
    console.log('Done!')
    return
  }
  console.log(n)
  countDown(n - 1)
}

countDown(${start})
`
  const LINE = { start: 1, check: 2, done: 3, stop: 4, print: 6, call: 7, first: 10 }
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const printed = []
  const step = (line, operation, note) => recorder.step({ line, operation, note, ...calls.snapshot(), printed })

  function countDown(n) {
    const id = calls.call('countDown', { n })
    step(n === start ? LINE.first : LINE.call, 'call', n === start ? `The program calls countDown(${n}).` : `countDown(${n + 1}) calls countDown(${n}), one closer to 0, and waits.`)

    if (n === 0) {
      step(LINE.check, 'compare', 'Is n 0? Yes: the base case. This call does not call again.')
      printed.push('Done!')
      step(LINE.done, 'print', 'Print "Done!".')
      calls.returning(id)
      step(LINE.stop, 'return', 'return ends countDown(0). Now each waiting call finishes in turn.')
      calls.leave(id)
      return
    }

    step(LINE.check, 'compare', `Is n 0? No, n is ${n}: the recursive case.`)
    printed.push(String(n))
    step(LINE.print, 'print', `Print the number ${n}.`)
    countDown(n - 1)
    calls.returning(id)
    step(LINE.call, 'return', `countDown(${n - 1}) has finished. countDown(${n}) has nothing left to do after line 7, so it finishes too.`)
    calls.leave(id)
  }

  countDown(start)
  recorder.step({ line: LINE.first, operation: 'end', note: 'Every call has finished. The base case is what stopped them.', ...calls.snapshot(), printed })

  return recorder.finish(
    { answer: [...printed], text: `It printed ${printed.join(', ')} and stopped: ${start + 1} calls, the last one the base case.` },
    { counted: `${start + 1} calls of countDown, at most ${start + 1} open at once.` },
  )
}

function withoutBaseCase(start) {
  const code = `function countDown(n) {
  console.log(n)
  countDown(n - 1)
}

countDown(${start})
`
  const LINE = { start: 1, print: 2, call: 3, first: 6 }
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const printed = []
  const step = (line, operation, note) => recorder.step({ line, operation, note, ...calls.snapshot(), printed })

  for (let n = start; n > start - MAX_SHOWN; n -= 1) {
    calls.call('countDown', { n })
    step(n === start ? LINE.first : LINE.call, 'call', n === start ? `The program calls countDown(${n}).` : `countDown(${n + 1}) calls countDown(${n}) and waits. Nothing checks for 0, so nothing will stop this.`)
    printed.push(String(n))
    step(LINE.print, 'print', `Print the number ${n}.${n < 0 ? ' The countdown has gone past 0 and carries on into negative numbers.' : ''}`)
  }

  recorder.step({
    line: LINE.call,
    operation: 'stop',
    note: `The visualizer stops here, after ${MAX_SHOWN} calls, none of them finished. Run for real, the calls carry on until JavaScript has no room left for them and stops the program with an error: RangeError.`,
    ...calls.snapshot(),
    printed,
  })

  return recorder.finish(
    {
      answer: [...printed],
      text: `It printed ${printed.join(', ')} and never stopped by itself. Run for real, JavaScript runs out of room for the calls and stops it with a RangeError.`,
    },
    { counted: `${MAX_SHOWN} calls shown, and none of them finished. A real run makes thousands before JavaScript stops it.` },
  )
}

function trace({ start, version }) {
  return version === 'without' ? withoutBaseCase(start) : withBaseCase(start)
}

export default {
  id: 'missing-base-case',
  title: 'With and without a base case',
  views: ['calls'],
  inputs: [START, VERSION],
  presets: [
    { label: 'With a base case', input: { start: 3, version: 'with' } },
    { label: 'Without a base case', input: { start: 3, version: 'without' } },
    { label: 'From 1, with', input: { start: 1, version: 'with' } },
    { label: 'From 5, without', input: { start: 5, version: 'without' } },
  ],
  random: () => ({ start: randomInteger(1, 5), version: Math.random() < 0.5 ? 'with' : 'without' }),
  complexity: {
    time: 'With a base case, one call for each number down to 0. Without one, the calls never end, so there is no cost to state: the program fails instead.',
    space: 'Every call stays open until the one it made finishes. Without a base case none ever does, until there is no room left.',
  },
  trace,
}
