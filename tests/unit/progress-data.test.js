// Tests for the pure functions that clean saved progress and work figures out
// of it. They need no store and no clock: data in, answer out.
import { describe, expect, it } from 'vitest'
import {
  PHASES,
  PROGRESS_VERSION,
  RECENT_LIMIT,
  WEAK_TOPIC_THRESHOLD,
  bookmarkedLessons,
  catalogLessons,
  cleanProgress,
  continueWith,
  emptyProgress,
  exerciseTotals,
  isEmptyProgress,
  isId,
  lessonTotals,
  migrateProgress,
  moduleProgress,
  percent,
  quizResults,
  quizSummary,
  recentLessons,
  recordOf,
  storedCounts,
  weakTopics,
} from '@/utils/progress'
import { modules } from './fixtures/curriculum'

const catalog = catalogLessons(modules)

/** Progress with the given parts filled in and the rest empty. */
const progressWith = (parts) => ({ ...emptyProgress(), ...parts })

const opened = (at, completedAt = null) => ({ firstVisitedAt: at, lastVisitedAt: at, completedAt })
const score = (correct, total, at = 1) => ({ correct, total, at })
const quiz = (last, best = last, attempts = 1) => ({ attempts, last, best })

describe('emptyProgress', () => {
  it('has every section and nothing in any of them', () => {
    expect(emptyProgress()).toEqual({ lessons: {}, exercises: {}, quizzes: {}, bookmarks: {}, phases: {}, activeDays: [] })
    expect(isEmptyProgress(emptyProgress())).toBe(true)
  })

  it('gives a new object each time, so one learner cannot leak into another', () => {
    const first = emptyProgress()
    first.lessons.x = 1

    expect(emptyProgress().lessons).toEqual({})
  })
})

describe('isEmptyProgress', () => {
  it.each([
    ['a lesson', { lessons: { 'arrays-intro': opened(1) } }],
    ['an exercise', { exercises: { 'arrays-intro': { first: { attempts: 1, completedAt: null } } } }],
    ['a quiz', { quizzes: { 'arrays-intro': quiz(score(1, 2)) } }],
    ['a bookmark', { bookmarks: { 'arrays-intro': 5 } }],
    ['a finished phase', { phases: { 'arrays-intro': { learn: 5 } } }],
    ['an active day', { activeDays: ['2026-12-11'] }],
  ])('is false as soon as there is %s', (label, parts) => {
    expect(isEmptyProgress(progressWith(parts))).toBe(false)
  })
})

describe('isId', () => {
  it.each(['arrays-intro', 'loops', 'big-o-2', 'a'])('accepts %s', (id) => {
    expect(isId(id)).toBe(true)
  })

  it.each([
    ['an empty string', ''],
    ['capital letters', 'Arrays-Intro'],
    ['a space', 'arrays intro'],
    ['a leading hyphen', '-arrays'],
    ['a doubled hyphen', 'arrays--intro'],
    ['a path', '../secrets'],
    ['__proto__', '__proto__'],
    ['a number', 12],
    ['nothing', null],
    ['an id longer than any real one', 'a'.repeat(81)],
  ])('rejects %s', (label, value) => {
    expect(isId(value)).toBe(false)
  })
})

