// The labs for the linked list, the stack, the queue, the hash table, the
// binary search tree, the heap and the graph. Each
// is a MODEL: pure functions that hold the learner's structure, run one
// operation on it for real (as a trace that can be followed step by step),
// and count its steps beside the steps an array needs for the same job,
// also counted by running real code (../arrayOps.js). StructureLab.vue
// draws any of them.
//
// A model is:
//   id, title          as the definition's
//   noun               what the learner keeps: 'list', 'stack', 'queue', 'table'
//   ours, theirs       the names of the two ways compared
//   views              the pictures a run is drawn with
//   space              how the memory grows, for the shell
//   defaults           the settings it starts from
//   problem(settings)  why a lesson's settings are not valid, or null
//   startField         how the starting contents are typed: { label, hint, parse, format }
//   argumentFields     { index?, value?, key?, node?, other? }: how each argument is typed (see ../inputs.js)
//   itemWord           optional: what the size counts, 'item' when not given
//   presets            optional: ready-made starts, [{ label, start }]
//   offered(ids)       the operations offered, in order: [{ id, label, needs, cost, growth, theirGrowth }]
//   initial(settings)  the state to start from
//   contents(state)    the state in a few words, for "now"
//   size(state)        how many items it holds
//   picture(state)     { view, props }: the structure drawn as it is, before anything runs
//   run(state, id, args, settings)  { trace, state, entry }: entry is { label, size,
//                      ours: { steps, words }, theirs: { steps, words }, growth, theirGrowth, refused }
import { operationById, runOperation } from '../arrayOps'
import { HASH_FUNCTIONS, METHODS, emptyTable, entriesOf, firstCommandLine, runCommand, tableCode, tableSnapshot } from '../hashOps'
import { lineFinder } from '../codeLines'
import { formatField, inputProblem, parseField } from '../inputs'
import { LIST_OPERATIONS, ListPicture, listOperationById, listOperationTrace, listText, plural, workInWords } from '../listOps'
import { createRecorder, formatValue } from '../trace'
import { count as countOf } from '@/utils/words'
import bstDelete from '../definitions/bst-delete'
import bstInsert from '../definitions/bst-insert'
import bstSearch from '../definitions/bst-search'
import { heapCommandTrace } from '../heapOps'
import { buildBST, heightOf, inOrder, pictureOfBST } from '../treeOps'
import { buildLine, graphField, graphPicture, listsPicture, makeGraphCode, makeValue, neighbours } from '../graphOps'

/** A picture of the structure as it is, drawn by the same views as a run: one recorded step's snapshot. */
function snapshotOf(field, value) {
  const recorder = createRecorder({ code: '' })
  recorder.step({ operation: 'show', note: 'The structure as it is.', [field]: value })
  return recorder.finish({}).steps[0][field]
}

/** The most items any lab holds, so that every step stays easy to follow. */
export const LAB_LIMIT = 8

const isWhole = (value, min, max) => Number.isInteger(value) && value >= min && value <= max
const VALUE = { kind: 'number', min: 0, max: 99, label: 'Value', hint: 'A whole number from 0 to 99.' }
const INDEX = { kind: 'number', min: 0, max: 9, label: 'Position', hint: 'A whole number from 0 to 9, counted from 0.' }
const KEY = { kind: 'text', minLength: 1, maxLength: 6, label: 'Key', hint: 'A word of 1 to 6 lower-case letters.' }

const numbersField = (noun) => ({
  name: 'start',
  label: `Your ${noun}`,
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: LAB_LIMIT,
  hint: `Up to ${LAB_LIMIT} whole numbers from 0 to 99, separated by commas.`,
})

const numbersStart = (noun) => {
  const field = numbersField(noun)
  return { label: field.label, hint: field.hint, parse: (text) => parseField(field, text), format: (value) => value.join(', ') }
}

/** The checks every lab makes on start, operations and operation, plus its own. */
function commonProblem(settings, defaults, ids, checkStart, extra = () => null) {
  const merged = { ...defaults, ...settings }
  const unknown = Object.keys(settings ?? {}).find((name) => !(name in defaults))
  if (unknown) return `"${unknown}" is not a setting of this lab`
  const startProblem = checkStart(merged.start)
  if (startProblem) return startProblem
  if (!Array.isArray(merged.operations) || merged.operations.length === 0) return '"operations" must name at least one operation'
  const stranger = merged.operations.find((id) => !ids.includes(id))
  if (stranger) return `"${stranger}" is not an operation of this lab`
  if (!merged.operations.includes(merged.operation)) return `"operation" must be one of the operations offered: ${merged.operations.join(', ')}`
  return extra(merged)
}

const numbersProblem = (start) =>
  !Array.isArray(start) || start.length > LAB_LIMIT || !start.every((value) => isWhole(value, 0, 99)) ? `"start" must be up to ${LAB_LIMIT} whole numbers from 0 to 99` : null

/** The array's count for the same job, from the array operations themselves. */
function arrayWork(id, items, args) {
  const outcome = runOperation(id, items, args)
  return { steps: outcome.steps, words: outcome.error ? 'refused' : stepWords(outcome.counts.moved, outcome.counts.visited), outcome }
}

function stepWords(moved, visited) {
  if (moved === 0) return plural(visited, 'step')
  return `${plural(moved, 'move')} and ${plural(visited, 'other step')}`
}

const limitEntry = (label, size, noun) => ({
  label,
  size,
  ours: { steps: 0, words: 'refused' },
  theirs: { steps: 0, words: 'refused' },
  refused: `The lab's ${noun} holds at most ${LAB_LIMIT} items, so that every step stays easy to follow. Take one out first.`,
})

// ------------------------------------------------------------ linked list

const LIST_IDS = LIST_OPERATIONS.map((operation) => operation.id)

