// The step counter's programs: short pieces of real code that count their
// own steps.
//
// Each program is written once, as `run(n, record)`. It is ordinary code: the
// loop really goes round, the function really calls itself, and `steps` goes
// up by one each time the counted line runs. Nothing looks a count up from a
// formula.
//
//   - With no `record`, it simply runs and returns the count. That is how the
//     counter gets its numbers for any size, and for the chart.
//   - With a `record`, it also describes each step as it happens, which gives
//     the trace that can be walked through one step at a time.
//
// Both come from the same lines, so what is counted and what is shown cannot
// disagree. `formula` is the count worked out the short way; the tests check
// that the code really takes that many steps.
import { createRecorder } from './trace'

const silent = () => {}
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

const PROGRAMS = [
  {
    id: 'constant',
    label: 'One step, whatever the size',
    growth: 'constant',
    formula: { text: '1', value: () => 1 },
    sizes: { min: 1, max: 64, traceMax: 64, start: 8 },
    complexity: {
      time: 'One step, however many items there are. The size of the input does not come into it.',
      space: 'One variable for the count.',
    },
    code: (n) => `const n = ${n}
let steps = 0

// Look at the first item only.
steps = steps + 1

console.log(steps)
`,
    run(n, record = silent) {
      let steps = 0
      record(() => ({ line: 1, operation: 'declare', note: `The input has ${plural(n, 'item')}.`, variables: { n } }))
      record(() => ({ line: 2, operation: 'declare', note: 'steps starts at 0. It will count the work done.', variables: { n, steps } }))

      steps = steps + 1
      record(() => ({
        line: 5,
        operation: 'count',
        note: `Looking at the first item is one step, whether there are ${n} items or a million.`,
        variables: { n, steps },
      }))

      record(() => ({ line: 7, operation: 'print', note: `Print the count: ${steps}.`, variables: { n, steps }, active: ['steps'], printed: [String(steps)] }))
      return steps
    },
  },

  {
    id: 'loop',
    label: 'One loop',
    growth: 'linear',
    formula: { text: 'n', value: (n) => n },
    sizes: { min: 1, max: 64, traceMax: 16, start: 5 },
    complexity: {
      time: 'One step for each item. Twice as many items means twice as many steps.',
      space: 'Three variables, however many items there are.',
    },
    code: (n) => `const n = ${n}
let steps = 0

for (let i = 0; i < n; i++) {
  steps = steps + 1
}

console.log(steps)
`,
    run(n, record = silent) {
      let steps = 0
      record(() => ({ line: 1, operation: 'declare', note: `The input has ${plural(n, 'item')}.`, variables: { n } }))
      record(() => ({ line: 2, operation: 'declare', note: 'steps starts at 0. It will count the work done.', variables: { n, steps } }))

      let i = 0
      for (; i < n; i++) {
        const at = i
        record(() => ({
          line: 4,
          operation: 'check',
          note: `i is ${at}, which is less than ${n}, so the loop body runs.`,
          variables: { n, steps, i: at },
          active: ['i'],
        }))
        steps = steps + 1
        const now = steps
        record(() => ({ line: 5, operation: 'count', note: `One more step. That makes ${now}.`, variables: { n, steps: now, i: at } }))
      }
      record(() => ({
        line: 4,
        operation: 'loop ends',
        note: `i is ${i}, which is not less than ${n}, so the loop ends.`,
        variables: { n, steps, i },
        active: ['i'],
      }))

      record(() => ({
        line: 8,
        operation: 'print',
        note: `Print the count: ${steps}. One step for each of the ${plural(n, 'item')}.`,
        variables: { n, steps },
        active: ['steps'],
        printed: [String(steps)],
      }))
      return steps
    },
  },

  {
    id: 'grid',
    label: 'A loop inside a loop',
    growth: 'quadratic',
    formula: { text: 'n × n', value: (n) => n * n },
    sizes: { min: 1, max: 40, traceMax: 5, start: 4 },
    complexity: {
      time: 'For each of the n rounds of the outer loop, the inner loop goes round n times: n × n steps in all.',
      space: 'Four variables, however many items there are.',
    },
    code: (n) => `const n = ${n}
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
    run(n, record = silent) {
      let steps = 0
      record(() => ({ line: 1, operation: 'declare', note: `The input has ${plural(n, 'item')}.`, variables: { n } }))
      record(() => ({ line: 2, operation: 'declare', note: 'steps starts at 0. It will count the work done.', variables: { n, steps } }))

      for (let i = 0; i < n; i++) {
        const outer = i
        const before = steps
        record(() => ({
          line: 4,
          operation: 'outer loop',
          note: `The outer loop: i is ${outer}. The whole inner loop now runs from the start.`,
          variables: { n, steps: before, i: outer },
          active: ['i'],
        }))
        for (let j = 0; j < n; j++) {
          steps = steps + 1
          const inner = j
          const now = steps
          record(() => ({
            line: 6,
            operation: 'count',
            note: `i is ${outer} and j is ${inner}. One more step. That makes ${now}.`,
            variables: { n, steps: now, i: outer, j: inner },
            active: ['j'],
          }))
        }
      }

      record(() => ({
        line: 10,
        operation: 'print',
        note: `Print the count: ${steps}. That is ${n} × ${n}.`,
        variables: { n, steps },
        active: ['steps'],
        printed: [String(steps)],
      }))
      return steps
    },
  },

  {
    id: 'pairs',
    label: 'Every pair, once',
    growth: 'quadratic',
    formula: { text: 'n × (n − 1) ÷ 2', value: (n) => (n * (n - 1)) / 2 },
    sizes: { min: 1, max: 48, traceMax: 6, start: 4 },
    complexity: {
      time: 'Each item is paired with every item after it. That is n × (n − 1) ÷ 2 steps: about half of n × n, and it grows in the same way.',
      space: 'Four variables, however many items there are.',
    },
    code: (n) => `const n = ${n}
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
    run(n, record = silent) {
      let steps = 0
      record(() => ({ line: 1, operation: 'declare', note: `The input has ${plural(n, 'item')}.`, variables: { n } }))
      record(() => ({ line: 2, operation: 'declare', note: 'steps starts at 0. It will count the work done.', variables: { n, steps } }))

      for (let i = 0; i < n; i++) {
        const outer = i
        const before = steps
        const left = n - 1 - i
        record(() => ({
          line: 4,
          operation: 'outer loop',
          note:
            left === 0
              ? `The outer loop: i is ${outer}. No item comes after it, so the inner loop does not run at all.`
              : `The outer loop: i is ${outer}. The inner loop starts just after it, so it has ${plural(left, 'item')} to pair it with.`,
          variables: { n, steps: before, i: outer },
          active: ['i'],
        }))
        for (let j = i + 1; j < n; j++) {
          steps = steps + 1
          const inner = j
          const now = steps
          record(() => ({
            line: 6,
            operation: 'count',
            note: `Item ${outer} with item ${inner}: one more step. That makes ${now}.`,
            variables: { n, steps: now, i: outer, j: inner },
            active: ['j'],
          }))
        }
      }

      record(() => ({
        line: 10,
        operation: 'print',
        note: `Print the count: ${steps}. That is ${n} × ${n - 1} ÷ 2.`,
        variables: { n, steps },
        active: ['steps'],
        printed: [String(steps)],
      }))
      return steps
    },
  },

  {
    id: 'halving',
    label: 'A loop that halves',
    growth: 'logarithmic',
    // 32 − clz32(n) is the number of binary digits of n, worked out without any rounding.
    formula: { text: 'the number of times n can be halved, plus 1', value: (n) => 32 - Math.clz32(n) },
    sizes: { min: 1, max: 1024, traceMax: 1024, start: 16 },
    complexity: {
      time: 'Each round throws away half of what is left, so doubling the input adds just one more step.',
      space: 'Two variables, however many items there are.',
    },
    code: (n) => `let left = ${n}
let steps = 0

while (left >= 1) {
  steps = steps + 1
  left = Math.floor(left / 2)
}

console.log(steps)
`,
    run(n, record = silent) {
      let left = n
      let steps = 0
      record(() => ({ line: 1, operation: 'declare', note: `${plural(n, 'item')} to deal with.`, variables: { left: n } }))
      record(() => ({ line: 2, operation: 'declare', note: 'steps starts at 0. It will count the work done.', variables: { left: n, steps } }))

      while (left >= 1) {
        const had = left
        steps = steps + 1
        const now = steps
        record(() => ({
          line: 5,
          operation: 'count',
          note: `${plural(had, 'item')} left, so the loop body runs. One more step. That makes ${now}.`,
          variables: { left: had, steps: now },
        }))
        left = Math.floor(left / 2)
        const kept = left
        record(() => ({
          line: 6,
          operation: 'halve',
          note:
            kept === 0
              ? `Half of ${had}, without the remainder, is 0. Nothing is left.`
              : `Throw half away: ${had} becomes ${kept}${had % 2 === 1 ? ', dropping the remainder' : ''}.`,
          variables: { left: kept, steps: now },
        }))
      }
      record(() => ({
        line: 4,
        operation: 'loop ends',
        note: 'Nothing is left, so the loop ends.',
        variables: { left, steps },
        active: ['left'],
      }))

      record(() => ({
        line: 9,
        operation: 'print',
        note: `Print the count: ${steps}. ${plural(n, 'item')} took only ${plural(steps, 'step')}.`,
        variables: { left, steps },
        active: ['steps'],
        printed: [String(steps)],
      }))
      return steps
    },
  },

  {
    id: 'doubling',
    label: 'A function that calls itself twice',
    growth: 'exponential',
    formula: { text: '2ⁿ − 1', value: (n) => 2 ** n - 1 },
    sizes: { min: 1, max: 16, traceMax: 5, start: 3 },
    complexity: {
      time: 'Every call makes two more calls, so each extra item doubles the work.',
      space: 'One variable for the count, and one waiting call for each level: n of them at the deepest point.',
    },
    code: (n) => `let steps = 0

function explore(n) {
  steps = steps + 1
  if (n > 1) {
    explore(n - 1)
    explore(n - 1)
  }
}

explore(${n})
console.log(steps)
`,
    run(n, record = silent) {
      let steps = 0
      // The calls that have started and not yet finished, outermost first.
      const waiting = []
      const scopes = () => [
        { title: 'The program', variables: { steps } },
        ...waiting.map((size) => ({ title: `explore(${size})`, variables: { n: size } })),
      ]

      record(() => ({ line: 1, operation: 'declare', note: 'steps starts at 0. It will count the function calls.', scopes: scopes() }))

      function explore(size, which) {
        waiting.push(size)
        steps = steps + 1
        record(() => ({
          line: 4,
          operation: 'count',
          note: `${which} explore(${size}). Every call is one step. That makes ${steps}.`,
          scopes: scopes(),
        }))

        if (size > 1) {
          explore(size - 1, `explore(${size}) makes its first call:`)
          explore(size - 1, `explore(${size}) makes its second call:`)
        } else {
          record(() => ({
            line: 5,
            operation: 'check',
            note: 'n is 1, which is not more than 1, so this call makes no more calls and finishes.',
            scopes: scopes(),
          }))
        }
        waiting.pop()
      }

      explore(n, 'The program calls')

      record(() => ({
        line: 12,
        operation: 'print',
        note: `Every call has finished. Print the count: ${steps}.`,
        scopes: scopes(),
        active: ['steps'],
        printed: [String(steps)],
      }))
      return steps
    },
  },
]

