// A Fenwick tree, from its lesson: an array tree[1..n] in which tree[i] holds
// the total of a stretch of the values ending at i, as long as the lowest set
// bit of i. i & -i is that bit. Adding to a value climbs i += i & -i, through
// every place whose stretch covers it; the total of the first i values drops
// i -= i & -i, adding up stretches that fit end to end.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { commandName, commandsText, listInWords, listText, plural } from '../patternsOps'
import { createRecorder } from '../trace'

const VALUES = {
  name: 'values',
  label: 'Values',
  kind: 'number-list',
  min: 0,
  max: 20,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 20, separated by commas. Positions count from 1.',
}
const COMMANDS = {
  name: 'commands',
  label: 'Commands',
  kind: 'commands',
  commands: [
    { name: 'add', takes: ['number', 'number'] },
    { name: 'sum', takes: ['number'] },
  ],
  min: 0,
  max: 20,
  wordLength: 1,
  minItems: 1,
  maxItems: 6,
  hint: 'Up to 6 commands with numbers from 0 to 20, separated by commas: add 3 2 adds 2 to the value at position 3, sum 4 prints the total of positions 1 to 4. Positions count from 1.',
}

/** The lowest set bit of a whole number above 0, worked out without bitwise operators, to check the code's i & -i. */
function lowestSetBit(i) {
  let bit = 1
  while (i % (bit * 2) === 0) bit *= 2
  return bit
}

/** The position of a power of two, counted from 0 at the right. */
const positionOf = (bit) => Math.round(Math.log2(bit))

function trace({ values: given, commands }) {
  const n = given.length
  const code = `function add(tree, i, x) {
  while (i < tree.length) {
    tree[i] += x
    i += i & -i
  }
}

function sum(tree, i) {
  let total = 0
  while (i > 0) {
    total += tree[i]
    i -= i & -i
  }
  return total
}

const values = ${listText(given)}
const tree = ${listText(Array(n + 1).fill(0))}
for (let i = 1; i <= values.length; i++) {
  add(tree, i, values[i - 1])
}

const commands = ${commandsText(commands)}
for (const [name, i, x] of commands) {
  if (i < 1 || i > values.length) {
    console.log(name + ' ' + i + ': no position ' + i)
  } else if (name === 'add') {
    values[i - 1] += x
    add(tree, i, x)
  } else {
    console.log('sum ' + i + ': ' + sum(tree, i))
  }
}`
  const at = lineFinder(code)
  const sumAt = at('function sum(')
  const recorder = createRecorder({ code })
  const values = [...given]
  const tree = Array(n + 1).fill(0)
  const printed = []
  let moves = 0
  const columns = Array.from({ length: n }, (unused, k) => k + 1)
  const step = (line, operation, note, variables, { i = null, changed = [], active = [], bits = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      grid: {
        name: 'values and tree',
        rows: [values, tree.slice(1)],
        rowNames: ['values', 'tree'],
        columnNames: columns,
        changed,
        active,
        pointers: i !== null && i >= 1 && i <= n ? { i: { column: i - 1 } } : {},
      },
      bits,
      printed: [...printed],
    })
  /** The digits of i, of -i and of i & -i, the lowest set bit lit in every row. */
  const bitsOf = (i) => {
    const bit = lowestSetBit(i)
    return { width: 8, rows: [{ label: `i = ${i}`, value: i }, { label: `-i = ${-i}`, value: -i }, { label: `i & -i`, value: bit, role: 'result' }], operator: '&', column: positionOf(bit), changed: [positionOf(bit)] }
  }

  /** Runs add(tree, i, x) one turn of its loop at a time. */
  function add(i, x, why) {
    let first = true
    while (i < tree.length) {
      const was = tree[i]
      tree[i] += x
      const bit = lowestSetBit(i)
      const from = i
      i += bit
      moves += 1
      const covers = from - bit + 1 === from ? `position ${from} alone` : `positions ${from - bit + 1} to ${from}`
      step(
        at('i += i & -i'),
        'climb',
        `${first ? `${why} ` : ''}tree[${from}] covers ${covers}, so it grows by ${x}: ${was} + ${x} = ${tree[from]}. ${from} & -${from} is ${bit}, the lowest set bit of ${from}, so i climbs to ${from} + ${bit} = ${i}.`,
        { i, x },
        { i, changed: [[1, from - 1]], bits: bitsOf(from) },
      )
      first = false
    }
    return i
  }

  step(at('const tree = '), 'start', `${plural(n, 'value')}, at positions 1 to ${n}. tree starts as ${n + 1} zeros. tree[0] is never used: positions count from 1, because 0 has no lowest set bit.`, {})
  for (let i = 1; i <= n; i++) {
    const end = add(i, values[i - 1], `Build: add values[${i - 1}], ${values[i - 1]}, the value at position ${i}.`)
    if (i === n) step(at('add(tree, i, values[i - 1])'), 'built', `i is ${end}, past the end, so the last add stops. Every value has been added: each tree[i] holds the total of its stretch.`, { i: end }, { active: [[1, n - 1]] })
  }

  commands.forEach(({ command, args }) => {
    const [i, x] = args
    const name = commandName({ command, args })
    if (i < 1 || i > n) {
      printed.push(`${command} ${i}: no position ${i}`)
      step(at("console.log(name + ' ' + i + ': no position ' + i)"), 'refuse', `${name}: there is no position ${i}, since positions run from 1 to ${n}. Print a message instead.`, { i })
      return
    }
    if (command === 'add') {
      values[i - 1] += x
      const end = add(i, x, `${name}: values[${i - 1}] becomes ${values[i - 1]}, and every tree place covering position ${i} grows by ${x}.`)
      step(at('while (i < tree.length)'), 'stop', `i is ${end}, past position ${n}: ${name} is done.`, { i: end, x }, { changed: [[0, i - 1]] })
      return
    }
    let total = 0
    let place = i
    let first = true
    const parts = []
    while (place > 0) {
      const was = total
      total += tree[place]
      const bit = lowestSetBit(place)
      const from = place
      place -= bit
      moves += 1
      parts.push(from)
      const covers = bit === 1 ? `position ${from} alone` : `positions ${from - bit + 1} to ${from}`
      step(
        at('i -= i & -i', sumAt),
        'drop',
        `${first ? `${name}: the total of positions 1 to ${i}. ` : ''}tree[${from}] covers ${covers}: total is ${was} + ${tree[from]} = ${total}. ${from} & -${from} is ${bit}, so i drops to ${from} - ${bit} = ${place}.`,
        { i: place, total },
        { i: place, active: [[1, from - 1]], bits: bitsOf(from) },
      )
      first = false
    }
    printed.push(`sum ${i}: ${total}`)
    step(
      at("console.log('sum ' + i + ': ' + sum(tree, i))"),
      'print',
      `i is 0, so the sum stops after ${plural(parts.length, 'place')} (${parts.map((part) => `tree[${part}]`).join(' + ')}). Print ${total}, the total of positions 1 to ${i}.`,
      { i: 0, total },
      { active: [...parts.map((part) => [1, part - 1]), ...Array.from({ length: i }, (unused, k) => [0, k])] },
    )
  })

  return recorder.finish(
    {
      answer: [...printed],
      text: printed.length ? `The commands print ${listInWords(printed)}.` : `Nothing was printed: no sum was asked for, and tree now holds ${tree.slice(1).join(', ')}.`,
    },
    { counted: `${plural(moves, 'move')} of i in all, each by i & -i, to build the tree and run ${plural(commands.length, 'command')}.` },
  )
}

