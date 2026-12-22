// Fibonacci three ways, from the lessons on dynamic programming and on
// memoization and tables: the plain function that calls itself and works
// every call out; the same function writing each answer in a memo (a Map) and
// looking it up first; and a loop filling a table from the smallest answer up.
// Whichever way is shown, all three are run to count their work.
import { lineFinder } from '../codeLines'
import { plural } from '../dpOps'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const N = { name: 'n', label: 'n', kind: 'number', min: 0, max: 6, hint: 'A whole number from 0 to 6. The plain way already makes 25 calls for fib(6).' }
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'plain', label: 'Plain: every call works its answer out' },
    { value: 'memo', label: 'With a memo: look each answer up first' },
    { value: 'table', label: 'A table filled from the smallest answer up' },
  ],
  hint: 'All three give the same answer; only the work differs.',
}

const CODE = {
  plain: (n) => `function fib(n) {
  if (n <= 1) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(${n}))`,
  memo: (n) => `const memo = new Map()

function fib(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  return answer
}

console.log(fib(${n}))`,
  table: (n) => `function fib(n) {
  const table = []
  for (let i = 0; i <= n; i++) {
    if (i <= 1) {
      table.push(i)
    } else {
      table.push(table[i - 1] + table[i - 2])
    }
  }
  return table[n]
}

console.log(fib(${n}))`,
}

// The three ways run without recording, only to count their work.

/** The plain way: how many calls it makes, counted while it runs. */
export function plainWork(n) {
  let calls = 0
  const fib = (k) => {
    calls += 1
    return k <= 1 ? k : fib(k - 1) + fib(k - 2)
  }
  return { answer: fib(n), calls }
}

/** With a memo: how many calls it makes, and how many of them were answered from the memo. */
export function memoWork(n) {
  let calls = 0
  let remembered = 0
  const memo = new Map()
  const fib = (k) => {
    calls += 1
    if (k <= 1) return k
    if (memo.has(k)) {
      remembered += 1
      return memo.get(k)
    }
    const answer = fib(k - 1) + fib(k - 2)
    memo.set(k, answer)
    return answer
  }
  return { answer: fib(n), calls, remembered }
}

/** The table: how many places it fills. */
export function tableWork(n) {
  const table = []
  for (let i = 0; i <= n; i += 1) table.push(i <= 1 ? i : table[i - 1] + table[i - 2])
  return { answer: table[n], places: table.length }
}

function traceCalls(n, method) {
  const code = CODE[method](n)
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const memo = new Map()
  const printed = []
  const memoShown = (found = null, changed = null) => [
    { name: 'memo', kind: 'map', entries: [...memo].map(([key, value]) => ({ key, value, state: key === changed ? 'changed' : key === found ? 'found' : 'idle' })) },
  ]
  const step = (line, operation, note, variables, extra = {}) =>
    recorder.step({ line, operation, note, variables, ...calls.snapshot(), ...(method === 'memo' ? { maps: memoShown(extra.found, extra.changed) } : {}), printed: [...printed] })

  function fib(k, from) {
    const id = calls.call('fib', { n: k })
    const again = calls.snapshot().tree.nodes.at(-1).repeated ? ` fib(${k}) has been called before.` : ''

    if (k <= 1) {
      calls.returning(id, k)
      step(at('return n'), 'base case', `${from} fib(${k}) is a base case: n is 1 or less, so it returns ${k} at once.${again}`, { n: k })
      calls.leave(id, k)
      return k
    }
    if (method === 'memo' && memo.has(k)) {
      const value = memo.get(k)
      calls.remember(id)
      calls.returning(id, value)
      step(at('return memo.get(n)'), 'remembered', `${from} fib(${k}) is in the memo already, so it returns ${value} at once: no calls, no adding.`, { n: k }, { found: k })
      calls.leave(id, value)
      return value
    }

    if (method === 'memo') {
      step(at('const answer = fib(n - 1) + fib(n - 2)'), 'call', `${from} fib(${k}) is not in the memo yet, so it must be worked out: it needs fib(${k - 1}) and fib(${k - 2}), and calls fib(${k - 1}) first.${again}`, { n: k })
    } else {
      step(at('return fib(n - 1) + fib(n - 2)'), 'call', `${from} n is ${k}, more than 1, so fib(${k}) needs fib(${k - 1}) and fib(${k - 2}). It calls fib(${k - 1}) first.${again && ` fib(${k}) was worked out before, and all of that work is done again.`}`, { n: k })
    }
    const first = fib(k - 1, `fib(${k}) calls fib(${k - 1}).`)
    const second = fib(k - 2, `fib(${k - 1}) gave back ${first}. Now fib(${k}) calls fib(${k - 2}).`)
    const answer = first + second
    calls.returning(id, answer)
    if (method === 'memo') {
      memo.set(k, answer)
      step(at('memo.set(n, answer)'), 'store', `fib(${k - 2}) gave back ${second}. ${first} + ${second} is ${answer}: write fib(${k}) = ${answer} in the memo, so no later call works it out again, and return it.`, { n: k, answer }, { changed: k })
    } else {
      step(at('return fib(n - 1) + fib(n - 2)'), 'return', `fib(${k - 2}) gave back ${second}. ${first} + ${second} is ${answer}: fib(${k}) returns ${answer}.`, { n: k })
    }
    calls.leave(id, answer)
    return answer
  }

  const answer = fib(n, `The program calls fib(${n}).`)
  printed.push(String(answer))
  const made = calls.made
  const remembered = calls.snapshot().tree.nodes.filter((node) => node.remembered).length
  step(at(`console.log(fib(${n}))`), 'print', `Every call has finished: ${plural(made, 'call')} in all${method === 'memo' ? `, ${remembered} of them answered from the memo` : ''}. Print ${answer}.`, {})
  return { recorder, answer, work: method === 'memo' ? `${plural(made, 'call')}, ${remembered} answered from the memo` : plural(made, 'call') }
}

