// Revision: the spaced schedule, worked out over many days with the clock in
// the test's hands, and the weak-topic model on histories built by hand.
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { modules } from '@/content/curriculum'
import { lessonCatalog } from '@/content/lessons'
import { bank } from '@/interview/bank'
import { AHEAD_DAYS, INTERVALS, REVIEW_SIZE, afterReview, cleanRevision, emptyRevision, reviewQuestions, revisionQueue } from '@/revision/schedule'
import { MIN_EVIDENCE, RECENT_MOCKS, topicStanding, weakTopics } from '@/revision/weakness'
import { storage } from '@/services/storage'
import { useInterviewStore } from '@/stores/interview'
import { useProgressStore } from '@/stores/progress'
import { REVISION_KEY, useRevisionStore } from '@/stores/revision'
import { emptyProgress } from '@/utils/progress'

const at = (day, hour = 10) => new Date(2026, 11, day, hour).getTime()
const quiz = (correct, total, time) => ({ attempts: 1, last: { correct, total, at: time }, best: { correct, total, at: time } })

describe('the revision queue', () => {
  it('takes in a lesson when its quiz is first taken, due the next day', () => {
    const progress = { ...emptyProgress(), quizzes: { 'arrays-intro': quiz(4, 6, at(10)) } }
    const queue = revisionQueue(lessonCatalog, progress, emptyRevision(), '2026-12-10')

    expect(queue).toHaveLength(1)
    expect(queue[0]).toMatchObject({ box: 0, due: '2026-12-11', reviews: 0, lapses: 0, state: 'soon' })
    expect(revisionQueue(lessonCatalog, progress, emptyRevision(), '2026-12-11')[0].state).toBe('due')
    expect(revisionQueue(lessonCatalog, progress, emptyRevision(), '2026-12-30')[0].state).toBe('due')
  })

  it('leaves out lessons whose quiz was never taken', () => {
    expect(revisionQueue(lessonCatalog, emptyProgress(), emptyRevision(), '2026-12-10')).toEqual([])
  })

  it('says a review is due soon within a week, and later after that', () => {
    const revision = { items: { 'arrays-intro': { box: 4, due: '2026-12-25', last: '2026-12-10', reviews: 4, lapses: 0 } } }
    const progress = { ...emptyProgress(), quizzes: { 'arrays-intro': quiz(6, 6, at(1)) } }

    expect(revisionQueue(lessonCatalog, progress, revision, '2026-12-20')[0].state).toBe('soon')
    expect(revisionQueue(lessonCatalog, progress, revision, `2026-12-${25 - AHEAD_DAYS - 1}`)[0].state).toBe('later')
  })

  it('moves a lesson one box on for every review all right, waiting longer each time', () => {
    let item = null
    let day = '2026-12-11'
    const dues = []
    for (let review = 0; review < INTERVALS.length + 1; review += 1) {
      item = afterReview(item, { correct: 3, total: 3 }, day)
      dues.push(item.due)
      day = item.due
    }

    expect(dues).toEqual(['2026-12-13', '2026-12-17', '2026-12-24', '2027-01-08', '2027-02-07', '2027-03-09', '2027-04-08'])
    expect(item.box).toBe(INTERVALS.length - 1)
    expect(item.reviews).toBe(7)
  })

  it('sends a lesson back to the first box when anything is missed', () => {
    const before = { box: 3, due: '2026-12-20', last: '2026-12-13', reviews: 3, lapses: 0 }
    const after = afterReview(before, { correct: 2, total: 3 }, '2026-12-22')

    expect(after).toEqual({ box: 0, due: '2026-12-23', last: '2026-12-22', reviews: 4, lapses: 1 })
  })

  it('crosses months and years as calendar days', () => {
    expect(afterReview({ box: 3, reviews: 3, lapses: 0 }, { correct: 3, total: 3 }, '2026-12-25').due).toBe('2027-01-09')
  })

  it('asks the same questions for the same review, and usually different ones next time', () => {
    const questions = [1, 2, 3, 4, 5, 6].map((id) => ({ id }))
    const first = reviewQuestions(questions, 'arrays-intro:0:2026-12-11')

    expect(first).toHaveLength(REVIEW_SIZE)
    expect(new Set(first.map((question) => question.id)).size).toBe(REVIEW_SIZE)
    expect(reviewQuestions(questions, 'arrays-intro:0:2026-12-11')).toEqual(first)
    const later = ['1:2026-12-13', '2:2026-12-17', '3:2026-12-24'].map((seed) => reviewQuestions(questions, `arrays-intro:${seed}`).map((question) => question.id).join())
    expect(later.some((ids) => ids !== first.map((question) => question.id).join())).toBe(true)
  })

  it('drops saved reviews of the wrong shape', () => {
    expect(cleanRevision({ items: { 'arrays-intro': { box: 9, due: '2026-12-01', last: '2026-11-30' }, 'Bad id': {}, ok: { box: 1, due: 'soon', last: '2026-11-30' } } })).toEqual({ items: {} })
    expect(cleanRevision('nonsense')).toEqual({ items: {} })
  })
})