const c = (command, ...args) => ({ command, args })

export default {
  id: 'fenwick',
  title: 'A Fenwick tree: totals that climb by the lowest set bit',
  views: ['grid', 'bits', 'variables'],
  inputs: [VALUES, COMMANDS],
  presets: [
    { label: 'The example', input: { values: [5, 3, 8, 1, 6, 2, 7, 4], commands: [c('sum', 6), c('add', 3, 2), c('sum', 6)] } },
    { label: 'Four values', input: { values: [2, 9, 4, 1], commands: [c('sum', 3), c('add', 1, 5), c('sum', 4)] } },
    { label: 'Positions outside the list', input: { values: [4, 7, 1], commands: [c('sum', 0), c('add', 5, 2), c('sum', 3)] } },
    { label: 'Adds only', input: { values: [1, 1, 1, 1, 1], commands: [c('add', 1, 3), c('add', 5, 2)] } },
    { label: 'One value', input: { values: [9], commands: [c('sum', 1), c('add', 1, 4), c('sum', 1)] } },
  ],
  random: () => {
    const n = randomInteger(1, 8)
    const values = Array.from({ length: n }, () => randomInteger(0, 20))
    const position = () => (randomInteger(0, 9) === 0 ? randomInteger(0, 20) : randomInteger(1, n))
    const commands = Array.from({ length: randomInteger(1, 6) }, () => (randomInteger(0, 1) === 0 ? c('add', position(), randomInteger(0, 20)) : c('sum', position())))
    return { values, commands }
  },
  complexity: {
    time: 'Each move of i, up or down, uses a different bit of i, so add and sum each take at most about log₂ n moves; building with n adds takes about n log₂ n.',
    space: 'The array tree holds one number per value, plus the unused tree[0]: memory grows in step with the number of values.',
  },
  trace,
}
