// The trace: a recording of an algorithm running.
//
// A visualizer never animates anything it made up. It runs the real algorithm
// on the learner's input and records what happened as a list of steps. Each
// step is a complete snapshot, so the player can show any step in any order:
// stepping backwards is just showing an earlier snapshot.
//
// A TRACE is:
//
//   code      the text shown in the code panel
//   language  'javascript', or 'text' for steps written in plain words
//   steps     [STEP]
//   result    { answer, text, correct? }  what the run produced, in the
//             algorithm's own value and as a sentence. `correct` is set only
//             by a visualizer that checks the code against the truth.
//   memory?   { label, other: { label, cells } }  set by a visualizer that
//             uses the 'memory' view: what this run is called, and the extra
//             memory another way of doing the same job needed, step by step
//
// A STEP is:
//
//   line       the line of `code` that is running, or null
//   operation  a short name for what is happening: "compare", "assign"
//   note       one plain sentence explaining this step
//   scopes     [{ title, variables: [{ name, value, state }] }]
//              state is new, changed, active or idle
//   array      { name, cells: [{ index, value, state }], pointers: [{ name, index }],
//                capacity, moves: [{ from, to }], outside } or null
//              state is changed, active, compared, done, discarded or idle.
//              discarded is a cell that has been ruled out, such as the half
//              a search no longer needs to look at.
//              capacity is the number of places the storage has, at least the
//              number of cells: the rest are drawn as empty places.
//              moves are values that have just been copied from one place to
//              another, so that the view can show each shift.
//              outside is a position that does not exist, being asked for, or null.
//              window is { from, to, label } or null: a stretch of positions
//              marked with a bracket, such as a sliding window. to may be one
//              less than from for a window that holds nothing yet.
//              totals is { name, cells: [{ index, value, state }] } or null: a
//              row of running totals, one more than the cells, drawn on the
//              boundaries between them: totals[i] sits just before cell i.
//   grid       { name, rows: [[{ value, state }]], pointers: [{ name, row?, column? }] } or null
//   strings    [{ name, chars: [{ index, char, state }], status, pointers, window }]
//              status is new (just made), kept, or old (no longer used);
//              window as for the array
//   bars       { name, bars: [{ index, value, tag, state }], pointers: [{ name, index }],
//                range, boundary, held, helper, largest } or null
//              values drawn as bars, for putting things in order. state is
//              moved, compared, pivot, active, done, muted or idle. tag tells
//              equal values apart ('a', 'b'), so that a learner can see
//              whether they kept their order. range is [first, last] of the
//              part being worked on (the rest is muted), boundary a position
//              a dividing line is drawn before, held a value taken out of the
//              array { name, value, tag }, and helper a second row
//              { name, offset, cells: [{ index, value, tag, state, empty }] }
//              drawn under positions offset onwards. largest scales the bars.
//   counts     { comparisons, swaps, writes } so far, or null: the operations
//              the code has really performed up to and including this step
//   calls      [{ id, label, args: [{ name, value }], state, note }] or null:
//              the function calls that have started and not yet finished,
//              the first one made first. state is active (running now),
//              waiting (for a call it made) or returning (handing back its
//              value). note says what it is waiting for or returning.
//   tree       { nodes: [{ id, parent, label, choice, state, result, repeated }] } or null:
//              every call made so far, each under the call that made it.
//              A call's id is the same in calls and in tree, so the call
//              running now is the node marked active. state is active,
//              waiting, done (returned), dead (a dead end) or solution (a
//              complete answer). result is the returned value as text, choice
//              the choice that led to this call (backtracking), and repeated
//              marks a call with the same arguments as an earlier one.
//   board      { name, checkered, cells: [[{ mark, state }]] } or null: a board of
//              squares, for mazes and queens; checkered draws it as a
//              chessboard. mark is '', wall, start, exit or queen; state is
//              path, current, attacked, dead or idle.
//   list       { name, doubly, nodes: [{ id, value, next, prev, state, lifted }],
//                pointers: [{ name, node }], rewired: [{ from, side }] } or null:
//              a linked list. nodes are in the order they are drawn, left to
//              right, which is not always the order of the arrows (a list being
//              turned round keeps its nodes in place while the arrows flip).
//              next and prev are node ids or null. state is removed, found,
//              changed, active, done or idle; lifted nodes are drawn below the
//              line, not linked in yet or just taken out. pointers are named
//              variables holding a node, or null. rewired lists the arrows
//              (a node's next or prev) changed by this step.
//   stack      { name, cells: [{ index, value, state }], removed } or null: a
//              stack, cells[0] at the bottom. removed is { value, name } for
//              a value just taken off the top, or null.
//   queue      { name, ring, capacity, slots: [{ index, value, filled, state }],
//                pointers: [{ name, index }], removed } or null: a queue. In a
//              line (ring false) the slots are the items, front first. In a
//              ring the slots are the places of a fixed array, drawn in a circle,
//              filled or not, with pointers to the front and the back.
//   tables     [{ name, method, size, buckets: [{ index, state, entries: [{ key, value,
//                state, tombstone }] }], working, count }]: hash tables.
//              method is chaining or probing; working is { key, text, index }
//              or null, the hash of the key being worked out; count is the
//              number of keys stored.
//   maps       [{ name, kind, entries: [{ key, value, state }] }]: JavaScript
//              Maps (kind 'map') and Sets (kind 'set'), as rows.
//   bintree    { name, root, nodes: [{ id, value, left, right, slot, depth, state, note }],
//                pointers: [{ name, node }], visit, rewired: [{ from, side }] } or null:
//              a binary tree. slot is the column a node is drawn in (its place
//              in in-order, kept the same for the whole run so nothing slides
//              sideways); depth is worked out from root, and a node that root
//              cannot reach is drawn below the tree with depth null. note is a
//              short text under a node (its height, say); visit is the order
//              nodes have been visited in so far.
//   heap       { name, kind, size, cells: [{ index, value, state }], pointers } or null:
//              a heap kept in an array. The first size cells are the heap,
//              drawn as a tree as well as an array; the rest (heap sort's
//              sorted part) only in the array. kind is min or max.
//   trie       { name, nodes: [{ id, parent, char, end, state }], pointers, word } or null:
//              a prefix tree: each node one letter under its parent, end
//              marking the last letter of a stored word. word is the word in hand.
//   printed    every line printed so far
//
// A tracer is the algorithm itself, written normally, with a call to
// `recorder.step(...)` wherever something worth showing has happened.

