// The shape of a learner's saved progress, and everything worked out from it.
//
// These are pure functions: no storage, no clock, no Vue. The progress store
// hands them the saved data and the curriculum, and shows what they return.
// Every figure on the dashboard comes out of this file, so a number can only
// be what the recorded activity adds up to.
//
// Saved progress looks like this. Times are milliseconds since 1970.
//
//   lessons    { [lessonId]: { firstVisitedAt, lastVisitedAt, completedAt } }
//   exercises  { [lessonId]: { [exerciseId]: { attempts, completedAt } } }
//   quizzes    { [lessonId]: { attempts, last: score, best: score } }
//              where a score is { correct, total, at }
//   bookmarks  { [lessonId]: time it was bookmarked }
//   phases     { [lessonId]: { learn?, experiment?, understand? } }
//              the time each phase of a lesson was first done
//   activeDays [ 'YYYY-MM-DD', ... ]  days on which something was finished
import { isDayKey } from './days'

/** Goes up whenever the saved shape above changes. */
export const PROGRESS_VERSION = 2

/** The three phases of a lesson, in the order a learner takes them. */
export const PHASES = Object.freeze(['learn', 'experiment', 'understand'])

/** How many lessons the "recently opened" list holds. */
export const RECENT_LIMIT = 8

/** A topic is weak when its latest quiz scores average below this percentage. */
export const WEAK_TOPIC_THRESHOLD = 70

/** Progress with nothing recorded. */
export function emptyProgress() {
  return { lessons: {}, exercises: {}, quizzes: {}, bookmarks: {}, phases: {}, activeDays: [] }
}

// One function per old version, turning that version's data into the next
// version's.
const migrations = {
  // Version 2 added the phases of a lesson. Nothing had been recorded about
  // them before, so they start empty and everything else is kept.
  1: (data) => ({ ...data, phases: {} }),
}

/** Brings progress saved by an older version up to date, or returns null if it cannot. */
export function migrateProgress(data, fromVersion) {
  let current = data
  for (let version = fromVersion; version < PROGRESS_VERSION; version += 1) {
    const step = migrations[version]
    if (!step) return null
    current = step(current)
  }
  return current
}

// ---------------------------------------------------------------------------
// Cleaning: saved data is never trusted. It may be damaged, edited by hand or
// written by code with a bug. Anything that does not fit the shape is dropped.
// ---------------------------------------------------------------------------

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_ID_LENGTH = 80

/** True for an id as lessons and exercises use them: lowercase words joined by hyphens. */
export const isId = (value) => typeof value === 'string' && value.length <= MAX_ID_LENGTH && ID.test(value)

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)
const isTime = (value) => Number.isFinite(value) && value >= 0
const timeOrNull = (value) => (isTime(value) ? value : null)
const isCount = (value) => Number.isInteger(value) && value >= 0

/** A copy of an id-keyed object, keeping only real ids whose value `clean` accepts. */
function cleanEntries(source, clean) {
  if (!isRecord(source)) return {}

  const kept = []
  for (const [id, value] of Object.entries(source)) {
    if (!isId(id)) continue
    const cleaned = clean(value)
    if (cleaned !== null) kept.push([id, cleaned])
  }
  return Object.fromEntries(kept)
}

function cleanLesson(value) {
  if (!isRecord(value)) return null

  const completedAt = timeOrNull(value.completedAt)
  const firstVisitedAt = timeOrNull(value.firstVisitedAt) ?? timeOrNull(value.lastVisitedAt) ?? completedAt
  if (firstVisitedAt === null) return null

  return { firstVisitedAt, lastVisitedAt: timeOrNull(value.lastVisitedAt) ?? firstVisitedAt, completedAt }
}

function cleanExercise(value) {
  if (!isRecord(value)) return null

  const completedAt = timeOrNull(value.completedAt)
  // A solved exercise was tried at least once, whatever the saved count says.
  const attempts = Math.max(isCount(value.attempts) ? value.attempts : 0, completedAt === null ? 0 : 1)
  return attempts === 0 ? null : { attempts, completedAt }
}

function cleanExerciseSet(value) {
  const exercises = cleanEntries(value, cleanExercise)
  return Object.keys(exercises).length > 0 ? exercises : null
}

