// The things that can be done to a linked list, each written once as real code.
//
// Every operation is ordinary JavaScript working on real nodes, objects of
// the form { value, next } (and prev, in a doubly linked list). Three counters
// go up as it works:
//
//   visited  a node looked at: its value read, or its pointer followed
//   changed  a pointer written: a node's next or prev, or head or tail
//   made     a new node made
//
// Their sum is the operation's step count. Each operation also has the
// program it runs, so that the code on screen is the code that ran, and can
// describe its steps as it goes, which gives a trace for the visualizer shell.
// The linked list lab and the lesson visualizers are built on these.
import { lineFinder } from './codeLines'
import { createRecorder } from './trace'

const silent = () => {}
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`
const list = (values) => `[${values.join(', ')}]`

/** The values of a list, from its head node, as text: 4 -> 9 -> null. */
export const listText = (values) => `${values.map((value) => `${value} -> `).join('')}null`

/**
 * The operations on a singly linked list, in the order they are offered.
 * `needs` says which of index and value each takes; `growth` is its worst
 * case; `array` is the array operation that does the same job, for the lab's
 * comparison.
 */
export const LIST_OPERATIONS = Object.freeze([
  {
    id: 'insert-head',
    label: 'Insert at the head',
    needs: ['value'],
    growth: 'constant',
    cost: 'A new node and 2 pointers changed, however long the list is: nothing has to move.',
    array: { id: 'insert', args: () => ({ index: 0 }) },
  },
  {
    id: 'insert-tail',
    label: 'Insert at the tail',
    needs: ['value'],
    growth: 'linear',
    cost: 'Every node is visited to find the last one, then one pointer is changed. Keeping a tail pointer makes it one step.',
    array: { id: 'push', args: () => ({}) },
  },
  {
    id: 'insert-at',
    label: 'Insert at a position',
    needs: ['index', 'value'],
    growth: 'linear',
    cost: 'The nodes before the position are visited one by one, then 2 pointers are changed. Nothing moves.',
    array: { id: 'insert', args: ({ index }) => ({ index }) },
  },
  {
    id: 'delete-head',
    label: 'Delete the head',
    needs: [],
    growth: 'constant',
    cost: 'One pointer changed: head moves to the second node.',
    array: { id: 'delete', args: () => ({ index: 0 }) },
  },
  {
    id: 'delete-tail',
    label: 'Delete the tail',
    needs: [],
    growth: 'linear',
    cost: 'Every node is visited to find the one before the last, then one pointer is changed.',
    array: { id: 'pop', args: () => ({}) },
  },
  {
    id: 'delete-at',
    label: 'Delete at a position',
    needs: ['index'],
    growth: 'linear',
    cost: 'The nodes before the position are visited one by one, then one pointer is changed to go round the node.',
    array: { id: 'delete', args: ({ index }) => ({ index }) },
  },
  {
    id: 'find',
    label: 'Find a value',
    needs: ['value'],
    growth: 'linear',
    cost: 'One node visited at a time from the head, until the value turns up or the list ends.',
    array: { id: 'find', args: ({ value }) => ({ value }) },
  },
  {
    id: 'get',
    label: 'Read a position',
    needs: ['index'],
    growth: 'linear',
    cost: 'There is no jumping: every node before the position is visited on the way.',
    array: { id: 'get', args: ({ index }) => ({ index }) },
  },
])

export const LIST_OPERATION_IDS = Object.freeze(LIST_OPERATIONS.map((operation) => operation.id))

/** The operation with this id, or null. */
export function listOperationById(id) {
  return LIST_OPERATIONS.find((operation) => operation.id === id) ?? null
}

// ---------------------------------------------------------------- the code

/** The two helpers every list program ends with: building a list from an array, and printing one. */
export const MAKE_LIST = `function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}
`

export const PRINT_LIST = `function printList(head) {
  let text = ''
  for (let node = head; node !== null; node = node.next) {
    text = text + node.value + ' -> '
  }
  console.log(text + 'null')
}
`

const HELPERS = `\n// Helpers: build a list from an array, and print a list.\n${MAKE_LIST}\n${PRINT_LIST}`

