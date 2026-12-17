// Range totals from running totals, from the lesson on prefix sums. One pass
// builds prefix, where prefix[i] is the total of the first i numbers; then
// the total of any stretch is one subtraction. Brute force adds up each
// stretch again. The other way is counted too, on the same questions.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = { name: 'numbers', label: 'The numbers', kind: 'number-list', min: -20, max: 50, minItems: 1, maxItems: 8, hint: 'From 1 to 8 whole numbers from -20 to 50, separated by commas.' }
const QUERIES = {
  name: 'queries',
  label: 'The stretches to add up',
  kind: 'commands',
  commands: [{ name: 'sum', takes: ['number', 'number'] }],
  min: 0,
  max: 7,
  minItems: 1,
  maxItems: 4,
  hint: 'From 1 to 4 commands separated by commas, each sum, then the first and last position, from 0 to 7: sum 1 3.',
}
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'prefix', label: 'Running totals, then one subtraction' },
    { value: 'add', label: 'Brute force: add up each stretch' },
  ],
  hint: 'Both give the same totals; count the additions and subtractions.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`
const valid = (numbers, from, to) => from <= to && to < numbers.length

export function prefixWay(numbers, queries) {
  let work = numbers.length
  const prefix = [0]
  for (const number of numbers) prefix.push(prefix.at(-1) + number)
  const answers = queries.map(({ args: [from, to] }) => {
    if (!valid(numbers, from, to)) return 'no such stretch'
    work += 1
    return prefix[to + 1] - prefix[from]
  })
  return { answers, work }
}

export function addWay(numbers, queries) {
  let work = 0
  const answers = queries.map(({ args: [from, to] }) => {
    if (!valid(numbers, from, to)) return 'no such stretch'
    let total = 0
    for (let i = from; i <= to; i++) {
      total += numbers[i]
      work += 1
    }
    return total
  })
  return { answers, work }
}