/** The most steps a trace may hold. Inputs are limited so that real runs stay far below it. */
export const MAX_STEPS = 400

export class TraceTooLongError extends Error {
  constructor() {
    super(`The run was stopped after ${MAX_STEPS} steps.`)
    this.name = 'TraceTooLongError'
  }
}

const ARRAY_STATES = ['changed', 'active', 'compared', 'done', 'discarded']
const BAR_STATES = ['moved', 'compared', 'pivot', 'active', 'done']
export const CALL_STATES = Object.freeze(['active', 'waiting', 'returning'])
export const TREE_STATES = Object.freeze(['active', 'waiting', 'done', 'dead', 'solution'])
export const BOARD_MARKS = Object.freeze(['', 'wall', 'start', 'exit', 'queen'])
// In order of priority: a square that is both on the path and current is current.
export const BOARD_STATES = Object.freeze(['current', 'attacked', 'dead', 'path'])
// In order of priority, for the nodes of a linked list, the cells of a stack or
// a queue, and the entries of a hash table or a Map.
export const ITEM_STATES = Object.freeze(['removed', 'found', 'changed', 'active', 'compared', 'done'])
export const BUCKET_STATES = Object.freeze(['active', 'compared', 'found'])
// In order of priority, for the nodes and the links of a graph.
export const GRAPH_NODE_STATES = Object.freeze(['active', 'found', 'path', 'waiting', 'done'])
export const GRAPH_LINK_STATES = Object.freeze(['active', 'chosen', 'rejected', 'done'])

/**
 * A separate copy of plain data: numbers, text, lists and objects, however
 * deeply nested. Written by hand because the built-in structuredClone refuses
 * the wrapped objects that Vue hands to components, and a tracer must work
 * whoever calls it.
 */
export function copy(value) {
  if (Array.isArray(value)) return value.map(copy)
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, copy(inner)]))
  }
  return value
}

/** The variables of one scope as a list, each marked by comparing with the step before. */
function snapshotScope(title, variables, previous, active) {
  const before = new Map((previous?.variables ?? []).map((variable) => [variable.name, variable.value]))

  return {
    title,
    variables: Object.entries(variables).map(([name, value]) => {
      let state = 'idle'
      if (!before.has(name)) state = 'new'
      else if (!Object.is(before.get(name), value) && JSON.stringify(before.get(name)) !== JSON.stringify(value)) state = 'changed'
      else if (active.includes(name)) state = 'active'
      return { name, value: copy(value), state }
    }),
  }
}

/** A bracketed stretch of positions, [from, to] or { from, to, label }, or null. */
function snapshotWindow(window) {
  if (!window) return null
  const [from, to, label] = Array.isArray(window) ? window : [window.from, window.to, window.label]
  if (!Number.isInteger(from) || !Number.isInteger(to) || to < from - 1) return null
  return { from, to, label: label ?? 'window' }
}

/** Running totals drawn on the boundaries between cells: { name, items, active?, changed?, done? }. */
function snapshotTotals(totals) {
  if (!totals) return null
  const stateOf = (index) => ARRAY_STATES.find((state) => totals[state]?.includes(index)) ?? 'idle'
  return { name: totals.name, cells: totals.items.map((value, index) => ({ index, value: copy(value), state: stateOf(index) })) }
}

