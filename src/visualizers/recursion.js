// Keeping track of the calls a recursive tracer makes.
//
// A tracer that runs a function which calls itself tells the tracker when a
// call starts (`call`), when it is about to hand back its value (`returning`)
// and when it has finished (`leave`). The tracker keeps two pictures of the
// same thing, always in step:
//
//   calls   the calls that have started and not finished, in the order they
//           were made: what JavaScript keeps while the function runs
//   tree    every call made so far, each under the call that made it
//
// A call has one id in both, so the call running now is always the active
// node of the tree. A call can only finish when it is the last one started;
// the tracker refuses anything else, so a trace can never show calls
// finishing out of order.
import { formatValue } from './trace'

/** The most calls a run may show. Inputs are limited far below this; a run without an end is cut off here. */
export const MAX_CALLS = 60

export class TooManyCallsError extends Error {
  constructor() {
    super(`A run may show at most ${MAX_CALLS} calls.`)
    this.name = 'TooManyCallsError'
  }
}

/** How a call is written: fact(3), sum([1, 2], 0). */
export function callLabel(name, args) {
  return `${name}(${Object.values(args).map(formatValue).join(', ')})`
}

export function createCallTracker({ maxCalls = MAX_CALLS } = {}) {
  const frames = []
  const nodes = []
  const labelsSeen = new Set()
  let made = 0

  const nodeOf = (id) => nodes.find((node) => node.id === id)
  const top = () => frames.at(-1) ?? null

  function resume(frame) {
    if (!frame) return
    frame.state = 'active'
    frame.note = ''
    nodeOf(frame.id).state = 'active'
  }

  return {
    /**
     * A call starts. `args` are its parameters by name. Returns the call's id.
     * `choice` is what was chosen to make this call, for a tree of choices.
     */
    call(name, args, { label = callLabel(name, args), choice = '' } = {}) {
      if (made >= maxCalls) throw new TooManyCallsError()
      const parent = top()
      if (parent) {
        parent.state = 'waiting'
        parent.note = `waiting for ${label}`
        nodeOf(parent.id).state = 'waiting'
      }
      made += 1
      const id = made
      frames.push({ id, label, args: { ...args }, state: 'active', note: '' })
      nodes.push({ id, parent: parent?.id ?? null, label, choice, state: 'active', result: null, repeated: labelsSeen.has(label) })
      labelsSeen.add(label)
      return id
    },

    /** The running call is about to hand back `value`. It stays in place for one more step. */
    returning(id, value) {
      const frame = top()
      if (frame?.id !== id) throw new Error(`Call ${id} is not the one running.`)
      frame.state = 'returning'
      frame.note = value === undefined ? 'finishing' : `returns ${formatValue(value)}`
    },

    /**
     * The running call has finished. `value` is what it returned (shown in the
     * tree); `state` may be dead (a dead end) or solution instead of done.
     */
    leave(id, value, { state = 'done' } = {}) {
      const frame = top()
      if (frame?.id !== id) throw new Error(`Call ${id} cannot finish while a later call is still running.`)
      frames.pop()
      const node = nodeOf(id)
      node.state = state
      node.result = value === undefined ? null : formatValue(value)
      resume(top())
    },

    /** Marks a call in the tree as answered from a memo: made, but looked up instead of worked out. */
    remember(id) {
      nodeOf(id).remembered = true
    },

    /** Marks a call in the tree, such as a dead end found before it finishes. */
    mark(id, state) {
      nodeOf(id).state = state
    },

    /** How many calls are running now, one inside another. */
    get depth() {
      return frames.length
    },

    /** How many calls have been made in all. */
    get made() {
      return made
    },

    /** How many calls were made with arguments some earlier call already had. */
    get repeated() {
      return nodes.filter((node) => node.repeated).length
    },

    /** The id of the call running now, or null. */
    get current() {
      return top()?.id ?? null
    },

    /** What to give recorder.step: { calls, tree }. */
    snapshot() {
      return {
        calls: frames.map((frame) => ({ ...frame, args: { ...frame.args } })),
        tree: { nodes: nodes.map((node) => ({ ...node })) },
      }
    },
  }
}
