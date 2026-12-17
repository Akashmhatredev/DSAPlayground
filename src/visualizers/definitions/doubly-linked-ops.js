// The operations on a doubly linked list, from the lesson on it. Every node
// points both ways, and the list keeps its head node and its tail node, so
// both ends can be changed in one step. Every pointer change is its own step.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { ListPicture, plural } from '../listOps'
import { createRecorder } from '../trace'

const VALUES = {
  name: 'values',
  label: 'The list to start from',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 6,
  hint: 'From 0 to 6 whole numbers from 0 to 99, separated by commas. Each one becomes a node.',
}

const OPERATIONS = [
  { value: 'insert-head', label: 'Insert at the head' },
  { value: 'insert-tail', label: 'Insert at the tail' },
  { value: 'delete-head', label: 'Delete the head' },
  { value: 'delete-tail', label: 'Delete the tail' },
  { value: 'delete-at', label: 'Delete at a position' },
]

const OPERATION = { name: 'operation', label: 'The operation', kind: 'choice', options: OPERATIONS, hint: 'Inserting uses the value; deleting at a position uses the position.' }
const INDEX = { name: 'index', label: 'Position', kind: 'number', min: 0, max: 7, hint: 'A whole number from 0 to 7, counted from 0 at the head node.' }
const VALUE = { name: 'value', label: 'Value', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

const FUNCTIONS = {
  'insert-head': `function insertAtHead(list, value) {
  const node = { value: value, prev: null, next: null }
  node.next = list.head
  if (list.head === null) {
    list.tail = node
  } else {
    list.head.prev = node
  }
  list.head = node
}
`,
  'insert-tail': `function insertAtTail(list, value) {
  const node = { value: value, prev: null, next: null }
  node.prev = list.tail
  if (list.tail === null) {
    list.head = node
  } else {
    list.tail.next = node
  }
  list.tail = node
}
`,
  'delete-head': `function deleteHead(list) {
  if (list.head === null) {
    console.log('The list is empty')
    return
  }
  list.head = list.head.next
  if (list.head === null) {
    list.tail = null
  } else {
    list.head.prev = null
  }
}
`,
  'delete-tail': `function deleteTail(list) {
  if (list.tail === null) {
    console.log('The list is empty')
    return
  }
  list.tail = list.tail.prev
  if (list.tail === null) {
    list.head = null
  } else {
    list.tail.next = null
  }
}
`,
  'delete-at': `function deleteAt(list, index) {
  let node = list.head
  for (let i = 0; i < index && node !== null; i++) {
    node = node.next
  }
  if (node === null) {
    console.log('There is no position ' + index)
    return
  }
  if (node.prev === null) {
    list.head = node.next
  } else {
    node.prev.next = node.next
  }
  if (node.next === null) {
    list.tail = node.prev
  } else {
    node.next.prev = node.prev
  }
}
`,
}

const CALLS = {
  'insert-head': ({ value }) => `insertAtHead(list, ${value})`,
  'insert-tail': ({ value }) => `insertAtTail(list, ${value})`,
  'delete-head': () => 'deleteHead(list)',
  'delete-tail': () => 'deleteTail(list)',
  'delete-at': ({ index }) => `deleteAt(list, ${index})`,
}

const HELPERS = `// Helpers: build a doubly linked list from an array, and print it both ways.
function makeList(values) {
  const list = { head: null, tail: null }
  for (const value of values) {
    const node = { value: value, prev: list.tail, next: null }
    if (list.tail === null) {
      list.head = node
    } else {
      list.tail.next = node
    }
    list.tail = node
  }
  return list
}

function printList(list) {
  const forward = []
  for (let node = list.head; node !== null; node = node.next) {
    forward.push(node.value)
  }
  const backward = []
  for (let node = list.tail; node !== null; node = node.prev) {
    backward.push(node.value)
  }
  console.log('head to tail: [' + forward.join(', ') + ']')
  console.log('tail to head: [' + backward.join(', ') + ']')
}
`

function trace({ values, operation, index, value }) {
  const call = CALLS[operation]({ index, value })
  const code = `${FUNCTIONS[operation]}\nconst list = makeList([${formatField(VALUES, values)}])\n${call}\nprintList(list)\n\n${HELPERS}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = new ListPicture({ doubly: true })
  const first = picture.build(values)
  const list = { head: first, tail: picture.order.at(-1) ?? null }
  const printed = []
  let changed = 0
  const step = (line, operation_, note, extra = {}) => {
    const { variables = {}, pointers = {}, ...drawing } = extra
    recorder.step({ line, operation: operation_, note, variables, list: picture.snapshot({ pointers: { head: list.head, tail: list.tail, ...pointers }, ...drawing }), printed: [...printed] })
  }
  const write = (target, side, node) => {
    target[side] = node
    changed += 1
  }

  step(at('const list = makeList'), 'build', values.length === 0 ? 'makeList gives back a list whose head and tail are both null: it is empty.' : `makeList builds ${plural(values.length, 'node')}, each pointing forward to the next and back to the one before. The list keeps its head node and its tail node.`)
  step(at(call, at('const list = makeList')), 'call', `Call ${call.split('(')[0]}.`, { variables: operation.startsWith('insert') ? { value } : operation === 'delete-at' ? { index } : {} })

  if (operation === 'insert-head' || operation === 'insert-tail') {
    const atHead = operation === 'insert-head'
    const end = atHead ? 'head' : 'tail'
    const node = picture.add({ value, prev: null, next: null }, { at: atHead ? 0 : picture.order.length, lifted: true })
    step(at('const node ='), 'make node', `Make a new node holding ${value}, pointing nowhere yet.`, { pointers: { node }, changed: [node], variables: { value } })
    const old = list[end]
    write(node, atHead ? 'next' : 'prev', old)
    step(at(atHead ? 'node.next = list.head' : 'node.prev = list.tail'), 'rewire', old ? `Point the new node's ${atHead ? 'next' : 'previous'} pointer at the ${end} node, ${old.value}.` : `The list is empty, so the new node's ${atHead ? 'next' : 'previous'} pointer stays null.`, { pointers: { node }, rewired: [{ node, side: atHead ? 'next' : 'prev' }], changed: [node], variables: { value } })
    step(at(`if (list.${end} === null)`), 'check', old ? `The list has a ${end} node, so it must point to the new node too.` : `The list is empty: the new node will be both the head node and the tail node.`, { pointers: { node }, variables: { value } })
    if (old === null) {
      list[atHead ? 'tail' : 'head'] = node
      changed += 1
      picture.settle(node)
      step(at(atHead ? 'list.tail = node' : 'list.head = node'), 'rewire', `The new node is the ${atHead ? 'tail' : 'head'} node too.`, { pointers: { node }, changed: [node], variables: { value } })
    } else {
      write(old, atHead ? 'prev' : 'next', node)
      picture.settle(node)
      step(at(atHead ? 'list.head.prev = node' : 'list.tail.next = node'), 'rewire', `Point ${old.value}'s ${atHead ? 'previous' : 'next'} pointer at the new node. Both pointers between them now agree.`, { pointers: { node }, rewired: [{ node: old, side: atHead ? 'prev' : 'next' }], changed: [node], variables: { value } })
    }
    list[end] = node
    changed += 1
    step(at(`list.${end} = node`, at(atHead ? 'if (list.head === null)' : 'if (list.tail === null)') + 4), 'rewire', `The new node is the ${end} node. ${plural(changed, 'pointer')} changed, and nothing was visited: the same work for any length.`, { changed: [node], variables: { value } })
  } else if (operation === 'delete-head' || operation === 'delete-tail') {
    const atHead = operation === 'delete-head'
    const end = atHead ? 'head' : 'tail'
    step(at(`if (list.${end} === null)`), 'check', list[end] ? `The ${end} node holds ${list[end].value}.` : 'The list is empty: there is nothing to delete.', { active: [list[end]] })
    if (list[end] === null) {
      printed.push('The list is empty')
      step(at("console.log('The list is empty')"), 'refuse', 'Say so, and stop. Nothing changes.')
    } else {
      const old = list[end]
      list[end] = atHead ? old.next : old.prev
      changed += 1
      picture.lift(old)
      step(at(atHead ? 'list.head = list.head.next' : 'list.tail = list.tail.prev'), 'rewire', list[end] ? `Move ${end} one node ${atHead ? 'along, using next' : 'back, using the previous pointer'}: ${end} is now ${list[end].value}.${atHead ? '' : ' No walk was needed to find it.'}` : `${end} moves to null: ${old.value} was the only node.`, { removed: [old] })
      const other = atHead ? 'tail' : 'head'
      step(at(`if (list.${end} === null)`, at(atHead ? 'list.head = list.head.next' : 'list.tail = list.tail.prev')), 'check', list[end] ? `The list is not empty, so the new ${end} node must stop pointing at ${old.value}.` : `The list is now empty, so ${other} must be null too.`, { removed: [old] })
      if (list[end] === null) {
        list[other] = null
        changed += 1
        step(at(`list.${other} = null`), 'rewire', `${other} is null too. The list is empty.`, { removed: [old] })
      } else {
        write(list[end], atHead ? 'prev' : 'next', null)
        step(at(atHead ? 'list.head.prev = null' : 'list.tail.next = null'), 'rewire', `Set ${list[end].value}'s ${atHead ? 'previous' : 'next'} pointer to null. Nothing points at ${old.value} now, so JavaScript throws it away. ${plural(changed, 'pointer')} changed.`, { rewired: [{ node: list[end], side: atHead ? 'prev' : 'next' }], removed: [old] })
      }
      picture.forget(old)
    }
  } else {
    let node = list.head
    let visited = node ? 1 : 0
    step(at('let node = list.head'), 'start', node ? `node starts at the head node, position 0.` : 'node starts at null: the list is empty.', { pointers: { node }, active: [node], variables: { index } })
    for (let i = 0; i < index && node !== null; i++) {
      node = node.next
      if (node) visited += 1
      step(at('node = node.next'), 'follow', node ? `Follow next to position ${i + 1}: ${node.value}.` : `Follow next: null. The list ended before position ${index}.`, { pointers: { node }, active: [node], variables: { index, i } })
    }
    step(at('if (node === null)'), 'check', node ? `node holds ${node.value}, at position ${index}: the one to take out. Its own pointers say who is on each side.` : `There is no position ${index}.`, { pointers: { node }, active: [node], variables: { index } })
    if (node === null) {
      printed.push(`There is no position ${index}`)
      step(at("console.log('There is no position"), 'refuse', 'Say so, and stop. Nothing changes.', { variables: { index } })
    } else {
      picture.lift(node)
      step(at('if (node.prev === null)'), 'check', node.prev ? `There is a node before it, ${node.prev.value}.` : 'There is no node before it: it is the head node.', { pointers: { node }, removed: [node], variables: { index } })
      if (node.prev === null) {
        list.head = node.next
        changed += 1
        step(at('list.head = node.next'), 'rewire', `head moves on to ${node.next ? node.next.value : 'null'}.`, { pointers: { node }, removed: [node], variables: { index } })
      } else {
        write(node.prev, 'next', node.next)
        step(at('node.prev.next = node.next'), 'rewire', `Point ${node.prev.value}'s next past it, at ${node.next ? node.next.value : 'null'}.`, { pointers: { node }, rewired: [{ node: node.prev, side: 'next' }], removed: [node], variables: { index } })
      }
      step(at('if (node.next === null)'), 'check', node.next ? `There is a node after it, ${node.next.value}.` : 'There is no node after it: it is the tail node.', { pointers: { node }, removed: [node], variables: { index } })
      if (node.next === null) {
        list.tail = node.prev
        changed += 1
        step(at('list.tail = node.prev'), 'rewire', `tail moves back to ${node.prev ? node.prev.value : 'null'}.`, { pointers: { node }, removed: [node], variables: { index } })
      } else {
        write(node.next, 'prev', node.prev)
        step(at('node.next.prev = node.prev'), 'rewire', `Point ${node.next.value}'s previous pointer back past it, at ${node.prev ? node.prev.value : 'null'}. ${visited} visited to find it, ${plural(changed, 'pointer')} changed.`, { pointers: { node }, rewired: [{ node: node.next, side: 'prev' }], removed: [node], variables: { index } })
      }
      picture.forget(node)
    }
  }

  const forward = []
  for (let node = list.head; node !== null; node = node.next) forward.push(node.value)
  const backward = []
  for (let node = list.tail; node !== null; node = node.prev) backward.push(node.value)
  printed.push(`head to tail: [${forward.join(', ')}]`, `tail to head: [${backward.join(', ')}]`)
  step(at('printList(list)'), 'print', `Print the list both ways: following next from the head node, then the previous pointers from the tail node. Both give the same order, turned round.`)

  return recorder.finish(
    { answer: forward, text: forward.length === 0 ? `The list is empty: head and tail are both null. ${plural(changed, 'pointer')} changed.` : `The list is now ${forward.join(', ')}, and back again ${backward.join(', ')}: ${plural(changed, 'pointer')} changed.` },
    { counted: `${plural(changed, 'pointer')} changed.` },
  )
}

