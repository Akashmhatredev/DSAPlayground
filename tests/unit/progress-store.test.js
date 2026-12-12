// The progress store, driven through its actions against a small stand-in
// curriculum (the real one has no lessons yet).
import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { storage } from '@/services/storage'
import { ACTIVITY_DAYS, PROGRESS_KEY, useProgressStore } from '@/stores/progress'

vi.mock('@/content/curriculum', async () => ({ ...(await import('./fixtures/curriculum')) }))

const SAVED_KEY = 'dsa:progress'

/** A moment on a day in December 2026, in the test machine's own time zone. */
const at = (day, hour = 10, minute = 0) => new Date(2026, 11, day, hour, minute)

/** A store as a newly opened tab would have it: created fresh, loading whatever is saved. */
const openStore = () => useProgressStore(createPinia())

/** What is saved on the device, parsed, or null. */
const saved = () => JSON.parse(localStorage.getItem(SAVED_KEY))

const saveDirectly = (data, version = 1) => localStorage.setItem(SAVED_KEY, JSON.stringify({ version, data }))

const otherTabChanged = () =>
  window.dispatchEvent(new StorageEvent('storage', { key: SAVED_KEY, storageArea: localStorage }))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(at(11))
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  storage.remove(PROGRESS_KEY)
  localStorage.clear()
})

describe('a new store', () => {
  it('has nothing recorded: no sample data, no starting numbers', () => {
    const progress = openStore()

    expect(progress.isEmpty).toBe(true)
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 0, completed: 0 })
    expect(progress.exerciseTotals).toEqual({ attempted: 0, completed: 0 })
    expect(progress.streak).toEqual({ current: 0, longest: 0, lastActiveDay: null, activeToday: false })
    expect(progress.recentLessons).toEqual([])
    expect(progress.bookmarkedLessons).toEqual([])
    expect(progress.quizResults).toEqual([])
    expect(progress.quizSummary).toEqual({ taken: 0, attempts: 0, averageBest: null })
    expect(progress.weakTopics).toEqual([])
    expect(Object.values(progress.stored).every((number) => number === 0)).toBe(true)
  })

  it('saves nothing until the learner does something', () => {
    openStore()

    expect(localStorage.length).toBe(0)
  })

  it('knows what today is', () => {
    expect(openStore().today).toBe('2026-12-11')
  })

  it('can save on a device with working storage, and found nothing unreadable', () => {
    const progress = openStore()

    expect(progress.canSave).toBe(true)
    expect(progress.loadFailed).toBe(false)
  })

  it('suggests starting with the first lesson', () => {
    const { continueWith } = openStore()

    expect(continueWith.kind).toBe('start')
    expect(continueWith.lesson.id).toBe('arrays-intro')
  })

  it('measures progress only through topics that have lessons', () => {
    expect(openStore().moduleProgress.map((module) => [module.id, module.completed, module.total])).toEqual([
      ['arrays', 0, 3],
      ['strings', 0, 2],
    ])
  })
})

describe('visitLesson', () => {
  it('records that a lesson was opened, and when', () => {
    const progress = openStore()

    expect(progress.visitLesson('arrays-intro')).toBe(true)

    expect(progress.lessonTotals).toEqual({ total: 5, opened: 1, completed: 0 })
    expect(saved().data.lessons['arrays-intro']).toEqual({
      firstVisitedAt: at(11).getTime(),
      lastVisitedAt: at(11).getTime(),
      completedAt: null,
    })
  })

  it('keeps the first visit and moves the last visit on a return', () => {
    const progress = openStore()
    progress.visitLesson('arrays-intro')

    vi.setSystemTime(at(12, 15))
    progress.visitLesson('arrays-intro')

    expect(saved().data.lessons['arrays-intro']).toMatchObject({
      firstVisitedAt: at(11).getTime(),
      lastVisitedAt: at(12, 15).getTime(),
    })
    expect(progress.lessonTotals.opened).toBe(1)
  })

  it('does not count towards the streak: opening a page is not finishing something', () => {
    const progress = openStore()

    progress.visitLesson('arrays-intro')

    expect(progress.streak.current).toBe(0)
    expect(saved().data.activeDays).toEqual([])
  })

  it.each([
    ['a lesson that is not in the curriculum', 'heaps-intro'],
    ['a topic id', 'arrays'],
    ['a name every object has', 'constructor'],
    ['an empty id', ''],
    ['nothing', undefined],
  ])('refuses %s and records nothing', (label, lessonId) => {
    const progress = openStore()

    expect(progress.visitLesson(lessonId)).toBe(false)

    expect(progress.isEmpty).toBe(true)
    expect(localStorage.length).toBe(0)
  })
})