function trace({ numbers, queries, method }) {
  const lines = queries.map(({ args: [from, to] }) => `console.log(rangeSum(${from}, ${to}))`).join('\n')
  const code =
    method === 'prefix'
      ? `const numbers = [${formatField(NUMBERS, numbers)}]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}

${lines}

function rangeSum(from, to) {
  if (from > to || to >= numbers.length) {
    return 'no such stretch'
  }
  return prefix[to + 1] - prefix[from]
}
`
      : `const numbers = [${formatField(NUMBERS, numbers)}]

${lines}

function rangeSum(from, to) {
  if (from > to || to >= numbers.length) {
    return 'no such stretch'
  }
  let total = 0
  for (let i = from; i <= to; i++) {
    total = total + numbers[i]
  }
  return total
}
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  const prefix = [0]
  let work = 0
  const usesPrefix = method === 'prefix'
  const step = (line, operation, note, { variables = {}, totals = {}, ...array } = {}) =>
    recorder.step({ line, operation, note, variables, array: { name: 'numbers', items: numbers, ...(usesPrefix ? { totals: { name: 'prefix', items: prefix, ...totals } } : {}), ...array }, printed: [...printed] })

  step(1, 'declare', `${plural(numbers.length, 'number')} to answer questions about.`)
  if (usesPrefix) {
    step(at('const prefix = [0]'), 'declare', 'prefix starts with 0: the total of no numbers at all. It sits before position 0.', { totals: { changed: [0] } })
    for (let i = 0; i < numbers.length; i++) {
      prefix.push(prefix[i] + numbers[i])
      work += 1
      step(at('prefix.push(prefix[i] + numbers[i])'), 'running total', `prefix[${i + 1}] = prefix[${i}] + ${numbers[i]} = ${prefix[i + 1]}: the total of the first ${plural(i + 1, 'number')}.`, { variables: { i }, active: [i], window: [0, i], totals: { changed: [i + 1] } })
    }
  }
  queries.forEach(({ args: [from, to] }, position) => {
    const line = at(`console.log(rangeSum(${from}, ${to}))`, at(lines.split('\n')[0]) + position)
    const ok = valid(numbers, from, to)
    step(at('if (from > to || to >= numbers.length)'), 'check', ok ? `Positions ${from} to ${to} are a stretch of the list.` : `Positions ${from} to ${to} are not a stretch of this list: ${from > to ? 'the first comes after the last' : `the last position is ${numbers.length - 1}`}.`, { variables: { from, to } })
    if (!ok) {
      printed.push('no such stretch')
      step(line, 'print', 'Print no such stretch.', { variables: { from, to } })
      return
    }
    let total
    if (usesPrefix) {
      total = prefix[to + 1] - prefix[from]
      work += 1
      step(at('return prefix[to + 1] - prefix[from]'), 'subtract', `The total up to the end of the stretch, prefix[${to + 1}] = ${prefix[to + 1]}, minus the total before it starts, prefix[${from}] = ${prefix[from]}: ${prefix[to + 1]} - ${prefix[from]} = ${total}. One subtraction, however long the stretch.`, { variables: { from, to }, window: [from, to], totals: { active: [from, to + 1] } })
    } else {
      total = 0
      for (let i = from; i <= to; i++) {
        total += numbers[i]
        work += 1
        step(at('total = total + numbers[i]'), 'add', `Add ${numbers[i]}: total is ${total}. ${plural(work, 'addition')} so far.`, { variables: { from, to, i, total }, active: [i], window: [from, i] })
      }
    }
    printed.push(String(total))
    step(line, 'print', `Print ${total}, the total of positions ${from} to ${to}.`, { variables: { from, to }, window: [from, to] })
  })

  const other = usesPrefix ? addWay(numbers, queries) : prefixWay(numbers, queries)
  const mine = usesPrefix ? `${plural(numbers.length, 'addition')} to build prefix, then ${plural(work - numbers.length, 'subtraction')}` : plural(work, 'addition')
  const theirs = usesPrefix ? `${plural(other.work, 'addition')} for brute force` : `${plural(other.work, 'sum')} with running totals, building them included`
  return recorder.finish(
    { answer: [...printed], text: `The totals are ${printed.join(', ')}. This way: ${mine}. On the same questions: ${theirs}.` },
    { counted: `This way: ${mine}. The other way: ${theirs}.` },
  )
}

const sum = (from, to) => ({ command: 'sum', args: [from, to] })

export default {
  id: 'prefix-sums',
  title: 'Range totals in one subtraction: prefix sums',
  views: ['array', 'variables'],
  inputs: [NUMBERS, QUERIES, METHOD],
  presets: [
    { label: 'The example', input: { numbers: [3, 1, 4, 1, 5, 9], queries: [sum(1, 3), sum(0, 5), sum(2, 2)], method: 'prefix' } },
    { label: 'The example, brute force', input: { numbers: [3, 1, 4, 1, 5, 9], queries: [sum(1, 3), sum(0, 5), sum(2, 2)], method: 'add' } },
    { label: 'Not a stretch', input: { numbers: [3, 1, 4], queries: [sum(2, 1), sum(0, 5)], method: 'prefix' } },
    { label: 'Negative numbers', input: { numbers: [5, -3, 8, -6, 2], queries: [sum(0, 4), sum(1, 3)], method: 'prefix' } },
    { label: 'Four long stretches', input: { numbers: [1, 2, 3, 4, 5, 6, 7, 8], queries: [sum(0, 7), sum(1, 7), sum(0, 6), sum(2, 5)], method: 'add' } },
  ],
  random: () => {
    const numbers = Array.from({ length: randomInteger(3, 8) }, () => randomInteger(-5, 20))
    return { numbers, queries: Array.from({ length: randomInteger(1, 4) }, () => { const from = randomInteger(0, numbers.length - 1); return sum(from, randomInteger(from, numbers.length - 1)) }), method: Math.random() < 0.6 ? 'prefix' : 'add' }
  },
  complexity: {
    time: 'Running totals: n additions once, then one subtraction for each question. Brute force: up to n additions for each question.',
    space: 'The prefix array holds n + 1 totals. Brute force needs only one running total.',
  },
  trace,
}