export const linkedListLab = {
  id: 'linked-list-lab',
  title: 'The linked list lab',
  noun: 'list',
  ours: 'Linked list',
  theirs: 'Array',
  views: ['list', 'variables'],
  space: 'At most one new node and a few pointers. The nodes are changed where they are.',
  defaults: Object.freeze({ start: [4, 9, 2, 7], operations: LIST_IDS, operation: 'insert-head' }),
  problem(settings) {
    return commonProblem(settings, this.defaults, LIST_IDS, numbersProblem)
  },
  startField: numbersStart('list'),
  argumentFields: { index: INDEX, value: VALUE },
  offered: (ids) =>
    LIST_OPERATIONS.filter((operation) => ids.includes(operation.id)).map((operation) => ({ ...operation, theirGrowth: operationById(operation.array.id).growth })),
  initial: (settings) => [...settings.start],
  contents: (values) => (values.length ? listText(values) : 'empty: head is null'),
  picture(values) {
    const picture = new ListPicture()
    const head = picture.build(values)
    return { view: 'list', props: { list: snapshotOf('list', picture.snapshot({ pointers: { head } })) } }
  },
  size: (values) => values.length,
  run(values, id, args) {
    const operation = listOperationById(id)
    const label = describeArgs(operation, args)
    if ((id === 'insert-head' || id === 'insert-tail' || id === 'insert-at') && values.length >= LAB_LIMIT) {
      return { trace: null, state: values, entry: { ...limitEntry(label, values.length, 'list'), growth: operation.growth, theirGrowth: operationById(operation.array.id).growth } }
    }
    const { outcome, ...trace } = listOperationTrace(id, values, args)
    const theirs = arrayWork(operation.array.id, values, { ...operation.array.args(args), ...('value' in args ? { value: args.value } : {}) })
    return {
      trace,
      state: outcome.values,
      entry: {
        label,
        size: values.length,
        ours: { steps: outcome.error ? 0 : outcome.steps, words: outcome.error ? 'refused' : workInWords(outcome.counts) },
        theirs: { steps: theirs.outcome.error ? 0 : theirs.steps, words: theirs.words },
        growth: operation.growth,
        theirGrowth: operationById(operation.array.id).growth,
        refused: outcome.error,
      },
    }
  },
}

function describeArgs(operation, args) {
  const parts = operation.needs.map((need) => `${need === 'index' ? 'position' : need} ${args[need]}`)
  return parts.length ? `${operation.label}: ${parts.join(', ')}` : operation.label
}

// ------------------------------------------------------------ stack

const STACK_OPERATIONS = [
  { id: 'push', label: 'Push', needs: ['value'], growth: 'constant', theirGrowth: 'linear', cost: 'One step on average: the value goes on the end of the array, the top, and nothing moves. Now and then the array has to grow first, which copies it, as dynamic arrays do.' },
  { id: 'pop', label: 'Pop', needs: [], growth: 'constant', theirGrowth: 'linear', cost: 'One step: the last value of the array, the top, is taken off. Nothing moves.' },
  { id: 'peek', label: 'Peek', needs: [], growth: 'constant', theirGrowth: 'constant', cost: 'One step: read the last value of the array without taking it.' },
]
const STACK_IDS = STACK_OPERATIONS.map((operation) => operation.id)

/** A trace of one stack command, with the stack's contents written into the code. */
function stackTrace(items, id, value) {
  const line = id === 'push' ? `stack.push(${value})` : id === 'pop' ? 'console.log(stack.pop())' : 'console.log(stack[stack.length - 1])'
  const code =
    id === 'push'
      ? `const stack = [${items.join(', ')}]\n${line}\nconsole.log(stack)\n`
      : `const stack = [${items.join(', ')}]

if (stack.length === 0) {
  console.log('The stack is empty')
} else {
  ${line}
}
console.log(stack)
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const stack = [...items]
  const printed = []
  const step = (line_, operation, note, extra = {}) => recorder.step({ line: line_, operation, note, stack: { name: 'stack', items: stack, ...extra }, printed: [...printed] })
  step(1, 'declare', stack.length ? `The stack holds ${stack.join(', ')}, bottom to top: ${stack.at(-1)} is on top, at the end of the array.` : 'The stack is empty.')
  const empty = stack.length === 0 && id !== 'push'
  if (id !== 'push') step(at('if (stack.length === 0)'), 'check', empty ? `The stack is empty, so there is nothing to ${id}.` : `The stack is not empty: ${stack.at(-1)} is on top.`, empty ? {} : { active: [stack.length - 1] })
  let refused = null
  if (empty) {
    printed.push('The stack is empty')
    refused = `The stack is empty, so there is nothing to ${id}.`
    step(at("console.log('The stack is empty')"), 'refuse', `Say so. Taking from an empty stack is a mistake, often called a stack underflow.`)
  } else if (id === 'push') {
    stack.push(value)
    step(at(line), 'push', `Push ${value}: it goes on the top, at position ${stack.length - 1}. One step.`, { changed: [stack.length - 1] })
  } else if (id === 'pop') {
    const taken = stack.pop()
    printed.push(String(taken))
    step(at(line), 'pop', `Pop: take ${taken} off the top and print it. One step.`, { removed: { value: taken, name: 'popped' } })
  } else {
    printed.push(String(stack.at(-1)))
    step(at(line), 'peek', `Peek: print ${stack.at(-1)}, the top value. It stays where it is.`, { active: [stack.length - 1] })
  }
  printed.push(formatValue(stack))
  step(at('console.log(stack)'), 'print', `Print the array: ${formatValue(stack)}.`)
  return { trace: recorder.finish({ answer: [...stack], text: `The stack holds ${stack.length ? stack.join(', ') : 'nothing'}${stack.length ? `, ${stack.at(-1)} on top` : ''}.` }), state: stack, refused }
}

export const stackLab = {
  id: 'stack-lab',
  title: 'The stack lab',
  noun: 'stack',
  ours: 'Top at the end',
  theirs: 'Top at the front',
  views: ['stack'],
  space: 'One place in the array for each value on the stack.',
  defaults: Object.freeze({ start: [4, 7], operations: STACK_IDS, operation: 'push' }),
  problem(settings) {
    return commonProblem(settings, this.defaults, STACK_IDS, numbersProblem)
  },
  startField: numbersStart('stack'),
  argumentFields: { value: VALUE },
  offered: (ids) => STACK_OPERATIONS.filter((operation) => ids.includes(operation.id)),
  initial: (settings) => [...settings.start],
  contents: (items) => (items.length ? `${formatValue(items)}, top last` : 'empty'),
  picture: (items) => ({ view: 'stack', props: { stack: snapshotOf('stack', { name: 'stack', items }) } }),
  size: (items) => items.length,
  run(items, id, args) {
    const operation = STACK_OPERATIONS.find((candidate) => candidate.id === id)
    const label = id === 'push' ? `Push ${args.value}` : operation.label
    if (id === 'push' && items.length >= LAB_LIMIT) return { trace: null, state: items, entry: { ...limitEntry(label, items.length, 'stack'), growth: operation.growth, theirGrowth: operation.theirGrowth } }
    const { trace, state, refused } = stackTrace(items, id, args.value)
    // The same job with the top kept at the front of the array: every value shifts along.
    const theirs = id === 'push' ? arrayWork('insert', items, { index: 0, value: args.value }) : id === 'pop' ? arrayWork('delete', items, { index: 0 }) : arrayWork('get', items, { index: 0 })
    return {
      trace,
      state,
      entry: {
        label,
        size: items.length,
        ours: { steps: refused ? 0 : 1, words: refused ? 'refused' : '1 step' },
        theirs: { steps: theirs.outcome.error ? 0 : theirs.steps, words: theirs.words },
        growth: operation.growth,
        theirGrowth: operation.theirGrowth,
        refused,
      },
    }
  },
}

// ------------------------------------------------------------ queue

const QUEUE_OPERATIONS = [
  { id: 'enqueue', label: 'Enqueue', needs: ['value'], growth: 'constant', theirGrowth: 'constant', cost: 'One step on average: the value joins at the back, the end of the array. Now and then the array has to grow first, which copies it, as dynamic arrays do.' },
  { id: 'dequeue', label: 'Dequeue', needs: [], growth: 'constant', theirGrowth: 'linear', cost: 'One step: take the value at front and move front on. Nothing shifts.' },
  { id: 'peek', label: 'Peek', needs: [], growth: 'constant', theirGrowth: 'constant', cost: 'One step: read the value at front.' },
]
const QUEUE_IDS = QUEUE_OPERATIONS.map((operation) => operation.id)

/** A trace of one queue command on a queue kept as an array and a front position. */
function queueTrace(waiting, id, value) {
  const line = id === 'enqueue' ? `queue.items.push(${value})` : 'console.log(queue.items[queue.front])'
  const code =
    id === 'enqueue'
      ? `const queue = { items: [${waiting.join(', ')}], front: 0 }\n${line}\nconsole.log(queue.items.slice(queue.front))\n`
      : `const queue = { items: [${waiting.join(', ')}], front: 0 }

if (queue.front === queue.items.length) {
  console.log('The queue is empty')
} else {
  ${line}${id === 'dequeue' ? '\n  queue.front++' : ''}
}
console.log(queue.items.slice(queue.front))
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const items = [...waiting]
  let front = 0
  const printed = []
  const step = (line_, operation, note, extra = {}) =>
    recorder.step({
      line: line_,
      operation,
      note,
      variables: { 'queue.front': front },
      queue: { name: 'queue', items: items.slice(front), ...extra.queue },
      array: { name: 'queue.items', items, discarded: items.map((unused, index) => index).filter((index) => index < front), pointers: front < items.length ? { front } : {}, ...extra.array },
      printed: [...printed],
    })
  step(1, 'declare', items.length ? `${plural(items.length, 'value')} waiting, front first: ${items.join(', ')}. front is 0.` : 'Nobody is waiting.')
  const empty = items.length === 0 && id !== 'enqueue'
  if (id !== 'enqueue') step(at('if (queue.front === queue.items.length)'), 'check', empty ? `The queue is empty, so there is nothing to ${id}.` : `The value at front is ${items[0]}.`)
  let refused = null
  if (empty) {
    printed.push('The queue is empty')
    refused = `The queue is empty, so there is nothing to ${id}.`
    step(at("console.log('The queue is empty')"), 'refuse', 'Say so, and change nothing.')
  } else if (id === 'enqueue') {
    items.push(value)
    step(at(line), 'enqueue', `${value} joins at the back, position ${items.length - 1}. One step.`, { queue: { changed: [items.length - 1] }, array: { changed: [items.length - 1] } })
  } else {
    printed.push(String(items[0]))
    step(at(line), id, `Print ${items[0]}, the value that has waited longest.`, { queue: { active: [0] }, array: { active: [0] } })
    if (id === 'dequeue') {
      const taken = items[front]
      front += 1
      step(at('queue.front++'), 'dequeue', `Move front on to ${front}: ${taken} has left. Nothing shifts. One step.`, { queue: { removed: { value: taken, name: 'dequeued' } } })
    }
  }
  const left = items.slice(front)
  printed.push(formatValue(left))
  step(at('console.log(queue.items.slice(queue.front))'), 'print', `Print the values still waiting: ${formatValue(left)}.`)
  return { trace: recorder.finish({ answer: left, text: `Waiting now, front first: ${left.length ? left.join(', ') : 'nobody'}.` }), state: left, refused }
}

