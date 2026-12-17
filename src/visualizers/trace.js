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
//   grid       { name, rows: [[{ value, state }]], pointers: [{ name, row?, column? }] } or null
//   strings    [{ name, chars: [{ index, char, state }], status, pointers }]
//              status is new (just made), kept, or old (no longer used)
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
  }
}

/** A position in a grid as [row, column], so that lists of them can be checked. */
const at = (list, row, column) => (list ?? []).some(([r, c]) => r === row && c === column)

function snapshotGrid(grid) {
  if (!grid) return null

  const stateOf = (row, column) => ARRAY_STATES.find((state) => at(grid[state], row, column)) ?? 'idle'
  return {
    name: grid.name,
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
    step({ line = null, operation, note, variables, scopes, active = [], array = null, grid = null, strings = null, bars = null, counts = null, calls = null, tree = null, board = null, printed = [] }) {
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
  if (typeof value === 'string') return `'${value}'`
  if (Array.isArray(value)) return `[${value.map(formatValue).join(', ')}]`
  return String(value)
}