function cleanScore(value) {
  if (!isRecord(value)) return null

  const { correct, total, at } = value
  const valid = isCount(total) && total > 0 && isCount(correct) && correct <= total && isTime(at)
  return valid ? { correct, total, at } : null
}

function cleanQuiz(value) {
  if (!isRecord(value)) return null

  const last = cleanScore(value.last)
  if (!last) return null

  return {
    attempts: Math.max(isCount(value.attempts) ? value.attempts : 0, 1),
    last,
    best: cleanScore(value.best) ?? { ...last },
  }
}

function cleanPhases(value) {
  if (!isRecord(value)) return null

  const done = PHASES.filter((phase) => isTime(value[phase])).map((phase) => [phase, value[phase]])
  return done.length > 0 ? Object.fromEntries(done) : null
}

/**
 * Turns anything at all into well-formed progress. Parts that fit the shape
 * are kept; everything else is dropped. Cleaning clean data changes nothing.
 */
export function cleanProgress(raw) {
  const source = isRecord(raw) ? raw : {}
  const days = Array.isArray(source.activeDays) ? source.activeDays.filter(isDayKey) : []

  return {
    lessons: cleanEntries(source.lessons, cleanLesson),
    exercises: cleanEntries(source.exercises, cleanExerciseSet),
    quizzes: cleanEntries(source.quizzes, cleanQuiz),
    bookmarks: cleanEntries(source.bookmarks, timeOrNull),
    phases: cleanEntries(source.phases, cleanPhases),
    activeDays: [...new Set(days)].sort(),
  }
}

/** True when nothing at all is recorded. */
export function isEmptyProgress(progress) {
  return (
    progress.activeDays.length === 0 &&
    [progress.lessons, progress.exercises, progress.quizzes, progress.bookmarks, progress.phases].every(
      (section) => Object.keys(section).length === 0,
    )
  )
}

/** What is stored, counted as it sits on the device, whether or not its lessons still exist. */
export function storedCounts(progress) {
  const lessons = Object.values(progress.lessons)
  const exercises = Object.values(progress.exercises).flatMap((set) => Object.values(set))

  return {
    lessonsOpened: lessons.length,
    lessonsFinished: lessons.filter((lesson) => lesson.completedAt !== null).length,
    exercisesTried: exercises.length,
    exercisesSolved: exercises.filter((exercise) => exercise.completedAt !== null).length,
    quizzesTaken: Object.keys(progress.quizzes).length,
    bookmarks: Object.keys(progress.bookmarks).length,
    activeDays: progress.activeDays.length,
  }
}

// ---------------------------------------------------------------------------
// Reading progress against the curriculum. Only lessons that exist in the
// curriculum are ever counted or listed, so progress can never show against
// content that has not been built or has been taken away.
// ---------------------------------------------------------------------------

/** Every lesson in the curriculum, in teaching order, with the topic it belongs to. */
export function catalogLessons(modules) {
  return modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      moduleId: module.id,
      moduleTitle: module.title,
    })),
  )
}

/**
 * What is recorded under an id, or undefined. Never `object[id]` directly: an
 * id such as "constructor" would find something on every object.
 */
export function recordOf(section, id) {
  // `in` comes first on purpose. It is the check Vue's reactive objects can
  // watch, so a figure worked out from here is worked out again when a record
  // is added under this id. Object.hasOwn on its own goes unnoticed.
  return id in section && Object.hasOwn(section, id) ? section[id] : undefined
}

/** A score as a whole percentage. */
export function percent(score) {
  return Math.round((score.correct / score.total) * 100)
}

const isFinished = (progress, lessonId) => Boolean(recordOf(progress.lessons, lessonId)?.completedAt)

/** How many lessons exist, and how many of them were opened and finished. */
export function lessonTotals(catalog, progress) {
  return {
    total: catalog.length,
    opened: catalog.filter((lesson) => recordOf(progress.lessons, lesson.id)).length,
    completed: catalog.filter((lesson) => isFinished(progress, lesson.id)).length,
  }
}

/** Progress through each topic that has lessons, in teaching order. */
export function moduleProgress(modules, progress) {
  return modules
    .filter((module) => module.lessons.length > 0)
    .map((module) => ({
      id: module.id,
      title: module.title,
      level: module.level,
      total: module.lessons.length,
      completed: module.lessons.filter((lesson) => isFinished(progress, lesson.id)).length,
    }))
}

