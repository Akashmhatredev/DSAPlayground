// The revision queue: when each lesson is due to be revised.
//
// A lesson joins the queue the day its quiz is first taken, and is first due
// the next day. A review is a short set of questions from that lesson's quiz.
// All right moves the lesson one box on, and each box waits longer before the
// next review; anything wrong sends it back to the first box, due again the
// next day. Days are local calendar days ("2026-12-22"), as the streak counts
// them, so a review is due on a day, not at an hour.
//
// Pure functions: the day is always passed in. Saved revision data:
//
//   items  { [lessonId]: { box, due, last, reviews, lapses } }
//          box      0 to the last box
//          due      the day it is next due
//          last     the day it was last reviewed
//          reviews  how many reviews were done
//          lapses   how many of them sent it back to the first box
//
// A lesson whose quiz was taken but that was never reviewed has no item: it
// is in the queue in its first box, due the day after its quiz.
import { dayKey, isDayKey, shiftDay } from '@/utils/days'
import { recordOf } from '@/utils/progress'

/** Goes up whenever the saved shape changes. */
export const REVISION_VERSION = 1

/** Days to wait after a review, by the box the lesson is in after it. */
export const INTERVALS = Object.freeze([1, 2, 4, 7, 15, 30])

/** How many questions a review asks. */
export const REVIEW_SIZE = 3

/** How many days ahead "coming up" looks. */
export const AHEAD_DAYS = 7

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const isCount = (value) => Number.isInteger(value) && value >= 0

/** Revision data with nothing recorded. */
export function emptyRevision() {
  return { items: {} }
}

/** Turns anything at all into well-formed revision data. */
export function cleanRevision(raw) {
  const items = {}
  const source = isRecord(raw) && isRecord(raw.items) ? raw.items : {}
  for (const [id, item] of Object.entries(source)) {
    if (!ID.test(id) || !isRecord(item) || !isDayKey(item.due) || !isDayKey(item.last)) continue
    if (!isCount(item.box) || item.box >= INTERVALS.length) continue
    items[id] = { box: item.box, due: item.due, last: item.last, reviews: isCount(item.reviews) ? item.reviews : 0, lapses: isCount(item.lapses) ? item.lapses : 0 }
  }
  return { items }
}

/** The day a lesson's quiz was first taken, as far as progress records it, or null. */
function quizDay(progress, lessonId) {
  const quiz = recordOf(progress.quizzes, lessonId)
  if (!quiz) return null
  return dayKey(Math.min(quiz.last.at, quiz.best.at))
}

/**
 * Every lesson in the queue, in teaching order: { lesson, box, due, last,
 * reviews, lapses, state } where state is 'due' (due today or before),
 * 'soon' (within AHEAD_DAYS) or 'later'.
 */
export function revisionQueue(catalog, progress, revision, today) {
  const queue = []
  for (const lesson of catalog) {
    const saved = recordOf(revision.items, lesson.id)
    const first = quizDay(progress, lesson.id)
    if (!saved && !first) continue
    const item = saved ?? { box: 0, due: shiftDay(first, INTERVALS[0]), last: null, reviews: 0, lapses: 0 }
    const state = item.due <= today ? 'due' : item.due <= shiftDay(today, AHEAD_DAYS) ? 'soon' : 'later'
    queue.push({ lesson, ...item, state })
  }
  return queue
}

/**
 * The item after a review on `today` with `correct` answers right of `total`.
 * All right: one box on. Anything wrong: back to the first box.
 */
export function afterReview(item, { correct, total }, today) {
  const passed = total > 0 && correct === total
  const box = passed ? Math.min((item?.box ?? 0) + 1, INTERVALS.length - 1) : 0
  return {
    box,
    due: shiftDay(today, INTERVALS[box]),
    last: today,
    reviews: (item?.reviews ?? 0) + 1,
    lapses: (item?.lapses ?? 0) + (passed ? 0 : 1),
  }
}

/** A number from a piece of text, the same every time: it seeds the choice of questions. */
function hash(text) {
  let value = 2166136261
  for (const character of text) {
    value ^= character.codePointAt(0)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

/**
 * The quiz questions a review asks: REVIEW_SIZE of the lesson's quiz, chosen
 * by `seed`, so the same review shows the same questions after a reload, and
 * the next review usually different ones.
 */
export function reviewQuestions(quiz, seed, size = REVIEW_SIZE) {
  let state = hash(seed) || 1
  const next = () => {
    // xorshift: plenty for picking three questions out of six.
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 4294967296
  }
  const pool = [...quiz]
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1))
    ;[pool[index], pool[other]] = [pool[other], pool[index]]
  }
  return pool.slice(0, size)
}
