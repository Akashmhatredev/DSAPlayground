// The learner's progress: what they opened, finished, solved, scored and
// bookmarked, and the days they did it on.
//
// Three rules:
//
//   1. Nothing is recorded unless an action below is called, and each action
//      is called by something the learner really did. There is no sample data.
//   2. Every figure the store gives out is worked out from what is recorded,
//      by the pure functions in utils/progress.js and utils/streak.js.
//   3. Only lessons that exist in the curriculum are recorded or counted.
//
// The data is saved after every action, loaded when the store is first used,
// and reloaded when another tab changes it.
import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref } from 'vue'
import { modules } from '@/content/curriculum'
import { storage } from '@/services/storage'
import { dayKey } from '@/utils/days'
import {
  PHASES,
  PROGRESS_VERSION,
  bookmarkedLessons as listBookmarks,
  catalogLessons,
  cleanProgress,
  continueWith as pickNext,
  emptyProgress,
  exerciseTotals as countExercises,
  isEmptyProgress,
  isId,
  lessonTotals as countLessons,
  migrateProgress,
  moduleProgress as measureModules,
  quizResults as listQuizzes,
  quizSummary as summariseQuizzes,
  recentLessons as listRecent,
  recordOf,
  storedCounts,
  weakTopics as findWeakTopics,
} from '@/utils/progress'
import { computeStreak, recentActivity } from '@/utils/streak'

/** Progress is saved under this name (the storage service adds its "dsa:" prefix). */
export const PROGRESS_KEY = 'progress'

/** How many days the activity strip on the dashboard shows. */
export const ACTIVITY_DAYS = 14

