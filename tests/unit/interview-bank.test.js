// The interview bank: built from every lesson's questions and the questions
// across topics; filters, the address that holds them, and loading a whole
// question. Then the interview store, which keeps the learner's ratings.
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import crossTopic from '@/content/interview/crossTopic'
import { modules } from '@/content/curriculum'
import { lessonCatalog } from '@/content/lessons'
import { INTERVIEW_TYPES } from '@/content/schema'
import { ALL, bank, bankTopics, countBy, filterQuestions, filtersQuery, findQuestion, lessonsOf, loadQuestion, readFilters, runnableOf } from '@/interview/bank'
import { RATINGS, cleanInterview, ratingTotals, topicRatings } from '@/interview/performance'
import { QUESTION_TYPES, markingOf, questionType } from '@/interview/types'
import { INTERVIEW_KEY, useInterviewStore } from '@/stores/interview'
import { storage } from '@/services/storage'
import glossary from 'virtual:glossary'
import interviewIndex from 'virtual:interview-index'
import summaries from 'virtual:lesson-summaries'
import { buildIndexes, readLessons, unmarked } from '../../plugins/content-index.js'

const files = import.meta.glob('/src/content/lessons/*/*.js', { eager: true, import: 'default' })
const lessons = Object.values(files)
const allQuestions = [...lessons.flatMap((lesson) => lesson.interview), ...crossTopic]

describe('the content index read at build time', () => {
  it('lists every lesson question, every taught word and every summary, from the lesson files themselves', async () => {
    const { lessons: read, files: paths } = await readLessons(`${process.cwd()}/src/content/lessons`)
    const built = buildIndexes(read)

    expect(paths).toHaveLength(lessons.length)
    expect(built['virtual:interview-index']).toEqual(interviewIndex)
    expect(built['virtual:glossary']).toEqual(glossary)
    expect(built['virtual:lesson-summaries']).toEqual(summaries)
    expect(interviewIndex).toHaveLength(lessons.flatMap((lesson) => lesson.interview).length)
    expect(glossary).toHaveLength(lessons.flatMap((lesson) => lesson.terms).length)
    expect(Object.keys(summaries)).toHaveLength(lessons.length)
  }, 60000)

  it('removes the two markings from the text it lists', () => {
    expect(unmarked('Why is `scores[0]` a **constant** step?')).toBe('Why is scores[0] a constant step?')
  })
})