describe('weak topics', () => {
  const arrays = modules.find((module) => module.id === 'arrays')
  const arraysQuestion = bank.find((entry) => entry.topics.includes('arrays'))
  const otherArraysQuestion = bank.filter((entry) => entry.topics.includes('arrays'))[1]

  it('needs evidence: nothing recorded means nothing listed', () => {
    expect(topicStanding({ modules, progress: emptyProgress(), bank })).toEqual([])
    expect(weakTopics({ modules, progress: emptyProgress(), bank })).toEqual([])
  })

  it('does not call a topic weak on a single result', () => {
    const progress = { ...emptyProgress(), quizzes: { 'arrays-intro': quiz(0, 6, at(1)) } }
    const [topic] = topicStanding({ modules, progress, bank })

    expect(topic).toMatchObject({ id: 'arrays', percent: 0, evidence: 1, weak: false })
    expect(MIN_EVIDENCE).toBe(2)
  })

  it('weighs quizzes, exercises, interview ratings and mock interviews together, and says why', () => {
    const progress = {
      ...emptyProgress(),
      quizzes: { 'arrays-intro': quiz(3, 6, at(1)), 'array-traversal': quiz(6, 6, at(2)) },
      exercises: { 'arrays-intro': { 'arrays-intro-x': { attempts: 3, completedAt: null }, 'arrays-intro-y': { attempts: 1, completedAt: at(3) } } },
    }
    const ratings = { [arraysQuestion.id]: { rating: 'missed', at: at(4), times: 1 }, [otherArraysQuestion.id]: { rating: 'shaky', at: at(4), times: 2 } }
    const mocks = [{ questions: [{ id: arraysQuestion.id, topics: ['arrays'], score: 0 }, { id: 'x', topics: ['hashing'], score: 1 }] }]
    const standing = topicStanding({ modules, progress, ratings, mocks, bank })
    const topic = standing.find((entry) => entry.id === 'arrays')

    // 0.5 and 1 from quizzes, 0 and 1 from exercises, 0 and 0.5 from ratings, 0 from the mock: 3 of 7.
    expect(topic).toMatchObject({ evidence: 7, percent: 43, weak: true })
    expect(topic.reasons).toEqual([
      'Quizzes: your latest scores average 75% across 2 quizzes.',
      'Exercises: 1 of 2 exercises you tried is not solved yet.',
      'Interview questions: you missed 1 and were shaky on 1 of the 2 questions you rated.',
      'Mock interviews: 0 of 1 question fully right.',
    ])
    expect(standing.find((entry) => entry.id === 'hashing')).toMatchObject({ evidence: 1, weak: false, reasons: ['Mock interviews: 1 of 1 question fully right.'] })
    expect(weakTopics({ modules, progress, ratings, mocks, bank }).map((entry) => entry.id)).toEqual(['arrays'])
  })

  it('lists the weakest first, and leaves out topics at the threshold or above', () => {
    const progress = {
      ...emptyProgress(),
      quizzes: {
        'arrays-intro': quiz(2, 6, at(1)),
        'array-traversal': quiz(3, 6, at(1)),
        'strings-intro': quiz(1, 6, at(1)),
        'string-operations': quiz(1, 6, at(1)),
        'linear-search': quiz(5, 6, at(1)),
        'binary-search': quiz(4, 6, at(1)),
      },
    }
    expect(weakTopics({ modules, progress, bank }).map((topic) => [topic.id, topic.percent])).toEqual([
      ['strings', 17],
      ['arrays', 42],
    ])
  })

  it('weighs only the most recent mock interviews', () => {
    const old = Array.from({ length: RECENT_MOCKS }, () => ({ questions: [{ id: 'q', topics: ['arrays'], score: 0 }] }))
    const recent = Array.from({ length: RECENT_MOCKS }, () => ({ questions: [{ id: 'q', topics: ['arrays'], score: 1 }] }))
    const [topic] = topicStanding({ modules, progress: emptyProgress(), mocks: [...old, ...recent], bank })

    expect(topic).toMatchObject({ id: 'arrays', percent: 100, evidence: RECENT_MOCKS })
  })

  it('looks only at the lessons of the topic', () => {
    expect(arrays.lessons.map((lesson) => lesson.id)).toContain('arrays-intro')
  })
})