export default {
  id: 'doubly-linked-ops',
  title: 'A doubly linked list: pointers both ways',
  views: ['list', 'variables'],
  inputs: [VALUES, OPERATION, INDEX, VALUE],
  presets: [
    { label: 'Delete the tail', input: { values: [4, 9, 2], operation: 'delete-tail', index: 0, value: 0 } },
    { label: 'Insert at the head', input: { values: [4, 9, 2], operation: 'insert-head', index: 0, value: 5 } },
    { label: 'Delete position 1', input: { values: [4, 9, 2], operation: 'delete-at', index: 1, value: 0 } },
    { label: 'Insert into an empty list', input: { values: [], operation: 'insert-tail', index: 0, value: 5 } },
    { label: 'Delete the only node', input: { values: [7], operation: 'delete-head', index: 0, value: 0 } },
  ],
  random: () => ({
    values: Array.from({ length: randomInteger(1, 6) }, () => randomInteger(0, 99)),
    operation: OPERATIONS[randomInteger(0, OPERATIONS.length - 1)].value,
    index: randomInteger(0, 4),
    value: randomInteger(0, 99),
  }),
  complexity: {
    time: 'Changing either end is a fixed number of pointer changes. Reaching a position in the middle still means visiting every node before it.',
    space: 'Each node holds a pointer each way instead of one, and an operation needs only a few variables.',
  },
  trace,
}