const FUNCTIONS = {
  'insert-head': `function insertAtHead(head, value) {
  const node = { value: value, next: null }
  node.next = head
  return node
}
`,
  'insert-tail': `function insertAtTail(head, value) {
  const node = { value: value, next: null }
  if (head === null) {
    return node
  }
  let last = head
  while (last.next !== null) {
    last = last.next
  }
  last.next = node
  return head
}
`,
  'insert-at': `function insertAt(head, index, value) {
  const node = { value: value, next: null }
  if (index === 0) {
    node.next = head
    return node
  }
  let before = head
  for (let i = 1; i < index && before !== null; i++) {
    before = before.next
  }
  if (before === null) {
    console.log('There is no position ' + index)
    return head
  }
  node.next = before.next
  before.next = node
  return head
}
`,
  'delete-head': `function deleteHead(head) {
  if (head === null) {
    console.log('The list is empty')
    return null
  }
  return head.next
}
`,
  'delete-tail': `function deleteTail(head) {
  if (head === null) {
    console.log('The list is empty')
    return null
  }
  if (head.next === null) {
    return null
  }
  let before = head
  while (before.next.next !== null) {
    before = before.next
  }
  before.next = null
  return head
}
`,
  'delete-at': `function deleteAt(head, index) {
  if (head === null) {
    console.log('There is no position ' + index)
    return null
  }
  if (index === 0) {
    return head.next
  }
  let before = head
  for (let i = 1; i < index && before.next !== null; i++) {
    before = before.next
  }
  if (before.next === null) {
    console.log('There is no position ' + index)
    return head
  }
  before.next = before.next.next
  return head
}
`,
  find: `function find(head, target) {
  let position = 0
  for (let node = head; node !== null; node = node.next) {
    if (node.value === target) {
      return position
    }
    position++
  }
  return -1
}
`,
  get: `function getAt(head, index) {
  let node = head
  for (let i = 0; i < index && node !== null; i++) {
    node = node.next
  }
  if (node === null) {
    return 'There is no position ' + index
  }
  return node.value
}
`,
}

const CALLS = {
  'insert-head': ({ value }) => `head = insertAtHead(head, ${value})\nprintList(head)`,
  'insert-tail': ({ value }) => `head = insertAtTail(head, ${value})\nprintList(head)`,
  'insert-at': ({ index, value }) => `head = insertAt(head, ${index}, ${value})\nprintList(head)`,
  'delete-head': () => 'head = deleteHead(head)\nprintList(head)',
  'delete-tail': () => 'head = deleteTail(head)\nprintList(head)',
  'delete-at': ({ index }) => `head = deleteAt(head, ${index})\nprintList(head)`,
  find: ({ value }) => `console.log(find(head, ${value}))`,
  get: ({ index }) => `console.log(getAt(head, ${index}))`,
}

/** The program an operation runs, with the list and the arguments written into it. */
export function listOperationCode(id, values, args = {}) {
  return `${FUNCTIONS[id]}\nlet head = makeList(${list(values)})\n${CALLS[id](args)}\n${HELPERS}`
}

// ------------------------------------------------------- drawing the nodes

/**
 * Keeps what is needed to draw a list while real nodes are being changed: an
 * id for every node, the order they are drawn in, and which are lifted below
 * the line (not linked in yet, or just taken out) or gone (no longer drawn).
 */
export class ListPicture {
  constructor({ name = 'the list', doubly = false } = {}) {
    this.name = name
    this.doubly = doubly
    this.ids = new Map()
    this.order = []
    this.lifted = new Set()
    this.gone = new Set()
  }

  /** Starts drawing a node, at the end or at a given place in the row. */
  add(node, { at = this.order.length, lifted = false } = {}) {
    if (!this.ids.has(node)) this.ids.set(node, `n${this.ids.size + 1}`)
    this.order.splice(at, 0, node)
    if (lifted) this.lifted.add(node)
    return node
  }

