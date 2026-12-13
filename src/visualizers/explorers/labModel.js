// The numbers and the words behind the array lab. Pure functions: the
// component only draws what these return. The operations themselves are in
// ../arrayOps.js, where each one is real code that counts its own steps.
import { OPERATION_IDS, operationById, operationTrace } from '../arrayOps'
import { parseField } from '../inputs'

/** The most items the lab's array may hold, so that every step stays easy to follow. */
export const MAX_ITEMS = 10
export const INDEX_MIN = -5
export const INDEX_MAX = 15

/** The field the starting array is typed into. */
export const ARRAY_FIELD = {
  name: 'items',
  label: 'Your array',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: MAX_ITEMS,
  hint: `Up to ${MAX_ITEMS} whole numbers from 0 to 99, separated by commas. Leave it empty for an empty array.`,
}

/** The settings the lab starts from. `operations` limits which operations are offered. */
export const LAB_DEFAULTS = Object.freeze({ start: [4, 9, 2, 7], operations: OPERATION_IDS, operation: 'insert' })

const isWhole = (value, min, max) => Number.isInteger(value) && value >= min && value <= max

/** Why a lesson's settings are not valid, or null when they are. */
export function labProblem(settings) {
  const { start, operations, operation } = { ...LAB_DEFAULTS, ...settings }
  const unknown = Object.keys(settings ?? {}).find((name) => !(name in LAB_DEFAULTS))
  if (unknown) return `"${unknown}" is not a setting of this explorer`
  if (!Array.isArray(start) || start.length > MAX_ITEMS || !start.every((value) => isWhole(value, 0, 99))) {
    return `"start" must be up to ${MAX_ITEMS} whole numbers from 0 to 99`
  }
  if (!Array.isArray(operations) || operations.length === 0) return '"operations" must name at least one operation'
  const stranger = operations.find((id) => !OPERATION_IDS.includes(id))
  if (stranger) return `"${stranger}" is not an operation of the lab`
  if (!operations.includes(operation)) return `"operation" must be one of the operations offered: ${operations.join(', ')}`
  return null
}

/** The operations offered, in their usual order. */
export function offeredOperations(ids) {
  return OPERATION_IDS.filter((id) => ids.includes(id)).map(operationById)
}

/** Reads the starting array a learner typed. Returns { value } or { error }. */
export function parseArray(text) {
  return parseField(ARRAY_FIELD, text)
}

/** Reads a position or a value typed into the lab. Returns { value } or { error }. */
export function parseArgument(kind, text) {
  const field =
    kind === 'index'
      ? { kind: 'number', min: INDEX_MIN, max: INDEX_MAX }
      : { kind: 'number', min: 0, max: 99 }
  return parseField(field, text)
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

/**
 * How the step count of an operation follows from the size of the array, in
 * words and with this run's numbers, so that the count can be checked by hand.
 */
export function costInWords(id, n, args) {
  switch (id) {
    case 'get':
      return 'Reading a position is 1 step, however long the array is.'
    case 'set':
      return 'Changing a position is 1 step, however long the array is.'
    case 'insert':
      return `Inserting at position i moves n − i items: here ${n} − ${args.index} = ${n - args.index}. Then 1 write.`
    case 'delete':
      return `Deleting at position i moves n − i − 1 items: here ${n} − ${args.index} − 1 = ${n - args.index - 1}. Then the last place is given up: 1 step.`
    case 'push':
      return 'Adding to the end is 1 step: nothing comes after the end, so nothing moves.'
    case 'pop':
      return 'Removing from the end is 1 step: nothing moves.'
    case 'find':
      return 'Finding a value takes one look for each item up to it, or all n if it is not there.'
    default:
      return ''
  }
}

/** How a run is described in the list of what has been done. */
export function describeRun(id, args) {
  const operation = operationById(id)
  const parts = operation.needs.map((need) => `${need === 'index' ? 'position' : 'value'} ${args[need]}`)
  return parts.length ? `${operation.label}: ${parts.join(', ')}` : operation.label
}

/**
 * Runs one operation on the lab's array. The array may not grow past
 * MAX_ITEMS: that is the lab's own limit, said as such, and it is checked
 * before anything runs. Otherwise the operation runs for real.
 *
 * Returns { trace, items, entry, limit }: the recorded run (null when the lab's
 * limit stopped it), the array afterwards, a line for the record of what has
 * been done, and the lab's limit message, if it applied.
 */
export function runLab(items, id, args) {
  const operation = operationById(id)
  const n = items.length
  const grows = id === 'push' || id === 'insert'

  if (grows && n >= MAX_ITEMS) {
    const limit = `The lab's array holds at most ${MAX_ITEMS} items, so that every step stays easy to follow. Delete or remove one first.`
    return { trace: null, items, limit, entry: { label: describeRun(id, args), size: n, moved: 0, visited: 0, steps: 0, growth: operation.growth, refused: limit } }
  }

  const trace = operationTrace(id, items, args)
  const { outcome } = trace
  return {
    trace,
    items: outcome.items,
    limit: null,
    entry: {
      label: describeRun(id, args),
      size: n,
      moved: outcome.counts.moved,
      visited: outcome.counts.visited,
      steps: outcome.steps,
      growth: operation.growth,
      refused: outcome.error,
    },
  }
}

/** The step count in words: "3 moves and 1 step: 4 steps in all". */
export function stepsInWords({ moved, visited, steps }) {
  if (moved === 0) return `${plural(visited, 'step')}.`
  return `${plural(moved, 'move')} and ${plural(visited, 'other step')}: ${plural(steps, 'step')} in all.`
}
