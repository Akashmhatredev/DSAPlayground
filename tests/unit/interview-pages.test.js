// The interview pages in jsdom: the bank and its filters in the address, one
// question with its reveals in order, and a whole mock interview from setup to
// report. Code is run by the real runner core, without the worker around it.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bank, filterQuestions, loadQuestion, readFilters } from '@/interview/bank'
import { matchingQuestions, normalSetup } from '@/interview/mock'
import { runJob } from '@/playground/javascript/core'
import { RUNNER_FACTORY } from '@/playground/useRunner'
import InterviewPage from '@/pages/InterviewPage.vue'
import MockPage from '@/pages/MockPage.vue'
import MockReportPage from '@/pages/MockReportPage.vue'
import QuestionPage from '@/pages/QuestionPage.vue'
import { useInterviewStore } from '@/stores/interview'
import { useMockStore } from '@/stores/mock'
import { brokenLinks, routerAt } from './helpers'

enableAutoUnmount(afterEach)

const runner = { run: async (job) => ({ status: 'done', reply: runJob(job) }), stop() {} }

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})
afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

async function mountAt(component, path, props = {}) {
  const router = await routerAt(path)
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(component, { props, attachTo: document.body, global: { plugins: [pinia, router], provide: { [RUNNER_FACTORY]: () => runner } } })
  await flushPromises()
  // A question page fetches its lesson; wait until it has drawn the question.
  if (component === QuestionPage) await vi.waitFor(() => expect(wrapper.find('[role="status"]').exists() && wrapper.text().includes('Loading the question') ? null : true).toBe(true))
  return { wrapper, router }
}

/** Lets promises and fetched modules settle, without moving any faked clock, until `ready()` is true. */
async function until(ready, limit = 10000) {
  // Real time, not the faked clock: fetching a lesson's module takes a moment however the clock is set.
  const started = performance.now()
  while (!ready() && performance.now() - started < limit) await flushPromises()
  expect(ready()).toBe(true)
}

const button = (wrapper, text) => wrapper.findAll('button').find((candidate) => candidate.text().includes(text))

