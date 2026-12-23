// The other pages and parts added with interview practice: revision, search,
// the glossary, the error boundary, moving progress by file, and removing
// bookmarks from the dashboard.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import glossary from 'virtual:glossary'
import TransferProgress from '@/components/dashboard/TransferProgress.vue'
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'
import { lessonCatalog } from '@/content/lessons'
import DashboardPage from '@/pages/DashboardPage.vue'
import GlossaryPage from '@/pages/GlossaryPage.vue'
import ReviewPage from '@/pages/ReviewPage.vue'
import SearchPage from '@/pages/SearchPage.vue'
import { routes } from '@/router/routes'
import { navigation } from '@/router/navigation'
import { buildExport } from '@/services/transfer'
import { storage } from '@/services/storage'
import { useInterviewStore } from '@/stores/interview'
import { useProgressStore } from '@/stores/progress'
import { useRevisionStore } from '@/stores/revision'
import { loadLesson } from '@/content/lessons'
import { bank } from '@/interview/bank'
import { reviewQuestions } from '@/revision/schedule'
import { takeQuiz } from './quiz-helpers'
import { brokenLinks, routerAt } from './helpers'

enableAutoUnmount(afterEach)

let pinia
beforeEach(() => {
  localStorage.clear()
  pinia = createPinia()
  setActivePinia(pinia)
})
afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

async function mountAt(component, path) {
  const router = await routerAt(path)
  const wrapper = mount(component, { attachTo: document.body, global: { plugins: [pinia, router] } })
  await flushPromises()
  return { wrapper, router }
}

async function until(ready, limit = 10000) {
  // Real time, not the faked clock: fetching a lesson's module takes a moment however the clock is set.
  const started = performance.now()
  while (!ready() && performance.now() - started < limit) await flushPromises()
  expect(ready()).toBe(true)
}

const button = (wrapper, text) => wrapper.findAll('button').find((candidate) => candidate.text().includes(text))

describe('the new routes', () => {
  it.each([
    ['/interview', 'interview'],
    ['/interview/mock', 'mock'],
    ['/interview/mock/mock-1', 'mock-report'],
    ['/interview/arrays-intro-index', 'interview-question'],
    ['/review', 'review'],
    ['/search', 'search'],
    ['/glossary', 'glossary'],
  ])('resolves %s to the %s page', async (path, name) => {
    const router = await routerAt(path)
    expect(router.currentRoute.value.name).toBe(name)
  })

  it('puts interview practice, revision and search in the header, and the glossary in the footer', () => {
    const header = navigation.filter((item) => item.header).map((item) => item.label)
    expect(header).toEqual(['Home', 'Curriculum', 'Playground', 'Interview', 'Revision', 'Dashboard', 'Search'])
    expect(navigation.find((item) => item.route === 'glossary')).toMatchObject({ header: false, footer: true })
    expect(routes.at(-1).name).toBe('not-found')
  })
})

describe('ReviewPage', () => {
  it('says how a lesson joins the queue when nothing is in it', async () => {
    const { wrapper } = await mountAt(ReviewPage, '/review')
    expect(wrapper.find('.queue .empty').text()).toContain('Take a lesson’s quiz and that lesson joins the queue')
    expect(wrapper.find('.weak .empty').text()).toContain('Nothing to go on yet')
  })

  it('lists a lesson due today and reviews it in place, then says when it comes back', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 10, 10))
    useProgressStore().recordQuiz('arrays-intro', { correct: 5, total: 6 })
    vi.setSystemTime(new Date(2026, 11, 11, 10))
    useProgressStore().refreshToday()

    const { wrapper, router } = await mountAt(ReviewPage, '/review')
    const lesson = lessonCatalog.find((entry) => entry.id === 'arrays-intro')
    expect(wrapper.find('.queue-lesson').text()).toBe(lesson.title)
    expect(wrapper.find('.queue-meta').text()).toContain('due today')

    await button(wrapper, 'Review it').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query).toEqual({ lesson: 'arrays-intro' })
    await until(() => wrapper.find('.quiz').exists())

    // Answer every question right: the same three the page chose, from the lesson, the day and the reviews so far.
    const lessonFile = await loadLesson('arrays-intro')
    await takeQuiz(wrapper.find('.quiz'), reviewQuestions(lessonFile.quiz, 'arrays-intro:0:2026-12-11'), [true, true, true])
    await until(() => wrapper.find('.review-result').exists())

    expect(wrapper.find('.quiz-result-title').text()).toBe('All right.')
    expect(wrapper.find('.review-result').text()).toContain('moves on to box 2. It is due again in 2 days.')
    expect(useRevisionStore().itemOf('arrays-intro')).toMatchObject({ box: 1, due: '2026-12-13' })
    // A review is not a quiz score.
    expect(useProgressStore().quizOf('arrays-intro').attempts).toBe(1)
  })
})