describe('recently opened lessons', () => {
  it('lists them with the most recently opened first', () => {
    const progress = openStore()

    progress.visitLesson('arrays-intro')
    vi.setSystemTime(at(11, 11))
    progress.visitLesson('strings-intro')
    vi.setSystemTime(at(11, 12))
    progress.visitLesson('array-reading')

    expect(progress.recentLessons.map((lesson) => lesson.id)).toEqual(['array-reading', 'strings-intro', 'arrays-intro'])
  })

  it('moves a lesson back to the top when it is opened again, without listing it twice', () => {
    const progress = openStore()
    progress.visitLesson('arrays-intro')
    vi.setSystemTime(at(11, 11))
    progress.visitLesson('strings-intro')

    vi.setSystemTime(at(11, 12))
    progress.visitLesson('arrays-intro')

    expect(progress.recentLessons.map((lesson) => lesson.id)).toEqual(['arrays-intro', 'strings-intro'])
  })

  it('says which of them are finished', () => {
    const progress = openStore()
    progress.visitLesson('arrays-intro')
    progress.completeLesson('arrays-intro')
    vi.setSystemTime(at(11, 11))
    progress.visitLesson('strings-intro')

    expect(progress.recentLessons.map((lesson) => [lesson.title, lesson.completed])).toEqual([
      ['What is a string?', false],
      ['What is an array?', true],
    ])
  })
})

describe('completeLesson and uncompleteLesson', () => {
  it('records a lesson as finished and counts it everywhere', () => {
    const progress = openStore()
    progress.visitLesson('arrays-intro')

    vi.setSystemTime(at(11, 10, 30))
    expect(progress.completeLesson('arrays-intro')).toBe(true)

    expect(progress.isCompleted('arrays-intro')).toBe(true)
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 1, completed: 1 })
    expect(progress.moduleProgress[0]).toMatchObject({ id: 'arrays', completed: 1, total: 3 })
    expect(saved().data.lessons['arrays-intro'].completedAt).toBe(at(11, 10, 30).getTime())
  })

  it('counts the day towards the streak', () => {
    const progress = openStore()

    progress.completeLesson('arrays-intro')

    expect(progress.streak).toMatchObject({ current: 1, longest: 1, activeToday: true })
    expect(saved().data.activeDays).toEqual(['2026-12-11'])
  })

  it('counts a lesson finished without ever being opened as opened too', () => {
    const progress = openStore()

    progress.completeLesson('strings-intro')

    expect(progress.lessonTotals).toEqual({ total: 5, opened: 1, completed: 1 })
    expect(progress.recentLessons.map((lesson) => lesson.id)).toEqual(['strings-intro'])
  })

  it('keeps the first finishing time when finished again', () => {
    const progress = openStore()
    progress.completeLesson('arrays-intro')

    vi.setSystemTime(at(14))
    expect(progress.completeLesson('arrays-intro')).toBe(true)

    expect(saved().data.lessons['arrays-intro'].completedAt).toBe(at(11).getTime())
    expect(saved().data.activeDays).toEqual(['2026-12-11'])
    expect(progress.lessonTotals.completed).toBe(1)
  })

  it('takes "finished" back', () => {
    const progress = openStore()
    progress.completeLesson('arrays-intro')

    expect(progress.uncompleteLesson('arrays-intro')).toBe(true)

    expect(progress.isCompleted('arrays-intro')).toBe(false)
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 1, completed: 0 })
    expect(saved().data.lessons['arrays-intro'].completedAt).toBeNull()
  })

  it('still counts the day the lesson was finished on, after it is taken back', () => {
    const progress = openStore()
    progress.completeLesson('arrays-intro')

    progress.uncompleteLesson('arrays-intro')

    expect(progress.streak.current).toBe(1)
  })

  it('refuses to take back a lesson that is not finished', () => {
    const progress = openStore()
    progress.visitLesson('arrays-intro')

    expect(progress.uncompleteLesson('arrays-intro')).toBe(false)
    expect(progress.uncompleteLesson('strings-intro')).toBe(false)
    expect(progress.uncompleteLesson('heaps-intro')).toBe(false)
  })

  it('refuses a lesson that is not in the curriculum', () => {
    const progress = openStore()

    expect(progress.completeLesson('heaps-intro')).toBe(false)
    expect(progress.isCompleted('heaps-intro')).toBe(false)
    expect(progress.isEmpty).toBe(true)
  })

  it('marks a whole topic as done when its last lesson is finished', () => {
    const progress = openStore()

    progress.completeLesson('strings-intro')
    progress.completeLesson('string-searching')

    expect(progress.moduleProgress.find((module) => module.id === 'strings')).toMatchObject({ completed: 2, total: 2 })
  })
})

