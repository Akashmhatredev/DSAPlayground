// How the learner says they did on interview questions, and what that adds up
// to. Pure functions: no storage, no clock, no Vue. The interview store keeps
// the data; everything shown about it is worked out here.
//
// Saved interview data looks like this. Times are milliseconds since 1970.
//
//   ratings  { [questionId]: { rating, at, times } }
//            the learner's latest rating of their own answer, when they gave
//            it, and how many times they have rated that question
//   notes    { [questionId]: { [step]: text } }
//            what they wrote in the seven-step worksheet for a question

/** Goes up whenever the saved shape above changes. */
export const INTERVIEW_VERSION = 1

/** The three ratings, from best to worst, with what each is worth when topics are weighed. */
export const RATINGS = Object.freeze([
  Object.freeze({ id: 'solid', label: 'Solid', meaning: 'I could answer it well without help.', value: 1 }),
  Object.freeze({ id: 'shaky', label: 'Shaky', meaning: 'I got there, but slowly or with hints.', value: 0.5 }),
  Object.freeze({ id: 'missed', label: 'Missed', meaning: 'I could not answer it yet.', value: 0 }),
])

const ratingIds = RATINGS.map((rating) => rating.id)

/** True for 'solid', 'shaky' or 'missed'. */
export const isRating = (value) => ratingIds.includes(value)

/** What a rating is worth, from 1 (solid) to 0 (missed). */
export const ratingValue = (id) => RATINGS.find((rating) => rating.id === id)?.value ?? null

/**
 * The seven steps of the method taught in "the-seven-steps", in order. The
 * worksheet on each question has one box for each.
 */
export const METHOD_STEPS = Object.freeze(
  [
    { id: 'understand', title: 'Understand the problem', prompt: 'Say the problem back in your own words. What exactly is being asked? What would you ask the interviewer?' },
    { id: 'inputs', title: 'Identify the inputs and outputs', prompt: 'What comes in, of what type and size? What goes out, in what form?' },
    { id: 'edges', title: 'Consider the edge cases', prompt: 'Empty input, one item, duplicates, negatives, the largest sizes: which could break an answer?' },
    { id: 'brute', title: 'Think of a brute-force solution', prompt: 'The simplest way that is surely right, however slow. Say what it costs.' },
    { id: 'optimise', title: 'Optimise', prompt: 'Where does the brute force repeat work? Which structure or technique removes it?' },
    { id: 'complexity', title: 'Explain the complexity', prompt: 'How do the time and the memory grow with the size of the input, and why?' },
    { id: 'test', title: 'Test', prompt: 'Walk an example through by hand, then the edge cases. What does each give?' },
  ].map((step) => Object.freeze(step)),
)

/** The most text kept in one box of the worksheet, in characters. */
export const MAX_NOTE = 4000

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const isQuestionId = (value) => typeof value === 'string' && value.length <= 120 && ID.test(value)

/** Interview data with nothing recorded. */
export function emptyInterview() {
  return { ratings: {}, notes: {} }
}

/** Turns anything at all into well-formed interview data, dropping what does not fit. */
export function cleanInterview(raw) {
  const source = isRecord(raw) ? raw : {}
  const ratings = {}
  for (const [id, record] of Object.entries(isRecord(source.ratings) ? source.ratings : {})) {
    if (!isQuestionId(id) || !isRecord(record) || !isRating(record.rating)) continue
    const at = Number.isFinite(record.at) && record.at >= 0 ? record.at : 0
    const times = Number.isInteger(record.times) && record.times > 0 ? record.times : 1
    ratings[id] = { rating: record.rating, at, times }
  }
  const notes = {}
  const steps = METHOD_STEPS.map((step) => step.id)
  for (const [id, record] of Object.entries(isRecord(source.notes) ? source.notes : {})) {
    if (!isQuestionId(id) || !isRecord(record)) continue
    const kept = Object.entries(record).filter(([step, text]) => steps.includes(step) && typeof text === 'string' && text.length > 0)
    if (kept.length > 0) notes[id] = Object.fromEntries(kept.map(([step, text]) => [step, text.slice(0, MAX_NOTE)]))
  }
  return { ratings, notes }
}

/** The ratings of the questions that are in the bank: { solid, shaky, missed, rated }. */
export function ratingTotals(ratings, bank) {
  const totals = { solid: 0, shaky: 0, missed: 0, rated: 0 }
  for (const entry of bank) {
    // `in` first: it is what Vue can watch, so totals update when a rating is added.
    const record = entry.id in ratings && Object.hasOwn(ratings, entry.id) ? ratings[entry.id] : null
    if (!record) continue
    totals[record.rating] += 1
    totals.rated += 1
  }
  return totals
}

/**
 * The learner's ratings topic by topic, for the topics where they rated
 * something, in teaching order: [{ id, title, questions, solid, shaky, missed, rated }].
 * `questions` is how many questions the topic has in the bank.
 */
export function topicRatings(ratings, bank, topics) {
  return topics
    .map((topic) => {
      const inTopic = bank.filter((entry) => entry.topics.includes(topic.id))
      return { id: topic.id, title: topic.title, questions: inTopic.length, ...ratingTotals(ratings, inTopic) }
    })
    .filter((topic) => topic.rated > 0)
}