describe('InterviewPage', () => {
  it('lists every question when nothing is filtered, thirty at a time', async () => {
    const { wrapper } = await mountAt(InterviewPage, '/interview')

    expect(wrapper.find('.bank-count').text()).toBe(`All ${bank.length} questions.`)
    expect(wrapper.findAll('.bank-item')).toHaveLength(30)
    await button(wrapper, 'Show 30 more').trigger('click')
    expect(wrapper.findAll('.bank-item')).toHaveLength(60)
  })

  it('reads its filters from the address', async () => {
    const { wrapper } = await mountAt(InterviewPage, '/interview?topic=hashing&level=advanced')
    const expected = filterQuestions(bank, readFilters({ topic: 'hashing', level: 'advanced' }))
    const selects = wrapper.findAll('select')

    expect(selects.map((select) => select.element.value)).toEqual(['hashing', 'advanced', 'all'])
    expect(wrapper.findAll('.bank-item')).toHaveLength(expected.length)
    expect(wrapper.find('.bank-count').text()).toContain(`of ${bank.length} in all`)
  })

  it('writes a changed filter into the address, keeping the others', async () => {
    const { wrapper, router } = await mountAt(InterviewPage, '/interview?topic=graphs')

    await wrapper.findAll('select')[2].setValue('coding')
    await flushPromises()

    expect(router.currentRoute.value.query).toEqual({ topic: 'graphs', type: 'coding' })
    for (const item of wrapper.findAll('.bank-item')) expect(item.find('.tag').text()).toBe('Coding')
  })

  it('says so when nothing matches, and clears the filters', async () => {
    const { wrapper, router } = await mountAt(InterviewPage, '/interview?topic=foundations&level=advanced&type=debugging')

    expect(wrapper.find('.bank-count').text()).toBe('No question matches these filters.')
    expect(wrapper.find('.empty').exists()).toBe(true)
    await button(wrapper.find('.empty'), 'Clear the filters').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query).toEqual({})
  })

  it('carries the filters to each question, and links only to real pages', async () => {
    const { wrapper, router } = await mountAt(InterviewPage, '/interview?level=beginner')
    const link = wrapper.find('.bank-link')

    expect(link.attributes('href')).toMatch(/^\/interview\/[a-z0-9-]+\?level=beginner$/)
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('shows the learner’s own rating beside a question', async () => {
    const first = bank[0]
    useInterviewStore().rate(first.id, 'missed')
    const router = await routerAt('/interview')
    const wrapper = mount(InterviewPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.find('.bank-item').text()).toContain('You rated it missed')
  })
})

describe('QuestionPage', () => {
  const concept = bank.find((entry) => entry.type === 'concept' && entry.lesson)

  it('shows the question, then the answer one part at a time, in order', async () => {
    const { question } = await loadQuestion(concept.id)
    const { wrapper } = await mountAt(QuestionPage, `/interview/${concept.id}`, { questionId: concept.id })
    const shown = () => wrapper.findAll('.part-title').map((title) => title.text())

    expect(document.title).toContain(concept.question.slice(0, 20))
    expect(shown()).toEqual([])
    await button(wrapper, 'Show the first part: what the interviewer is looking for').trigger('click')
    expect(shown()).toEqual(['What the interviewer is looking for'])
    expect(document.activeElement.textContent).toBe('What the interviewer is looking for')
    await button(wrapper, 'Show the next part: how to approach it').trigger('click')
    expect(shown()).toEqual(['What the interviewer is looking for', 'How to approach it'])

    await button(wrapper, 'Show the rest at once').trigger('click')
    const all = shown()
    expect(all.slice(0, 4)).toEqual(['What the interviewer is looking for', 'How to approach it', 'The solution, step by step', 'Why it works'])
    expect(all.at(-1)).toBe('Follow-up questions')
    expect(all.includes('Time complexity')).toBe(Boolean(question.complexity))
    expect(wrapper.find('.model-done').text()).toBe('That is the whole answer.')
  })

  it('gives the hints one at a time', async () => {
    const { question } = await loadQuestion(concept.id)
    const { wrapper } = await mountAt(QuestionPage, `/interview/${concept.id}`, { questionId: concept.id })

    expect(wrapper.findAll('.hints-list li')).toHaveLength(0)
    await button(wrapper, `Show hint 1 of ${question.hints.length}`).trigger('click')
    expect(wrapper.findAll('.hints-list li')).toHaveLength(1)
  })

  it('keeps the learner’s rating, and can take it back', async () => {
    const { wrapper } = await mountAt(QuestionPage, `/interview/${concept.id}`, { questionId: concept.id })

    await wrapper.find('input[value="shaky"]').setValue(true)
    expect(useInterviewStore().ratingOf(concept.id).rating).toBe('shaky')
    expect(wrapper.find('.question-rated').text()).toContain('Kept: shaky, today.')
    await button(wrapper, 'Take back my rating').trigger('click')
    expect(useInterviewStore().ratingOf(concept.id)).toBeNull()
  })

  it('checks a predicted output by really running the code', async () => {
    const output = bank.find((entry) => entry.type === 'output' && entry.lesson)
    const { question } = await loadQuestion(output.id)
    const printed = runJob({ action: 'run', kind: 'script', code: question.snippet.javascript }).printed
    const { wrapper } = await mountAt(QuestionPage, `/interview/${output.id}`, { questionId: output.id })

    await wrapper.find('.output-answer textarea').setValue('surely not this')
    await button(wrapper, 'Check by running the code').trigger('click')
    await flushPromises()
    expect(wrapper.find('.output-verdict').text()).toContain('Not quite')

    await wrapper.find('.output-answer textarea').setValue(printed.join('\n'))
    await button(wrapper, 'Check by running the code').trigger('click')
    await flushPromises()
    expect(wrapper.find('.output-verdict').text()).toContain('Right')
  })

  it('offers the editor and the tests for a coding question', async () => {
    const coding = bank.find((entry) => entry.type === 'coding' && entry.lesson)
    const { wrapper } = await mountAt(QuestionPage, `/interview/${coding.id}`, { questionId: coding.id })
    await vi.waitFor(() => expect(wrapper.find('.workspace').exists()).toBe(true))
    expect(button(wrapper, 'Run the tests')).toBeDefined()
  })

  it('moves to the next question in the same list', async () => {
    const list = filterQuestions(bank, readFilters({ topic: 'arrays' }))
    const { wrapper } = await mountAt(QuestionPage, `/interview/${list[0].id}?topic=arrays`, { questionId: list[0].id })
    const next = wrapper.findAll('.question-next a').find((link) => link.text().includes('Next question'))

    expect(next.attributes('href')).toBe(`/interview/${list[1].id}?topic=arrays`)
  })

  it('says so when there is no such question', async () => {
    const { wrapper } = await mountAt(QuestionPage, '/interview/no-such-question', { questionId: 'no-such-question' })
    expect(wrapper.find('h1').text()).toBe('Question not found')
  })
})

describe('MockPage: a whole interview', () => {
  it('runs from a ready-made setup to a kept report', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'] })
    vi.setSystemTime(new Date(2026, 11, 22, 9))
    const { wrapper, router } = await mountAt(MockPage, '/interview/mock')
    const mocks = useMockStore()

    expect(wrapper.findAll('.preset')).toHaveLength(6)
    await wrapper.find('button[aria-label="Start: warm-up"]').trigger('click')
    await until(() => wrapper.find('.clock-time').exists())

    expect(mocks.active.questions).toHaveLength(3)
    expect(wrapper.find('.clock-time').text()).toBe('15:00')

    vi.advanceTimersByTime(61 * 1000)
    await flushPromises()
    expect(wrapper.find('.clock-time').text()).toBe('13:59')

    await button(wrapper, 'Pause the clock').trigger('click')
    vi.advanceTimersByTime(10 * 60 * 1000)
    await flushPromises()
    expect(wrapper.find('.clock-time').text()).toBe('13:59')
    expect(wrapper.find('.paused-cover').exists()).toBe(true)
    await button(wrapper, 'Carry on').trigger('click')

    // Time runs out while the learner is away.
    vi.advanceTimersByTime(14 * 60 * 1000)
    await flushPromises()
    await flushPromises()
    expect(mocks.active.endReason).toBe('time')
    expect(['checking', 'reviewing']).toContain(mocks.active.status)
    await until(() => mocks.active.status === 'reviewing' && wrapper.find('.review').exists())

    // Nothing was answered: code marks what it can as nothing, and the learner rates the rest.
    for (const picker of wrapper.findAll('.rating')) await picker.find('input[value="missed"]').setValue(true)
    await button(wrapper, 'See the report').trigger('click')
    await flushPromises()

    expect(mocks.active).toBeNull()
    expect(mocks.history).toHaveLength(1)
    expect(mocks.history[0].score.percent).toBe(0)
    expect(router.currentRoute.value.name).toBe('mock-report')
  })

  it('says how many questions a setup of the learner’s own matches', async () => {
    const { wrapper } = await mountAt(MockPage, '/interview/mock')
    await wrapper.find('.custom-list input').setValue(true)
    await wrapper.findAll('.custom-fields select')[0].setValue('advanced')
    const matching = matchingQuestions(bank, normalSetup({ topics: ['foundations'], level: 'advanced' })).length

    expect(matching).toBeLessThan(4)
    expect(wrapper.find('.custom-note').text()).toBe(`Only ${matching} question${matching === 1 ? '' : 's'} ${matching === 1 ? 'matches' : 'match'}, so the interview will have ${matching}.`)
    expect(wrapper.find('input[type="checkbox"]').element.checked).toBe(false)
  })
})

