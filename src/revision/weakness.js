// Weak topics: where the learner's own results say they need practice.
//
// Four kinds of evidence are weighed, all of them recorded results:
//
//   quizzes     each lesson's latest quiz score, as a share of the questions
//   exercises   each exercise tried: 1 when solved, 0 while it is not
//   interview   each interview question the learner rated: solid 1, shaky ½, missed 0
//   mocks       each question answered in a recent mock interview, scored 0 to 1
//
// A topic's score is the plain average of every piece of evidence about it.
// It is weak when that average is below the threshold and there are at least
// MIN_EVIDENCE pieces: one bad answer is not a pattern. The reasons shown are
// the evidence in words, so the learner can see why a topic was picked.
//
// Pure functions: everything is passed in.
import { percent, recordOf, WEAK_TOPIC_THRESHOLD } from '@/utils/progress'
import { count } from '@/utils/words'
import { ratingValue } from '@/interview/performance'

/** The fewest pieces of evidence before a topic can be called weak. */
export const MIN_EVIDENCE = 2

/** How many of the most recent mock interviews are weighed. */
export const RECENT_MOCKS = 10

export { WEAK_TOPIC_THRESHOLD }

/** The evidence about one topic: { quizzes, exercises, ratings, mocks }, each a list of { value }. */
function evidenceFor(module, { progress, ratings, mocks, bank }) {
  const lessonIds = module.lessons.map((lesson) => lesson.id)

  const quizzes = lessonIds
    .map((id) => recordOf(progress.quizzes, id)?.last)
    .filter(Boolean)
    .map((score) => ({ value: percent(score) / 100 }))

  const exercises = lessonIds
    .flatMap((id) => Object.values(recordOf(progress.exercises, id) ?? {}))
    .map((exercise) => ({ value: exercise.completedAt === null ? 0 : 1 }))

  const inTopic = bank.filter((entry) => entry.topics.includes(module.id))
  const rated = inTopic
    .map((entry) => recordOf(ratings, entry.id)?.rating ?? null)
    .filter(Boolean)
    .map((rating) => ({ value: ratingValue(rating), rating }))

  const mockResults = mocks
    .slice(-RECENT_MOCKS)
    .flatMap((report) => report.questions)
    .filter((question) => question.topics.includes(module.id))
    .map((question) => ({ value: question.score }))

  return { quizzes, exercises, ratings: rated, mocks: mockResults }
}

const average = (items) => items.reduce((sum, item) => sum + item.value, 0) / items.length

/** The evidence about a topic in words, one sentence for each kind there is. */
function reasonsFor({ quizzes, exercises, ratings, mocks }) {
  const reasons = []
  if (quizzes.length > 0) {
    reasons.push(`Quizzes: your latest scores average ${Math.round(average(quizzes) * 100)}% across ${count(quizzes.length, 'quiz', 'quizzes')}.`)
  }
  if (exercises.length > 0) {
    const open = exercises.filter((exercise) => exercise.value === 0).length
    reasons.push(
      open > 0
        ? `Exercises: ${open} of ${count(exercises.length, 'exercise')} you tried ${open === 1 ? 'is' : 'are'} not solved yet.`
        : `Exercises: you solved all ${count(exercises.length, 'exercise')} you tried.`,
    )
  }
  if (ratings.length > 0) {
    const missed = ratings.filter((rating) => rating.rating === 'missed').length
    const shaky = ratings.filter((rating) => rating.rating === 'shaky').length
    const parts = []
    if (missed > 0) parts.push(`missed ${missed}`)
    if (shaky > 0) parts.push(`were shaky on ${shaky}`)
    reasons.push(
      parts.length > 0
        ? `Interview questions: you ${parts.join(' and ')} of the ${count(ratings.length, 'question')} you rated.`
        : `Interview questions: you rated all ${count(ratings.length, 'question')} solid.`,
    )
  }
  if (mocks.length > 0) {
    const right = mocks.filter((question) => question.value === 1).length
    reasons.push(`Mock interviews: ${right} of ${count(mocks.length, 'question')} fully right.`)
  }
  return reasons
}

/**
 * Every topic with any evidence, in teaching order: { id, title, percent,
 * evidence, weak, reasons }. `percent` is the average of the evidence.
 *
 *   modules   the curriculum's modules
 *   progress  the saved progress (see utils/progress.js)
 *   ratings   the interview ratings { [questionId]: { rating } }
 *   mocks     the mock interview reports, oldest first
 *   bank      the interview bank
 */
export function topicStanding({ modules, progress, ratings = {}, mocks = [], bank = [] }, threshold = WEAK_TOPIC_THRESHOLD) {
  const topics = []
  for (const module of modules) {
    if (module.lessons.length === 0) continue
    const evidence = evidenceFor(module, { progress, ratings, mocks, bank })
    const all = [...evidence.quizzes, ...evidence.exercises, ...evidence.ratings, ...evidence.mocks]
    if (all.length === 0) continue
    const score = Math.round(average(all) * 100)
    topics.push({
      id: module.id,
      title: module.title,
      percent: score,
      evidence: all.length,
      weak: all.length >= MIN_EVIDENCE && score < threshold,
      reasons: reasonsFor(evidence),
    })
  }
  return topics
}

/** The weak topics, weakest first. */
export function weakTopics(input, threshold = WEAK_TOPIC_THRESHOLD) {
  return topicStanding(input, threshold)
    .filter((topic) => topic.weak)
    .sort((a, b) => a.percent - b.percent)
}