/** The lessons opened most recently, newest first. */
export function recentLessons(catalog, progress, limit = RECENT_LIMIT) {
  return catalog
    .filter((lesson) => recordOf(progress.lessons, lesson.id))
    .map((lesson) => ({
      ...lesson,
      lastVisitedAt: recordOf(progress.lessons, lesson.id).lastVisitedAt,
      completed: isFinished(progress, lesson.id),
    }))
    .sort((a, b) => b.lastVisitedAt - a.lastVisitedAt)
    .slice(0, limit)
}

/** The bookmarked lessons, most recently bookmarked first. */
export function bookmarkedLessons(catalog, progress) {
  return catalog
    .filter((lesson) => recordOf(progress.bookmarks, lesson.id) !== undefined)
    .map((lesson) => ({
      ...lesson,
      bookmarkedAt: recordOf(progress.bookmarks, lesson.id),
      completed: isFinished(progress, lesson.id),
    }))
    .sort((a, b) => b.bookmarkedAt - a.bookmarkedAt)
}

/** How many exercises were tried and how many solved, in lessons that exist. */
export function exerciseTotals(catalog, progress) {
  const exercises = catalog.flatMap((lesson) => Object.values(recordOf(progress.exercises, lesson.id) ?? {}))

  return {
    attempted: exercises.length,
    completed: exercises.filter((exercise) => exercise.completedAt !== null).length,
  }
}

/** The quiz result for each lesson that has one, most recently taken first. */
export function quizResults(catalog, progress) {
  return catalog
    .filter((lesson) => recordOf(progress.quizzes, lesson.id))
    .map((lesson) => {
      const { attempts, last, best } = recordOf(progress.quizzes, lesson.id)
      return {
        lesson,
        attempts,
        last: { ...last, percent: percent(last) },
        best: { ...best, percent: percent(best) },
      }
    })
    .sort((a, b) => b.last.at - a.last.at)
}

/** Quizzes taken, tries in all, and the average of the best scores (null with no quizzes). */
export function quizSummary(results) {
  const total = (pick) => results.reduce((sum, result) => sum + pick(result), 0)

  return {
    taken: results.length,
    attempts: total((result) => result.attempts),
    averageBest: results.length > 0 ? Math.round(total((result) => result.best.percent) / results.length) : null,
  }
}

/**
 * Topics whose latest quiz scores average below the threshold, weakest first.
 * The latest score is used, not the best, because it says what the learner
 * knows now. A topic with no quiz taken is never listed: there is no evidence.
 */
export function weakTopics(modules, progress, threshold = WEAK_TOPIC_THRESHOLD) {
  const topics = []

  for (const module of modules) {
    const scores = module.lessons
      .map((lesson) => recordOf(progress.quizzes, lesson.id)?.last)
      .filter(Boolean)
      .map(percent)
    if (scores.length === 0) continue

    const average = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
    if (average < threshold) {
      topics.push({ id: module.id, title: module.title, percent: average, quizzes: scores.length })
    }
  }

  return topics.sort((a, b) => a.percent - b.percent)
}

/**
 * The lesson to go to next, or null when the curriculum has no lessons.
 *
 *   start     nothing opened yet: the first lesson
 *   resume    the lesson opened most recently is not finished: that lesson
 *   next      it is finished: the first unfinished lesson after it, or failing
 *             that the first unfinished lesson of all. `after` is the lesson
 *             just finished.
 *   finished  every lesson is finished: there is no lesson to name
 */
export function continueWith(catalog, progress) {
  if (catalog.length === 0) return null

  const unfinished = catalog.filter((lesson) => !isFinished(progress, lesson.id))
  if (unfinished.length === 0) return { kind: 'finished', lesson: null }

  const [latest] = recentLessons(catalog, progress, 1)
  if (!latest) return { kind: 'start', lesson: unfinished[0] }

  const current = catalog.find((lesson) => lesson.id === latest.id)
  if (!latest.completed) return { kind: 'resume', lesson: current }

  const later = catalog.slice(catalog.indexOf(current) + 1)
  return {
    kind: 'next',
    lesson: later.find((lesson) => !isFinished(progress, lesson.id)) ?? unfinished[0],
    after: current,
  }
}
