// Fibonacci numbers the slow way, from the lesson on recursion trees. Each
// call makes two calls, so the calls branch into a tree, and the same small
// calls are made again and again: the tree marks every call whose arguments
// an earlier call already had.
import { randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'n',
  label: 'n',
  kind: 'number',
  min: 0,
  max: 6,
  hint: 'A whole number from 0 to 6. fib(6) already makes 25 calls.',
}

const LINE = { start: 1, check: 2, base: 3, branch: 5, first: 8 }

function trace({ n }) {
  const code = `function fib(n) {
  if (n <= 1) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(${n}))
`
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const step = (line, operation, note) => recorder.step({ line, operation, note, ...calls.snapshot(), printed: [] })

  function fib(k, from) {
    const id = calls.call('fib', { n: k })
    const again = calls.snapshot().tree.nodes.at(-1).repeated ? ` fib(${k}) has been worked out before: this is the same work again.` : ''

    if (k <= 1) {
      calls.returning(id, k)
      step(LINE.base, 'return', `${from} fib(${k}) is a base case (n is 1 or less), so it returns ${k} at once.${again}`)
      calls.leave(id, k)
      return k
    }

    step(LINE.branch, 'call', `${from} n is ${k}, more than 1, so fib(${k}) needs fib(${k - 1}) and fib(${k - 2}). It calls fib(${k - 1}) first.${again}`)
    const first = fib(k - 1, `fib(${k}) calls fib(${k - 1}).`)
    const second = fib(k - 2, `fib(${k - 1}) gave back ${first}. Now fib(${k}) calls fib(${k - 2}).`)
    const result = first + second
    calls.returning(id, result)
    step(LINE.branch, 'return', `fib(${k - 2}) gave back ${second}. ${first} + ${second} is ${result}: fib(${k}) returns ${result}.`)
    calls.leave(id, result)
    return result
  }

  const answer = fib(n, 'The program calls fib(' + n + ').')
  recorder.step({ line: LINE.first, operation: 'print', note: `Every call has finished. Print ${answer}.`, ...calls.snapshot(), printed: [String(answer)] })

  const repeats = calls.repeated
  return recorder.finish(
    { answer, text: `fib(${n}) is ${answer}, worked out with ${calls.made} ${calls.made === 1 ? 'call' : 'calls'}, ${repeats} of them repeating a call made before.` },
    { counted: `${calls.made} ${calls.made === 1 ? 'call' : 'calls'} in all, ${repeats} of them repeats of earlier calls.` },
  )
}

export default {
  id: 'fibonacci',
  title: 'Fibonacci and the tree of calls',
  views: ['tree', 'calls'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { n: 4 } },
    { label: 'n is 1: a base case', input: { n: 1 } },
    { label: 'n is 2', input: { n: 2 } },
    { label: 'The largest', input: { n: 6 } },
  ],
  random: () => ({ n: randomInteger(2, 6) }),
  complexity: {
    time: 'Each call makes two more, so the number of calls grows exponentially with n: roughly 1.6 times as many for each step up.',
    space: 'Only one branch of the tree is open at a time, so at most n calls are waiting at once: the memory grows in step with n.',
  },
  trace,
}