describe('cleanProgress', () => {
  it.each([
    ['nothing', null],
    ['an undefined value', undefined],
    ['a string', 'progress'],
    ['a number', 7],
    ['an array', [1, 2, 3]],
    ['an empty object', {}],
  ])('turns %s into empty progress', (label, raw) => {
    expect(cleanProgress(raw)).toEqual(emptyProgress())
  })

  it('keeps well-formed progress exactly as it is', () => {
    const good = {
      lessons: {
        'arrays-intro': { firstVisitedAt: 100, lastVisitedAt: 300, completedAt: 250 },
        'array-reading': { firstVisitedAt: 400, lastVisitedAt: 400, completedAt: null },
      },
      exercises: {
        'arrays-intro': { 'sum-the-list': { attempts: 3, completedAt: 280 }, 'find-largest': { attempts: 1, completedAt: null } },
      },
      quizzes: { 'arrays-intro': { attempts: 2, last: score(3, 5, 290), best: score(4, 5, 260) } },
      bookmarks: { 'array-reading': 410 },
      phases: { 'arrays-intro': { learn: 120, experiment: 200, understand: 290 }, 'array-reading': { learn: 420 } },
      activeDays: ['2026-12-10', '2026-12-11'],
    }

    expect(cleanProgress(good)).toEqual(good)
  })

  it('changes nothing when cleaning what it has already cleaned', () => {
    const messy = {
      lessons: { 'arrays-intro': { lastVisitedAt: 300 }, 'Bad Id': opened(1), ok: 'nope' },
      quizzes: { 'arrays-intro': { last: score(2, 4, 9) } },
      activeDays: ['2026-12-11', '2026-12-09', '2026-12-11', 'tomorrow'],
    }
    const once = cleanProgress(messy)

    expect(cleanProgress(once)).toEqual(once)
  })

  it('returns a copy, never the object it was given', () => {
    const raw = { lessons: { 'arrays-intro': opened(1) }, activeDays: ['2026-12-11'] }
    const cleaned = cleanProgress(raw)

    expect(cleaned.lessons).not.toBe(raw.lessons)
    expect(cleaned.lessons['arrays-intro']).not.toBe(raw.lessons['arrays-intro'])
    expect(cleaned.activeDays).not.toBe(raw.activeDays)
  })

  it('drops sections that are the wrong kind of thing', () => {
    const raw = { lessons: ['arrays-intro'], exercises: 'none', quizzes: 4, bookmarks: null, activeDays: { 0: '2026-12-11' } }

    expect(cleanProgress(raw)).toEqual(emptyProgress())
  })

  it('drops entries whose id is not a real id', () => {
    const raw = {
      lessons: { 'Arrays Intro': opened(1), '': opened(1), '../x': opened(1), 'arrays-intro': opened(1) },
      bookmarks: { 'NOT-AN-ID': 5, 'arrays-intro': 5 },
    }
    const cleaned = cleanProgress(raw)

    expect(Object.keys(cleaned.lessons)).toEqual(['arrays-intro'])
    expect(Object.keys(cleaned.bookmarks)).toEqual(['arrays-intro'])
  })

  it('cannot be used to tamper with the object every object inherits from', () => {
    const raw = JSON.parse('{"lessons":{"__proto__":{"completedAt":1,"firstVisitedAt":1,"lastVisitedAt":1}}}')
    const cleaned = cleanProgress(raw)

    expect(Object.keys(cleaned.lessons)).toEqual([])
    expect({}.completedAt).toBeUndefined()
  })

  it('drops a lesson with no usable time, and fills in a missing visit time from the others', () => {
    const raw = {
      lessons: {
        'no-times': {},
        'bad-times': { firstVisitedAt: 'monday', lastVisitedAt: -5, completedAt: NaN },
        'only-last': { lastVisitedAt: 300 },
        'only-done': { completedAt: 200 },
        'bad-done': { firstVisitedAt: 100, lastVisitedAt: 150, completedAt: 'yes' },
      },
    }

    expect(cleanProgress(raw).lessons).toEqual({
      'only-last': { firstVisitedAt: 300, lastVisitedAt: 300, completedAt: null },
      'only-done': { firstVisitedAt: 200, lastVisitedAt: 200, completedAt: 200 },
      'bad-done': { firstVisitedAt: 100, lastVisitedAt: 150, completedAt: null },
    })
  })

  it('drops exercises that record nothing, and counts a solved exercise as tried at least once', () => {
    const raw = {
      exercises: {
        'arrays-intro': {
          untouched: { attempts: 0, completedAt: null },
          'bad-count': { attempts: -2, completedAt: null },
          'solved-no-count': { completedAt: 50 },
          fine: { attempts: 4, completedAt: null },
        },
        'array-reading': { untouched: { attempts: 0 } },
        'strings-intro': 'nope',
      },
    }

    expect(cleanProgress(raw).exercises).toEqual({
      'arrays-intro': {
        'solved-no-count': { attempts: 1, completedAt: 50 },
        fine: { attempts: 4, completedAt: null },
      },
    })
  })

  it.each([
    ['more right answers than questions', { correct: 6, total: 5, at: 1 }],
    ['no questions', { correct: 0, total: 0, at: 1 }],
    ['a negative score', { correct: -1, total: 5, at: 1 }],
    ['a score that is not a whole number', { correct: 2.5, total: 5, at: 1 }],
    ['no time', { correct: 2, total: 5 }],
    ['a percentage instead of a count', '80%'],
  ])('drops a quiz whose latest score has %s', (label, last) => {
    expect(cleanProgress({ quizzes: { 'arrays-intro': { attempts: 1, last, best: last } } }).quizzes).toEqual({})
  })

  it('repairs a quiz with a missing best score or a missing count of tries', () => {
    const raw = { quizzes: { 'arrays-intro': { last: score(3, 5, 9), best: { correct: 9, total: 5, at: 1 } } } }

    expect(cleanProgress(raw).quizzes).toEqual({
      'arrays-intro': { attempts: 1, last: score(3, 5, 9), best: score(3, 5, 9) },
    })
  })

  it('drops a bookmark with no usable time', () => {
    const raw = { bookmarks: { 'arrays-intro': 5, 'array-reading': 'yes', 'strings-intro': null, 'string-searching': -1 } }

    expect(cleanProgress(raw).bookmarks).toEqual({ 'arrays-intro': 5 })
  })

  it('keeps the phases that have a usable time, and drops everything else about phases', () => {
    const raw = {
      phases: {
        'arrays-intro': { learn: 100, experiment: 'yes', understand: 300, revise: 400 },
        'array-reading': { learn: -1 },
        'strings-intro': 'done',
        'Not An Id': { learn: 100 },
      },
    }

    expect(cleanProgress(raw).phases).toEqual({ 'arrays-intro': { learn: 100, understand: 300 } })
  })

  it('keeps each real active day once, oldest first', () => {
    const raw = { activeDays: ['2026-12-11', '2026-12-09', '2026-12-11', '2026-02-30', 'today', 5, null, '2026-12-10'] }

    expect(cleanProgress(raw).activeDays).toEqual(['2026-12-09', '2026-12-10', '2026-12-11'])
  })

  it('ignores sections it does not know about', () => {
    expect(cleanProgress({ interviews: { a: 1 }, theme: 'dark' })).toEqual(emptyProgress())
  })
})