  /** Real nodes for every value, linked in order, drawn left to right. */
  build(values) {
    const nodes = values.map((value) => this.add({ value, next: null, ...(this.doubly ? { prev: null } : {}) }))
    nodes.forEach((node, index) => {
      node.next = nodes[index + 1] ?? null
      if (this.doubly) node.prev = nodes[index - 1] ?? null
    })
    return nodes[0] ?? null
  }

  lift(node) {
    this.lifted.add(node)
  }

  settle(node) {
    this.lifted.delete(node)
  }

  /** Stops drawing a node: nothing points at it any more, so JavaScript throws it away. */
  forget(node) {
    this.gone.add(node)
  }

  idOf(node) {
    return node ? (this.ids.get(node) ?? null) : null
  }

  /**
   * The snapshot for recorder.step. pointers is { name: node or null };
   * the states are lists of nodes; rewired is [{ node, side }].
   */
  snapshot({ pointers = {}, rewired = [], ...states } = {}) {
    const ids = (nodes) => (nodes ?? []).filter(Boolean).map((node) => this.idOf(node))
    const shown = this.order.filter((node) => !this.gone.has(node))
    return {
      name: this.name,
      doubly: this.doubly,
      nodes: shown.map((node) => ({ id: this.idOf(node), value: node.value, next: this.idOf(node.next), prev: this.doubly ? this.idOf(node.prev) : null })),
      lifted: ids([...this.lifted]),
      pointers: Object.fromEntries(Object.entries(pointers).map(([name, node]) => [name, node ? this.idOf(node) : null])),
      rewired: rewired.filter(({ node }) => node).map(({ node, side = 'next' }) => ({ from: this.idOf(node), side })),
      ...Object.fromEntries(Object.entries(states).map(([state, nodes]) => [state, ids(nodes)])),
    }
  }
}

/** The values of a list, read from its head node. */
export function valuesOf(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) values.push(node.value)
  return values
}

// ------------------------------------------------------- the operations

/*
 * Each takes (values, args, step) and returns { values, printed, counts:
 * { visited, changed, made }, error }. `step`, when given, is called with
 * a function that describes the step just taken.
 */
function setUp(id, values, args, record) {
  const code = listOperationCode(id, values, args)
  const at = lineFinder(code)
  const picture = new ListPicture()
  const head = picture.build(values)
  const counts = { visited: 0, changed: 0, made: 0 }
  const printed = []
  const call = at(CALLS[id](args).split('\n')[0])
  // `reading` names the variables being read; everything else describes the picture.
  const step = (line, operation, note, { variables = {}, reading = [], ...drawing } = {}) =>
    record(() => ({ line, operation, note, variables, active: reading, list: picture.snapshot(drawing), printed: [...printed] }))
  step(at('let head = makeList'), 'build', values.length === 0 ? 'makeList gives back null: the list is empty, so head points at null.' : `makeList builds ${plural(values.length, 'node')}, each pointing to the next, and gives back the first. head points at it.`, { pointers: { head } })
  return { code, at, picture, head, counts, printed, call, step }
}

/** The last step of an operation that changes the list: print it. */
function printStep(context, head, note) {
  const { at, printed, step, call } = context
  printed.push(listText(valuesOf(head)))
  step(at('printList(head)', call), 'print', note ?? `printList follows the pointers from head and prints ${printed.at(-1)}.`, { pointers: { head } })
}