describe('exercises', () => {
  it('counts a failed try without counting the exercise as solved', () => {
    const progress = openStore()

    expect(progress.attemptExercise('arrays-intro', 'sum-the-list')).toBe(true)
    progress.attemptExercise('arrays-intro', 'sum-the-list')

    expect(progress.exerciseTotals).toEqual({ attempted: 1, completed: 0 })
    expect(saved().data.exercises['arrays-intro']['sum-the-list']).toEqual({ attempts: 2, completedAt: null })
  })

  it('does not count a failed try towards the streak', () => {
    const progress = openStore()

    progress.attemptExercise('arrays-intro', 'sum-the-list')

    expect(progress.streak.current).toBe(0)
  })

  it('records a solved exercise, counting the winning try', () => {
    const progress = openStore()
    progress.attemptExercise('arrays-intro', 'sum-the-list')

    expect(progress.completeExercise('arrays-intro', 'sum-the-list')).toBe(true)

    expect(progress.exerciseTotals).toEqual({ attempted: 1, completed: 1 })
    expect(saved().data.exercises['arrays-intro']['sum-the-list']).toEqual({
      attempts: 2,
      completedAt: at(11).getTime(),
    })
  })

  it('counts solving towards the streak', () => {
    const progress = openStore()

    progress.completeExercise('arrays-intro', 'sum-the-list')

    expect(progress.streak).toMatchObject({ current: 1, activeToday: true })
  })

  it('keeps the first solving time when solved again, and counts that day too', () => {
    const progress = openStore()
    progress.completeExercise('arrays-intro', 'sum-the-list')

    vi.setSystemTime(at(12))
    progress.completeExercise('arrays-intro', 'sum-the-list')

    expect(saved().data.exercises['arrays-intro']['sum-the-list']).toEqual({
      attempts: 2,
      completedAt: at(11).getTime(),
    })
    expect(progress.exerciseTotals).toEqual({ attempted: 1, completed: 1 })
    expect(progress.streak.current).toBe(2)
  })

  it('keeps exercises of different lessons apart, even with the same id', () => {
    const progress = openStore()

    progress.completeExercise('arrays-intro', 'warm-up')
    progress.attemptExercise('strings-intro', 'warm-up')

    expect(progress.exerciseTotals).toEqual({ attempted: 2, completed: 1 })
  })

  it.each([
    ['a lesson that is not in the curriculum', 'heaps-intro', 'sum-the-list'],
    ['an exercise id that is not an id', 'arrays-intro', 'Sum The List'],
    ['a missing exercise id', 'arrays-intro', undefined],
    ['an exercise called __proto__', 'arrays-intro', '__proto__'],
  ])('refuses %s', (label, lessonId, exerciseId) => {
    const progress = openStore()

    expect(progress.attemptExercise(lessonId, exerciseId)).toBe(false)
    expect(progress.completeExercise(lessonId, exerciseId)).toBe(false)
    expect(progress.isEmpty).toBe(true)
  })
})

describe('recordQuiz', () => {
  it('records the first score as both the latest and the best', () => {
    const progress = openStore()

    expect(progress.recordQuiz('arrays-intro', { correct: 3, total: 5 })).toBe(true)

    const [result] = progress.quizResults
    expect(result.lesson.id).toBe('arrays-intro')
    expect(result.attempts).toBe(1)
    expect(result.last).toEqual({ correct: 3, total: 5, at: at(11).getTime(), percent: 60 })
    expect(result.best).toEqual(result.last)
  })

  it('keeps the best score when a later try is worse', () => {
    const progress = openStore()
    progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })

    vi.setSystemTime(at(12))
    progress.recordQuiz('arrays-intro', { correct: 2, total: 5 })

    const [result] = progress.quizResults
    expect(result.attempts).toBe(2)
    expect(result.last).toMatchObject({ correct: 2, percent: 40, at: at(12).getTime() })
    expect(result.best).toMatchObject({ correct: 4, percent: 80, at: at(11).getTime() })
  })

  it('replaces the best score when a later try is better', () => {
    const progress = openStore()
    progress.recordQuiz('arrays-intro', { correct: 2, total: 5 })

    vi.setSystemTime(at(12))
    progress.recordQuiz('arrays-intro', { correct: 5, total: 5 })

    expect(progress.quizResults[0].best).toMatchObject({ correct: 5, percent: 100, at: at(12).getTime() })
  })

  it('keeps the earlier best on a tie', () => {
    const progress = openStore()
    progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })

    vi.setSystemTime(at(12))
    progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })

    expect(progress.quizResults[0].best.at).toBe(at(11).getTime())
  })

  it('compares scores fairly when the quiz changed length', () => {
    const progress = openStore()
    progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })

    progress.recordQuiz('arrays-intro', { correct: 7, total: 10 })

    expect(progress.quizResults[0].best).toMatchObject({ correct: 4, total: 5 })
  })

  it('never lets the latest and the best score become the same object', () => {
    const progress = openStore()
    progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })

    const { last, best } = saved().data.quizzes['arrays-intro']
    expect(last).toEqual(best)

    vi.setSystemTime(at(12))
    progress.recordQuiz('arrays-intro', { correct: 1, total: 5 })
    expect(saved().data.quizzes['arrays-intro'].best.correct).toBe(4)
  })

  it('counts towards the streak', () => {
    const progress = openStore()

    progress.recordQuiz('arrays-intro', { correct: 0, total: 5 })

    expect(progress.streak).toMatchObject({ current: 1, activeToday: true })
  })

  it('lists quizzes with the most recently taken first, and sums them up', () => {
    const progress = openStore()
    progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })
    vi.setSystemTime(at(11, 11))
    progress.recordQuiz('strings-intro', { correct: 5, total: 5 })
    vi.setSystemTime(at(11, 12))
    progress.recordQuiz('arrays-intro', { correct: 3, total: 5 })

    expect(progress.quizResults.map((result) => result.lesson.id)).toEqual(['arrays-intro', 'strings-intro'])
    expect(progress.quizSummary).toEqual({ taken: 2, attempts: 3, averageBest: 90 })
  })

  it.each([
    ['more right answers than questions', { correct: 6, total: 5 }],
    ['a quiz with no questions', { correct: 0, total: 0 }],
    ['a negative score', { correct: -1, total: 5 }],
    ['a score that is not a whole number', { correct: 2.5, total: 5 }],
    ['a percentage in place of a count', { correct: '80%', total: 5 }],
    ['a missing total', { correct: 3 }],
    ['no score at all', undefined],
  ])('refuses %s', (label, score) => {
    const progress = openStore()

    expect(progress.recordQuiz('arrays-intro', score)).toBe(false)
    expect(progress.isEmpty).toBe(true)
  })

  it('refuses a lesson that is not in the curriculum', () => {
    expect(openStore().recordQuiz('heaps-intro', { correct: 3, total: 5 })).toBe(false)
  })
})

