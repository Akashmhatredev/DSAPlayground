// What the lesson page shows while a lesson is on its way, and when it does
// not arrive. The loader is replaced so that the test decides when, and
// whether, the lesson's content turns up.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { site } from '@/config/site'
import * as lessons from '@/content/lessons'
import LessonPage from '@/pages/LessonPage.vue'
import { storage } from '@/services/storage'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { routerAt } from './helpers'
import { fixtureLesson } from './fixtures/lesson'

vi.mock('@/content/lessons', async (importOriginal) => ({ ...(await importOriginal()), loadLesson: vi.fn() }))

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.mocked(lessons.loadLesson).mockReset()
  storage.remove(PROGRESS_KEY)
  localStorage.clear()
})

// A lesson with the right id for the page, and content from the stand-in lesson.
const loops = { ...fixtureLesson, id: 'loops', title: 'Loops: repeating work', related: [{ module: 'arrays', why: 'The lists that loops go through.' }] }

async function mountPage(lessonId = 'loops') {
  const router = await routerAt(`/learn/${lessonId}`)
  const pinia = createPinia()
  const wrapper = mount(LessonPage, { props: { lessonId }, attachTo: document.body, global: { plugins: [pinia, router] } })
  return { wrapper, progress: useProgressStore(pinia) }
}

async function settle() {
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
}

describe('LessonPage while the lesson is loading', () => {
  it('already shows the title and where the lesson sits, and says it is loading', async () => {
    vi.mocked(lessons.loadLesson).mockReturnValue(new Promise(() => {}))

    const { wrapper } = await mountPage()
    await flushPromises()

    expect(wrapper.find('h1').text()).toBe('Loops: repeating work')
    expect(wrapper.find('.lesson-trail').text()).toContain('Lesson 4 of 6')
    expect(wrapper.find('[role="status"]').text()).toBe('Loading the lesson…')
    expect(wrapper.findAll('section.part')).toHaveLength(0)
  })

  it('records nothing until the lesson has really arrived', async () => {
    vi.mocked(lessons.loadLesson).mockReturnValue(new Promise(() => {}))

    const { progress } = await mountPage()
    await flushPromises()

    expect(progress.isEmpty).toBe(true)
  })

  it('shows the lesson and records the visit once it arrives', async () => {
    let arrive
    vi.mocked(lessons.loadLesson).mockReturnValue(new Promise((resolve) => (arrive = resolve)))
    const { wrapper, progress } = await mountPage()
    await flushPromises()

    arrive(loops)
    await settle()

    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    expect(wrapper.findAll('section.part').length).toBeGreaterThan(10)
    expect(progress.recentLessons.map((lesson) => lesson.id)).toEqual(['loops'])
    expect(document.title).toBe(`Loops: repeating work · ${site.name}`)
  })

  it('ignores a lesson that arrives after the learner has moved on to another', async () => {
    const arrivals = {}
    vi.mocked(lessons.loadLesson).mockImplementation((id) => new Promise((resolve) => (arrivals[id] = resolve)))
    const { wrapper, progress } = await mountPage('loops')
    await flushPromises()

    await wrapper.setProps({ lessonId: 'functions' })
    await flushPromises()
    arrivals.loops(loops)
    await settle()

    // The page is waiting for "functions"; the late "loops" must not be shown or recorded.
    expect(wrapper.find('h1').text()).toBe('Functions: reusable machines')
    expect(wrapper.find('[role="status"]').text()).toBe('Loading the lesson…')
    expect(progress.isEmpty).toBe(true)

    arrivals.functions({ ...loops, id: 'functions', title: 'Functions: reusable machines' })
    await settle()

    expect(wrapper.findAll('section.part').length).toBeGreaterThan(10)
    expect(progress.recentLessons.map((lesson) => lesson.id)).toEqual(['functions'])
  })
})

describe('LessonPage when the lesson does not arrive', () => {
  it('says so, keeps the title, records nothing and offers to try again', async () => {
    vi.mocked(lessons.loadLesson).mockRejectedValue(new Error('Failed to fetch dynamically imported module'))

    const { wrapper, progress } = await mountPage()
    await settle()

    const warning = wrapper.find('.callout')
    expect(wrapper.find('h1').text()).toBe('Loops: repeating work')
    expect(warning.text()).toContain('This lesson could not be loaded')
    expect(warning.find('button').text()).toBe('Try again')
    expect(wrapper.findAll('section.part')).toHaveLength(0)
    expect(progress.isEmpty).toBe(true)
  })

  it('offers no way to mark as finished a lesson that never appeared', async () => {
    vi.mocked(lessons.loadLesson).mockRejectedValue(new Error('offline'))

    const { wrapper } = await mountPage()
    await settle()

    expect(wrapper.find('.lesson-finish').exists()).toBe(false)
    expect(wrapper.find('nav[aria-label="Lessons"]').exists()).toBe(false)
  })

  it('loads the lesson when "Try again" is pressed and it works this time', async () => {
    vi.mocked(lessons.loadLesson).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(loops)
    const { wrapper, progress } = await mountPage()
    await settle()

    await wrapper.find('.callout button').trigger('click')
    await settle()

    expect(wrapper.text()).not.toContain('could not be loaded')
    expect(wrapper.findAll('section.part').length).toBeGreaterThan(10)
    expect(progress.recentLessons.map((lesson) => lesson.id)).toEqual(['loops'])
  })

  it('treats a lesson that is listed but has no content as not loaded, not as an empty page', async () => {
    vi.mocked(lessons.loadLesson).mockResolvedValue(null)

    const { wrapper } = await mountPage()
    await settle()

    expect(wrapper.find('.callout').text()).toContain('This lesson could not be loaded')
  })
})