function snapshotArray(array) {
  if (!array) return null

  const stateOf = (index) => ARRAY_STATES.find((state) => array[state]?.includes(index)) ?? 'idle'
  const length = array.items.length
  return {
    name: array.name,
    cells: array.items.map((value, index) => ({ index, value: copy(value), state: stateOf(index) })),
    pointers: Object.entries(array.pointers ?? {})
      .filter(([, index]) => Number.isInteger(index))
      .map(([name, index]) => ({ name, index })),
    capacity: Number.isInteger(array.capacity) && array.capacity > length ? array.capacity : length,
    moves: (array.moves ?? []).map(({ from, to }) => ({ from, to })),
    outside: Number.isInteger(array.outside) && (array.outside < 0 || array.outside >= length) ? array.outside : null,
    window: snapshotWindow(array.window),
    totals: snapshotTotals(array.totals),
  }
}

/** A position in a grid as [row, column], so that lists of them can be checked. */
const at = (list, row, column) => (list ?? []).some(([r, c]) => r === row && c === column)

function snapshotGrid(grid) {
  if (!grid) return null

  const stateOf = (row, column) => ARRAY_STATES.find((state) => at(grid[state], row, column)) ?? 'idle'
  return {
    name: grid.name,
    // Names for the rows and the columns, such as the nodes of a graph, instead of their numbers.
    rowNames: grid.rowNames ? [...grid.rowNames] : null,
    columnNames: grid.columnNames ? [...grid.columnNames] : null,
    rows: grid.rows.map((row, r) => row.map((value, c) => ({ value: copy(value), state: stateOf(r, c) }))),
    pointers: Object.entries(grid.pointers ?? {})
      .filter(([, place]) => Number.isInteger(place?.row) || Number.isInteger(place?.column))
      .map(([name, place]) => ({ name, row: place.row ?? null, column: place.column ?? null })),
  }
}

const STRING_STATUSES = ['new', 'kept', 'old']

function snapshotStrings(strings) {
  return (strings ?? []).map((string) => {
    const text = String(string.text)
    const stateOf = (index) => ARRAY_STATES.find((state) => string[state]?.includes(index)) ?? 'idle'
    return {
      name: string.name,
      chars: [...text].map((char, index) => ({ index, char, state: stateOf(index) })),
      status: STRING_STATUSES.includes(string.status) ? string.status : 'kept',
      pointers: Object.entries(string.pointers ?? {})
        .filter(([, index]) => Number.isInteger(index))
        .map(([name, index]) => ({ name, index })),
      window: snapshotWindow(string.window),
    }
  })
}

/** A value drawn as a bar: a plain number, or { value, tag } when equal values are told apart. */
const barOf = (item) => (typeof item === 'object' && item !== null ? { value: item.value, tag: item.tag ?? '' } : { value: item, tag: '' })

function snapshotBars(bars) {
  if (!bars) return null

  const length = bars.items.length
  const range = Array.isArray(bars.range) ? [bars.range[0], bars.range[1]] : null
  const listed = (state, index) => (state === 'pivot' ? [bars.pivot].flat() : bars[state] ?? []).includes(index)
  const stateOf = (index) => {
    const state = BAR_STATES.find((candidate) => listed(candidate, index))
    if (state) return state
    return range && (index < range[0] || index > range[1]) ? 'muted' : 'idle'
  }
  const values = [...bars.items, ...(bars.helper?.items ?? []), bars.held?.value].map((item) => barOf(item).value).filter(Number.isFinite)

  return {
    name: bars.name,
    bars: bars.items.map((item, index) => ({ index, ...barOf(copy(item)), state: stateOf(index) })),
    pointers: Object.entries(bars.pointers ?? {})
      .filter(([, index]) => Number.isInteger(index) && index >= 0 && index <= length)
      .map(([name, index]) => ({ name, index })),
    range,
    boundary: Number.isInteger(bars.boundary) ? bars.boundary : null,
    held: bars.held ? { name: bars.held.name, ...barOf(bars.held.value) } : null,
    helper: bars.helper
      ? {
          name: bars.helper.name,
          offset: bars.helper.offset ?? 0,
          cells: Array.from({ length: Math.max(bars.helper.length ?? 0, bars.helper.items.length) }, (unused, index) => {
            const item = bars.helper.items[index]
            const empty = item === undefined
            const state = (bars.helper.moved ?? []).includes(index) ? 'moved' : (bars.helper.compared ?? []).includes(index) ? 'compared' : 'idle'
            return { index, ...(empty ? { value: null, tag: '' } : barOf(copy(item))), state: empty ? 'idle' : state, empty }
          }),
        }
      : null,
    largest: Math.max(bars.largest ?? 0, ...values, 1),
  }
}

