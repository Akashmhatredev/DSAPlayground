// A segment tree, from its lesson: a tree of totals kept in an array, place 1
// at the top and the children of place p at 2p and 2p + 1. Each place holds
// the total of a stretch of the values; the top holds them all, and each
// child half of its parent's stretch. A range query looks at a place and
// stops at once if its stretch is outside the range (0) or wholly inside it
// (its total), and otherwise asks both children. A point update walks down to
// one value's place and adds the totals up again on the way back.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { commandName, commandsText, listInWords, listText, plural } from '../patternsOps'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const VALUES = {
  name: 'values',
  label: 'Values',
  kind: 'number-list',
  min: 0,
  max: 20,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 20, separated by commas. Positions count from 0.',
}
const COMMANDS = {
  name: 'commands',
  label: 'Commands',
  kind: 'commands',
  commands: [
    { name: 'sum', takes: ['number', 'number'] },
    { name: 'set', takes: ['number', 'number'] },
  ],
  min: 0,
  max: 20,
  wordLength: 1,
  minItems: 1,
  maxItems: 3,
  hint: 'Up to 3 commands with numbers from 0 to 20, separated by commas: sum 1 4 prints the total of positions 1 to 4, set 2 9 makes the value at position 2 a 9. Positions count from 0.',
}

const stretch = (lo, hi) => (lo === hi ? `${lo}` : `${lo}–${hi}`)
const said = (lo, hi) => (lo === hi ? `position ${lo}` : `positions ${lo} to ${hi}`)