describe('migrateProgress', () => {
  it('is at version 2, which added the phases of a lesson', () => {
    expect(PROGRESS_VERSION).toBe(2)
    expect(PHASES).toEqual(['learn', 'experiment', 'understand'])
  })

  it('brings version 1 data up to date: phases start empty and everything else is kept', () => {
    const old = {
      lessons: { 'arrays-intro': { firstVisitedAt: 1, lastVisitedAt: 2, completedAt: 2 } },
      exercises: {},
      quizzes: { 'arrays-intro': { attempts: 1, last: { correct: 3, total: 5, at: 2 }, best: { correct: 3, total: 5, at: 2 } } },
      bookmarks: { 'arrays-intro': 1 },
      activeDays: ['2026-12-10'],
    }
    const migrated = migrateProgress(old, 1)

    expect(migrated).toEqual({ ...old, phases: {} })
    expect(cleanProgress(migrated)).toEqual({ ...old, phases: {} })
    // The data handed in is not altered.
    expect(old.phases).toBeUndefined()
  })

  it('returns data from the current version unchanged', () => {
    const data = { lessons: {} }

    expect(migrateProgress(data, PROGRESS_VERSION)).toBe(data)
  })

  it('gives up on a version it has no way to convert', () => {
    expect(migrateProgress({ lessons: {} }, 0)).toBeNull()
  })
})