describe('weak topics', () => {
  it('lists a topic once its latest quiz scores average below 70%', () => {
    const progress = openStore()

    progress.recordQuiz('arrays-intro', { correct: 2, total: 5 })
    progress.recordQuiz('strings-intro', { correct: 5, total: 5 })

    expect(progress.weakTopics).toEqual([{ id: 'arrays', title: 'Arrays', percent: 40, quizzes: 1 }])
  })

  it('takes a topic off the list when a later try brings it back up', () => {
    const progress = openStore()
    progress.recordQuiz('arrays-intro', { correct: 2, total: 5 })

    vi.setSystemTime(at(12))
    progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })

    expect(progress.weakTopics).toEqual([])
  })
})

describe('completePhase', () => {
  it('starts with no phase done', () => {
    expect(openStore().phasesOf('arrays-intro')).toEqual({ learn: false, experiment: false, understand: false })
  })

  it('records each phase of a lesson separately', () => {
    const progress = openStore()

    expect(progress.completePhase('arrays-intro', 'learn')).toBe(true)
    expect(progress.phasesOf('arrays-intro')).toEqual({ learn: true, experiment: false, understand: false })

    progress.completePhase('arrays-intro', 'understand')
    expect(progress.phasesOf('arrays-intro')).toEqual({ learn: true, experiment: false, understand: true })
    expect(progress.phasesOf('strings-intro')).toEqual({ learn: false, experiment: false, understand: false })
  })

  it('keeps the first time a phase was done', () => {
    const progress = openStore()
    progress.completePhase('arrays-intro', 'experiment')

    vi.setSystemTime(at(14))
    progress.completePhase('arrays-intro', 'experiment')

    expect(saved().data.phases['arrays-intro'].experiment).toBe(at(11).getTime())
  })

  it('does not by itself finish the lesson, open it or count towards the streak', () => {
    const progress = openStore()

    progress.completePhase('arrays-intro', 'learn')
    progress.completePhase('arrays-intro', 'experiment')
    progress.completePhase('arrays-intro', 'understand')

    expect(progress.isCompleted('arrays-intro')).toBe(false)
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 0, completed: 0 })
    expect(progress.streak.current).toBe(0)
    expect(progress.isEmpty).toBe(false)
  })

  it.each([
    ['a lesson that is not in the curriculum', 'heaps-intro', 'learn'],
    ['a phase that does not exist', 'arrays-intro', 'revise'],
    ['a missing phase', 'arrays-intro', undefined],
    ['a name every object has', 'arrays-intro', 'constructor'],
  ])('refuses %s', (label, lessonId, phase) => {
    const progress = openStore()

    expect(progress.completePhase(lessonId, phase)).toBe(false)
    expect(progress.isEmpty).toBe(true)
  })

  it('answers "nothing done" for a lesson that is not in the curriculum', () => {
    expect(openStore().phasesOf('heaps-intro')).toEqual({ learn: false, experiment: false, understand: false })
  })

  it('is read again after a change, not remembered from before', () => {
    const progress = openStore()
    expect(progress.phasesOf('arrays-intro').learn).toBe(false)

    progress.completePhase('arrays-intro', 'learn')

    expect(progress.phasesOf('arrays-intro').learn).toBe(true)
  })

  it('comes back after a reload, and goes when progress is erased', () => {
    const before = openStore()
    before.completePhase('arrays-intro', 'learn')

    const after = openStore()
    expect(after.phasesOf('arrays-intro').learn).toBe(true)

    after.reset()
    expect(after.phasesOf('arrays-intro').learn).toBe(false)
    expect(openStore().isEmpty).toBe(true)
  })
})

describe('quizOf', () => {
  it('has nothing for a lesson whose quiz was never taken', () => {
    expect(openStore().quizOf('arrays-intro')).toBeNull()
    expect(openStore().quizOf('heaps-intro')).toBeNull()
  })

  it('gives the latest and the best score of one lesson, with percentages', () => {
    const progress = openStore()
    progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })
    vi.setSystemTime(at(12))
    progress.recordQuiz('arrays-intro', { correct: 2, total: 5 })
    progress.recordQuiz('strings-intro', { correct: 5, total: 5 })

    expect(progress.quizOf('arrays-intro')).toMatchObject({
      attempts: 2,
      last: { correct: 2, total: 5, percent: 40 },
      best: { correct: 4, total: 5, percent: 80 },
    })
  })
})