function snapshotCalls(calls) {
  if (!calls) return null
  return calls.map((frame) => ({
    id: frame.id,
    label: frame.label,
    args: Object.entries(frame.args ?? {}).map(([name, value]) => ({ name, value: copy(value) })),
    state: CALL_STATES.includes(frame.state) ? frame.state : 'waiting',
    note: frame.note ?? '',
  }))
}

function snapshotTree(tree) {
  if (!tree) return null
  return {
    nodes: tree.nodes.map((node) => ({
      id: node.id,
      parent: node.parent ?? null,
      label: node.label,
      choice: node.choice ?? '',
      state: TREE_STATES.includes(node.state) ? node.state : 'done',
      result: node.result ?? null,
      repeated: Boolean(node.repeated),
      // Answered from a memo: the call was made, but looked its answer up instead of working it out.
      remembered: Boolean(node.remembered),
    })),
  }
}

function snapshotBoard(board) {
  if (!board) return null
  const stateOf = (row, column) => BOARD_STATES.find((state) => at(board[state], row, column)) ?? 'idle'
  return {
    name: board.name,
    checkered: Boolean(board.checkered),
    cells: board.marks.map((row, r) => row.map((mark, c) => ({ mark: BOARD_MARKS.includes(mark) ? mark : '', state: stateOf(r, c) }))),
  }
}

/** The state of an item from lists of ids or positions, by priority. */
// For a stack or a queue, `removed` is the value just taken out, not a list of positions, so only lists count.
const itemState = (holder, key) => ITEM_STATES.find((state) => Array.isArray(holder[state]) && holder[state].includes(key)) ?? 'idle'
const named = (pointers, valid) =>
  Object.entries(pointers ?? {})
    .filter(([, place]) => valid(place))
    .map(([name, place]) => ({ name, place }))

function snapshotList(list) {
  if (!list) return null
  const ids = new Set(list.nodes.map((node) => node.id))
  const link = (target) => (target !== null && target !== undefined && ids.has(target) ? target : null)
  return {
    name: list.name,
    doubly: Boolean(list.doubly),
    nodes: list.nodes.map((node) => ({
      id: node.id,
      value: copy(node.value),
      next: link(node.next),
      prev: list.doubly ? link(node.prev) : null,
      state: itemState(list, node.id),
      lifted: (list.lifted ?? []).includes(node.id),
    })),
    pointers: named(list.pointers, (node) => node === null || ids.has(node)).map(({ name, place }) => ({ name, node: place })),
    rewired: (list.rewired ?? []).filter(({ from }) => ids.has(from)).map(({ from, side = 'next' }) => ({ from, side })),
  }
}

/**
 * A value just taken out of a stack or a queue, drawn beside it: { value, name? } or null. A
 * queue's also says which end it left by, `from`: 'front', or 'back' for a queue open at both ends.
 */
const snapshotRemoved = (removed, ends = false) => {
  if (!removed) return null
  const taken = { value: copy(removed.value), name: removed.name ?? 'removed' }
  return ends ? { ...taken, from: removed.from === 'back' ? 'back' : 'front' } : taken
}

function snapshotStack(stack) {
  if (!stack) return null
  return {
    name: stack.name,
    cells: stack.items.map((value, index) => ({ index, value: copy(value), state: itemState(stack, index) })),
    removed: snapshotRemoved(stack.removed),
  }
}

/**
 * A queue: { name, items, ...states } for a line of items, front first, or
 * { name, ring: true, slots: [value | undefined], ...states } for the places
 * of a fixed array drawn in a circle. pointers are { name: index }. With
 * `bothEnds: true`, items may leave at either end (a deque, or a monotonic
 * queue), and `removed.from` says which.
 */
function snapshotQueue(queue) {
  if (!queue) return null
  const places = queue.ring ? queue.slots : queue.items
  return {
    name: queue.name,
    ring: Boolean(queue.ring),
    bothEnds: Boolean(queue.bothEnds),
    capacity: places.length,
    slots: places.map((value, index) => ({ index, value: value === undefined ? null : copy(value), filled: value !== undefined, state: itemState(queue, index) })),
    pointers: named(queue.pointers, (index) => Number.isInteger(index) && index >= 0 && index < Math.max(places.length, 1)).map(({ name, place }) => ({ name, index: place })),
    removed: snapshotRemoved(queue.removed, true),
  }
}

/**
 * A hash table: { name, method, buckets: [[entry]], ...bucket states, working?, count? }.
 * Each bucket is a list of entries { key, value, state?, tombstone? }; with
 * probing a bucket holds at most one. Bucket states are lists of indexes:
 * active (looked at now), compared (looked at already in this search), found.
 */