export const queueLab = {
  id: 'queue-lab',
  title: 'The queue lab',
  noun: 'queue',
  ours: 'Front position',
  theirs: 'Array shift',
  views: ['queue', 'array', 'variables'],
  space: 'One place in the array for each value waiting, plus the places left behind at the front.',
  defaults: Object.freeze({ start: [4, 7, 2], operations: QUEUE_IDS, operation: 'dequeue' }),
  problem(settings) {
    return commonProblem(settings, this.defaults, QUEUE_IDS, numbersProblem)
  },
  startField: numbersStart('queue'),
  argumentFields: { value: VALUE },
  offered: (ids) => QUEUE_OPERATIONS.filter((operation) => ids.includes(operation.id)),
  initial: (settings) => [...settings.start],
  contents: (items) => (items.length ? `${formatValue(items)}, front first` : 'empty'),
  picture: (items) => ({ view: 'queue', props: { queue: snapshotOf('queue', { name: 'queue', items }) } }),
  size: (items) => items.length,
  run(items, id, args) {
    const operation = QUEUE_OPERATIONS.find((candidate) => candidate.id === id)
    const label = id === 'enqueue' ? `Enqueue ${args.value}` : operation.label
    if (id === 'enqueue' && items.length >= LAB_LIMIT) return { trace: null, state: items, entry: { ...limitEntry(label, items.length, 'queue'), growth: operation.growth, theirGrowth: operation.theirGrowth } }
    const { trace, state, refused } = queueTrace(items, id, args.value)
    // The same job with JavaScript's shift: taking the first value moves every other one along.
    const theirs = id === 'enqueue' ? arrayWork('push', items, { value: args.value }) : id === 'dequeue' ? arrayWork('delete', items, { index: 0 }) : arrayWork('get', items, { index: 0 })
    return {
      trace,
      state,
      entry: {
        label,
        size: items.length,
        ours: { steps: refused ? 0 : 1, words: refused ? 'refused' : '1 step' },
        theirs: { steps: theirs.outcome.error ? 0 : theirs.steps, words: theirs.words },
        growth: operation.growth,
        theirGrowth: operation.theirGrowth,
        refused,
      },
    }
  },
}

// ------------------------------------------------------------ hash table

const HASH_OPERATIONS = [
  { id: 'set', label: 'Set a key', needs: ['key', 'value'], growth: 'linear', theirGrowth: 'linear', cost: 'Hash the key, then look only in its bucket. Usually one or two looks; all of them if every key collides.' },
  { id: 'get', label: 'Get a key', needs: ['key'], growth: 'linear', theirGrowth: 'linear', cost: 'Hash the key, then look only in its bucket.' },
  { id: 'remove', label: 'Remove a key', needs: ['key'], growth: 'linear', theirGrowth: 'linear', cost: 'Hash the key, find it in its bucket, and take it out.' },
]
const HASH_IDS = HASH_OPERATIONS.map((operation) => operation.id)
const WORD = /^[a-z]{1,6}$/