describe('toggleBookmark', () => {
  it('bookmarks a lesson and says it is now bookmarked', () => {
    const progress = openStore()

    expect(progress.toggleBookmark('arrays-intro')).toBe(true)

    expect(progress.isBookmarked('arrays-intro')).toBe(true)
    expect(progress.bookmarkedLessons.map((lesson) => lesson.id)).toEqual(['arrays-intro'])
    expect(saved().data.bookmarks).toEqual({ 'arrays-intro': at(11).getTime() })
  })

  it('removes the bookmark on the second press and says it is gone', () => {
    const progress = openStore()
    progress.toggleBookmark('arrays-intro')

    expect(progress.toggleBookmark('arrays-intro')).toBe(false)

    expect(progress.isBookmarked('arrays-intro')).toBe(false)
    expect(progress.bookmarkedLessons).toEqual([])
    expect(saved().data.bookmarks).toEqual({})
  })

  it('lists the most recently bookmarked lesson first', () => {
    const progress = openStore()
    progress.toggleBookmark('arrays-intro')
    vi.setSystemTime(at(11, 11))
    progress.toggleBookmark('string-searching')

    expect(progress.bookmarkedLessons.map((lesson) => lesson.title)).toEqual([
      'Finding text inside text',
      'What is an array?',
    ])
  })

  it('does not count as opening the lesson, or towards the streak', () => {
    const progress = openStore()

    progress.toggleBookmark('arrays-intro')

    expect(progress.lessonTotals.opened).toBe(0)
    expect(progress.streak.current).toBe(0)
  })

  it('refuses a lesson that is not in the curriculum', () => {
    const progress = openStore()

    expect(progress.toggleBookmark('heaps-intro')).toBe(false)
    expect(progress.isBookmarked('heaps-intro')).toBe(false)
    expect(progress.isEmpty).toBe(true)
  })
})

describe('the lesson to continue with', () => {
  const next = (progress) => [progress.continueWith.kind, progress.continueWith.lesson?.id ?? null]

  it('follows the learner through the curriculum', () => {
    const progress = openStore()
    expect(next(progress)).toEqual(['start', 'arrays-intro'])

    progress.visitLesson('arrays-intro')
    expect(next(progress)).toEqual(['resume', 'arrays-intro'])

    progress.completeLesson('arrays-intro')
    expect(next(progress)).toEqual(['next', 'array-reading'])
    expect(progress.continueWith.after.id).toBe('arrays-intro')

    vi.setSystemTime(at(11, 11))
    progress.visitLesson('strings-intro')
    expect(next(progress)).toEqual(['resume', 'strings-intro'])
  })

  it('says so when every lesson is finished', () => {
    const progress = openStore()
    for (const id of ['arrays-intro', 'array-reading', 'array-inserting', 'strings-intro', 'string-searching']) {
      progress.completeLesson(id)
    }

    expect(progress.continueWith).toEqual({ kind: 'finished', lesson: null })
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 5, completed: 5 })
  })
})

describe('the streak', () => {
  it('grows by one for each day in a row on which something is finished', () => {
    const progress = openStore()

    vi.setSystemTime(at(9))
    progress.completeLesson('arrays-intro')
    vi.setSystemTime(at(10))
    progress.recordQuiz('arrays-intro', { correct: 5, total: 5 })
    vi.setSystemTime(at(11))
    progress.completeExercise('arrays-intro', 'sum-the-list')

    expect(progress.streak).toEqual({ current: 3, longest: 3, lastActiveDay: '2026-12-11', activeToday: true })
  })

  it('counts a day once, however much is finished on it', () => {
    const progress = openStore()

    progress.completeLesson('arrays-intro')
    progress.completeLesson('array-reading')
    progress.recordQuiz('arrays-intro', { correct: 5, total: 5 })

    expect(progress.streak.current).toBe(1)
    expect(saved().data.activeDays).toEqual(['2026-12-11'])
  })

  it('is still alive the next day, before anything is finished', () => {
    const progress = openStore()
    progress.completeLesson('arrays-intro')

    vi.setSystemTime(at(12, 8))
    progress.refreshToday()

    expect(progress.today).toBe('2026-12-12')
    expect(progress.streak).toMatchObject({ current: 1, activeToday: false })
  })

  it('is broken once a whole day is missed, and the longest run is remembered', () => {
    const progress = openStore()
    vi.setSystemTime(at(9))
    progress.completeLesson('arrays-intro')
    vi.setSystemTime(at(10))
    progress.completeLesson('array-reading')

    vi.setSystemTime(at(12))
    progress.refreshToday()

    expect(progress.streak).toMatchObject({ current: 0, longest: 2, lastActiveDay: '2026-12-10' })

    progress.completeLesson('array-inserting')
    expect(progress.streak).toMatchObject({ current: 1, longest: 2 })
  })

  it('notices midnight passing when the next thing is recorded', () => {
    const progress = openStore()
    vi.setSystemTime(at(11, 23, 59))
    progress.completeLesson('arrays-intro')

    vi.setSystemTime(at(12, 0, 1))
    progress.completeLesson('array-reading')

    expect(progress.today).toBe('2026-12-12')
    expect(progress.streak.current).toBe(2)
  })

  it('shows the last two weeks day by day', () => {
    const progress = openStore()
    vi.setSystemTime(at(9))
    progress.completeLesson('arrays-intro')
    vi.setSystemTime(at(11))
    progress.completeLesson('array-reading')

    expect(ACTIVITY_DAYS).toBe(14)
    expect(progress.activity).toHaveLength(14)
    expect(progress.activity.filter((entry) => entry.active).map((entry) => entry.day)).toEqual([
      '2026-12-09',
      '2026-12-11',
    ])
    expect(progress.activity.at(-1)).toEqual({ day: '2026-12-11', active: true, isToday: true })
  })
})