describe('catalogLessons', () => {
  it('lists every lesson in teaching order, with its topic', () => {
    expect(catalog.map((lesson) => lesson.id)).toEqual([
      'arrays-intro',
      'array-reading',
      'array-inserting',
      'strings-intro',
      'string-searching',
    ])
    expect(catalog[3]).toEqual({
      id: 'strings-intro',
      title: 'What is a string?',
      moduleId: 'strings',
      moduleTitle: 'Strings',
    })
  })

  it('is empty when no topic has lessons', () => {
    expect(catalogLessons([{ id: 'arrays', title: 'Arrays', lessons: [] }])).toEqual([])
  })
})

describe('recordOf', () => {
  it('finds what is recorded under an id', () => {
    expect(recordOf({ 'arrays-intro': 5 }, 'arrays-intro')).toBe(5)
  })

  it('finds nothing under a name every object happens to have', () => {
    expect(recordOf({}, 'constructor')).toBeUndefined()
    expect(recordOf({}, 'toString')).toBeUndefined()
  })
})

describe('lessonTotals', () => {
  it('counts nothing against an empty curriculum', () => {
    const progress = progressWith({ lessons: { 'arrays-intro': opened(1, 2) } })

    expect(lessonTotals([], progress)).toEqual({ total: 0, opened: 0, completed: 0 })
  })

  it('counts every lesson that exists, with none opened or finished at first', () => {
    expect(lessonTotals(catalog, emptyProgress())).toEqual({ total: 5, opened: 0, completed: 0 })
  })

  it('counts opened and finished lessons', () => {
    const progress = progressWith({
      lessons: { 'arrays-intro': opened(1, 2), 'array-reading': opened(3), 'strings-intro': opened(4, 5) },
    })

    expect(lessonTotals(catalog, progress)).toEqual({ total: 5, opened: 3, completed: 2 })
  })

  it('leaves out progress on lessons that are not in the curriculum', () => {
    const progress = progressWith({
      lessons: { 'arrays-intro': opened(1, 2), 'a-lesson-that-was-removed': opened(3, 4), constructor: opened(5, 6) },
    })

    expect(lessonTotals(catalog, progress)).toEqual({ total: 5, opened: 1, completed: 1 })
  })
})

describe('moduleProgress', () => {
  it('lists only topics that have lessons, in teaching order', () => {
    expect(moduleProgress(modules, emptyProgress())).toEqual([
      { id: 'arrays', title: 'Arrays', level: 'beginner', total: 3, completed: 0 },
      { id: 'strings', title: 'Strings', level: 'beginner', total: 2, completed: 0 },
    ])
  })

  it('counts finished lessons topic by topic', () => {
    const progress = progressWith({
      lessons: {
        'arrays-intro': opened(1, 2),
        'array-reading': opened(3),
        'strings-intro': opened(4, 5),
        'string-searching': opened(6, 7),
      },
    })

    expect(moduleProgress(modules, progress).map((module) => [module.id, module.completed, module.total])).toEqual([
      ['arrays', 1, 3],
      ['strings', 2, 2],
    ])
  })

  it('is empty when no topic has lessons', () => {
    expect(moduleProgress([{ id: 'arrays', title: 'Arrays', level: 'beginner', lessons: [] }], emptyProgress())).toEqual([])
  })
})