describe('SearchPage', () => {
  it('searches what the address holds, and keeps the address in step with the box', async () => {
    const { wrapper, router } = await mountAt(SearchPage, '/search?q=knapsack')
    // The words and summaries are fetched with the page; the first time, that reads every lesson.
    await vi.waitFor(() => expect(wrapper.findAll('.search-item').length).toBeGreaterThan(0), { timeout: 20000 })
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    expect(wrapper.find('#search-box').element.value).toBe('knapsack')
    expect(wrapper.find('.search-group-title').text()).toContain('Lessons')
    expect(wrapper.find('.search-link').text()).toBe(lessonCatalog.find((lesson) => lesson.id === 'knapsack').title)
    expect(wrapper.find('#search-summary').text()).toMatch(/results? for “knapsack”/)

    await wrapper.find('#search-box').setValue('trie')
    vi.advanceTimersByTime(400)
    await flushPromises()
    expect(router.currentRoute.value.query).toEqual({ q: 'trie' })
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('asks for more letters, and says when nothing matches', async () => {
    const { wrapper } = await mountAt(SearchPage, '/search?q=x')
    await vi.waitFor(() => expect(wrapper.find('#search-summary').text()).not.toContain('Getting'), { timeout: 20000 })
    expect(wrapper.find('#search-summary').text()).toBe('Type at least 2 letters.')

    await wrapper.find('#search-box').setValue('zzqx')
    expect(wrapper.find('#search-summary').text()).toBe('Nothing matches “zzqx”.')
    expect(wrapper.find('.empty').exists()).toBe(true)
  })
})

describe('GlossaryPage', () => {
  it('lists every word, A to Z, with the lesson that teaches it', async () => {
    const { wrapper, router } = await mountAt(GlossaryPage, '/glossary')
    await vi.waitFor(() => expect(wrapper.findAll('.term').length).toBeGreaterThan(0), { timeout: 20000 })

    expect(wrapper.findAll('.term')).toHaveLength(glossary.length)
    const names = wrapper.findAll('.term-name').map((name) => name.text().toLowerCase())
    expect(names).toContain('call stack')
    expect(wrapper.findAll('.letter').length).toBeGreaterThan(15)
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('narrows the list to the words that match', async () => {
    const { wrapper } = await mountAt(GlossaryPage, '/glossary')
    await vi.waitFor(() => expect(wrapper.findAll('.term').length).toBeGreaterThan(0), { timeout: 20000 })

    await wrapper.find('input[type="search"]').setValue('heap')
    const names = wrapper.findAll('.term-name').map((name) => name.text().toLowerCase())
    expect(names.length).toBeGreaterThan(0)
    expect(names.length).toBeLessThan(glossary.length)
    expect(wrapper.find('.glossary-count').text()).toMatch(/of \d+ match\./)
  })
})

describe('ErrorBoundary', () => {
  it('keeps a failure inside its box, says so, and tries again on request', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failing = ref(true)
    const Fragile = defineComponent({
      setup() {
        if (failing.value) throw new Error('the input was strange')
        return () => h('p', { class: 'fragile' }, 'Drawn.')
      },
    })
    const wrapper = mount(defineComponent({ render: () => h('div', [h(ErrorBoundary, { what: 'This visualizer' }, () => h(Fragile)), h('p', { class: 'after' }, 'The rest')]) }), { attachTo: document.body })
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('This visualizer stopped working.')
    expect(wrapper.find('.boundary-detail').text()).toBe('the input was strange')
    expect(wrapper.find('.after').text()).toBe('The rest')
    expect(document.activeElement).toBe(wrapper.find('[role="alert"]').element)

    failing.value = false
    await button(wrapper, 'Try again').trigger('click')
    await flushPromises()
    expect(wrapper.find('.fragile').text()).toBe('Drawn.')
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})

describe('moving progress by file', () => {
  async function load(wrapper, text) {
    const input = wrapper.find('input[type="file"]')
    Object.defineProperty(input.element, 'files', { value: [new File([text], 'progress.json', { type: 'application/json' })], configurable: true })
    await input.trigger('change')
    await flushPromises()
  }

  it('saves everything to a file named after the day', async () => {
    useProgressStore().visitLesson('arrays-intro')
    const created = []
    URL.createObjectURL = vi.fn((blob) => {
      created.push(blob)
      return 'blob:progress'
    })
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const wrapper = mount(TransferProgress, { attachTo: document.body, global: { plugins: [pinia] } })

    await button(wrapper, 'Save to a file').trigger('click')
    expect(click).toHaveBeenCalled()
    const file = JSON.parse(await created[0].text())
    expect(Object.keys(file.parts)).toEqual(['progress'])
    expect(wrapper.find('.transfer-note').text()).toMatch(/^Saved as dsa-playground-progress-\d{4}-\d{2}-\d{2}\.json\./)
    click.mockRestore()
  })

  it('shows what a file holds and asks before replacing anything', async () => {
    const other = { read: (name, options) => storage.read(name, options) }
    useProgressStore().completeLesson('arrays-intro')
    const text = JSON.stringify(buildExport(other.read))
    useProgressStore().reset()

    const wrapper = mount(TransferProgress, { attachTo: document.body, global: { plugins: [pinia] } })
    await load(wrapper, text)

    expect(wrapper.find('dialog').element.open).toBe(true)
    expect(wrapper.find('dialog').text()).toContain('1 lesson finished')
    expect(useProgressStore().isCompleted('arrays-intro')).toBe(false)

    await button(wrapper.find('dialog'), 'Load the file').trigger('click')
    expect(useProgressStore().isCompleted('arrays-intro')).toBe(true)
    expect(wrapper.find('.transfer-note').text()).toContain('Loaded: 1 lesson opened, 1 lesson finished')
  })

  it('refuses a file that is not right, and changes nothing', async () => {
    useInterviewStore().rate(bank[0].id, 'solid')
    const before = localStorage.getItem('dsa:interview')
    const wrapper = mount(TransferProgress, { attachTo: document.body, global: { plugins: [pinia] } })
    await load(wrapper, '{"app":"other"}')

    expect(wrapper.find('dialog').element.open).toBe(false)
    expect(wrapper.find('.transfer-note').text()).toBe('The file was not made by DSA Playground’s “Save to a file”. Nothing was changed.')
    expect(localStorage.getItem('dsa:interview')).toBe(before)
  })
})

describe('the dashboard’s bookmarks', () => {
  it('can be removed from the list', async () => {
    const progress = useProgressStore()
    progress.toggleBookmark('arrays-intro')
    const { wrapper } = await mountAt(DashboardPage, '/dashboard')
    const remove = wrapper.find('[aria-labelledby="bookmarks-title"] .lesson-remove')

    expect(remove.attributes('aria-label')).toBe(`Remove the bookmark: ${lessonCatalog.find((lesson) => lesson.id === 'arrays-intro').title}`)
    await remove.trigger('click')
    expect(progress.isBookmarked('arrays-intro')).toBe(false)
    expect(wrapper.find('[aria-labelledby="bookmarks-title"] .empty').exists()).toBe(true)
  })
})