describe('figures that were already read', () => {
  // A figure is remembered until something it depends on changes. Each of
  // these is read once while empty, and must be different after the action.
  it.each([
    ['lessonTotals', (progress) => progress.visitLesson('arrays-intro')],
    ['moduleProgress', (progress) => progress.completeLesson('arrays-intro')],
    ['streak', (progress) => progress.completeLesson('arrays-intro')],
    ['activity', (progress) => progress.completeLesson('arrays-intro')],
    ['recentLessons', (progress) => progress.visitLesson('arrays-intro')],
    ['bookmarkedLessons', (progress) => progress.toggleBookmark('arrays-intro')],
    ['exerciseTotals', (progress) => progress.attemptExercise('arrays-intro', 'sum-the-list')],
    ['quizResults', (progress) => progress.recordQuiz('arrays-intro', { correct: 1, total: 5 })],
    ['quizSummary', (progress) => progress.recordQuiz('arrays-intro', { correct: 1, total: 5 })],
    ['weakTopics', (progress) => progress.recordQuiz('arrays-intro', { correct: 1, total: 5 })],
    ['continueWith', (progress) => progress.visitLesson('arrays-intro')],
    ['isEmpty', (progress) => progress.toggleBookmark('arrays-intro')],
    ['stored', (progress) => progress.visitLesson('arrays-intro')],
  ])('%s is worked out again after a change', (getter, act) => {
    const progress = openStore()
    const before = JSON.stringify(progress[getter])

    act(progress)

    expect(JSON.stringify(progress[getter])).not.toBe(before)
  })

  it('isCompleted and isBookmarked answer for the present, not for when they were first asked', () => {
    const progress = openStore()
    expect(progress.isCompleted('arrays-intro')).toBe(false)
    expect(progress.isBookmarked('arrays-intro')).toBe(false)

    progress.completeLesson('arrays-intro')
    progress.toggleBookmark('arrays-intro')

    expect(progress.isCompleted('arrays-intro')).toBe(true)
    expect(progress.isBookmarked('arrays-intro')).toBe(true)
  })

  it('a second step is noticed too: finishing a lesson that was already opened', () => {
    const progress = openStore()
    progress.visitLesson('arrays-intro')
    expect(progress.lessonTotals.completed).toBe(0)
    expect(progress.recentLessons[0].completed).toBe(false)

    progress.completeLesson('arrays-intro')

    expect(progress.lessonTotals.completed).toBe(1)
    expect(progress.recentLessons[0].completed).toBe(true)
    expect(progress.moduleProgress[0].completed).toBe(1)
  })
})

describe('what is stored', () => {
  it('counts everything recorded, ready to be shown before erasing', () => {
    const progress = openStore()
    progress.visitLesson('arrays-intro')
    progress.completeLesson('arrays-intro')
    progress.visitLesson('array-reading')
    progress.attemptExercise('arrays-intro', 'sum-the-list')
    progress.completeExercise('arrays-intro', 'find-largest')
    progress.recordQuiz('arrays-intro', { correct: 3, total: 5 })
    progress.toggleBookmark('strings-intro')

    expect(progress.isEmpty).toBe(false)
    expect(progress.stored).toEqual({
      lessonsOpened: 2,
      lessonsFinished: 1,
      exercisesTried: 2,
      exercisesSolved: 1,
      quizzesTaken: 1,
      bookmarks: 1,
      activeDays: 1,
    })
  })
})