/** The same jobs on an array of { key, value } pairs, searched from the start: real code, counted. */
export function pairsWork(pairs, id, key, value) {
  const list = pairs.map((pair) => ({ ...pair }))
  let looked = 0
  let moved = 0
  let position = -1
  for (let i = 0; i < list.length; i++) {
    looked += 1
    if (list[i].key === key) {
      position = i
      break
    }
  }
  if (id === 'set') {
    if (position === -1) list.push({ key, value })
    else list[position].value = value
    looked += 1
  } else if (id === 'remove' && position !== -1) {
    for (let i = position; i < list.length - 1; i++) {
      list[i] = list[i + 1]
      moved += 1
    }
    list.pop()
  }
  return { pairs: list, steps: looked + moved, words: stepWords(moved, looked) }
}

const keysProblem = (start) =>
  !Array.isArray(start) || start.length > LAB_LIMIT || !start.every((key) => typeof key === 'string' && WORD.test(key)) ? `"start" must be up to ${LAB_LIMIT} keys of 1 to 6 lower-case letters` : null

export const hashLab = {
  id: 'hash-lab',
  title: 'The hash table lab',
  noun: 'table',
  ours: 'Hash table',
  theirs: 'Array of pairs',
  views: ['table'],
  space: 'One place for each bucket, and one entry for each key.',
  defaults: Object.freeze({ start: ['cat', 'dog', 'ant'], method: 'chaining', hashing: 'letters', size: 7, operations: HASH_IDS, operation: 'get' }),
  problem(settings) {
    return commonProblem(settings, this.defaults, HASH_IDS, keysProblem, (merged) => {
      if (!METHODS.some((method) => method.value === merged.method)) return `"method" must be ${METHODS.map((method) => method.value).join(' or ')}`
      if (!HASH_FUNCTIONS.some((candidate) => candidate.id === merged.hashing)) return `"hashing" must be one of ${HASH_FUNCTIONS.map((candidate) => candidate.id).join(', ')}`
      if (!isWhole(merged.size, 1, 11)) return '"size" must be a whole number from 1 to 11'
      if (merged.method === 'probing' && new Set(merged.start).size > merged.size) return '"start" has more keys than a probing table of this size can hold'
      return null
    })
  },
  startField: {
    label: 'Your keys',
    hint: `Up to ${LAB_LIMIT} keys of 1 to 6 lower-case letters, separated by spaces. Each gets the value of its place in the list: 1, 2, 3 and so on.`,
    parse(text) {
      const words = text.split(/[\s,]+/).filter(Boolean)
      if (words.length > LAB_LIMIT) return { error: `Use at most ${LAB_LIMIT} keys, so that every step stays easy to follow.` }
      if (!words.every((word) => WORD.test(word))) return { error: 'Use keys of 1 to 6 lower-case letters, separated by spaces.' }
      return { value: words }
    },
    format: (value) => value.join(' '),
  },
  argumentFields: { key: KEY, value: VALUE },
  settingsFields: [
    { name: 'method', label: 'When two keys share a bucket', kind: 'choice', options: METHODS },
    { name: 'hashing', label: 'The hash function', kind: 'choice', options: HASH_FUNCTIONS.map(({ id, label }) => ({ value: id, label })) },
    { name: 'size', label: 'Number of buckets', kind: 'choice', options: Array.from({ length: 11 }, (unused, index) => ({ value: index + 1, label: String(index + 1) })) },
  ],
  offered: (ids) => HASH_OPERATIONS.filter((operation) => ids.includes(operation.id)),
  initial(settings) {
    let table = emptyTable(settings.method, settings.size)
    const at = lineFinder(tableCode({ ...settings, commands: [{ command: 'set', args: ['a', 0] }] }))
    settings.start.forEach((key, index) => {
      table = runCommand(table, settings.hashing, { command: 'set', args: [key, index + 1] }, at).table
    })
    return table
  },
  contents: (table) => {
    const entries = entriesOf(table)
    return entries.length ? entries.map(({ key, value }) => `${key}: ${value}`).join(', ') : 'empty'
  },
  size: (table) => entriesOf(table).length,
  picture: (table) => ({ view: 'table', props: { tables: snapshotOf('tables', [tableSnapshot(table, table.method === 'probing' ? 'slots' : 'buckets')]) } }),
  run(table, id, args, settings) {
    const operation = HASH_OPERATIONS.find((candidate) => candidate.id === id)
    const label = describeArgs(operation, args)
    const entries = entriesOf(table)
    const adds = id === 'set' && !entries.some((entry) => entry.key === args.key)
    if (adds && entries.length >= LAB_LIMIT) return { trace: null, state: table, entry: { ...limitEntry(label, entries.length, 'table'), growth: operation.growth, theirGrowth: operation.theirGrowth } }
    const command = { command: id, args: id === 'set' ? [args.key, args.value] : [args.key] }
    const code = tableCode({ method: table.method, hashing: settings.hashing, size: table.size, commands: [command], before: entries })
    const at = lineFinder(code)
    const recorder = createRecorder({ code })
    const name = table.method === 'probing' ? 'slots' : 'buckets'
    recorder.step({ line: 1, operation: 'declare', note: `The table as you left it: ${plural(entries.length, 'key')} in ${plural(table.size, 'bucket')}.`, table: tableSnapshot(table, name) })
    const start = firstCommandLine({ method: table.method, size: table.size, before: entries })
    const outcome = runCommand(table, settings.hashing, command, at, ({ line, operation: op, note, drawing, printed }) => recorder.step({ line, operation: op, note, table: tableSnapshot(drawing.table, name, drawing), printed }), start)
    const refused = outcome.outcome === 'full' ? 'Every place is taken, so the key cannot be added.' : null
    const theirs = pairsWork(entries, id, args.key, args.value)
    const said = {
      added: `${args.key} was added`,
      updated: `${args.key} was already there, and its value was changed`,
      found: `Found ${args.key}: ${outcome.printed[0]}`,
      missing: `${args.key} is not in the table`,
      removed: `${args.key} was removed`,
      absent: `${args.key} is not in the table, so nothing was removed`,
      full: 'The table is full',
    }[outcome.outcome]
    const trace = recorder.finish({ answer: outcome.printed, text: `${said}. One hash, then ${plural(outcome.counts.looked, 'look')}.` })
    return {
      trace,
      state: outcome.table,
      entry: {
        label,
        size: entries.length,
        ours: { steps: refused ? 0 : outcome.counts.hashed + outcome.counts.looked, words: refused ? 'refused' : `1 hash and ${plural(outcome.counts.looked, 'look')}` },
        theirs: { steps: theirs.steps, words: theirs.words },
        growth: operation.growth,
        theirGrowth: operation.theirGrowth,
        refused,
      },
    }
  },
}