const RUNNERS = {
  'insert-head'(values, { value }, record) {
    const context = setUp('insert-head', values, { value }, record)
    const { at, picture, counts, step, call } = context
    let head = context.head
    step(call, 'call', `Call insertAtHead to put ${value} in front of the head node.`, { pointers: { head }, variables: { value } })

    const node = picture.add({ value, next: null }, { at: 0, lifted: true })
    counts.made += 1
    step(at('const node ='), 'make node', `Make a new node holding ${value}. Its next pointer is null for now, and it is not in the list yet.`, { pointers: { head, node }, changed: [node], variables: { value } })

    node.next = head
    counts.changed += 1
    step(at('node.next = head'), 'rewire', head ? `Point the new node's next at the head node, ${head.value}. The rest of the list hangs off the new node now.` : 'The list is empty, so head is null: the new node\'s next stays null.', { pointers: { head, node }, rewired: [{ node }], changed: [node], variables: { value } })

    step(at('return node'), 'return', 'Give back the new node: it is the new head node.', { pointers: { head, node }, active: [], variables: { value } })
    head = node
    picture.settle(node)
    counts.changed += 1
    step(call, 'assign', `head now points at the new node. The list is one node longer, and no other node moved: ${plural(counts.changed, 'pointer')} changed in all.`, { pointers: { head }, changed: [node] })
    printStep(context, head)
    return { values: valuesOf(head), printed: context.printed, counts, error: null }
  },

  'insert-tail'(values, { value }, record) {
    const context = setUp('insert-tail', values, { value }, record)
    const { at, picture, counts, step, call } = context
    let head = context.head
    step(call, 'call', `Call insertAtTail to put ${value} after the last node.`, { pointers: { head }, variables: { value } })
    const node = picture.add({ value, next: null }, { lifted: true })
    counts.made += 1
    step(at('const node ='), 'make node', `Make a new node holding ${value}, pointing at null. It will be the new tail node.`, { pointers: { head, node }, changed: [node], variables: { value } })

    step(at('if (head === null)'), 'check', head === null ? 'head is null: the list is empty, so the new node is the whole list.' : 'head is not null, so there is a last node to find.', { pointers: { head, node }, variables: { value } })
    if (head === null) {
      step(at('return node'), 'return', 'Give back the new node as the head node.', { pointers: { head, node }, variables: { value } })
      head = node
      picture.settle(node)
      counts.changed += 1
      step(call, 'assign', 'head points at the new node, the only node in the list.', { pointers: { head }, changed: [node] })
      printStep(context, head)
      return { values: valuesOf(head), printed: context.printed, counts, error: null }
    }

    let last = head
    counts.visited += 1
    step(at('let last = head'), 'start', `Start at the head node, ${last.value}.`, { pointers: { head, last, node }, active: [last], variables: { value } })
    while (last.next !== null) {
      step(at('while (last.next'), 'check', `${last.value}'s next is not null, so it is not the last node.`, { pointers: { head, last, node }, active: [last], variables: { value } })
      last = last.next
      counts.visited += 1
      step(at('last = last.next'), 'follow', `Follow the pointer to the next node, ${last.value}. ${plural(counts.visited, 'node')} visited so far.`, { pointers: { head, last, node }, active: [last], variables: { value } })
    }
    step(at('while (last.next'), 'check', `${last.value}'s next is null: it is the last node.`, { pointers: { head, last, node }, active: [last], variables: { value } })
    last.next = node
    picture.settle(node)
    counts.changed += 1
    step(at('last.next = node'), 'rewire', `Point ${last.value}'s next at the new node. It is now the tail node.`, { pointers: { head, last, node }, rewired: [{ node: last }], changed: [node], variables: { value } })
    step(at('return head', at('last.next = node')), 'return', `Give back head, which has not changed. Finding the end took ${plural(counts.visited, 'visit')}.`, { pointers: { head } })
    printStep(context, head)
    return { values: valuesOf(head), printed: context.printed, counts, error: null }
  },

  'insert-at'(values, { index, value }, record) {
    const context = setUp('insert-at', values, { index, value }, record)
    const { at, picture, counts, step, call, printed } = context
    let head = context.head
    step(call, 'call', `Call insertAt to put ${value} at position ${index}.`, { pointers: { head }, variables: { index, value } })
    const node = picture.add({ value, next: null }, { at: Math.min(index, values.length), lifted: true })
    counts.made += 1
    step(at('const node ='), 'make node', `Make a new node holding ${value}. It is not linked in yet.`, { pointers: { head, node }, changed: [node], variables: { index, value } })
    step(at('if (index === 0)'), 'check', index === 0 ? 'The position is 0: the new node goes in front of the head node.' : `The position is ${index}, not 0: find the node just before it.`, { pointers: { head, node }, variables: { index, value } })

    if (index === 0) {
      node.next = head
      counts.changed += 1
      step(at('node.next = head'), 'rewire', head ? `Point the new node's next at the head node, ${head.value}.` : 'The list is empty: the new node\'s next stays null.', { pointers: { head, node }, rewired: [{ node }], changed: [node], variables: { index, value } })
      step(at('return node'), 'return', 'Give back the new node, the new head node.', { pointers: { head, node }, variables: { index, value } })
      head = node
      picture.settle(node)
      counts.changed += 1
      step(call, 'assign', 'head points at the new node.', { pointers: { head }, changed: [node] })
      printStep(context, head)
      return { values: valuesOf(head), printed, counts, error: null }
    }

    let before = head
    if (before) counts.visited += 1
    step(at('let before = head'), 'start', before ? `before starts at the head node, ${before.value}, position 0.` : 'before starts at head, which is null: the list is empty.', { pointers: { head, before, node }, active: [before], variables: { index, value } })
    let i = 1
    for (; i < index && before !== null; i++) {
      before = before.next
      if (before) counts.visited += 1
      step(at('before = before.next'), 'follow', before ? `Follow the pointer: before moves to ${before.value}, position ${i}.` : `Follow the pointer: it is null. The list ended before position ${i}.`, { pointers: { head, before, node }, active: [before], variables: { index, value, i } })
    }
    step(at('if (before === null)'), 'check', before === null ? `before is null, so position ${index} is past the end of the list.` : `before is the node at position ${index - 1}, ${before.value}: the new node goes right after it.`, { pointers: { head, before, node }, active: [before], variables: { index, value } })

    if (before === null) {
      picture.forget(node)
      printed.push(`There is no position ${index}`)
      step(at("console.log('There is no position"), 'refuse', `There is no position ${index}: the list has ${plural(values.length, 'node')}, so positions 0 to ${values.length} can take a new node. The new node is never linked in, so it is thrown away.`, { pointers: { head }, variables: { index, value } })
      printStep(context, head, `Nothing was changed. printList prints ${listText(values)}.`)
      return { values: valuesOf(head), printed, counts, error: `There is no position ${index}. A new node can go at positions 0 to ${values.length}.` }
    }

    node.next = before.next
    counts.changed += 1
    step(at('node.next = before.next'), 'rewire', before.next ? `First point the new node's next at ${before.next.value}, the node after before. Now nothing is lost when before is changed.` : 'before is the last node, so the new node\'s next stays null.', { pointers: { head, before, node }, rewired: [{ node }], changed: [node], variables: { index, value } })
    before.next = node
    picture.settle(node)
    counts.changed += 1
    step(at('before.next = node'), 'rewire', `Then point ${before.value}'s next at the new node. It is linked in, and no other node moved.`, { pointers: { head, before, node }, rewired: [{ node: before }], changed: [node], variables: { index, value } })
    step(at('return head', at('before.next = node')), 'return', `Give back head. ${plural(counts.visited, 'node')} visited and ${plural(counts.changed, 'pointer')} changed.`, { pointers: { head } })
    printStep(context, head)
    return { values: valuesOf(head), printed, counts, error: null }
  },

  'delete-head'(values, args, record) {
    const context = setUp('delete-head', values, {}, record)
    const { at, picture, counts, step, call, printed } = context
    let head = context.head
    step(call, 'call', 'Call deleteHead to take the first node off the list.', { pointers: { head } })
    step(at('if (head === null)'), 'check', head === null ? 'head is null: the list is empty, so there is nothing to delete.' : `head is not null: the head node holds ${head.value}.`, { pointers: { head }, active: [head] })
    if (head === null) {
      printed.push('The list is empty')
      step(at("console.log('The list is empty')"), 'refuse', 'Say so, and give back null: the list stays empty.', { pointers: { head } })
      printStep(context, head, 'printList prints null: there are still no nodes.')
      return { values: [], printed, counts, error: 'The list is empty, so there is no head node to delete.' }
    }
    const old = head
    counts.visited += 1
    step(at('return head.next'), 'return', head.next ? `Give back the second node, ${head.next.value}.` : 'Give back head.next, which is null: the list will be empty.', { pointers: { head }, active: [old] })
    head = old.next
    picture.lift(old)
    counts.changed += 1
    step(call, 'assign', `head now points at ${head ? head.value : 'null'}. Nothing points at the old head node any more, so JavaScript will throw it away.`, { pointers: { head }, removed: [old] })
    picture.forget(old)
    printStep(context, head)
    return { values: valuesOf(head), printed, counts, error: null }
  },

  'delete-tail'(values, args, record) {
    const context = setUp('delete-tail', values, {}, record)
    const { at, picture, counts, step, call, printed } = context
    let head = context.head
    step(call, 'call', 'Call deleteTail to take the last node off the list.', { pointers: { head } })
    step(at('if (head === null)'), 'check', head === null ? 'head is null: the list is empty, so there is nothing to delete.' : 'head is not null: there is at least one node.', { pointers: { head } })
    if (head === null) {
      printed.push('The list is empty')
      step(at("console.log('The list is empty')"), 'refuse', 'Say so, and give back null: the list stays empty.', { pointers: { head } })
      printStep(context, head, 'printList prints null: there are still no nodes.')
      return { values: [], printed, counts, error: 'The list is empty, so there is no tail node to delete.' }
    }
    counts.visited += 1
    step(at('if (head.next === null)'), 'check', head.next === null ? `${head.value} is the only node: deleting the tail empties the list.` : `${head.value} is not the only node.`, { pointers: { head }, active: [head] })
    if (head.next === null) {
      const old = head
      step(at('return null', at('if (head.next === null)')), 'return', 'Give back null.', { pointers: { head }, active: [old] })
      head = null
      picture.lift(old)
      counts.changed += 1
      step(call, 'assign', 'head is null: the list is empty, and the old node will be thrown away.', { pointers: { head }, removed: [old] })
      picture.forget(old)
      printStep(context, head)
      return { values: [], printed, counts, error: null }
    }
    let before = head
    step(at('let before = head'), 'start', `before starts at the head node, ${before.value}. The node to stop at is the one before the last.`, { pointers: { head, before }, active: [before] })
    while (before.next.next !== null) {
      counts.visited += 1
      step(at('while (before.next.next'), 'check', `The node after ${before.next.value} is not null, so ${before.next.value} is not the last node.`, { pointers: { head, before }, active: [before.next] })
      before = before.next
      step(at('before = before.next'), 'follow', `Follow the pointer: before moves to ${before.value}.`, { pointers: { head, before }, active: [before] })
    }
    const old = before.next
    counts.visited += 1
    step(at('while (before.next.next'), 'check', `The node after ${old.value} is null: ${old.value} is the last node, and before is just in front of it.`, { pointers: { head, before }, active: [old] })
    before.next = null
    picture.lift(old)
    counts.changed += 1
    step(at('before.next = null'), 'rewire', `Point ${before.value}'s next at null. ${before.value} is the new tail node, and nothing points at ${old.value} any more.`, { pointers: { head, before }, rewired: [{ node: before }], removed: [old] })
    picture.forget(old)
    step(at('return head', at('before.next = null')), 'return', `Give back head. ${plural(counts.visited, 'node')} visited to find the end.`, { pointers: { head } })
    printStep(context, head)
    return { values: valuesOf(head), printed, counts, error: null }
  },

  'delete-at'(values, { index }, record) {
    const context = setUp('delete-at', values, { index }, record)
    const { at, picture, counts, step, call, printed } = context
    let head = context.head
    step(call, 'call', `Call deleteAt to take out the node at position ${index}.`, { pointers: { head }, variables: { index } })
    step(at('if (head === null)'), 'check', head === null ? 'head is null: the list is empty.' : 'head is not null: the list has nodes.', { pointers: { head }, variables: { index } })
    if (head === null) {
      printed.push(`There is no position ${index}`)
      step(at("console.log('There is no position"), 'refuse', `An empty list has no positions at all, so there is no position ${index}.`, { pointers: { head }, variables: { index } })
      printStep(context, head, 'printList prints null: there are still no nodes.')
      return { values: [], printed, counts, error: `There is no position ${index}: the list is empty.` }
    }
    step(at('if (index === 0)'), 'check', index === 0 ? 'The position is 0: delete the head node.' : `The position is ${index}: find the node just before it.`, { pointers: { head }, variables: { index } })
    if (index === 0) {
      const old = head
      counts.visited += 1
      step(at('return head.next'), 'return', 'Give back the second node, which becomes the head node.', { pointers: { head }, active: [old], variables: { index } })
      head = old.next
      picture.lift(old)
      counts.changed += 1
      step(call, 'assign', `head points at ${head ? head.value : 'null'}. The old head node is no longer in the list.`, { pointers: { head }, removed: [old] })
      picture.forget(old)
      printStep(context, head)
      return { values: valuesOf(head), printed, counts, error: null }
    }
    let before = head
    counts.visited += 1
    step(at('let before = head'), 'start', `before starts at the head node, ${before.value}, position 0.`, { pointers: { head, before }, active: [before], variables: { index } })
    for (let i = 1; i < index && before.next !== null; i++) {
      before = before.next
      counts.visited += 1
      step(at('before = before.next'), 'follow', `Follow the pointer: before moves to ${before.value}, position ${i}.`, { pointers: { head, before }, active: [before], variables: { index, i } })
    }
    step(at('if (before.next === null)'), 'check', before.next === null ? `Nothing comes after ${before.value}, so there is no position ${index}.` : `The node after before is ${before.next.value}: that is the one to take out.`, { pointers: { head, before }, active: [before.next ?? before], variables: { index } })
    if (before.next === null) {
      printed.push(`There is no position ${index}`)
      step(at("console.log('There is no position", at('if (before.next === null)')), 'refuse', `The list has ${plural(values.length, 'node')}, at positions 0 to ${values.length - 1}. Nothing is changed.`, { pointers: { head }, variables: { index } })
      printStep(context, head, `Nothing was changed. printList prints ${listText(values)}.`)
      return { values: valuesOf(head), printed, counts, error: `There is no position ${index}. The positions run from 0 to ${values.length - 1}.` }
    }
    const old = before.next
    before.next = old.next
    picture.lift(old)
    counts.changed += 1
    step(at('before.next = before.next.next'), 'rewire', `Point ${before.value}'s next past ${old.value}, straight at ${old.next ? old.next.value : 'null'}. Nothing points at ${old.value} any more, and nothing else moved.`, { pointers: { head, before }, rewired: [{ node: before }], removed: [old], variables: { index } })
    picture.forget(old)
    step(at('return head', at('before.next = before.next.next')), 'return', `Give back head. ${plural(counts.visited, 'node')} visited and one pointer changed.`, { pointers: { head } })
    printStep(context, head)
    return { values: valuesOf(head), printed, counts, error: null }
  },

  find(values, { value }, record) {
    const context = setUp('find', values, { value }, record)
    const { at, counts, step, call, printed } = context
    const head = context.head
    step(call, 'call', `Call find to look for ${value}.`, { pointers: { head }, variables: { target: value } })
    let position = 0
    step(at('let position = 0'), 'declare', 'position counts the nodes passed, starting at 0.', { pointers: { head }, variables: { target: value, position } })
    let node = head
    const seen = []
    for (; node !== null; node = node.next) {
      counts.visited += 1
      step(at('for (let node = head'), 'visit', `node points at ${node.value}, position ${position}.`, { pointers: { head, node }, active: [node], done: [...seen], variables: { target: value, position } })
      const match = node.value === value
      step(at('if (node.value === target)'), 'compare', `Is ${node.value} equal to ${value}? ${match ? 'Yes.' : 'No.'}`, { pointers: { head, node }, [match ? 'found' : 'active']: [node], done: [...seen], variables: { target: value, position } })
      if (match) {
        printed.push(String(position))
        step(at('return position'), 'return', `Found ${value} at position ${position}, after ${plural(counts.visited, 'visit')}. Print ${position}.`, { pointers: { head, node }, found: [node], done: [...seen], variables: { target: value, position } })
        return { values, printed, counts, error: null, found: position }
      }
      seen.push(node)
      position++
    }
    step(at('for (let node = head'), 'check', node === head ? 'node is null straight away: the list is empty.' : 'node is null: the list has ended.', { pointers: { head, node: null }, done: [...seen], variables: { target: value, position } })
    printed.push('-1')
    step(at('return -1'), 'return', `${value} is not in the list. Every one of the ${plural(counts.visited, 'node')} was visited. Print -1.`, { pointers: { head }, done: [...seen], variables: { target: value } })
    return { values, printed, counts, error: null, found: -1 }
  },

  get(values, { index }, record) {
    const context = setUp('get', values, { index }, record)
    const { at, counts, step, call, printed } = context
    const head = context.head
    step(call, 'call', `Call getAt to read position ${index}. A linked list cannot jump there: it must walk.`, { pointers: { head }, variables: { index } })
    let node = head
    if (node) counts.visited += 1
    step(at('let node = head'), 'start', node ? `node starts at the head node, position 0.` : 'node starts at head, which is null: the list is empty.', { pointers: { head, node }, active: [node], variables: { index } })
    let i = 0
    for (; i < index && node !== null; i++) {
      node = node.next
      if (node) counts.visited += 1
      step(at('node = node.next'), 'follow', node ? `Follow the pointer to position ${i + 1}: ${node.value}.` : `Follow the pointer: it is null. The list has ended after ${plural(i + 1, 'node')}.`, { pointers: { head, node }, active: [node], variables: { index, i } })
    }
    step(at('if (node === null)'), 'check', node === null ? `node is null, so there is no position ${index}.` : `node is at position ${index}.`, { pointers: { head, node }, active: [node], variables: { index } })
    if (node === null) {
      printed.push(`There is no position ${index}`)
      step(at("return 'There is no position"), 'refuse', `Print that there is no position ${index}.`, { pointers: { head }, variables: { index } })
      return { values, printed, counts, error: `There is no position ${index}. The positions run from 0 to ${values.length - 1}.` }
    }
    printed.push(String(node.value))
    step(at('return node.value'), 'read', `Read the value: ${node.value}. Reaching position ${index} took ${plural(counts.visited, 'visit')}; an array would go straight there.`, { pointers: { head, node }, found: [node], variables: { index } })
    return { values, printed, counts, error: null }
  },
}