describe('the revision store', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ toFake: ['Date'] })
    setActivePinia(createPinia())
  })
  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
  })

  it('follows a lesson through reviews, day after day, and keeps them after a reload', () => {
    vi.setSystemTime(at(10))
    const progress = useProgressStore()
    progress.recordQuiz('arrays-intro', { correct: 5, total: 6 })
    const revision = useRevisionStore()

    expect(revision.due).toEqual([])
    expect(revision.upcoming.map((item) => item.due)).toEqual(['2026-12-11'])

    vi.setSystemTime(at(11))
    progress.refreshToday()
    expect(revision.due.map((item) => item.lesson.id)).toEqual(['arrays-intro'])
    expect(revision.recordReview('arrays-intro', { correct: 3, total: 3 })).toBe(true)
    expect(revision.itemOf('arrays-intro')).toMatchObject({ box: 1, due: '2026-12-13', last: '2026-12-11', state: 'soon' })
    expect(revision.due).toEqual([])

    vi.setSystemTime(at(14))
    progress.refreshToday()
    expect(revision.due.map((item) => item.due)).toEqual(['2026-12-13'])
    revision.recordReview('arrays-intro', { correct: 1, total: 3 })
    expect(revision.itemOf('arrays-intro')).toMatchObject({ box: 0, due: '2026-12-15', lapses: 1, reviews: 2 })

    setActivePinia(createPinia())
    expect(useRevisionStore().itemOf('arrays-intro')).toMatchObject({ box: 0, due: '2026-12-15', reviews: 2 })
    expect(storage.read(REVISION_KEY).data.items['arrays-intro'].reviews).toBe(2)
  })

  it('refuses a review of a lesson not in the queue, or a score that cannot be', () => {
    vi.setSystemTime(at(10))
    useProgressStore().recordQuiz('arrays-intro', { correct: 5, total: 6 })
    const revision = useRevisionStore()

    expect(revision.recordReview('strings-intro', { correct: 3, total: 3 })).toBe(false)
    expect(revision.recordReview('arrays-intro', { correct: 4, total: 3 })).toBe(false)
    expect(revision.recordReview('arrays-intro', { correct: 0, total: 0 })).toBe(false)
  })

  it('works out weak topics from progress and interview ratings together', () => {
    vi.setSystemTime(at(10))
    useProgressStore().recordQuiz('arrays-intro', { correct: 2, total: 6 })
    const interview = useInterviewStore()
    const question = bank.find((entry) => entry.topics.includes('arrays'))
    interview.rate(question.id, 'missed')
    const revision = useRevisionStore()

    expect(revision.weakTopics.map((topic) => topic.id)).toEqual(['arrays'])
    expect(revision.weakTopics[0].reasons).toHaveLength(2)
  })
})