// ------------------------------------------------------------ binary search tree

const BST_OPERATIONS = [
  { id: 'insert', label: 'Insert a value', needs: ['value'], growth: 'linear', theirGrowth: 'linear', cost: 'Follow one path down to an empty place: one look per level. A long thin tree makes the path as long as the tree.' },
  { id: 'remove', label: 'Remove a value', needs: ['value'], growth: 'linear', theirGrowth: 'linear', cost: 'Follow the path to the value, and for two children on down to the next bigger value. Nothing else moves.' },
  { id: 'search', label: 'Search for a value', needs: ['value'], growth: 'linear', theirGrowth: 'logarithmic', cost: 'One look per level on the path down.' },
]
const BST_IDS = BST_OPERATIONS.map((operation) => operation.id)

/** The values of a tree in pre-order. Inserting them in this order into an empty tree builds the very same tree. */
function preOrder(root) {
  const values = []
  const stack = root ? [root] : []
  while (stack.length) {
    const node = stack.pop()
    values.push(node.value)
    if (node.right) stack.push(node.right)
    if (node.left) stack.push(node.left)
  }
  return values
}

/**
 * The nodes looked at on the way down to a value, and, when `successor` is
 * set and the value's node has two children, on down to the next bigger
 * value, as removing it does.
 */
function pathLength(root, value, successor = false) {
  let looks = 0
  let node = root
  while (node) {
    looks += 1
    if (node.value === value) break
    node = value < node.value ? node.left : node.right
  }
  if (successor && node && node.left && node.right) {
    for (let next = node.right; next; next = next.left) looks += 1
  }
  return looks
}

/** The same job on a sorted array, run for real: binary search for the place, then shift to insert or remove. */
export function sortedArrayWork(values, id, value) {
  const items = [...values].sort((a, b) => a - b)
  let looks = 0
  let low = 0
  let high = items.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    looks += 1
    if (items[middle] < value) low = middle + 1
    else high = middle
  }
  const present = low < items.length && items[low] === value
  let moved = 0
  if (id === 'insert' && !present) {
    for (let i = items.length; i > low; i--) {
      items[i] = items[i - 1]
      moved += 1
    }
    items[low] = value
  } else if (id === 'remove' && present) {
    for (let i = low; i < items.length - 1; i++) {
      items[i] = items[i + 1]
      moved += 1
    }
    items.pop()
  }
  return { items, steps: looks + moved, words: stepWords(moved, looks) }
}

export const bstLab = {
  id: 'bst-lab',
  title: 'The tree builder',
  noun: 'tree',
  ours: 'Binary search tree',
  theirs: 'Sorted array',
  views: ['bintree', 'variables'],
  space: 'One new node at most, and a variable to walk with.',
  defaults: Object.freeze({ start: [8, 3, 10, 1, 6, 14], operations: BST_IDS, operation: 'insert' }),
  problem(settings) {
    return commonProblem(settings, this.defaults, BST_IDS, numbersProblem)
  },
  startField: {
    label: 'Your tree, built from these values in order',
    hint: `Up to ${LAB_LIMIT} whole numbers from 0 to 99, separated by commas, inserted in this order. Try them sorted to see a long thin tree.`,
    parse: (text) => parseField(numbersField('tree'), text),
    format: (value) => value.join(', '),
  },
  argumentFields: { value: VALUE },
  // Ready-made starts: the same seven values make a bushy tree or a long thin line.
  presets: [
    { label: 'A bushy tree', start: [4, 2, 6, 1, 3, 5, 7] },
    { label: 'Sorted values: a long thin line', start: [1, 2, 3, 4, 5, 6, 7] },
    { label: 'A mixed order', start: [5, 2, 7, 1, 4, 6, 3] },
  ],
  offered: (ids) => BST_OPERATIONS.filter((operation) => ids.includes(operation.id)),
  // The tree is kept as its values in pre-order, which rebuild exactly this tree.
  initial: (settings) => preOrder(buildBST(settings.start).root),
  contents: (values) => {
    const { root } = buildBST(values)
    return values.length ? `${inOrder(root).join(' ')} in order, height ${heightOf(root)}` : 'empty'
  },
  size: (values) => values.length,
  picture(values) {
    const { root, picture } = pictureOfBST(values, 'your tree')
    return { view: 'bintree', props: { tree: snapshotOf('bintree', picture.snapshot(root, { pointers: { root } })) } }
  },
  run(values, id, args) {
    const operation = BST_OPERATIONS.find((candidate) => candidate.id === id)
    const value = args.value
    const label = `${operation.label}: ${value}`
    const { root } = buildBST(values)
    const present = values.includes(value)
    if (id === 'insert' && !present && values.length >= LAB_LIMIT) return { trace: null, state: values, entry: { ...limitEntry(label, values.length, 'tree'), growth: operation.growth, theirGrowth: operation.theirGrowth } }
    const definition = { insert: bstInsert, remove: bstDelete, search: bstSearch }[id]
    const trace = definition.trace(id === 'search' ? { values, target: value } : { values, value })
    let after = values
    if (id === 'insert' && !present) after = [...values, value]
    if (id === 'remove' && present) {
      // The tree as remove leaves it: rebuilt from the trace's last picture, read back in pre-order.
      const last = trace.steps.at(-1).bintree
      const byId = new Map(last.nodes.map((node) => [node.id, node]))
      const order = []
      const stack = last.root ? [last.root] : []
      while (stack.length) {
        const node = byId.get(stack.pop())
        order.push(node.value)
        if (node.right) stack.push(node.right)
        if (node.left) stack.push(node.left)
      }
      after = order
    }
    const looks = pathLength(root, value, id === 'remove')
    const ours = id === 'insert' && !present ? looks + 1 : looks
    const theirs = sortedArrayWork(values, id, value)
    const refused = id === 'remove' && !present ? `${value} is not in the tree, so there is nothing to remove.` : id === 'insert' && present ? `${value} is already in the tree; a binary search tree keeps each value once.` : null
    return {
      trace,
      state: after,
      entry: {
        label,
        size: values.length,
        ours: { steps: ours, words: `${plural(looks, 'node')} looked at${id === 'insert' && !present ? ', 1 link changed' : ''}` },
        theirs: { steps: theirs.steps, words: theirs.words },
        growth: operation.growth,
        theirGrowth: operation.theirGrowth,
        refused,
      },
    }
  },
}