describe('recentLessons', () => {
  it('is empty when nothing was opened', () => {
    expect(recentLessons(catalog, emptyProgress())).toEqual([])
  })

  it('lists opened lessons, the most recently opened first', () => {
    const progress = progressWith({
      lessons: {
        'arrays-intro': { firstVisitedAt: 10, lastVisitedAt: 500, completedAt: 400 },
        'strings-intro': { firstVisitedAt: 20, lastVisitedAt: 900, completedAt: null },
        'array-reading': { firstVisitedAt: 30, lastVisitedAt: 30, completedAt: null },
      },
    })

    expect(recentLessons(catalog, progress).map((lesson) => [lesson.id, lesson.lastVisitedAt, lesson.completed])).toEqual([
      ['strings-intro', 900, false],
      ['arrays-intro', 500, true],
      ['array-reading', 30, false],
    ])
  })

  it('carries the title and the topic of each lesson', () => {
    const [lesson] = recentLessons(catalog, progressWith({ lessons: { 'strings-intro': opened(5) } }))

    expect(lesson).toMatchObject({ title: 'What is a string?', moduleTitle: 'Strings' })
  })

  it('stops at the limit, keeping the most recent', () => {
    const many = [{ id: 'big', title: 'Big', lessons: Array.from({ length: 12 }, (unused, n) => ({ id: `lesson-${n}`, title: `Lesson ${n}` })) }]
    const lessons = Object.fromEntries(many[0].lessons.map((lesson, n) => [lesson.id, opened(100 + n)]))
    const recent = recentLessons(catalogLessons(many), progressWith({ lessons }))

    expect(RECENT_LIMIT).toBe(8)
    expect(recent).toHaveLength(RECENT_LIMIT)
    expect(recent[0].id).toBe('lesson-11')
    expect(recent.at(-1).id).toBe('lesson-4')
  })

  it('keeps teaching order between lessons opened at the very same moment', () => {
    const progress = progressWith({ lessons: { 'strings-intro': opened(7), 'arrays-intro': opened(7) } })

    expect(recentLessons(catalog, progress).map((lesson) => lesson.id)).toEqual(['arrays-intro', 'strings-intro'])
  })

  it('leaves out lessons that are not in the curriculum', () => {
    const progress = progressWith({ lessons: { 'a-lesson-that-was-removed': opened(999), 'arrays-intro': opened(1) } })

    expect(recentLessons(catalog, progress).map((lesson) => lesson.id)).toEqual(['arrays-intro'])
  })
})

describe('bookmarkedLessons', () => {
  it('lists bookmarks, the most recently added first', () => {
    const progress = progressWith({
      lessons: { 'strings-intro': opened(1, 2) },
      bookmarks: { 'arrays-intro': 100, 'strings-intro': 300, 'array-inserting': 200, 'not-in-the-curriculum': 400 },
    })

    expect(bookmarkedLessons(catalog, progress).map((lesson) => [lesson.id, lesson.bookmarkedAt, lesson.completed])).toEqual([
      ['strings-intro', 300, true],
      ['array-inserting', 200, false],
      ['arrays-intro', 100, false],
    ])
  })

  it('keeps a bookmark made at time zero', () => {
    expect(bookmarkedLessons(catalog, progressWith({ bookmarks: { 'arrays-intro': 0 } }))).toHaveLength(1)
  })
})

describe('exerciseTotals', () => {
  it('counts exercises tried and solved in lessons that exist', () => {
    const progress = progressWith({
      exercises: {
        'arrays-intro': { first: { attempts: 2, completedAt: 5 }, second: { attempts: 1, completedAt: null } },
        'strings-intro': { first: { attempts: 1, completedAt: 9 } },
        'a-lesson-that-was-removed': { first: { attempts: 1, completedAt: 9 } },
      },
    })

    expect(exerciseTotals(catalog, progress)).toEqual({ attempted: 3, completed: 2 })
  })

  it('is zero when nothing was tried', () => {
    expect(exerciseTotals(catalog, emptyProgress())).toEqual({ attempted: 0, completed: 0 })
  })
})

describe('percent', () => {
  it.each([
    [0, 5, 0],
    [1, 3, 33],
    [2, 3, 67],
    [3, 5, 60],
    [5, 5, 100],
  ])('gives %i out of %i as %i%%', (correct, total, expected) => {
    expect(percent({ correct, total })).toBe(expected)
  })
})