function traceTable(n) {
  const code = CODE.table(n)
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const table = []
  const printed = []
  const step = (line, operation, note, variables, extra = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      dp: { name: 'table: fib(i) at place i', rows: [Array.from({ length: n + 1 }, (unused, i) => (i < table.length ? table[i] : null))], ...extra },
      printed: [...printed],
    })

  step(at('const table = []'), 'start', `Make an empty table with room for fib(0) to fib(${n}). It is filled from the smallest answer up, so the two answers each place needs are always there already.`, { n, table: [] })
  for (let i = 0; i <= n; i += 1) {
    if (i <= 1) {
      table.push(i)
      step(at('table.push(i)'), 'fill', `Place ${i}: fib(${i}) is a base case, ${i}. Write it straight in.`, { n, i, table: [...table] }, { active: [0, i] })
    } else {
      table.push(table[i - 1] + table[i - 2])
      step(
        at('table.push(table[i - 1] + table[i - 2])'),
        'fill',
        `Place ${i}: fib(${i}) is fib(${i - 1}) + fib(${i - 2}), both in the table already: ${table[i - 1]} + ${table[i - 2]} is ${table[i]}. No call, just two look-ups.`,
        { n, i, table: [...table] },
        { active: [0, i], reads: [[0, i - 1], [0, i - 2]] },
      )
    }
  }
  printed.push(String(table[n]))
  step(at(`console.log(fib(${n}))`), 'print', `The table is full: ${plural(table.length, 'place')} filled, each once. fib(${n}) is the last place, ${table[n]}. Print it.`, { n, table: [...table] }, { path: [[0, n]] })
  return { recorder, answer: table[n], work: plural(table.length, 'place') + ' filled' }
}

function trace({ n, method }) {
  const { recorder, answer, work } = method === 'table' ? traceTable(n) : traceCalls(n, method)
  const plain = plainWork(n)
  const memo = memoWork(n)
  const table = tableWork(n)
  const ways = { plain: 'the plain way', memo: 'with a memo', table: 'with a table' }
  return recorder.finish(
    { answer, text: `fib(${n}) is ${answer}, worked out ${ways[method]}: ${work}.` },
    { counted: `For fib(${n}), the plain way made ${plural(plain.calls, 'call')}, the memo way ${plural(memo.calls, 'call')}, and the table filled ${plural(table.places, 'place')}.` },
  )
}

export default {
  id: 'fib-dp',
  title: 'Fibonacci three ways: plain calls, a memo, a table',
  views: ['tree', 'calls', 'map', 'dp', 'variables'],
  inputs: [N, METHOD],
  presets: [
    { label: 'The example: fib(5) with a memo', input: { n: 5, method: 'memo' } },
    { label: 'fib(5) the plain way', input: { n: 5, method: 'plain' } },
    { label: 'fib(5) with a table', input: { n: 5, method: 'table' } },
    { label: 'fib(1): a base case', input: { n: 1, method: 'memo' } },
    { label: 'The largest, plain', input: { n: 6, method: 'plain' } },
  ],
  random: () => ({ n: 2 + Math.floor(Math.random() * 5), method: ['plain', 'memo', 'table'][Math.floor(Math.random() * 3)] }),
  complexity: {
    time: 'The plain way makes about 1.6 times as many calls for each step up in n, while the memo and the table work each answer out once: in step with n.',
    space: 'The memo and the table hold one answer for each number up to n, and the calls that wait for each other go up to n deep: memory in step with n.',
  },
  trace,
}