/**
 * Runs an operation for real on a list built from `values`. Returns { values,
 * printed, counts: { visited, changed, made }, steps, error }: the list's
 * values afterwards, what the program printed, what it did, and why it was
 * refused, if it was.
 */
export function runListOperation(id, values, args = {}, record = silent) {
  const outcome = RUNNERS[id](values, args, record)
  return { ...outcome, steps: outcome.counts.visited + outcome.counts.changed + outcome.counts.made }
}

/** What an operation did, in a few words: "1 node made, 2 pointers changed". */
export function workInWords({ visited, changed, made }) {
  const parts = [made ? plural(made, 'node') + ' made' : null, visited ? plural(visited, 'node') + ' visited' : null, changed ? plural(changed, 'pointer') + ' changed' : null].filter(Boolean)
  return parts.length ? parts.join(', ') : 'nothing done'
}

function resultText(id, args, outcome) {
  if (outcome.error) return `Refused, so the list is still ${outcome.values.length ? listText(outcome.values) : 'empty'}. ${outcome.error}`
  const work = workInWords(outcome.counts)
  if (id === 'find') return outcome.found === -1 ? `Not found: ${args.value} is not in the list, so the answer is -1. ${work[0].toUpperCase()}${work.slice(1)}.` : `Found ${args.value} at position ${outcome.found}: ${work}.`
  if (id === 'get') return `Position ${args.index} holds ${outcome.printed[0]}: ${work}.`
  return `The list is now ${listText(outcome.values)}: ${work}.`
}

/** Runs an operation for real and records every step, for the visualizer shell. */
export function listOperationTrace(id, values, args = {}) {
  const recorder = createRecorder({ code: listOperationCode(id, values, args) })
  const outcome = runListOperation(id, values, args, (describe) => recorder.step(describe()))
  return {
    ...recorder.finish({ answer: id === 'find' ? outcome.found : id === 'get' ? outcome.printed[0] : outcome.values, text: resultText(id, args, outcome) }),
    outcome,
  }
}