describe('MockReportPage', () => {
  it('shows the score, each question, and the lessons to go back to', async () => {
    const [first, second] = bank.filter((entry) => entry.lesson)
    const report = {
      id: 'mock-test',
      setup: { topics: [], level: 'any', count: 2, minutes: 15, preset: 'warm-up' },
      startedAt: Date.now() - 600000,
      endedAt: Date.now(),
      endReason: 'finished',
      limitMs: 900000,
      usedMs: 600000,
      questions: [
        { id: first.id, lessonId: first.lesson.id, topics: first.topics, level: first.level, type: first.type, markedBy: 'self', score: 0.5, answered: true, spentMs: 400000 },
        { id: second.id, lessonId: second.lesson.id, topics: second.topics, level: second.level, type: second.type, markedBy: 'self', score: 1, answered: true, spentMs: 200000 },
      ],
      score: { points: 1.5, total: 2, percent: 75 },
    }
    localStorage.setItem('dsa:mock', JSON.stringify({ version: 1, data: { active: null, history: [report] } }))
    const { wrapper, router } = await mountAt(MockReportPage, '/interview/mock/mock-test', { reportId: 'mock-test' })

    expect(wrapper.find('.score-number').text()).toBe('75%')
    expect(wrapper.findAll('.report-table')[0].findAll('tbody tr')).toHaveLength(2)
    expect(wrapper.find('.revisit').text()).toContain(first.lesson.title)
    expect(wrapper.find('.lead').text()).toContain('Warm-up')
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('says so when the report is not on this device', async () => {
    const { wrapper } = await mountAt(MockReportPage, '/interview/mock/gone', { reportId: 'gone' })
    expect(wrapper.find('h1').text()).toBe('Report not found')
  })
})