/** A sentence saying what the run counted. */
const resultText = (n, steps) => `For n = ${n} the code took ${plural(steps, 'step')}.`

/** The step counter's programs, in the order they are offered. */
export const COUNTING_PROGRAMS = Object.freeze(
  PROGRAMS.map((program) =>
    Object.freeze({
      ...program,
      /** Runs the code for real and returns how many steps it counted. */
      count: (n) => program.run(n),
      /** Runs the code for real, recording every step, for sizes up to `sizes.traceMax`. */
      trace(n) {
        const recorder = createRecorder({ code: program.code(n) })
        const steps = program.run(n, (describe) => recorder.step(describe()))
        return recorder.finish({ answer: steps, text: resultText(n, steps) })
      },
    }),
  ),
)

export const COUNTING_IDS = Object.freeze(COUNTING_PROGRAMS.map((program) => program.id))

/** The program with this id, or null. */
export function countingProgram(id) {
  return COUNTING_PROGRAMS.find((program) => program.id === id) ?? null
}

/**
 * The sizes to run for a chart that goes up to `max`: every size when there
 * are few, otherwise about `most` of them spread evenly, always with the
 * first and the last.
 */
export function sampleSizes(max, most = 48, min = 1) {
  const span = max - min
  if (span + 1 <= most) return Array.from({ length: span + 1 }, (unused, index) => min + index)
  const picked = Array.from({ length: most }, (unused, index) => Math.round(min + (span * index) / (most - 1)))
  return [...new Set(picked)]
}