describe('the bank', () => {
  it('holds every question of every lesson, and every question across topics, once', () => {
    expect(bank).toHaveLength(allQuestions.length)
    expect(new Set(bank.map((entry) => entry.id)).size).toBe(bank.length)
    for (const question of allQuestions) expect(findQuestion(question.id), question.id).toBeDefined()
  })

  it('lists the lessons’ questions in teaching order, then the questions across topics', () => {
    const order = lessonCatalog.map((lesson) => lesson.id)
    const positions = bank.filter((entry) => entry.lesson).map((entry) => order.indexOf(entry.lesson.id))

    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(bank.slice(-crossTopic.length).every((entry) => entry.crossTopic)).toBe(true)
  })

  it('gives each question its topics, level, type and plain text', () => {
    for (const entry of bank) {
      expect(entry.topics.length, entry.id).toBeGreaterThan(0)
      expect(['beginner', 'intermediate', 'advanced']).toContain(entry.level)
      expect(INTERVIEW_TYPES).toContain(entry.type)
      expect(entry.question, entry.id).not.toMatch(/\*\*|`/)
    }
  })

  it('has questions at all three levels in every topic of the curriculum', () => {
    for (const module of modules) {
      const levels = new Set(bank.filter((entry) => entry.topics.includes(module.id)).map((entry) => entry.level))
      expect([...levels].sort(), module.id).toEqual(['advanced', 'beginner', 'intermediate'])
    }
    expect(bankTopics).toHaveLength(modules.length)
  })

  it('has questions of every type', () => {
    expect(Object.keys(countBy(bank, 'type')).sort()).toEqual([...INTERVIEW_TYPES].sort())
  })

  it('says what it costs wherever a question has a solution to weigh', () => {
    for (const question of allQuestions.filter((candidate) => ['coding', 'debugging', 'scenario', 'complexity'].includes(candidate.type))) {
      expect(question.complexity?.time, question.id).toBeTruthy()
      expect(question.complexity?.space, question.id).toBeTruthy()
    }
  })

  it('marks each question the way its type says', () => {
    expect(markingOf({ type: 'coding' })).toBe('tests')
    expect(markingOf({ type: 'output' })).toBe('output')
    expect(markingOf({ type: 'complexity', answer: { time: 'linear' } })).toBe('choice')
    expect(markingOf({ type: 'complexity' })).toBe('self')
    expect(markingOf({ type: 'scenario' })).toBe('self')
    expect(QUESTION_TYPES.map((type) => type.label)).toEqual(['Concept', 'Coding', 'Predict the output', 'Debugging', 'Scenario', 'Complexity analysis'])
    expect(questionType('nope')).toBeUndefined()
  })
})

describe('the filters', () => {
  it('read the address, treating anything unknown as no filter', () => {
    expect(readFilters({})).toEqual({ topic: ALL, level: ALL, type: ALL })
    expect(readFilters({ topic: 'hashing', level: 'advanced', type: 'coding' })).toEqual({ topic: 'hashing', level: 'advanced', type: 'coding' })
    expect(readFilters({ topic: 'cooking', level: 'expert', type: ['output', 'coding'] })).toEqual({ topic: ALL, level: ALL, type: 'output' })
  })

  it('write only the filters that narrow the list', () => {
    expect(filtersQuery({ topic: ALL, level: 'beginner', type: ALL })).toEqual({ level: 'beginner' })
    expect(filtersQuery(readFilters({}))).toEqual({})
  })

  it('combine: a question must pass every one', () => {
    const filters = { topic: 'graphs', level: 'intermediate', type: 'coding' }
    const shown = filterQuestions(bank, filters)

    expect(shown.length).toBeGreaterThan(0)
    for (const entry of shown) {
      expect(entry.topics).toContain('graphs')
      expect(entry.level).toBe('intermediate')
      expect(entry.type).toBe('coding')
    }
    expect(shown).toEqual(bank.filter((entry) => entry.topics.includes('graphs') && entry.level === 'intermediate' && entry.type === 'coding'))
  })

  it('list a question across topics under every topic it names', () => {
    const question = bank.find((entry) => entry.crossTopic)
    for (const topic of question.topics) expect(filterQuestions(bank, { topic, level: ALL, type: ALL })).toContain(question)
  })

  it('can leave nothing at all', () => {
    expect(filterQuestions(bank, { topic: 'foundations', level: 'advanced', type: 'debugging' })).toEqual([])
  })

  it('count how many of each choice there are', () => {
    const counts = countBy(bank, 'level')
    expect(counts.beginner + counts.intermediate + counts.advanced).toBe(bank.length)
  })
})

describe('loading a question', () => {
  it('fetches a lesson’s question with its lesson', async () => {
    const entry = bank.find((candidate) => candidate.type === 'coding' && candidate.lesson)
    const loaded = await loadQuestion(entry.id)

    expect(loaded.entry).toBe(entry)
    expect(loaded.question.id).toBe(entry.id)
    expect(loaded.lesson.id).toBe(entry.lesson.id)
    expect(runnableOf(loaded.question)).toMatchObject({ id: entry.id, kind: loaded.question.run.kind, tests: loaded.question.run.tests })
    expect(runnableOf(loaded.question, '~mock-x').id).toBe('~mock-x')
  })

  it('gives a question across topics without a lesson, and points at the first lesson of each topic', async () => {
    const entry = bank.find((candidate) => candidate.crossTopic)
    const loaded = await loadQuestion(entry.id)

    expect(loaded.lesson).toBeNull()
    expect(loaded.question.topics).toEqual(entry.topics)
    expect(lessonsOf(entry).map((lesson) => lesson.moduleId)).toEqual(entry.topics)
  })

  it('resolves to nothing for a question that does not exist', async () => {
    expect(await loadQuestion('no-such-question')).toBeNull()
  })
})

describe('the interview store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })
  afterEach(() => localStorage.clear())

  const [first, second] = bank

  it('keeps the learner’s rating, the latest one counting, and how many times they rated', () => {
    const interview = useInterviewStore()

    expect(interview.rate(first.id, 'missed')).toBe(true)
    expect(interview.rate(first.id, 'solid')).toBe(true)
    expect(interview.ratingOf(first.id)).toMatchObject({ rating: 'solid', times: 2 })
    expect(interview.totals).toEqual({ solid: 1, shaky: 0, missed: 0, rated: 1 })

    setActivePinia(createPinia())
    expect(useInterviewStore().ratingOf(first.id).rating).toBe('solid')
  })

  it('refuses a question that does not exist, or a rating that is not one', () => {
    const interview = useInterviewStore()
    expect(interview.rate('nope', 'solid')).toBe(false)
    expect(interview.rate(first.id, 'great')).toBe(false)
    expect(storage.read(INTERVIEW_KEY).status).toBe('empty')
  })

  it('sums the ratings up topic by topic', () => {
    const interview = useInterviewStore()
    interview.rate(first.id, 'shaky')
    interview.rate(second.id, 'missed')
    const [topic] = interview.byTopic

    expect(topic).toMatchObject({ id: first.topics[0], shaky: 1, missed: second.topics[0] === first.topics[0] ? 1 : 0 })
    expect(topic.questions).toBe(bank.filter((entry) => entry.topics.includes(first.topics[0])).length)
  })

  it('takes a rating back', () => {
    const interview = useInterviewStore()
    interview.rate(first.id, 'shaky')
    expect(interview.clearRating(first.id)).toBe(true)
    expect(interview.ratingOf(first.id)).toBeNull()
    expect(interview.clearRating(first.id)).toBe(false)
  })

  it('keeps the worksheet, box by box, and empties it', () => {
    const interview = useInterviewStore()
    interview.saveNote(first.id, 'understand', 'Find two numbers.')
    interview.saveNote(first.id, 'edges', 'Empty list.')
    interview.saveNote(first.id, 'edges', '')

    expect(interview.notesOf(first.id)).toEqual({ understand: 'Find two numbers.' })
    expect(interview.saveNote(first.id, 'dreams', 'x')).toBe(false)
    interview.flush()
    setActivePinia(createPinia())
    expect(useInterviewStore().notesOf(first.id)).toEqual({ understand: 'Find two numbers.' })
    useInterviewStore().clearNotes(first.id)
    expect(useInterviewStore().notesOf(first.id)).toEqual({})
  })

  it('cleans saved data it cannot trust', () => {
    expect(cleanInterview({ ratings: { [first.id]: { rating: 'solid', at: -5, times: 'x' }, 'Bad Id': { rating: 'solid' }, other: { rating: 'meh' } }, notes: { [first.id]: { understand: 7, test: 'ok', nonsense: 'x' } } })).toEqual({
      ratings: { [first.id]: { rating: 'solid', at: 0, times: 1 } },
      notes: { [first.id]: { test: 'ok' } },
    })
    expect(cleanInterview(null)).toEqual({ ratings: {}, notes: {} })
  })

  it('counts only questions in the bank', () => {
    const ratings = { [first.id]: { rating: 'solid' }, gone: { rating: 'missed' } }
    expect(ratingTotals(ratings, bank)).toEqual({ solid: 1, shaky: 0, missed: 0, rated: 1 })
    expect(topicRatings({}, bank, bankTopics)).toEqual([])
    expect(RATINGS.map((rating) => rating.value)).toEqual([1, 0.5, 0])
  })
})