// ------------------------------------------------------------ heap

const HEAP_OPERATIONS = [
  { id: 'insert', label: 'Insert', needs: ['value'], growth: 'logarithmic', theirGrowth: 'constant', cost: 'Add at the end, then swap it up past each parent it belongs above: at most one swap per level, about log₂ n.' },
  { id: 'extract', label: 'Take the smallest', needs: [], growth: 'logarithmic', theirGrowth: 'linear', cost: 'The smallest is on top. Move the last value up there and swap it down: at most one swap per level, about log₂ n.' },
  { id: 'peek', label: 'Read the smallest', needs: [], growth: 'constant', theirGrowth: 'linear', cost: 'The smallest is always at position 0: one step.' },
]
const HEAP_IDS = HEAP_OPERATIONS.map((operation) => operation.id)

/** The same jobs on an array in no order, run for real: add to the end, or look through every value for the smallest. */
export function unsortedArrayWork(values, id, value) {
  const items = [...values]
  if (id === 'insert') {
    items.push(value)
    return { items, steps: 1, words: '1 step' }
  }
  if (items.length === 0) return { items, steps: 0, words: 'nothing to do' }
  let smallest = 0
  let looks = 1
  for (let i = 1; i < items.length; i++) {
    looks += 1
    if (items[i] < items[smallest]) smallest = i
  }
  if (id === 'extract') {
    items[smallest] = items[items.length - 1]
    items.pop()
    return { items, steps: looks + 1, words: `${plural(looks, 'look')} and 1 move` }
  }
  return { items, steps: looks, words: plural(looks, 'look') }
}

export const heapLab = {
  id: 'heap-lab',
  title: 'The heap lab',
  noun: 'heap',
  ours: 'Heap',
  theirs: 'Array in no order',
  views: ['heap'],
  space: 'The array itself; sifting needs a position or two.',
  defaults: Object.freeze({ start: [2, 5, 3, 9, 7], operations: HEAP_IDS, operation: 'extract' }),
  problem(settings) {
    return commonProblem(settings, this.defaults, HEAP_IDS, numbersProblem)
  },
  startField: {
    label: 'Your heap, made from these values',
    hint: `Up to ${LAB_LIMIT} whole numbers from 0 to 99, separated by commas. They are put in heap order, smallest on top.`,
    parse: (text) => parseField(numbersField('heap'), text),
    format: (value) => value.join(', '),
  },
  argumentFields: { value: VALUE },
  offered: (ids) => HEAP_OPERATIONS.filter((operation) => ids.includes(operation.id)),
  // The values are inserted one at a time, as the heap lessons do.
  initial: (settings) => settings.start.reduce((built, value) => heapCommandTrace(built, 'min', 'insert', value).heap, []),
  contents: (heap) => (heap.length ? `${formatValue(heap)}, ${heap[0]} on top` : 'empty'),
  size: (heap) => heap.length,
  picture: (heap) => ({ view: 'heap', props: { heap: snapshotOf('heap', { name: 'your heap', kind: 'min', items: heap }) } }),
  run(heap, id, args) {
    const operation = HEAP_OPERATIONS.find((candidate) => candidate.id === id)
    const label = id === 'insert' ? `Insert ${args.value}` : operation.label
    if (id === 'insert' && heap.length >= LAB_LIMIT) return { trace: null, state: heap, entry: { ...limitEntry(label, heap.length, 'heap'), growth: operation.growth, theirGrowth: operation.theirGrowth } }
    const outcome = heapCommandTrace(heap, 'min', id, args.value)
    const empty = id !== 'insert' && heap.length === 0
    const theirs = unsortedArrayWork(heap, id, args.value)
    const work = outcome.counts.compared + outcome.counts.swapped
    return {
      trace: outcome.trace,
      state: outcome.heap,
      entry: {
        label,
        size: heap.length,
        ours: { steps: empty ? 0 : id === 'peek' ? 1 : 1 + work, words: empty ? 'refused' : id === 'peek' ? '1 step' : `1 step, ${plural(outcome.counts.compared, 'comparison')} and ${plural(outcome.counts.swapped, 'swap')}` },
        theirs: { steps: theirs.steps, words: theirs.words },
        growth: operation.growth,
        theirGrowth: operation.theirGrowth,
        refused: empty ? 'The heap is empty, so there is nothing to take or read.' : null,
      },
    }
  },
}

// ------------------------------------------------------------ graph

const GRAPH_START = graphField({ name: 'start', label: 'Your graph', directed: false, maxNodes: LAB_LIMIT, maxLinks: 12 })
const NODE = { kind: 'text', minLength: 1, maxLength: 1, characters: 'ABCDEFGH', label: 'Node', hint: 'A capital letter from A to H.' }
const OTHER = { ...NODE, label: 'Other node' }

const GRAPH_OPERATIONS = [
  { id: 'check', label: 'Are two nodes linked?', needs: ['node', 'other'], growth: 'linear', theirGrowth: 'constant', cost: 'Read the first node’s list until the other turns up. The table needs one look: row, then column.' },
  { id: 'neighbours', label: 'List a node’s neighbours', needs: ['node'], growth: 'linear', theirGrowth: 'linear', cost: 'Read the node’s list: as long as its links. The table reads the whole row, one place for every node.' },
  { id: 'add-link', label: 'Add a link', needs: ['node', 'other'], growth: 'constant', theirGrowth: 'constant', cost: 'Add each node to the other’s list. The table writes two places.' },
  { id: 'remove-link', label: 'Remove a link', needs: ['node', 'other'], growth: 'linear', theirGrowth: 'constant', cost: 'Find each node in the other’s list and take it out, shifting the rest. The table writes two places.' },
  { id: 'add-node', label: 'Add a node', needs: ['node'], growth: 'constant', theirGrowth: 'quadratic', cost: 'Give the new node an empty list. The table needs a new row and column: a new table, copying every place.' },
  { id: 'remove-node', label: 'Remove a node', needs: ['node'], growth: 'linear', theirGrowth: 'quadratic', cost: 'Take the node out of each neighbour’s list, then drop its own. The table is copied without its row and column.' },
]
const GRAPH_IDS = GRAPH_OPERATIONS.map((operation) => operation.id)

const graphProblem = (start) => {
  if (typeof start !== 'object' || start === null || !Array.isArray(start.nodes) || !Array.isArray(start.links)) return '"start" must be a graph'
  return inputProblem([GRAPH_START], { start }) ? `"start" must be a graph with links both ways, up to ${LAB_LIMIT} nodes and 12 links, written as typing it would give it` : null
}