function trace({ values: given, commands }) {
  const n = given.length
  const code = `function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

function sum(node, lo, hi, l, r) {
  if (r < lo || hi < l) {
    return 0
  }
  if (l <= lo && hi <= r) {
    return tree[node]
  }
  const mid = Math.floor((lo + hi) / 2)
  return sum(2 * node, lo, mid, l, r) + sum(2 * node + 1, mid + 1, hi, l, r)
}

function change(node, lo, hi, i, x) {
  if (lo === hi) {
    tree[node] = x
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  if (i <= mid) {
    change(2 * node, lo, mid, i, x)
  } else {
    change(2 * node + 1, mid + 1, hi, i, x)
  }
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

const values = ${listText(given)}
const n = values.length
const tree = []
for (let k = 0; k < 4 * n; k++) {
  tree.push(0)
}
build(1, 0, n - 1)

const commands = ${commandsText(commands)}
for (const [name, a, b] of commands) {
  if (name === 'sum' && (a > b || b >= n)) {
    console.log('sum ' + a + ' ' + b + ': no such positions')
  } else if (name === 'sum') {
    console.log(sum(1, 0, n - 1, a, b))
  } else if (a >= n) {
    console.log('set ' + a + ' ' + b + ': no position ' + a)
  } else {
    values[a] = b
    change(1, 0, n - 1, a, b)
  }
}`
  const at = lineFinder(code)
  const sumAt = at('function sum(')
  const changeAt = at('function change(')
  const recorder = createRecorder({ code })
  const calls = createCallTracker({ maxCalls: 80 })
  const values = [...given]
  const tree = Array(4 * n).fill(0)
  const printed = []

  // The places the tree uses, each with the stretch it holds: worked out once, as build will reach them.
  const ranges = new Map()
  const shape = (node, lo, hi) => {
    ranges.set(node, [lo, hi])
    if (lo === hi) return
    const mid = Math.floor((lo + hi) / 2)
    shape(2 * node, lo, mid)
    shape(2 * node + 1, mid + 1, hi)
  }
  shape(1, 0, n - 1)
  const ids = [...ranges.keys()].sort((a, b) => a - b)
  const notes = Object.fromEntries(ids.map((id) => [id, stretch(...ranges.get(id))]))

  let marks = { done: [], found: [], removed: [], compared: [] }
  let query = null
  const step = (line, operation, note, { node = null, changed = [], cells = {} } = {}) => {
    const [lo, hi] = node === null ? [null, null] : ranges.get(node)
    recorder.step({
      line,
      operation,
      note,
      ...calls.snapshot(),
      bintree: {
        name: 'tree',
        root: 1,
        nodes: ids.map((id) => ({ id, value: tree[id], left: ranges.has(2 * id) ? 2 * id : null, right: ranges.has(2 * id + 1) ? 2 * id + 1 : null })),
        notes,
        pointers: node === null ? {} : { node },
        active: node === null ? [] : [node],
        changed,
        found: marks.found,
        removed: marks.removed,
        compared: marks.compared,
        done: marks.done,
      },
      array: {
        name: 'values',
        items: values,
        active: node === null ? [] : Array.from({ length: hi - lo + 1 }, (unused, k) => lo + k),
        window: query ? { from: query[0], to: query[1], label: `${query[0]} to ${query[1]}` } : null,
        ...cells,
      },
      printed: [...printed],
    })
  }

  step(at('build(1, 0, n - 1)'), 'start', `${plural(n, 'value')}, at positions 0 to ${n - 1}. tree starts as ${4 * n} zeros, always enough. Place 1 is the top; the children of place p are 2p and 2p + 1, and each holds half its parent's stretch.`)

  function build(node, lo, hi) {
    const id = calls.call('build', { node, lo, hi })
    if (lo === hi) {
      tree[node] = values[lo]
      calls.returning(id, undefined)
      step(at('tree[node] = values[lo]'), 'leaf', `build(${node}, ${lo}, ${hi}): a stretch of one value. tree[${node}] = values[${lo}] = ${values[lo]}.`, { node, changed: [node] })
      calls.leave(id, undefined)
      marks.done.push(node)
      return
    }
    const mid = Math.floor((lo + hi) / 2)
    step(at('build(2 * node, lo, mid)'), 'split', `build(${node}, ${lo}, ${hi}): split ${said(lo, hi)} at ${mid}. Build place ${2 * node} for ${stretch(lo, mid)} first, then place ${2 * node + 1} for ${stretch(mid + 1, hi)}.`, { node })
    build(2 * node, lo, mid)
    build(2 * node + 1, mid + 1, hi)
    tree[node] = tree[2 * node] + tree[2 * node + 1]
    calls.returning(id, undefined)
    step(at('tree[node] = tree[2 * node] + tree[2 * node + 1]'), 'add up', `Both halves are built. tree[${node}] = tree[${2 * node}] + tree[${2 * node + 1}] = ${tree[2 * node]} + ${tree[2 * node + 1]} = ${tree[node]}, the total of ${said(lo, hi)}.`, { node, changed: [node] })
    calls.leave(id, undefined)
    marks.done.push(node)
  }

  let visited = 0
  function sum(node, lo, hi, l, r, why) {
    const id = calls.call('sum', { node, lo, hi, l, r })
    visited += 1
    if (r < lo || hi < l) {
      marks.removed.push(node)
      calls.returning(id, 0)
      step(at('return 0', sumAt), 'outside', `${why}${why ? 'place' : 'Place'} ${node} holds ${stretch(lo, hi)}, outside ${l} to ${r}: none of it counts. Return 0 without looking further down.`, { node })
      calls.leave(id, 0)
      return 0
    }
    if (l <= lo && hi <= r) {
      marks.found.push(node)
      calls.returning(id, tree[node])
      step(at('return tree[node]', sumAt), 'inside', `${why}${why ? 'place' : 'Place'} ${node} holds ${stretch(lo, hi)}, wholly inside ${l} to ${r}: all of it counts. Return its total, ${tree[node]}, without looking further down.`, { node })
      calls.leave(id, tree[node])
      return tree[node]
    }
    const mid = Math.floor((lo + hi) / 2)
    marks.compared.push(node)
    step(at('return sum(2 * node', sumAt), 'partly', `${why}${why ? 'place' : 'Place'} ${node} holds ${stretch(lo, hi)}, partly inside ${l} to ${r}. Ask both children: place ${2 * node} (${stretch(lo, mid)}), then place ${2 * node + 1} (${stretch(mid + 1, hi)}).`, { node })
    const left = sum(2 * node, lo, mid, l, r, '')
    const right = sum(2 * node + 1, mid + 1, hi, l, r, '')
    calls.returning(id, left + right)
    step(at('return sum(2 * node', sumAt), 'add up', `Back at place ${node}: ${left} from the left and ${right} from the right. Return ${left} + ${right} = ${left + right}.`, { node })
    calls.leave(id, left + right)
    return left + right
  }

  function change(node, lo, hi, i, x, why) {
    const id = calls.call('change', { node, lo, hi, i, x })
    if (lo === hi) {
      const was = tree[node]
      tree[node] = x
      calls.returning(id, undefined)
      step(at('tree[node] = x', changeAt), 'leaf', `${why}${why ? 'place' : 'Place'} ${node} holds position ${i} alone: tree[${node}] goes from ${was} to ${x}.`, { node, changed: [node], cells: { changed: [i] } })
      calls.leave(id, undefined)
      return
    }
    const mid = Math.floor((lo + hi) / 2)
    const goLeft = i <= mid
    step(
      at(goLeft ? 'change(2 * node, lo, mid, i, x)' : 'change(2 * node + 1, mid + 1, hi, i, x)', changeAt),
      'down',
      `${why}${why ? 'place' : 'Place'} ${node} holds ${stretch(lo, hi)}. Position ${i} is in its ${goLeft ? `left half (${stretch(lo, mid)})` : `right half (${stretch(mid + 1, hi)})`}: go down to place ${goLeft ? 2 * node : 2 * node + 1}.`,
      { node, cells: { changed: [i] } },
    )
    if (goLeft) change(2 * node, lo, mid, i, x, '')
    else change(2 * node + 1, mid + 1, hi, i, x, '')
    const was = tree[node]
    tree[node] = tree[2 * node] + tree[2 * node + 1]
    calls.returning(id, undefined)
    step(at('tree[node] = tree[2 * node] + tree[2 * node + 1]', changeAt), 'add up', `On the way back up: tree[${node}] = ${tree[2 * node]} + ${tree[2 * node + 1]} = ${tree[node]}, ${was === tree[node] ? 'the same as before' : `was ${was}`}.`, { node, changed: [node] })
    calls.leave(id, undefined)
  }

  build(1, 0, n - 1)
  const visits = []
  for (const { command, args } of commands) {
    const [a, b] = args
    const name = commandName({ command, args })
    marks = { done: [], found: [], removed: [], compared: [] }
    query = null
    if (command === 'sum' && (a > b || b >= n)) {
      printed.push(`sum ${a} ${b}: no such positions`)
      step(at("console.log('sum ' + a + ' ' + b + ': no such positions')"), 'refuse', `${name}: ${a > b ? `${a} comes after ${b}` : `there is no position ${b}, since positions run from 0 to ${n - 1}`}. Print a message instead.`)
    } else if (command === 'sum') {
      query = [a, b]
      visited = 0
      const total = sum(1, 0, n - 1, a, b, `${name}: the total of ${said(a, b)}. Start at the top: `)
      visits.push(visited)
      printed.push(String(total))
      step(at('console.log(sum(1, 0, n - 1, a, b))'), 'print', `${plural(visited, 'place')} looked at, and the totals of ${marks.found.length === 1 ? 'one' : marks.found.length} of them used whole (${listInWords(marks.found.map((id) => `place ${id}`))}). Print ${total}, the total of ${said(a, b)}.`)
    } else if (a >= n) {
      printed.push(`set ${a} ${b}: no position ${a}`)
      step(at("console.log('set ' + a + ' ' + b + ': no position ' + a)"), 'refuse', `${name}: there is no position ${a}, since positions run from 0 to ${n - 1}. Print a message instead.`)
    } else {
      values[a] = b
      change(1, 0, n - 1, a, b, `${name}: values[${a}] becomes ${b}. Walk down from the top to its place: `)
    }
  }

  marks = { done: [], found: [], removed: [], compared: [] }
  query = null
  step(at('for (const [name, a, b] of commands)'), 'done', `Every command has been run, and every call has finished. tree[1], the total of all the values, is ${tree[1]}.`)

  const text = printed.length ? `The commands print ${listInWords(printed)}.` : `Nothing was printed: no sum was asked for, and the top of the tree now holds ${tree[1]}.`
  return recorder.finish(
    { answer: [...printed], text },
    { counted: `${plural(calls.made, 'call')} in all: ${ids.length} to build the tree${visits.length ? `, and ${listInWords(visits.map(String))} places looked at for the ${visits.length === 1 ? 'sum' : 'sums'}` : ''}.` },
  )
}

