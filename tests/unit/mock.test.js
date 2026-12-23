// Timed mock interviews, as pure functions with the clock passed in: choosing
// questions, keeping time across pauses, reloads and long absences, marking,
// and the report. Then the store, which saves a session after every change.
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bank } from '@/interview/bank'
import * as mock from '@/interview/mock'
import { storage } from '@/services/storage'
import { MOCK_KEY, mockDraftKey, useMockStore } from '@/stores/mock'
import { usePlaygroundStore } from '@/stores/playground'

const MINUTE = 60 * 1000
const T0 = Date.UTC(2026, 11, 22, 9, 0, 0)

/** A repeatable stand-in for Math.random. */
function seeded(seed = 1) {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

const entry = (id, type = 'concept', marking = 'self', extra = {}) => ({ id, type, marking, level: 'beginner', topics: ['arrays'], lesson: { id: 'arrays-intro' }, ...extra })
const fourQuestions = [entry('arrays-intro-a'), entry('arrays-intro-b', 'coding', 'tests'), entry('arrays-intro-c', 'output', 'output'), entry('arrays-intro-d', 'complexity', 'choice', { expected: { time: 'linear', space: 'constant' } })]

function session(overrides = {}) {
  return mock.createSession({ id: 'mock-1', setup: mock.normalSetup({ count: 4, minutes: 30 }), questions: fourQuestions, now: T0, ...overrides })
}

describe('setting up', () => {
  it('keeps every choice in bounds', () => {
    expect(mock.normalSetup({ count: 50, minutes: 7, level: 'expert', topics: ['arrays', 'arrays', 3] })).toEqual({
      topics: ['arrays'],
      level: 'any',
      count: mock.MAX_QUESTIONS,
      minutes: 30,
      preset: null,
    })
    expect(mock.normalSetup({ count: 0 }).count).toBe(mock.MIN_QUESTIONS)
  })

  it('has ready-made interviews that the bank can fill', () => {
    for (const preset of mock.PRESETS) {
      const matching = mock.matchingQuestions(bank, mock.normalSetup(preset))
      expect(matching.length, preset.id).toBeGreaterThanOrEqual(preset.count * 2)
      expect(mock.MOCK_DURATIONS, preset.id).toContain(preset.minutes)
    }
  })

  it('chooses only questions that match the topics and the level', () => {
    const setup = mock.normalSetup({ topics: ['hashing', 'graphs'], level: 'advanced', count: 8 })
    const chosen = mock.selectQuestions(bank, setup, seeded(3))

    expect(chosen.length).toBeGreaterThan(0)
    for (const question of chosen) {
      expect(question.level).toBe('advanced')
      expect(question.topics.some((topic) => ['hashing', 'graphs'].includes(topic))).toBe(true)
    }
  })

  it('never asks the same question twice, and takes all of them when too few match', () => {
    const setup = mock.normalSetup({ topics: ['prefix-sums'], level: 'advanced', count: 8 })
    const matching = mock.matchingQuestions(bank, setup)
    const chosen = mock.selectQuestions(bank, setup, seeded(5))

    expect(matching.length).toBeLessThan(8)
    expect(chosen).toHaveLength(matching.length)
    expect(new Set(chosen.map((question) => question.id)).size).toBe(chosen.length)
  })

  it('chooses nothing when nothing matches', () => {
    expect(mock.selectQuestions([], mock.normalSetup({}), seeded())).toEqual([])
  })

  it('chooses at random, the same way for the same random numbers', () => {
    const setup = mock.normalSetup({ count: 6 })
    const first = mock.selectQuestions(bank, setup, seeded(7)).map((question) => question.id)

    expect(mock.selectQuestions(bank, setup, seeded(7)).map((question) => question.id)).toEqual(first)
    expect(mock.selectQuestions(bank, setup, seeded(8)).map((question) => question.id)).not.toEqual(first)
  })

  it('does not ask two questions of the same type in a row while another type is left', () => {
    const list = [entry('a-a', 'concept'), entry('a-b', 'concept'), entry('a-c', 'concept'), entry('a-d', 'coding'), entry('a-e', 'coding')]
    const types = mock.selectQuestions(list, mock.normalSetup({ count: 5 }), seeded(2)).map((question) => question.type)

    for (let index = 1; index < types.length - 1; index += 1) {
      if (types[index] === types[index - 1]) expect(types.slice(index).every((type) => type === types[index])).toBe(true)
    }
  })
})

describe('the clock', () => {
  it('counts down from the time chosen', () => {
    const running = session()

    expect(mock.remainingMs(running, T0)).toBe(30 * MINUTE)
    expect(mock.remainingMs(running, T0 + 10 * MINUTE)).toBe(20 * MINUTE)
    expect(mock.clockText(mock.remainingMs(running, T0 + 10 * MINUTE + 500))).toBe('20:00')
    expect(mock.clockText(mock.remainingMs(running, T0 + 10 * MINUTE + 1000))).toBe('19:59')
  })

  it('stops while paused, and the pause lasts across a reload', () => {
    let running = mock.pause(session(), T0 + 5 * MINUTE)
    // A reload reads the session back as it was saved.
    running = mock.cleanSession(JSON.parse(JSON.stringify(running)))

    expect(mock.remainingMs(running, T0 + 60 * MINUTE)).toBe(25 * MINUTE)
    expect(mock.expireIfDue(running, T0 + 600 * MINUTE)).toBe(running)

    running = mock.resume(running, T0 + 60 * MINUTE)
    expect(mock.remainingMs(running, T0 + 61 * MINUTE)).toBe(24 * MINUTE)
  })

  it('keeps running when the page is closed, and ends at its limit however long it was away', () => {
    const left = mock.cleanSession(JSON.parse(JSON.stringify(mock.goTo(session(), 1, T0 + 10 * MINUTE))))
    const back = mock.expireIfDue(left, T0 + 48 * 60 * MINUTE)

    expect(back.status).toBe('checking')
    expect(back.endReason).toBe('time')
    expect(back.endedAt).toBe(T0 + 30 * MINUTE)
    expect(mock.elapsedMs(back, T0 + 99 * 60 * MINUTE)).toBe(30 * MINUTE)
    // The question on screen gets only the time up to the limit.
    expect(back.spentMs['arrays-intro-b']).toBe(20 * MINUTE)
  })

  it('does not end before time is up', () => {
    const running = session()
    expect(mock.expireIfDue(running, T0 + 30 * MINUTE - 1)).toBe(running)
  })

  it('warns at five minutes left and at one', () => {
    expect(mock.warningsPassed(6 * MINUTE)).toEqual([])
    expect(mock.warningsPassed(5 * MINUTE)).toHaveLength(1)
    expect(mock.warningsPassed(30 * 1000)).toHaveLength(2)
  })
})

describe('time on each question', () => {
  it('gives the time to the question on screen, and none while paused', () => {
    let running = session()
    running = mock.goTo(running, 2, T0 + 3 * MINUTE)
    running = mock.pause(running, T0 + 5 * MINUTE)
    running = mock.resume(running, T0 + 20 * MINUTE)
    running = mock.goTo(running, 0, T0 + 21 * MINUTE)
    running = mock.end(running, T0 + 22 * MINUTE, 'finished')

    expect(running.spentMs).toEqual({ 'arrays-intro-a': 4 * MINUTE, 'arrays-intro-b': 0, 'arrays-intro-c': 3 * MINUTE, 'arrays-intro-d': 0 })
    expect(mock.elapsedMs(running, T0 + 99 * MINUTE)).toBe(7 * MINUTE)
  })

  it('ignores a move to a question that does not exist', () => {
    const running = session()
    expect(mock.goTo(running, 9, T0 + MINUTE)).toBe(running)
  })
})

describe('ending and marking', () => {
  const answered = () => {
    let running = session()
    running = mock.answer(running, 'arrays-intro-a', { text: 'An array keeps values side by side.' })
    running = mock.answer(running, 'arrays-intro-b', { tests: { passed: 3, total: 4 } })
    running = mock.answer(running, 'arrays-intro-c', { text: '5\n8\n' })
    running = mock.answer(running, 'arrays-intro-d', { time: 'linear', space: 'linear' })
    return running
  }

  it('checks predicted outputs before review when there are any', () => {
    const ended = mock.end(answered(), T0 + 12 * MINUTE, 'finished')

    expect(ended.status).toBe('checking')
    expect(mock.answer(ended, 'arrays-intro-a', { text: 'late' })).toBe(ended)

    const checked = mock.recordCheck(ended, 'arrays-intro-c', mock.compareOutput('5\n8\n', ['5', '8']))
    expect(checked.status).toBe('reviewing')
  })

  it('goes straight to review when nothing needs running', () => {
    const plain = mock.createSession({ id: 'x', setup: mock.normalSetup({}), questions: [entry('arrays-intro-a')], now: T0 })
    expect(mock.end(plain, T0 + MINUTE, 'left').status).toBe('reviewing')
  })

  it('compares output line by line, forgiving spaces at the ends and empty lines around it', () => {
    expect(mock.compareOutput('  5  \n8\n\n', ['5', '8']).correct).toBe(false)
    expect(mock.compareOutput('\n5   \n8\n\n', ['5', '8']).correct).toBe(true)
    expect(mock.compareOutput('5\n9', ['5', '8'])).toEqual({ correct: false, expected: ['5', '8'] })
    expect(mock.compareOutput('', []).correct).toBe(true)
  })

  it('marks what code can mark, and waits for the learner on the rest', () => {
    let ended = mock.end(answered(), T0 + 12 * MINUTE, 'finished')
    ended = mock.recordCheck(ended, 'arrays-intro-c', mock.compareOutput('5\n8\n', ['5', '8']))
    const [concept, coding, output, choice] = ended.questions

    expect(mock.scoreOf(ended, coding)).toBe(0.75)
    expect(mock.scoreOf(ended, output)).toBe(1)
    expect(mock.scoreOf(ended, choice)).toBe(0.5)
    expect(mock.scoreOf(ended, concept)).toBeNull()
    expect(mock.unrated(ended).map((question) => question.id)).toEqual(['arrays-intro-a'])
    expect(mock.buildReport(ended, () => null)).toBeNull()

    const rated = mock.rate(ended, 'arrays-intro-a', 'shaky')
    expect(mock.scoreOf(rated, concept)).toBe(0.5)
    expect(mock.unrated(rated)).toEqual([])
  })

  it('scores tests never run, and outputs never predicted, as nothing', () => {
    let ended = mock.end(session(), T0 + MINUTE, 'left')
    ended = mock.recordCheck(ended, 'arrays-intro-c', mock.compareOutput('', []))
    const [, coding, output, choice] = ended.questions

    expect(mock.scoreOf(ended, coding)).toBe(0)
    expect(mock.scoreOf(ended, output)).toBe(0)
    expect(mock.scoreOf(ended, choice)).toBe(0)
  })

  it('lets the learner rate a prediction the sandbox could not check', () => {
    let ended = mock.end(answered(), T0 + MINUTE, 'finished')
    ended = mock.recordCheck(ended, 'arrays-intro-c', { failed: 'The code could not be run.' })
    const output = ended.questions[2]

    expect(mock.markedBy(ended, output)).toBe('self')
    expect(mock.scoreOf(ended, output)).toBeNull()
    expect(mock.scoreOf(mock.rate(ended, 'arrays-intro-c', 'solid'), output)).toBe(1)
  })

  it('refuses a rating for a question code marks, or a rating that does not exist', () => {
    let ended = mock.end(answered(), T0 + MINUTE, 'finished')
    ended = mock.recordCheck(ended, 'arrays-intro-c', mock.compareOutput('5', ['5']))

    expect(mock.rate(ended, 'arrays-intro-b', 'solid')).toBe(ended)
    expect(mock.rate(ended, 'arrays-intro-a', 'great')).toBe(ended)
  })
})

describe('the report', () => {
  function finishedReport() {
    let running = session()
    running = mock.answer(running, 'arrays-intro-b', { tests: { passed: 2, total: 2 } })
    running = mock.answer(running, 'arrays-intro-c', { text: 'nope' })
    running = mock.answer(running, 'arrays-intro-d', { time: 'linear', space: 'constant' })
    running = mock.goTo(running, 1, T0 + 4 * MINUTE)
    running = mock.end(running, T0 + 10 * MINUTE, 'finished')
    running = mock.recordCheck(running, 'arrays-intro-c', mock.compareOutput('nope', ['5']))
    running = mock.rate(running, 'arrays-intro-a', 'missed')
    const entries = {
      'arrays-intro-a': { topics: ['arrays'], level: 'beginner', type: 'concept', lesson: { id: 'arrays-intro' } },
      'arrays-intro-b': { topics: ['arrays'], level: 'beginner', type: 'coding', lesson: { id: 'arrays-intro' } },
      'arrays-intro-c': { topics: ['strings'], level: 'advanced', type: 'output', lesson: { id: 'strings-intro' } },
      'arrays-intro-d': { topics: ['arrays', 'hashing'], level: 'beginner', type: 'complexity', lesson: null },
    }
    return mock.buildReport(running, (id) => entries[id])
  }

  it('adds up the score from the marks, one point a question', () => {
    const report = finishedReport()

    expect(report.score).toEqual({ points: 2, total: 4, percent: 50 })
    expect(report.questions.map((question) => question.score)).toEqual([0, 1, 0, 1])
    expect(report.questions.map((question) => question.spentMs)).toEqual([4 * MINUTE, 6 * MINUTE, 0, 0])
    expect(report.usedMs).toBe(10 * MINUTE)
    expect(report.questions[0].answered).toBe(false)
  })

  it('groups the marks by topic and by type', () => {
    const report = finishedReport()

    expect(mock.resultsBy(report, 'topics')).toEqual([
      { id: 'arrays', points: 2, total: 3, percent: 67 },
      { id: 'strings', points: 0, total: 1, percent: 0 },
      { id: 'hashing', points: 1, total: 1, percent: 100 },
    ])
    expect(mock.resultsBy(report, 'type').map((row) => row.id)).toEqual(['concept', 'coding', 'output', 'complexity'])
  })

  it('suggests the lessons of the questions not fully right, without repeats', () => {
    expect(mock.lessonsToRevisit(finishedReport())).toEqual(['arrays-intro', 'strings-intro'])
  })

  it('survives being saved and read back', () => {
    const report = finishedReport()
    expect(mock.cleanReport(JSON.parse(JSON.stringify(report)))).toEqual(report)
  })
})

describe('saved data that cannot be trusted', () => {
  it('drops sessions and reports of the wrong shape', () => {
    expect(mock.cleanSession(null)).toBeNull()
    expect(mock.cleanSession({ ...session(), status: 'dancing' })).toBeNull()
    expect(mock.cleanSession({ ...session(), questions: [] })).toBeNull()
    expect(mock.cleanSession({ ...session(), questions: [{ id: 'Bad Id', marking: 'self' }] })).toBeNull()
    expect(mock.cleanReport({ id: 'r', startedAt: 1, endedAt: 2, endReason: 'time', questions: [{ id: 'a-b', score: 7 }] })).toBeNull()
  })

  it('keeps what is sound and forgets the rest', () => {
    const data = mock.cleanMocks({ active: 'nonsense', history: [null, 4, { id: 'r' }] })
    expect(data).toEqual({ active: null, history: [] })
    expect(mock.cleanMocks(undefined)).toEqual(mock.emptyMocks())
  })

  it('keeps a running session exactly as it was', () => {
    const running = mock.answer(mock.goTo(session(), 2, T0 + MINUTE), 'arrays-intro-c', { text: '1' })
    expect(mock.cleanSession(JSON.parse(JSON.stringify(running)))).toEqual(running)
  })
})

describe('the mock interview store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })
  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
  })

  it('starts a session from a setup, saves it, and finds it again after a reload', async () => {
    const store = useMockStore()
    const result = await store.start({ topics: ['arrays'], level: 'beginner', count: 3, minutes: 15 }, { random: seeded(4), now: () => T0 })

    expect(result).toEqual({ ok: true, shortfall: 0 })
    expect(store.active.questions).toHaveLength(3)
    expect(store.active.status).toBe('running')

    setActivePinia(createPinia())
    const reloaded = useMockStore()
    expect(reloaded.active).toEqual(store.active)
  })

  it('says how many fewer questions matched than were asked for', async () => {
    const store = useMockStore()
    const matching = mock.matchingQuestions(bank, mock.normalSetup({ topics: ['prefix-sums'], level: 'advanced' })).length
    const result = await store.start({ topics: ['prefix-sums'], level: 'advanced', count: 8, minutes: 15 }, { random: seeded(), now: () => T0 })

    expect(result).toEqual({ ok: true, shortfall: 8 - matching })
  })

  it('refuses a second session, and a setup nothing matches', async () => {
    const store = useMockStore()
    expect(await store.start({ topics: ['no-such-topic'] })).toEqual({ ok: false, reason: expect.stringContaining('No questions match') })
    await store.start({ count: 2 })
    expect((await store.start({ count: 2 })).ok).toBe(false)
  })

  it('fills in the answer of a complexity question marked by choice', async () => {
    const store = useMockStore()
    await store.start({ topics: [], level: 'any', count: 8, minutes: 60 }, { random: seeded(11), now: () => T0 })
    for (const question of store.active.questions.filter((item) => item.marking === 'choice')) {
      expect(Object.keys(question.expected).length).toBeGreaterThan(0)
    }
  })

  it('ends a session whose time ran out while the page was closed, and keeps the report once reviewed', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(T0)
    const store = useMockStore()
    const concept = bank.find((question) => question.marking === 'self')
    // A session of one self-marked question, saved as if it began half a day ago.
    const saved = mock.createSession({ id: 'mock-old', setup: mock.normalSetup({ count: 1, minutes: 15 }), questions: [concept], now: T0 - 12 * 60 * MINUTE })
    storage.write(MOCK_KEY, { active: saved, history: [] }, { version: mock.MOCK_VERSION })
    store.reload()

    store.tick()
    expect(store.active.status).toBe('reviewing')
    expect(store.active.endedAt).toBe(T0 - 12 * 60 * MINUTE + 15 * MINUTE)

    expect(store.complete()).toBeNull()
    store.rate(concept.id, 'solid')
    const id = store.complete()

    expect(id).toBe('mock-old')
    expect(store.active).toBeNull()
    expect(store.reportOf(id).score.percent).toBe(100)
    expect(store.history[0].id).toBe(id)
  })

  it('keeps the code written during a session apart from practice, and forgets it afterwards', async () => {
    const store = useMockStore()
    const playground = usePlaygroundStore()
    await store.start({ count: 1, topics: [], level: 'any' }, { random: seeded(2), now: () => T0 })
    const id = store.active.questions[0].id
    playground.saveCode(mockDraftKey(id), 'my code')
    playground.saveCode(id, 'practice code')

    store.finish('left')
    store.active.questions.forEach((question) => question.marking === 'output' && store.recordCheck(question.id, { failed: 'no' }))
    for (const question of mock.unrated(store.active)) store.rate(question.id, 'missed')
    store.complete()

    expect(playground.draftOf(mockDraftKey(id))).toBeNull()
    expect(playground.draftOf(id).code).toBe('practice code')
  })
})