function snapshotTable(table) {
  const bucketState = (index) => BUCKET_STATES.find((state) => (table[state] ?? []).includes(index)) ?? 'idle'
  const buckets = table.buckets.map((entries, index) => ({
    index,
    state: bucketState(index),
    entries: entries.map((entry) => ({
      key: copy(entry.key),
      value: entry.tombstone ? null : copy(entry.value ?? null),
      state: ITEM_STATES.includes(entry.state) ? entry.state : 'idle',
      tombstone: Boolean(entry.tombstone),
    })),
  }))
  return {
    name: table.name,
    method: table.method === 'probing' ? 'probing' : 'chaining',
    size: buckets.length,
    buckets,
    working: table.working ? { key: copy(table.working.key), text: table.working.text, index: table.working.index } : null,
    count: Number.isInteger(table.count) ? table.count : buckets.reduce((total, bucket) => total + bucket.entries.filter((entry) => !entry.tombstone).length, 0),
  }
}

/** A JavaScript Map or Set: { name, kind: 'map' | 'set', entries: [{ key, value?, state? }] }. */
function snapshotMap(map) {
  return {
    name: map.name,
    kind: map.kind === 'set' ? 'set' : 'map',
    entries: map.entries.map((entry) => ({
      key: copy(entry.key),
      value: map.kind === 'set' ? null : copy(entry.value),
      state: ITEM_STATES.includes(entry.state) ? entry.state : 'idle',
    })),
  }
}

/**
 * A binary tree: { name, root, nodes: [{ id, value, left, right }], slots?: { id: column },
 * notes?: { id: text }, pointers?: { name: id | null }, visit?, rewired?, ...states: [id] }.
 * Without slots, nodes take the columns of their in-order position.
 */
function snapshotBinaryTree(tree) {
  if (!tree) return null
  const byId = new Map(tree.nodes.map((node) => [node.id, node]))
  const link = (target) => (target !== null && target !== undefined && byId.has(target) ? target : null)
  const depths = new Map()
  const reach = (id, depth) => {
    // Walked with a list rather than by calling itself, so a deep tree is safe.
    const jobs = [[id, depth]]
    while (jobs.length) {
      const [at, level] = jobs.pop()
      if (at === null || depths.has(at)) continue
      depths.set(at, level)
      jobs.push([link(byId.get(at).right), level + 1], [link(byId.get(at).left), level + 1])
    }
  }
  const root = link(tree.root)
  if (root !== null) reach(root, 0)
  let slots = tree.slots
  if (!slots) {
    slots = {}
    let column = 0
    const stack = []
    let at = root
    while (at !== null || stack.length) {
      while (at !== null) {
        stack.push(at)
        at = link(byId.get(at).left)
      }
      at = stack.pop()
      slots[at] = column++
      at = link(byId.get(at).right)
    }
    for (const node of tree.nodes) if (!(node.id in slots)) slots[node.id] = column++
  }
  return {
    name: tree.name,
    root,
    nodes: tree.nodes.map((node) => ({
      id: node.id,
      value: copy(node.value),
      left: link(node.left),
      right: link(node.right),
      slot: slots[node.id] ?? 0,
      depth: depths.has(node.id) ? depths.get(node.id) : null,
      state: itemState(tree, node.id),
      note: tree.notes?.[node.id] ?? '',
    })),
    pointers: named(tree.pointers, (id) => id === null || byId.has(id)).map(({ name, place }) => ({ name, node: place })),
    visit: copy(tree.visit ?? []),
    rewired: (tree.rewired ?? []).filter(({ from }) => byId.has(from)).map(({ from, side }) => ({ from, side })),
  }
}

/** A heap in an array: { name, kind, items, size?, pointers?: { name: index }, ...states: [index] }. */
function snapshotHeap(heap) {
  if (!heap) return null
  const size = Number.isInteger(heap.size) ? heap.size : heap.items.length
  return {
    name: heap.name,
    kind: heap.kind === 'max' ? 'max' : 'min',
    size,
    cells: heap.items.map((value, index) => ({ index, value: copy(value), state: itemState(heap, index) })),
    pointers: named(heap.pointers, (index) => Number.isInteger(index) && index >= 0 && index < heap.items.length).map(({ name, place }) => ({ name, index: place })),
  }
}

/** A prefix tree: { name, nodes: [{ id, parent, char, end }], pointers?: { name: id }, word?, ...states: [id] }. */
function snapshotTrie(trie) {
  if (!trie) return null
  const ids = new Set(trie.nodes.map((node) => node.id))
  return {
    name: trie.name,
    nodes: trie.nodes.map((node) => ({ id: node.id, parent: node.parent ?? null, char: node.char ?? '', end: Boolean(node.end), state: itemState(trie, node.id) })),
    pointers: named(trie.pointers, (id) => ids.has(id)).map(({ name, place }) => ({ name, node: place })),
    word: trie.word ?? '',
  }
}

/**
 * A graph: { name, directed, nodes: [id], links: [[from, to, weight?]], ...node states: [id],
 * linkStates?: { active?, chosen?, rejected?, done?: [link index] }, notes?: { id: text },
 * pointers?: { name: id | null }, visit?: [id], order?: { label, links: [link index] } }.
 */