const c = (command, ...args) => ({ command, args })

export default {
  id: 'segment-tree',
  title: 'A segment tree: totals of stretches, kept in a tree',
  views: ['bintree', 'array', 'calls'],
  inputs: [VALUES, COMMANDS],
  presets: [
    { label: 'The example', input: { values: [5, 3, 8, 1, 6, 2], commands: [c('sum', 1, 4), c('set', 2, 4), c('sum', 1, 4)] } },
    { label: 'Four values', input: { values: [2, 9, 4, 7], commands: [c('sum', 0, 2), c('set', 3, 1)] } },
    { label: 'The whole list', input: { values: [4, 7, 1, 3, 9], commands: [c('sum', 0, 4)] } },
    { label: 'Positions that do not exist', input: { values: [4, 7, 1], commands: [c('sum', 2, 1), c('set', 5, 2), c('sum', 0, 6)] } },
    { label: 'Eight values', input: { values: [3, 1, 4, 1, 5, 9, 2, 6], commands: [c('sum', 1, 6), c('set', 7, 0), c('sum', 3, 7)] } },
    { label: 'One value', input: { values: [9], commands: [c('sum', 0, 0), c('set', 0, 4)] } },
  ],
  random: () => {
    const n = randomInteger(1, 8)
    const values = Array.from({ length: n }, () => randomInteger(0, 20))
    const position = () => (randomInteger(0, 9) === 0 ? randomInteger(0, 20) : randomInteger(0, n - 1))
    const commands = Array.from({ length: randomInteger(1, 3) }, () => {
      if (randomInteger(0, 1) === 0) return c('set', position(), randomInteger(0, 20))
      const [l, r] = [position(), position()].sort((x, y) => x - y)
      return c('sum', l, r)
    })
    return { values, commands }
  },
  complexity: {
    time: 'Building visits each of the about 2n places once; a range query or a point update looks at a few places on each level of the tree, and there are about log₂ n levels: O(log n) each.',
    space: 'The tree array has 4n places, always enough, and the waiting calls go about log₂ n deep: memory grows in step with n.',
  },
  trace,
}
