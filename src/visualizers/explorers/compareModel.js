// The numbers and the words behind the comparison of two sorts. Pure
// functions: the component only draws what these return. The sorts are in
// ../sorts.js, where each one is real code that counts its own operations.
//
// The two runs are kept in step by work, not by picture: one tick of the
// shared controls is one operation, a comparison, a swap or a write, by each
// sort. So at any tick both have done the same amount of work, or one has
// already finished, and the one that needs less work finishes first. These
// are counts of operations, not times.
import { ARRANGEMENT_IDS, ARRANGEMENTS, arrange } from '../arrangements'
import { parseField } from '../inputs'
import { SORT_IDS, countsInWords, runSort, sortById, sortTrace } from '../sorts'

export const MIN_SIZE = 2
export const MAX_SIZE = 16
/** The values the arrays use. Counting sort is told this range. */
export const VALUE_MIN = 1
export const VALUE_MAX = 20
/** The bigger arrays the same two sorts are counted on, without drawing them. */
export const BIG_SIZES = Object.freeze([16, 64, 256, 1024])

/** The field a learner types an array of their own into. */
export const NUMBERS_FIELD = {
  name: 'numbers',
  label: 'Your own array',
  kind: 'number-list',
  min: VALUE_MIN,
  max: VALUE_MAX,
  minItems: MIN_SIZE,
  maxItems: MAX_SIZE,
  hint: `From ${MIN_SIZE} to ${MAX_SIZE} whole numbers from ${VALUE_MIN} to ${VALUE_MAX}, separated by commas.`,
}

/** The settings the comparison starts from. `sorts` limits which sorts are offered. */
export const COMPARE_DEFAULTS = Object.freeze({
  left: 'insertion',
  right: 'merge',
  sorts: SORT_IDS,
  arrangement: 'random',
  start: [14, 3, 9, 17, 6, 11, 2, 19, 8, 12, 5, 16, 1, 10, 15, 4],
})

const isWhole = (value, min, max) => Number.isInteger(value) && value >= min && value <= max

/** Why a lesson's settings are not valid, or null when they are. */
export function compareProblem(settings) {
  const { left, right, sorts, arrangement, start } = { ...COMPARE_DEFAULTS, ...settings }
  const unknown = Object.keys(settings ?? {}).find((name) => !(name in COMPARE_DEFAULTS))
  if (unknown) return `"${unknown}" is not a setting of this explorer`
  if (!Array.isArray(sorts) || sorts.length < 2) return '"sorts" must name at least two sorts, so that there is something to compare'
  const stranger = sorts.find((id) => !SORT_IDS.includes(id))
  if (stranger) return `"${stranger}" is not one of the sorts`
  if (!sorts.includes(left)) return `"left" must be one of the sorts offered: ${sorts.join(', ')}`
  if (!sorts.includes(right)) return `"right" must be one of the sorts offered: ${sorts.join(', ')}`
  if (left === right) return '"right" must be a different sort from "left"'
  if (!ARRANGEMENT_IDS.includes(arrangement)) return `"arrangement" must be one of: ${ARRANGEMENT_IDS.join(', ')}`
  if (!Array.isArray(start) || start.length < MIN_SIZE || start.length > MAX_SIZE || !start.every((value) => isWhole(value, VALUE_MIN, VALUE_MAX))) {
    return `"start" must be ${MIN_SIZE} to ${MAX_SIZE} whole numbers from ${VALUE_MIN} to ${VALUE_MAX}`
  }
  return null
}

/** The sorts offered, in the order they are taught. */
export function offeredSorts(ids) {
  return SORT_IDS.filter((id) => ids.includes(id)).map(sortById)
}

/** Reads an array a learner typed. Returns { value } or { error }. */
export function parseNumbers(text) {
  return parseField(NUMBERS_FIELD, text)
}

/** A new array of `size` items in an arrangement, with values the comparison allows. */
export function makeNumbers(arrangement, size, pick) {
  return arrange(arrangement, size, { min: VALUE_MIN, max: VALUE_MAX, ...(pick ? { pick } : {}) })
}

/** The operations a step has done so far: comparisons, swaps and writes together. */
export const workOf = (counts) => (counts ? counts.comparisons + counts.swaps + counts.writes : 0)

/**
 * The step to show after each amount of work. frames[t] is the last step of
 * the trace that has done no more than t operations, for t from 0 to the
 * total, so a step that did several operations at once (copying a merged run
 * back) is shown for as many ticks as it did operations.
 */
export function framesOf(trace) {
  const total = workOf(trace.steps.at(-1).counts)
  const frames = []
  let step = 0
  for (let tick = 0; tick <= total; tick += 1) {
    while (step + 1 < trace.steps.length && workOf(trace.steps[step + 1].counts) <= tick) step += 1
    frames.push(step)
  }
  return frames
}

/** Both sorts, run for real on the same numbers, and the ticks that keep them in step. */
export function compareRun(leftId, rightId, numbers) {
  const side = (id) => {
    const trace = sortTrace(id, numbers, { largest: VALUE_MAX })
    const frames = framesOf(trace)
    return { id, label: sortById(id).label, trace, frames, work: frames.length - 1 }
  }
  const left = side(leftId)
  const right = side(rightId)
  return { left, right, ticks: Math.max(left.frames.length, right.frames.length) }
}

/**
 * What one side shows at a tick: its step, the operations that step has
 * done so far (never more than the tick), and whether it has finished.
 */
export function sideAt(side, tick) {
  const frame = Math.min(tick, side.frames.length - 1)
  const step = side.trace.steps[side.frames[frame]]
  return { step, finished: tick >= side.work, work: workOf(step.counts) }
}

const lower = (label) => label.toLowerCase()

/** Who finished first, and by how much, in a sentence. */
export function describeRace(run) {
  const { left, right } = run
  const counts = (side) => countsInWords(side.trace.steps.at(-1).counts)
  if (left.work === right.work) {
    return `A tie: ${lower(left.label)} and ${lower(right.label)} both took ${left.work} operations. ${left.label}: ${counts(left)}. ${right.label}: ${counts(right)}.`
  }
  const [first, second] = left.work < right.work ? [left, right] : [right, left]
  return `${first.label} finished first, after ${first.work} operations (${counts(first)}). ${second.label} took ${second.work} (${counts(second)}).`
}

/**
 * A repeatable chooser of whole numbers, so that the table of bigger arrays is
 * the same every time. It uses the high bits of each new state: the low bits
 * of this kind of generator repeat after a few draws.
 */
export function seeded(seed) {
  let state = seed
  return (min, max) => {
    state = (state * 1103515245 + 12345) % 2147483648
    return min + Math.floor((state / 2147483648) * (max - min + 1))
  }
}

/**
 * The same two sorts counted on bigger arrays of the same arrangement, by
 * running them for real without drawing anything. Values run from 0 to n − 1
 * (from 0 to 2 for many duplicates), and counting sort is told that range.
 */
export function bigTable(leftId, rightId, arrangement) {
  return BIG_SIZES.map((size) => {
    const top = arrangement === 'duplicates' ? 2 : size - 1
    const numbers = arrange(arrangement, size, { min: 0, max: top, pick: seeded(size) })
    const count = (id) => {
      const { counts } = runSort(id, numbers, { largest: top })
      return { ...counts, work: workOf(counts) }
    }
    return { size, left: count(leftId), right: count(rightId) }
  })
}

/** The arrangement with this id, for its label. */
export const arrangementLabel = (id) => ARRANGEMENTS.find((arrangement) => arrangement.value === id)?.label ?? id