function snapshotGraph(graph) {
  if (!graph) return null
  const ids = new Set(graph.nodes)
  const nodeState = (id) => GRAPH_NODE_STATES.find((state) => Array.isArray(graph[state]) && graph[state].includes(id)) ?? 'idle'
  const linkState = (index) => GRAPH_LINK_STATES.find((state) => graph.linkStates?.[state]?.includes(index)) ?? 'idle'
  const count = graph.links.length
  return {
    name: graph.name,
    directed: Boolean(graph.directed),
    weighted: graph.links.some((link) => link.length > 2),
    nodes: graph.nodes.map((id) => ({ id, state: nodeState(id), note: graph.notes?.[id] ?? '' })),
    links: graph.links.map(([from, to, weight], index) => ({ index, from, to, weight: weight ?? null, state: linkState(index) })),
    pointers: named(graph.pointers, (id) => id === null || ids.has(id)).map(({ name, place }) => ({ name, node: place })),
    visit: (graph.visit ?? []).filter((id) => ids.has(id)),
    order: graph.order ? { label: graph.order.label, links: graph.order.links.filter((index) => Number.isInteger(index) && index >= 0 && index < count) } : null,
  }
}

/**
 * A table of distances, one row a node: { name, rows: [{ node, distance, via? }], heading?,
 * ...states: [node] }. A distance may be Infinity, drawn as ∞: no way there found yet.
 */
function snapshotDistances(distances) {
  if (!distances) return null
  const stateOf = (node) => ['changed', 'active', 'found', 'done'].find((state) => distances[state]?.includes(node)) ?? 'idle'
  return {
    name: distances.name,
    heading: distances.heading ?? 'distance',
    // The "came from" column is drawn when the rows say where each distance came from.
    via: distances.rows.some((row) => 'via' in row),
    rows: distances.rows.map((row) => ({ node: row.node, distance: row.distance, via: row.via ?? null, state: stateOf(row.node) })),
  }
}

/**
 * A priority queue: { name, entries: [{ priority, item }], changed?, taken? }, the entries
 * in the order they will come out. `changed` lists entry positions just added; `taken`
 * is the entry just taken out, drawn beside the rest.
 */
function snapshotPriorityQueue(pq) {
  if (!pq) return null
  return {
    name: pq.name,
    entries: pq.entries.map((entry, index) => ({ index, priority: entry.priority, item: copy(entry.item), state: (pq.changed ?? []).includes(index) ? 'changed' : 'idle' })),
    taken: pq.taken ? { priority: pq.taken.priority, item: copy(pq.taken.item) } : null,
  }
}

/**
 * Trees that share no nodes, as union-find keeps its groups: { name, parent: [index],
 * sizes?: [number], ...states: [index], pointers?: { name: index } }. parent[i] === i
 * marks the top of a tree.
 */
function snapshotForest(forest) {
  if (!forest) return null
  const n = forest.parent.length
  const stateOf = (index) => ['active', 'found', 'changed', 'compared', 'done'].find((state) => forest[state]?.includes(index)) ?? 'idle'
  return {
    name: forest.name,
    nodes: forest.parent.map((parent, index) => ({ id: index, parent: Number.isInteger(parent) && parent >= 0 && parent < n ? parent : index, size: forest.sizes?.[index] ?? null, state: stateOf(index) })),
    pointers: named(forest.pointers, (index) => Number.isInteger(index) && index >= 0 && index < n).map(({ name, place }) => ({ name, node: place })),
  }
}

/** A place in a table as [row, column], kept only when it is two whole numbers. */
const places = (list) => (list ?? []).filter((place) => Array.isArray(place) && Number.isInteger(place[0]) && Number.isInteger(place[1])).map(([r, c]) => [r, c])

/**
 * A dynamic programming table: { name, rows: [[value | null]], rowNames?, columnNames?,
 * active?: [r, c], reads?: [[r, c]], done?: [[r, c]], path?: [[r, c]], blocked?: [[r, c]] }.
 * null is a place not filled yet. `reads` are the places the active one is worked out from.
 */
function snapshotDp(dp) {
  if (!dp) return null
  return {
    name: dp.name,
    rows: dp.rows.map((row) => row.map((value) => (value === undefined ? null : copy(value)))),
    rowNames: dp.rowNames ? dp.rowNames.map(String) : null,
    columnNames: dp.columnNames ? dp.columnNames.map(String) : null,
    active: Array.isArray(dp.active) && Number.isInteger(dp.active[0]) ? [dp.active[0], dp.active[1]] : null,
    reads: places(dp.reads),
    done: places(dp.done),
    path: places(dp.path),
    blocked: places(dp.blocked),
  }
}

/**
 * Numbers as rows of binary digits: { width, rows: [{ label, value, role? }], operator?, column?,
 * changed?: [position] }. Positions count from 0 at the right; a negative value is written in
 * two's complement, as JavaScript keeps it in 32 bits.
 */