describe('quizResults and quizSummary', () => {
  const progress = progressWith({
    quizzes: {
      'arrays-intro': quiz(score(3, 5, 100), score(4, 5, 50), 3),
      'strings-intro': quiz(score(5, 5, 200)),
      'a-lesson-that-was-removed': quiz(score(1, 5, 300)),
    },
  })

  it('lists the latest and best score for each lesson, most recently taken first', () => {
    expect(quizResults(catalog, progress)).toEqual([
      {
        lesson: catalog[3],
        attempts: 1,
        last: { correct: 5, total: 5, at: 200, percent: 100 },
        best: { correct: 5, total: 5, at: 200, percent: 100 },
      },
      {
        lesson: catalog[0],
        attempts: 3,
        last: { correct: 3, total: 5, at: 100, percent: 60 },
        best: { correct: 4, total: 5, at: 50, percent: 80 },
      },
    ])
  })

  it('adds up quizzes taken and tries, and averages the best scores', () => {
    expect(quizSummary(quizResults(catalog, progress))).toEqual({ taken: 2, attempts: 4, averageBest: 90 })
  })

  it('has no average when no quiz was taken', () => {
    expect(quizSummary([])).toEqual({ taken: 0, attempts: 0, averageBest: null })
  })
})

describe('weakTopics', () => {
  it('sets the bar at 70%', () => {
    expect(WEAK_TOPIC_THRESHOLD).toBe(70)
  })

  it('lists nothing when no quiz was taken', () => {
    expect(weakTopics(modules, emptyProgress())).toEqual([])
  })

  it('lists a topic whose latest scores average below the bar', () => {
    const progress = progressWith({
      quizzes: { 'arrays-intro': quiz(score(2, 5)), 'array-reading': quiz(score(3, 5)) },
    })

    expect(weakTopics(modules, progress)).toEqual([{ id: 'arrays', title: 'Arrays', percent: 50, quizzes: 2 }])
  })

  it('does not list a topic that is exactly on the bar', () => {
    const progress = progressWith({ quizzes: { 'arrays-intro': quiz(score(7, 10)) } })

    expect(weakTopics(modules, progress)).toEqual([])
  })

  it('goes by the latest score, not the best', () => {
    const slipped = progressWith({ quizzes: { 'arrays-intro': quiz(score(2, 5), score(5, 5), 2) } })
    const improved = progressWith({ quizzes: { 'arrays-intro': quiz(score(5, 5), score(5, 5), 2) } })

    expect(weakTopics(modules, slipped).map((topic) => topic.id)).toEqual(['arrays'])
    expect(weakTopics(modules, improved)).toEqual([])
  })

  it('averages only the quizzes that were taken', () => {
    // One strong quiz out of three lessons is still a strong topic.
    const progress = progressWith({ quizzes: { 'arrays-intro': quiz(score(5, 5)) } })

    expect(weakTopics(modules, progress)).toEqual([])
  })

  it('lists the weakest topic first', () => {
    const progress = progressWith({
      quizzes: { 'arrays-intro': quiz(score(3, 5)), 'strings-intro': quiz(score(1, 5)) },
    })

    expect(weakTopics(modules, progress).map((topic) => [topic.id, topic.percent])).toEqual([
      ['strings', 20],
      ['arrays', 60],
    ])
  })

  it('judges by the figure it shows, so a topic never reads "70%" and weak at once', () => {
    // 67% and 71% average 69%: weak. 70% and 69.7% (shown as 70%) average 70%: not weak.
    const shown69 = progressWith({ quizzes: { 'arrays-intro': quiz(score(2, 3)), 'array-reading': quiz(score(5, 7)) } })
    const shown70 = progressWith({ quizzes: { 'arrays-intro': quiz(score(7, 10)), 'array-reading': quiz(score(69, 99)) } })

    expect(weakTopics(modules, shown69).map((topic) => topic.percent)).toEqual([69])
    expect(weakTopics(modules, shown70)).toEqual([])
  })

  it('takes a different bar when given one', () => {
    const progress = progressWith({ quizzes: { 'arrays-intro': quiz(score(4, 5)) } })

    expect(weakTopics(modules, progress, 90).map((topic) => topic.id)).toEqual(['arrays'])
  })
})