/** The same job on a table of 0s and 1s, a row and a column for each node, counted. */
export function tableWork(graph, id, args) {
  const n = graph.nodes.length
  if (id === 'check') return { steps: 1, words: '1 look' }
  if (id === 'neighbours') return { steps: n, words: `${countOf(n, 'place')} read, the whole row` }
  if (id === 'add-link' || id === 'remove-link') return { steps: 2, words: '2 places written' }
  if (id === 'add-node') return { steps: (n + 1) * (n + 1), words: `a new table of ${n + 1} × ${n + 1} = ${countOf((n + 1) * (n + 1), 'place')}, ${countOf(n * n, 'place')} of them copied` }
  return { steps: (n - 1) * (n - 1), words: `a new table of ${n - 1} × ${n - 1} = ${countOf((n - 1) * (n - 1), 'place')}, copied from the old` }
}

/** One operation on the lists, run for real as a trace. Returns { trace, graph, looks, moves }. */
export function graphLabTrace(graph, id, { node, other }) {
  const lists = new Map([...neighbours(graph)].map(([key, list]) => [key, list.map((entry) => entry.node)]))
  const helper = makeGraphCode({ directed: false, weighted: false })
  const codes = {
    check: `function linked(graph, a, b) {
  for (const next of graph.get(a)) {
    if (next === b) {
      return true
    }
  }
  return false
}

${buildLine(graph)}
console.log(linked(graph, '${node}', '${other}'))`,
    neighbours: `${buildLine(graph)}
for (const next of graph.get('${node}')) {
  console.log(next)
}`,
    'add-link': `function addLink(graph, a, b) {
  graph.get(a).push(b)
  graph.get(b).push(a)
}

${buildLine(graph)}
addLink(graph, '${node}', '${other}')
console.log('${node}: ' + graph.get('${node}').join(' '))
console.log('${other}: ' + graph.get('${other}').join(' '))`,
    'remove-link': `function removeLink(graph, a, b) {
  const listA = graph.get(a)
  listA.splice(listA.indexOf(b), 1)
  const listB = graph.get(b)
  listB.splice(listB.indexOf(a), 1)
}

${buildLine(graph)}
removeLink(graph, '${node}', '${other}')
console.log('${node}: ' + graph.get('${node}').join(' '))
console.log('${other}: ' + graph.get('${other}').join(' '))`,
    'add-node': `${buildLine(graph)}
graph.set('${node}', [])
console.log(graph.size + ' nodes')`,
    'remove-node': `function removeNode(graph, x) {
  for (const next of graph.get(x)) {
    const list = graph.get(next)
    list.splice(list.indexOf(x), 1)
  }
  graph.delete(x)
}

${buildLine(graph)}
removeNode(graph, '${node}')
console.log(graph.size + ' nodes')`,
  }
  const code = `${codes[id]}

${helper}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  let nodes = [...graph.nodes]
  let links = graph.links.map((link) => [...link])
  const printed = []
  let looks = 0
  let moves = 0
  const step = (line, operation, note, { active = [], link = null, changed = {} } = {}) => {
    const current = { directed: false, nodes, links }
    const picture = graphPicture(current, 'your graph')
    recorder.step({
      line,
      operation,
      note,
      graph: picture({ active, linkStates: { active: link === null ? [] : [link] } }),
      maps: [listsPicture(new Map([...lists].map(([key, list]) => [key, list.map((entry) => ({ node: entry, weight: null }))])), 'graph', changed)],
      printed: [...printed],
    })
  }
  const linkIndex = (a, b) => links.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a))

  step(at('const graph = makeGraph('), 'build', `Your graph, as a list of neighbours for each node: ${countOf(nodes.length, 'node')}, ${countOf(links.length, 'link')}.`)
  if (id === 'check') {
    let found = false
    for (const next of lists.get(node)) {
      looks += 1
      if (next === other) {
        found = true
        step(at('return true'), 'found', `Look ${looks} in ${node}'s list: ${next}. Found: ${node} and ${other} are linked.`, { active: [node, other], link: linkIndex(node, other), changed: { [node]: 'found' } })
        break
      }
      step(at('if (next === b)'), 'look', `Look ${looks} in ${node}'s list: ${next}, not ${other}.`, { active: [node], changed: { [node]: 'active' } })
    }
    if (!found) step(at('return false'), 'not found', `${node}'s list is read to the end${looks ? '' : ' (it is empty)'} and ${other} is not in it: not linked.`, { active: [node], changed: { [node]: 'active' } })
    printed.push(String(found))
    step(at('console.log(linked('), 'print', `Print ${found}.`, { active: [node, other] })
  } else if (id === 'neighbours') {
    for (const next of lists.get(node)) {
      looks += 1
      printed.push(next)
      step(at('console.log(next)'), 'read', `${node}'s list, entry ${looks}: ${next}.`, { active: [node, next], link: linkIndex(node, next), changed: { [node]: 'active' } })
    }
    if (looks === 0) step(at("for (const next of graph.get("), 'empty', `${node}'s list is empty: ${node} has no neighbours.`, { active: [node], changed: { [node]: 'active' } })
  } else if (id === 'add-link') {
    lists.get(node).push(other)
    links = [...links, [node, other]]
    moves += 1
    step(at('graph.get(a).push(b)'), 'add', `Add ${other} to the end of ${node}'s list.`, { active: [node, other], link: links.length - 1, changed: { [node]: 'changed' } })
    lists.get(other).push(node)
    moves += 1
    step(at('graph.get(b).push(a)'), 'add', `Add ${node} to the end of ${other}'s list. The link goes both ways.`, { active: [node, other], link: links.length - 1, changed: { [other]: 'changed' } })
    printed.push(`${node}: ${lists.get(node).join(' ')}`, `${other}: ${lists.get(other).join(' ')}`)
    step(at(`console.log('${other}: '`), 'print', `Print the two lists that changed.`, { active: [node, other] })
  } else if (id === 'remove-link') {
    for (const [a, b] of [
      [node, other],
      [other, node],
    ]) {
      const list = lists.get(a)
      const place = list.indexOf(b)
      looks += place + 1
      moves += list.length - place - 1
      list.splice(place, 1)
      if (a === node) links = links.filter((unused, index) => index !== linkIndex(node, other))
      step(at(a === node ? 'listA.splice(listA.indexOf(b), 1)' : 'listB.splice(listB.indexOf(a), 1)'), 'remove', `Find ${b} in ${a}'s list (${countOf(place + 1, 'look')}) and take it out; ${countOf(list.length - place, 'entry', 'entries')} after it shift down.`, { active: [a, b], changed: { [a]: 'changed' } })
    }
    printed.push(`${node}: ${lists.get(node).join(' ')}`, `${other}: ${lists.get(other).join(' ')}`)
    step(at(`console.log('${other}: '`), 'print', 'Print the two lists that changed.', { active: [node, other] })
  } else if (id === 'add-node') {
    lists.set(node, [])
    nodes = [...nodes, node].sort()
    moves += 1
    step(at(`graph.set('${node}', [])`), 'add', `Give ${node} an empty list of its own. No other list changes.`, { active: [node], changed: { [node]: 'changed' } })
    printed.push(`${lists.size} nodes`)
    step(at("console.log(graph.size + ' nodes')"), 'print', `Print the number of nodes: ${lists.size}.`)
  } else {
    for (const next of [...lists.get(node)]) {
      const list = lists.get(next)
      const place = list.indexOf(node)
      looks += place + 1
      moves += list.length - place - 1
      list.splice(place, 1)
      links = links.filter(([a, b]) => !((a === node && b === next) || (a === next && b === node)))
      step(at('list.splice(list.indexOf(x), 1)'), 'remove', `${node} is a neighbour of ${next}: find it in ${next}'s list (${countOf(place + 1, 'look')}) and take it out.`, { active: [node, next], changed: { [next]: 'changed' } })
    }
    lists.delete(node)
    nodes = nodes.filter((id) => id !== node)
    moves += 1
    step(at('graph.delete(x)'), 'remove', `No list mentions ${node} now: drop ${node}'s own list.`)
    printed.push(`${lists.size} nodes`)
    step(at("console.log(graph.size + ' nodes')"), 'print', `Print the number of nodes: ${lists.size}.`)
  }
  const after = makeValue(false, links, nodes)
  return { trace: recorder.finish({ answer: [...printed], text: `${printed.join('; ') || 'Done'}.` }), graph: after, looks, moves }
}