function snapshotBits(bits) {
  if (!bits) return null
  const width = bits.width ?? 8
  const digits = (value) => {
    const full = (value >>> 0).toString(2).padStart(32, '0')
    return [...full.slice(32 - width)].map(Number)
  }
  return {
    name: bits.name ?? '',
    width,
    rows: bits.rows.map((row) => ({ label: row.label, value: row.value, role: row.role ?? 'input', digits: digits(row.value) })),
    operator: bits.operator ?? null,
    column: Number.isInteger(bits.column) && bits.column >= 0 && bits.column < width ? bits.column : null,
    changed: (bits.changed ?? []).filter((position) => Number.isInteger(position) && position >= 0 && position < width),
  }
}

/**
 * A pattern being looked for in a text: { text, pattern, shift, compare?, state?, found?: [shift],
 * table?: { name, values, under: 'pattern' | 'text', active? }, window?: [from, to], textName?,
 * patternName?, foundLength? }. `compare` is the position in the pattern being compared now; `state`
 * is 'compare', 'match', 'mismatch' or 'found'. The rows may be named for what they hold (a pattern
 * compared with itself), and `foundLength` is how long each place found is, the pattern's length unless given.
 */
function snapshotMatch(match) {
  if (!match) return null
  const shift = Number.isInteger(match.shift) ? match.shift : null
  return {
    text: String(match.text),
    pattern: String(match.pattern),
    shift,
    compare: Number.isInteger(match.compare) ? match.compare : null,
    matched: Number.isInteger(match.matched) ? match.matched : 0,
    state: ['compare', 'match', 'mismatch', 'found'].includes(match.state) ? match.state : null,
    found: (match.found ?? []).filter(Number.isInteger),
    table: match.table ? { name: match.table.name, values: copy(match.table.values), under: match.table.under === 'text' ? 'text' : 'pattern', active: Number.isInteger(match.table.active) ? match.table.active : null } : null,
    window: Array.isArray(match.window) ? [match.window[0], match.window[1]] : null,
    textName: match.textName ?? 'text',
    patternName: match.patternName ?? 'pattern',
    foundLength: Number.isInteger(match.foundLength) ? match.foundLength : String(match.pattern).length,
  }
}

/**
 * Stretches of a line: { name, items: [[start, end]], labels?, min?, max?, cursor?, result?: [[start, end]],
 * ...states: [index] } with states active, chosen, rejected, done.
 */
function snapshotIntervals(intervals) {
  if (!intervals) return null
  const stateOf = (index) => ['active', 'chosen', 'rejected', 'done'].find((state) => intervals[state]?.includes(index)) ?? 'idle'
  const all = [...intervals.items, ...(intervals.result ?? [])].flat()
  return {
    name: intervals.name,
    items: intervals.items.map(([start, end], index) => ({ index, start, end, label: intervals.labels?.[index] ?? '', state: stateOf(index) })),
    min: Number.isFinite(intervals.min) ? intervals.min : Math.min(0, ...all),
    max: Number.isFinite(intervals.max) ? intervals.max : Math.max(1, ...all),
    cursor: Number.isFinite(intervals.cursor) ? intervals.cursor : null,
    result: intervals.result ? intervals.result.map(([start, end]) => ({ start, end })) : null,
    resultName: intervals.resultName ?? 'result',
  }
}