describe('saving and loading', () => {
  it('saves under the "dsa:" prefix, with the version, after every action', () => {
    const progress = openStore()

    progress.visitLesson('arrays-intro')
    expect(Object.keys(localStorage)).toEqual([SAVED_KEY])
    expect(saved().version).toBe(2)
    expect(Object.keys(saved().data.lessons)).toEqual(['arrays-intro'])

    progress.toggleBookmark('strings-intro')
    expect(Object.keys(saved().data.bookmarks)).toEqual(['strings-intro'])
  })

  it('comes back exactly as it was after a reload', () => {
    const before = openStore()
    before.visitLesson('arrays-intro')
    before.completeLesson('arrays-intro')
    vi.setSystemTime(at(11, 11))
    before.visitLesson('strings-intro')
    before.completeExercise('arrays-intro', 'sum-the-list')
    before.recordQuiz('arrays-intro', { correct: 2, total: 5 })
    before.toggleBookmark('string-searching')

    const after = openStore()

    expect(after).not.toBe(before)
    expect(after.isEmpty).toBe(false)
    for (const getter of [
      'lessonTotals',
      'moduleProgress',
      'streak',
      'activity',
      'recentLessons',
      'bookmarkedLessons',
      'exerciseTotals',
      'quizResults',
      'quizSummary',
      'weakTopics',
      'continueWith',
      'stored',
    ]) {
      expect(after[getter], getter).toEqual(before[getter])
    }
  })

  it('starts from zero, without throwing, when the saved data is damaged', () => {
    localStorage.setItem(SAVED_KEY, '{"version":1,"data":{"lessons":')

    const progress = openStore()

    expect(progress.isEmpty).toBe(true)
    expect(progress.loadFailed).toBe(true)
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 0, completed: 0 })
  })

  it('keeps working after damaged data, and writes over it', () => {
    localStorage.setItem(SAVED_KEY, 'not json at all')
    const progress = openStore()

    expect(progress.completeLesson('arrays-intro')).toBe(true)

    expect(saved().data.lessons['arrays-intro'].completedAt).toBe(at(11).getTime())
    expect(openStore().loadFailed).toBe(false)
  })

  it('loads progress saved before phases existed, and loses none of it', () => {
    saveDirectly(
      {
        lessons: { 'arrays-intro': { firstVisitedAt: 100, lastVisitedAt: 200, completedAt: 150 } },
        exercises: {},
        quizzes: { 'arrays-intro': { attempts: 2, last: { correct: 3, total: 5, at: 200 }, best: { correct: 4, total: 5, at: 150 } } },
        bookmarks: { 'strings-intro': 120 },
        activeDays: ['2026-12-10', '2026-12-11'],
      },
      1,
    )

    const progress = openStore()

    expect(progress.loadFailed).toBe(false)
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 1, completed: 1 })
    expect(progress.quizOf('arrays-intro')).toMatchObject({ attempts: 2, best: { percent: 80 }, last: { percent: 60 } })
    expect(progress.bookmarkedLessons.map((lesson) => lesson.id)).toEqual(['strings-intro'])
    expect(progress.streak.current).toBe(2)
    expect(progress.phasesOf('arrays-intro')).toEqual({ learn: false, experiment: false, understand: false })
  })

  it('saves in the new format the next time something is recorded', () => {
    saveDirectly({ lessons: { 'arrays-intro': { firstVisitedAt: 100, lastVisitedAt: 200, completedAt: null } } }, 1)
    const progress = openStore()

    progress.completePhase('arrays-intro', 'learn')

    expect(saved().version).toBe(2)
    expect(saved().data.lessons['arrays-intro'].firstVisitedAt).toBe(100)
    expect(saved().data.phases).toEqual({ 'arrays-intro': { learn: at(11).getTime() } })
  })

  it('does not load data saved by a newer version', () => {
    saveDirectly({ lessons: { 'arrays-intro': { firstVisitedAt: 1, lastVisitedAt: 1, completedAt: 1 } } }, 3)

    const progress = openStore()

    expect(progress.isEmpty).toBe(true)
    expect(progress.loadFailed).toBe(true)
  })

  it('keeps the well-formed parts of saved data and drops the rest', () => {
    saveDirectly({
      lessons: {
        'arrays-intro': { firstVisitedAt: 100, lastVisitedAt: 200, completedAt: 150 },
        'array-reading': 'opened',
        'Not An Id': { firstVisitedAt: 1, lastVisitedAt: 1, completedAt: 1 },
      },
      quizzes: { 'arrays-intro': { attempts: 1, last: { correct: 9, total: 5, at: 1 } } },
      bookmarks: 'none',
      activeDays: ['2026-12-11', 'tomorrow'],
    })

    const progress = openStore()

    expect(progress.loadFailed).toBe(false)
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 1, completed: 1 })
    expect(progress.quizResults).toEqual([])
    expect(progress.bookmarkedLessons).toEqual([])
    expect(progress.streak.current).toBe(1)
  })

  it('never counts saved progress on a lesson that is not in the curriculum', () => {
    saveDirectly({
      lessons: { 'heaps-intro': { firstVisitedAt: 100, lastVisitedAt: 200, completedAt: 150 } },
      quizzes: { 'heaps-intro': { attempts: 1, last: { correct: 1, total: 5, at: 1 }, best: { correct: 1, total: 5, at: 1 } } },
      bookmarks: { 'heaps-intro': 100 },
      exercises: { 'heaps-intro': { first: { attempts: 1, completedAt: 100 } } },
    })

    const progress = openStore()

    expect(progress.lessonTotals).toEqual({ total: 5, opened: 0, completed: 0 })
    expect(progress.recentLessons).toEqual([])
    expect(progress.bookmarkedLessons).toEqual([])
    expect(progress.quizResults).toEqual([])
    expect(progress.weakTopics).toEqual([])
    expect(progress.exerciseTotals).toEqual({ attempted: 0, completed: 0 })
    expect(progress.continueWith.kind).toBe('start')
    // It is still stored, so it can still be erased.
    expect(progress.isEmpty).toBe(false)
    expect(progress.stored.lessonsOpened).toBe(1)
  })
})