export const graphLab = {
  id: 'graph-lab',
  title: 'The graph lab',
  noun: 'graph',
  itemWord: 'node',
  ours: 'Lists of neighbours',
  theirs: 'A table of 0s and 1s',
  views: ['graph', 'map'],
  space: 'The lists hold each link twice; the table always has n × n places.',
  defaults: Object.freeze({ start: makeValue(false, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']]), operations: GRAPH_IDS, operation: 'check' }),
  presets: [
    { label: 'Friends', start: makeValue(false, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']]) },
    { label: 'Few links', start: makeValue(false, [['A', 'B'], ['C', 'D']], ['E', 'F']) },
    { label: 'Everyone linked', start: makeValue(false, [['A', 'B'], ['A', 'C'], ['A', 'D'], ['A', 'E'], ['B', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'D'], ['C', 'E'], ['D', 'E']]) },
  ],
  problem(settings) {
    return commonProblem(settings, this.defaults, GRAPH_IDS, graphProblem)
  },
  startField: {
    label: GRAPH_START.label,
    hint: GRAPH_START.hint,
    parse: (text) => parseField(GRAPH_START, text),
    format: (value) => formatField(GRAPH_START, value),
  },
  argumentFields: { node: NODE, other: OTHER },
  offered: (ids) => GRAPH_OPERATIONS.filter((operation) => ids.includes(operation.id)),
  initial: (settings) => settings.start,
  contents: (graph) => formatField(GRAPH_START, graph) || 'empty',
  size: (graph) => graph.nodes.length,
  picture: (graph) => ({ view: 'graph', props: { graph: snapshotOf('graph', graphPicture(graph, 'your graph')()) } }),
  run(graph, id, args) {
    const operation = GRAPH_OPERATIONS.find((candidate) => candidate.id === id)
    const { node, other } = args
    const label = { check: `Are ${node} and ${other} linked?`, neighbours: `${node}'s neighbours`, 'add-link': `Add the link ${node}-${other}`, 'remove-link': `Remove the link ${node}-${other}`, 'add-node': `Add ${node}`, 'remove-node': `Remove ${node}` }[id]
    const has = (x) => graph.nodes.includes(x)
    const linked = graph.links.some(([a, b]) => (a === node && b === other) || (a === other && b === node))
    const refused =
      id === 'add-node'
        ? has(node)
          ? `${node} is in your graph already.`
          : graph.nodes.length >= LAB_LIMIT
            ? `The lab's graph holds at most ${LAB_LIMIT} nodes, so that every step stays easy to follow. Take one out first.`
            : null
        : !has(node)
          ? `${node} is not in your graph.`
          : operation.needs.includes('other') && !has(other)
            ? `${other} is not in your graph.`
            : operation.needs.includes('other') && node === other && id !== 'check'
              ? 'A link must join two different nodes.'
              : id === 'add-link' && linked
                ? `${node} and ${other} are linked already.`
                : id === 'add-link' && graph.links.length >= 12
                  ? 'The lab’s graph holds at most 12 links, so that every step stays easy to follow. Take one out first.'
                  : id === 'remove-link' && !linked
                    ? `${node} and ${other} are not linked, so there is nothing to remove.`
                    : null
    if (refused) return { trace: null, state: graph, entry: { label, size: graph.nodes.length, ours: { steps: 0, words: 'refused' }, theirs: { steps: 0, words: 'refused' }, growth: operation.growth, theirGrowth: operation.theirGrowth, refused } }
    const outcome = graphLabTrace(graph, id, args)
    const theirs = tableWork(graph, id, args)
    const oursWords = { check: `${countOf(outcome.looks, 'look')} in ${node}'s list`, neighbours: `${countOf(outcome.looks, 'entry', 'entries')} read`, 'add-link': '2 entries added', 'remove-link': `${countOf(outcome.looks, 'look')} and ${countOf(outcome.moves, 'shift')}`, 'add-node': '1 new empty list', 'remove-node': `${countOf(outcome.looks, 'look')}, ${countOf(outcome.moves - 1, 'shift')} and 1 list dropped` }[id]
    return {
      trace: outcome.trace,
      state: outcome.graph,
      entry: { label, size: graph.nodes.length, ours: { steps: outcome.looks + outcome.moves, words: oursWords }, theirs: { steps: theirs.steps, words: theirs.words }, growth: operation.growth, theirGrowth: operation.theirGrowth, refused: null },
    }
  },
}

/** Every lab, by id. */
export const LABS = Object.freeze({ 'linked-list-lab': linkedListLab, 'stack-lab': stackLab, 'queue-lab': queueLab, 'hash-lab': hashLab, 'bst-lab': bstLab, 'heap-lab': heapLab, 'graph-lab': graphLab })