describe('continueWith', () => {
  const ids = (next) => [next.kind, next.lesson?.id ?? null]

  it('has nothing to suggest when the curriculum has no lessons', () => {
    expect(continueWith([], emptyProgress())).toBeNull()
  })

  it('starts with the first lesson when nothing was opened', () => {
    expect(ids(continueWith(catalog, emptyProgress()))).toEqual(['start', 'arrays-intro'])
  })

  it('resumes the lesson opened most recently when it is not finished', () => {
    const progress = progressWith({
      lessons: { 'arrays-intro': opened(1, 2), 'strings-intro': opened(9), 'array-reading': opened(5) },
    })

    expect(ids(continueWith(catalog, progress))).toEqual(['resume', 'strings-intro'])
  })

  it('moves on to the next lesson when the latest one is finished, and says which was finished', () => {
    const next = continueWith(catalog, progressWith({ lessons: { 'arrays-intro': opened(1, 2) } }))

    expect(ids(next)).toEqual(['next', 'array-reading'])
    expect(next.after.id).toBe('arrays-intro')
  })

  it('skips lessons that are already finished', () => {
    const progress = progressWith({
      lessons: { 'array-reading': opened(1, 2), 'arrays-intro': opened(5, 6), 'array-inserting': opened(3, 4) },
    })

    expect(ids(continueWith(catalog, progress))).toEqual(['next', 'strings-intro'])
  })

  it('goes back to the first unfinished lesson when nothing is left after the latest one', () => {
    const progress = progressWith({ lessons: { 'string-searching': opened(5, 6) } })

    expect(ids(continueWith(catalog, progress))).toEqual(['next', 'arrays-intro'])
  })

  it('says so when every lesson is finished', () => {
    const lessons = Object.fromEntries(catalog.map((lesson, n) => [lesson.id, opened(n + 1, n + 2)]))

    expect(continueWith(catalog, progressWith({ lessons }))).toEqual({ kind: 'finished', lesson: null })
  })

  it('pays no attention to lessons that are not in the curriculum', () => {
    const progress = progressWith({ lessons: { 'a-lesson-that-was-removed': opened(999) } })

    expect(ids(continueWith(catalog, progress))).toEqual(['start', 'arrays-intro'])
  })
})

describe('storedCounts', () => {
  it('is all zeros for empty progress', () => {
    expect(storedCounts(emptyProgress())).toEqual({
      lessonsOpened: 0,
      lessonsFinished: 0,
      exercisesTried: 0,
      exercisesSolved: 0,
      quizzesTaken: 0,
      bookmarks: 0,
      activeDays: 0,
    })
  })

  it('counts everything that is stored, even for lessons that no longer exist', () => {
    const progress = progressWith({
      lessons: { 'arrays-intro': opened(1, 2), 'array-reading': opened(3), 'a-lesson-that-was-removed': opened(4, 5) },
      exercises: { 'arrays-intro': { first: { attempts: 2, completedAt: 5 }, second: { attempts: 1, completedAt: null } } },
      quizzes: { 'arrays-intro': quiz(score(3, 5)) },
      bookmarks: { 'arrays-intro': 1, 'strings-intro': 2 },
      activeDays: ['2026-12-10', '2026-12-11'],
    })

    expect(storedCounts(progress)).toEqual({
      lessonsOpened: 3,
      lessonsFinished: 2,
      exercisesTried: 2,
      exercisesSolved: 1,
      quizzesTaken: 1,
      bookmarks: 2,
      activeDays: 2,
    })
  })
})