export const useProgressStore = defineStore('progress', () => {
  const catalog = catalogLessons(modules)
  const known = new Set(catalog.map((lesson) => lesson.id))

  // ------------------------------------------------------------------ state

  // Everything recorded. Kept private: it changes only through the actions.
  const data = ref(emptyProgress())

  /** Today as a day key. Refreshed by every action, since a tab can stay open past midnight. */
  const today = ref(dayKey(Date.now()))

  /** False when the device will not store progress. It then lasts only until the tab closes. */
  const canSave = ref(storage.isAvailable())

  /** True when saved progress was found but could not be read, so it was not loaded. */
  const loadFailed = ref(false)

  function load() {
    const saved = storage.read(PROGRESS_KEY, { version: PROGRESS_VERSION, migrate: migrateProgress })
    loadFailed.value = saved.status === 'unreadable'
    data.value = cleanProgress(saved.data)
  }

  function save() {
    canSave.value = storage.write(PROGRESS_KEY, data.value, { version: PROGRESS_VERSION })
  }

  load()
  // Another tab saved something: show what it saved. Nothing is written back,
  // so two tabs can never bounce changes between each other.
  onScopeDispose(storage.subscribe(PROGRESS_KEY, load))

  // ---------------------------------------------------------------- helpers

  /** The time now, with `today` brought up to date. */
  function clock() {
    const time = Date.now()
    today.value = dayKey(time)
    return time
  }

  /** Counts today towards the streak. Called when the learner finishes something. */
  function markActive() {
    if (!data.value.activeDays.includes(today.value)) data.value.activeDays.push(today.value)
  }

  /** The record for a lesson, created on first use. */
  function lessonRecord(lessonId, time) {
    const { lessons } = data.value
    if (!recordOf(lessons, lessonId)) {
      lessons[lessonId] = { firstVisitedAt: time, lastVisitedAt: time, completedAt: null }
    }
    return lessons[lessonId]
  }

  function exerciseRecord(lessonId, exerciseId) {
    const { exercises } = data.value
    if (!recordOf(exercises, lessonId)) exercises[lessonId] = {}
    if (!recordOf(exercises[lessonId], exerciseId)) {
      exercises[lessonId][exerciseId] = { attempts: 0, completedAt: null }
    }
    return exercises[lessonId][exerciseId]
  }

  // ---------------------------------------------------------------- actions
  // Each returns true when something was recorded and false when the request
  // was refused, for example because the lesson does not exist.

  /** The learner opened a lesson. */
  function visitLesson(lessonId) {
    if (!known.has(lessonId)) return false

    const time = clock()
    lessonRecord(lessonId, time).lastVisitedAt = time
    save()
    return true
  }

  /** The learner marked a lesson as finished. Finishing it again changes nothing. */
  function completeLesson(lessonId) {
    if (!known.has(lessonId)) return false

    const time = clock()
    const record = lessonRecord(lessonId, time)
    if (record.completedAt === null) {
      record.completedAt = time
      markActive()
    }
    save()
    return true
  }

  /** The learner took back "finished". The day it was finished on still counts. */
  function uncompleteLesson(lessonId) {
    const record = recordOf(data.value.lessons, lessonId)
    if (!known.has(lessonId) || !record?.completedAt) return false

    clock()
    record.completedAt = null
    save()
    return true
  }

  /** The learner tried an exercise and did not solve it. */
  function attemptExercise(lessonId, exerciseId) {
    if (!known.has(lessonId) || !isId(exerciseId)) return false

    clock()
    exerciseRecord(lessonId, exerciseId).attempts += 1
    save()
    return true
  }

  /** The learner solved an exercise. The first time it was solved is the one kept. */
  function completeExercise(lessonId, exerciseId) {
    if (!known.has(lessonId) || !isId(exerciseId)) return false

    const time = clock()
    const record = exerciseRecord(lessonId, exerciseId)
    record.attempts += 1
    record.completedAt ??= time
    markActive()
    save()
    return true
  }

  /** The learner finished a lesson's quiz with `correct` answers right out of `total`. */
  function recordQuiz(lessonId, { correct, total } = {}) {
    const valid = Number.isInteger(total) && total > 0 && Number.isInteger(correct) && correct >= 0 && correct <= total
    if (!known.has(lessonId) || !valid) return false

    const score = { correct, total, at: clock() }
    const record = recordOf(data.value.quizzes, lessonId)
    if (!record) {
      data.value.quizzes[lessonId] = { attempts: 1, last: score, best: { ...score } }
    } else {
      record.attempts += 1
      record.last = score
      // A tie keeps the earlier best: it was reached first.
      if (correct / total > record.best.correct / record.best.total) record.best = { ...score }
    }
    markActive()
    save()
    return true
  }

  /** Bookmarks a lesson, or removes its bookmark. Returns whether it is bookmarked afterwards. */
  function toggleBookmark(lessonId) {
    if (!known.has(lessonId)) return false

    const { bookmarks } = data.value
    const bookmarked = recordOf(bookmarks, lessonId) !== undefined
    if (bookmarked) delete bookmarks[lessonId]
    else bookmarks[lessonId] = clock()
    save()
    return !bookmarked
  }

  /**
   * The learner finished one phase of a lesson: learn, experiment or
   * understand. The first time is the one kept.
   */
  function completePhase(lessonId, phase) {
    if (!known.has(lessonId) || !PHASES.includes(phase)) return false

    const time = clock()
    const { phases } = data.value
    if (!recordOf(phases, lessonId)) phases[lessonId] = {}
    phases[lessonId][phase] ??= time
    save()
    return true
  }

  /** Erases everything recorded, here and on the device. It cannot be undone. */
  function reset() {
    clock()
    data.value = emptyProgress()
    loadFailed.value = false
    storage.remove(PROGRESS_KEY)
    canSave.value = storage.isAvailable()
  }

  /** Brings `today` up to date without recording anything. */
  function refreshToday() {
    clock()
  }

  /**
   * Puts imported progress in place of what is here. The data must already be
   * in the current shape (the import migrates older files); it is cleaned
   * like anything read from storage.
   */
  function replace(raw) {
    clock()
    data.value = cleanProgress(raw)
    loadFailed.value = false
    save()
  }

  /** Everything recorded, as it is saved. For working things out from it, and for moving it to another device. */
  const snapshot = () => data.value

  // ---------------------------------------------------------------- getters

  /** How many lessons exist, and how many were opened and finished. */
  const lessonTotals = computed(() => countLessons(catalog, data.value))

  /** Progress through each topic that has lessons. */
  const moduleProgress = computed(() => measureModules(modules, data.value))

  /** The current and the longest run of active days. */
  const streak = computed(() => computeStreak(data.value.activeDays, today.value))

  /** The last two weeks, day by day, each marked active or not. */
  const activity = computed(() => recentActivity(data.value.activeDays, today.value, ACTIVITY_DAYS))

  /** The lessons opened most recently, newest first. */
  const recentLessons = computed(() => listRecent(catalog, data.value))

  /** The bookmarked lessons, most recently bookmarked first. */
  const bookmarkedLessons = computed(() => listBookmarks(catalog, data.value))

  /** How many exercises were tried and how many solved. */
  const exerciseTotals = computed(() => countExercises(catalog, data.value))

  /** The latest and best quiz score for each lesson, most recently taken first. */
  const quizResults = computed(() => listQuizzes(catalog, data.value))

  /** Quizzes taken, tries in all, and the average best score. */
  const quizSummary = computed(() => summariseQuizzes(quizResults.value))

  /** Topics whose latest quiz scores average below the threshold. */
  const weakTopics = computed(() => findWeakTopics(modules, data.value))

  /** The lesson to go to next, or null while no lessons exist. */
  const continueWith = computed(() => pickNext(catalog, data.value))

  /** True when nothing at all is recorded. */
  const isEmpty = computed(() => isEmptyProgress(data.value))

  /** What is stored on the device, counted as it is. Shown before erasing it. */
  const stored = computed(() => storedCounts(data.value))

  /** Which phases of a lesson are done: { learn, experiment, understand }, each true or false. */
  function phasesOf(lessonId) {
    const done = known.has(lessonId) ? recordOf(data.value.phases, lessonId) : undefined
    return Object.fromEntries(PHASES.map((phase) => [phase, Boolean(done?.[phase])]))
  }

  /** The quiz result for one lesson ({ attempts, last, best }, each with its percentage), or null. */
  const quizOf = (lessonId) => quizResults.value.find((result) => result.lesson.id === lessonId) ?? null

  /** What is recorded for one exercise, { attempts, completedAt }, or null when nothing is. */
  function exerciseOf(lessonId, exerciseId) {
    if (!known.has(lessonId)) return null
    const record = recordOf(recordOf(data.value.exercises, lessonId) ?? {}, exerciseId)
    return record ? { attempts: record.attempts, completedAt: record.completedAt } : null
  }

  const isCompleted = (lessonId) => known.has(lessonId) && Boolean(recordOf(data.value.lessons, lessonId)?.completedAt)
  const isBookmarked = (lessonId) => known.has(lessonId) && recordOf(data.value.bookmarks, lessonId) !== undefined

  return {
    today,
    canSave,
    loadFailed,

    visitLesson,
    completeLesson,
    uncompleteLesson,
    attemptExercise,
    completeExercise,
    recordQuiz,
    toggleBookmark,
    completePhase,
    reset,
    refreshToday,
    replace,
    reload: load,
    snapshot,

    lessonTotals,
    moduleProgress,
    streak,
    activity,
    recentLessons,
    bookmarkedLessons,
    exerciseTotals,
    quizResults,
    quizSummary,
    weakTopics,
    continueWith,
    isEmpty,
    stored,
    isCompleted,
    isBookmarked,
    phasesOf,
    quizOf,
    exerciseOf,
  }
})