describe('when the device will not save', () => {
  const blockStorage = () =>
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded', 'QuotaExceededError')
    })

  it('says so from the start when storage is blocked', () => {
    blockStorage()

    expect(openStore().canSave).toBe(false)
  })

  it('still works for the rest of the session', () => {
    blockStorage()
    const progress = openStore()

    expect(progress.completeLesson('arrays-intro')).toBe(true)
    progress.recordQuiz('arrays-intro', { correct: 5, total: 5 })

    expect(progress.canSave).toBe(false)
    expect(progress.lessonTotals.completed).toBe(1)
    expect(progress.streak.current).toBe(1)
    expect(localStorage.getItem(SAVED_KEY)).toBeNull()
  })

  it('notices when saving starts to fail part-way through', () => {
    const progress = openStore()
    progress.visitLesson('arrays-intro')
    expect(progress.canSave).toBe(true)

    blockStorage()
    progress.completeLesson('arrays-intro')

    expect(progress.canSave).toBe(false)
    expect(progress.lessonTotals.completed).toBe(1)
  })

  it('notices when saving works again', () => {
    const blocked = blockStorage()
    const progress = openStore()
    progress.completeLesson('arrays-intro')

    blocked.mockRestore()
    progress.visitLesson('array-reading')

    expect(progress.canSave).toBe(true)
    expect(Object.keys(saved().data.lessons)).toEqual(['arrays-intro', 'array-reading'])
  })
})

describe('reset', () => {
  function recordABitOfEverything(progress) {
    progress.visitLesson('arrays-intro')
    progress.completeLesson('arrays-intro')
    progress.completeExercise('arrays-intro', 'sum-the-list')
    progress.recordQuiz('arrays-intro', { correct: 2, total: 5 })
    progress.toggleBookmark('strings-intro')
  }

  it('erases everything recorded', () => {
    const progress = openStore()
    recordABitOfEverything(progress)

    progress.reset()

    expect(progress.isEmpty).toBe(true)
    expect(progress.lessonTotals).toEqual({ total: 5, opened: 0, completed: 0 })
    expect(progress.streak).toEqual({ current: 0, longest: 0, lastActiveDay: null, activeToday: false })
    expect(progress.recentLessons).toEqual([])
    expect(progress.bookmarkedLessons).toEqual([])
    expect(progress.quizResults).toEqual([])
    expect(progress.weakTopics).toEqual([])
    expect(progress.exerciseTotals).toEqual({ attempted: 0, completed: 0 })
    expect(progress.continueWith.kind).toBe('start')
  })

  it('erases it from the device too, so it does not come back on reload', () => {
    const progress = openStore()
    recordABitOfEverything(progress)

    progress.reset()

    expect(localStorage.getItem(SAVED_KEY)).toBeNull()
    expect(openStore().isEmpty).toBe(true)
  })

  it('erases saved progress on lessons that are no longer in the curriculum', () => {
    saveDirectly({ lessons: { 'heaps-intro': { firstVisitedAt: 1, lastVisitedAt: 1, completedAt: 1 } } })
    const progress = openStore()

    progress.reset()

    expect(progress.isEmpty).toBe(true)
    expect(localStorage.getItem(SAVED_KEY)).toBeNull()
  })

  it('clears the "could not be read" state along with the damaged data', () => {
    localStorage.setItem(SAVED_KEY, 'not json at all')
    const progress = openStore()

    progress.reset()

    expect(progress.loadFailed).toBe(false)
    expect(localStorage.getItem(SAVED_KEY)).toBeNull()
  })

  it('leaves the store ready to record again', () => {
    const progress = openStore()
    recordABitOfEverything(progress)
    progress.reset()

    progress.completeLesson('array-reading')

    expect(progress.lessonTotals).toEqual({ total: 5, opened: 1, completed: 1 })
    expect(Object.keys(saved().data.lessons)).toEqual(['array-reading'])
  })

  it('erases what was only held in memory when the device would not save', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded', 'QuotaExceededError')
    })
    const progress = openStore()
    progress.completeLesson('arrays-intro')

    progress.reset()

    expect(openStore().isEmpty).toBe(true)
  })
})

describe('two tabs', () => {
  it('shows what the other tab saved', () => {
    const here = openStore()
    const there = openStore()

    there.completeLesson('arrays-intro')
    otherTabChanged()

    expect(here.lessonTotals).toEqual({ total: 5, opened: 1, completed: 1 })
    expect(here.streak.current).toBe(1)
  })

  it('does not write anything back when it hears from the other tab', () => {
    const here = openStore()
    openStore().completeLesson('arrays-intro')
    const write = vi.spyOn(Storage.prototype, 'setItem')

    otherTabChanged()

    expect(here.lessonTotals.completed).toBe(1)
    expect(write).not.toHaveBeenCalled()
  })

  it('empties when the other tab erases everything', () => {
    const here = openStore()
    here.completeLesson('arrays-intro')

    localStorage.removeItem(SAVED_KEY)
    otherTabChanged()

    expect(here.isEmpty).toBe(true)
  })

  it('builds on what the other tab saved instead of overwriting it', () => {
    const here = openStore()
    const there = openStore()
    there.completeLesson('arrays-intro')
    otherTabChanged()

    here.completeLesson('array-reading')

    expect(Object.keys(saved().data.lessons)).toEqual(['arrays-intro', 'array-reading'])
  })

  it('ignores changes to other keys', () => {
    const here = openStore()
    here.visitLesson('arrays-intro')
    localStorage.setItem('dsa:preferences', '{}')

    window.dispatchEvent(new StorageEvent('storage', { key: 'dsa:preferences', storageArea: localStorage }))

    expect(here.lessonTotals.opened).toBe(1)
  })

  it('stops listening once the store is disposed of', () => {
    const here = openStore()
    here.$dispose()

    openStore().completeLesson('arrays-intro')
    otherTabChanged()

    expect(here.lessonTotals.completed).toBe(0)
  })
})