/**
 * Starts a recording. `code` is what the code panel shows.
 *
 *   recorder.step({ line, operation, note, variables?, scopes?, active?, array?, printed? })
 *
 *     variables  { name: value }  the variables that exist now, in one unnamed scope
 *     scopes     [{ title, variables: { name: value } }]  use instead, when a
 *                function has variables of its own
 *     active     [name]  variables being read in this step
 *     array      { name, items, active?, compared?, changed?, done?, pointers?: { name: index },
 *                  capacity?, moves?: [{ from, to }], outside? }
 *                the lists of indexes say which cells are in which state
 *     grid       { name, rows: [[value]], active?, compared?, changed?, done?: [[row, column]],
 *                  pointers?: { name: { row?, column? } } }
 *     strings    [{ name, text, status?, active?, compared?, changed?, done?, pointers? }]
 *     bars       { name, items: [value | { value, tag }], moved?, compared?, active?, done?: [index],
 *                  pivot?: index, range?: [first, last], boundary?, held?: { name, value },
 *                  helper?: { name, items, length?, offset?, moved?, compared? }, largest?, pointers? }
 *     counts     { comparisons, swaps, writes } so far
 *     calls      [{ id, label, args: { name: value }, state, note }]  the calls in progress, first made first
 *     tree       { nodes: [{ id, parent, label, choice?, state, result?, repeated? }] }  every call so far
 *     board      { name, marks: [[mark]], checkered?, current?, path?, attacked?, dead?: [[row, column]] }
 *     list       { name, doubly?, nodes: [{ id, value, next, prev? }], lifted?, rewired?: [{ from, side }],
 *                  removed?, found?, changed?, active?, compared?, done?: [id], pointers?: { name: id | null } }
 *     stack      { name, items, removed?: { value, name? }, ...states: [index] }
 *     queue      { name, items } or { name, ring: true, slots }, with pointers?: { name: index },
 *                  removed?: { value, name? }, ...states: [index]
 *     table      { name, method, buckets: [[{ key, value, state?, tombstone? }]], active?, compared?,
 *                  found?: [index], working?: { key, text, index }, count? }, or tables: [table]
 *     maps       [{ name, kind: 'map' | 'set', entries: [{ key, value?, state? }] }]
 *     bintree    { name, root, nodes: [{ id, value, left, right }], slots?, notes?, pointers?, visit?, rewired?, ...states }
 *     heap       { name, kind, items, size?, pointers?, ...states }
 *     trie       { name, nodes: [{ id, parent, char, end }], pointers?, word?, ...states }
 *     graph      { name, directed, nodes, links, ...node states, linkStates?, notes?, pointers?, visit?, order? }
 *     distances  { name, rows: [{ node, distance, via? }], heading?, ...states: [node] }
 *     pq         { name, entries: [{ priority, item }], changed?, taken? }  in the order they come out
 *     forest     { name, parent: [index], sizes?, ...states: [index], pointers? }
 *     dp         { name, rows: [[value | null]], rowNames?, columnNames?, active?, reads?, done?, path?, blocked? }
 *     bits       { width, rows: [{ label, value, role? }], operator?, column?, changed? }
 *     match      { text, pattern, shift, compare?, matched?, state?, found?, table?, window? }
 *     intervals  { name, items: [[start, end]], labels?, min?, max?, cursor?, result?, ...states }
 *     printed    every line printed so far
 *
 *   recorder.finish({ answer, text, correct? })  returns the trace
 *
 * Everything passed in is copied, so the algorithm can go on changing its own
 * variables without altering steps already recorded.
 */
export function createRecorder({ code, language = 'javascript' }) {
  const steps = []

  return {
    step({
      line = null,
      operation,
      note,
      variables,
      scopes,
      active = [],
      array = null,
      grid = null,
      strings = null,
      bars = null,
      counts = null,
      calls = null,
      tree = null,
      board = null,
      list = null,
      stack = null,
      queue = null,
      table = null,
      tables = null,
      maps = null,
      bintree = null,
      heap = null,
      trie = null,
      graph = null,
      distances = null,
      pq = null,
      forest = null,
      dp = null,
      bits = null,
      match = null,
      intervals = null,
      printed = [],
    }) {
      if (steps.length >= MAX_STEPS) throw new TraceTooLongError()

      const previous = steps.at(-1)
      const given = scopes ?? (variables ? [{ title: '', variables }] : [])

      steps.push({
        line,
        operation,
        note,
        scopes: given.map((scope) =>
          snapshotScope(
            scope.title,
            scope.variables,
            previous?.scopes.find((candidate) => candidate.title === scope.title),
            active,
          ),
        ),
        array: snapshotArray(array),
        grid: snapshotGrid(grid),
        strings: snapshotStrings(strings),
        bars: snapshotBars(bars),
        counts: counts ? { comparisons: counts.comparisons, swaps: counts.swaps, writes: counts.writes } : null,
        calls: snapshotCalls(calls),
        tree: snapshotTree(tree),
        board: snapshotBoard(board),
        list: snapshotList(list),
        stack: snapshotStack(stack),
        queue: snapshotQueue(queue),
        tables: (tables ?? (table ? [table] : [])).map(snapshotTable),
        maps: (maps ?? []).map(snapshotMap),
        bintree: snapshotBinaryTree(bintree),
        heap: snapshotHeap(heap),
        trie: snapshotTrie(trie),
        graph: snapshotGraph(graph),
        distances: snapshotDistances(distances),
        pq: snapshotPriorityQueue(pq),
        forest: snapshotForest(forest),
        dp: snapshotDp(dp),
        bits: snapshotBits(bits),
        match: snapshotMatch(match),
        intervals: snapshotIntervals(intervals),
        printed: [...printed],
      })
    },

    /** Ends the recording. `extras` is anything about the whole run that a view needs, such as { memory }. */
    finish(result, extras = {}) {
      return { ...copy(extras), code, language, steps, result: copy(result) }
    },
  }
}

/** How a value is written on screen: text in quotation marks, lists in square brackets. */
export function formatValue(value) {
  if (value === undefined) return 'undefined'
  if (value === null) return 'null'
  if (typeof value === 'string') return `'${value}'`
  if (Array.isArray(value)) return `[${value.map(formatValue).join(', ')}]`
  return String(value)
}
