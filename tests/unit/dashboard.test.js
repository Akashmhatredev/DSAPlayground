// The dashboard against the real curriculum. Lessons exist now, so this file
// checks two things: that nothing is shown until something is really done,
// and that real lessons drive every figure and are linked by name.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { curriculumTotals, modules } from '@/content/curriculum'
import { lessonCatalog } from '@/content/lessons'
import DashboardPage from '@/pages/DashboardPage.vue'
import { storage } from '@/services/storage'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { brokenLinks, mountApp, routerAt } from './helpers'

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.useRealTimers()
  storage.remove(PROGRESS_KEY)
  localStorage.clear()
})

const totals = curriculumTotals()
const built = modules.filter((module) => module.lessons.length > 0)
const [first, second] = lessonCatalog

async function mountDashboard(before) {
  const router = await routerAt('/dashboard')
  const pinia = createPinia()
  const progress = useProgressStore(pinia)
  before?.(progress)

  const wrapper = mount(DashboardPage, { attachTo: document.body, global: { plugins: [pinia, router] } })
  await flushPromises()
  return { wrapper, router, progress }
}

const text = (wrapper, selector) => wrapper.find(selector).text().replace(/\s+/g, ' ')
const bars = (wrapper) =>
  wrapper.findAll('[role="progressbar"]').map((bar) => [
    wrapper.find(`#${bar.attributes('aria-labelledby')}`).text(),
    bar.attributes('aria-valuetext'),
  ])

describe('DashboardPage with real lessons and nothing recorded', () => {
  it('is being tested against a curriculum that has lessons', () => {
    expect(totals.lessons).toBeGreaterThan(0)
    expect(lessonCatalog).toHaveLength(totals.lessons)
  })

  it('has exactly one top-level heading', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe('Dashboard')
  })

  it('never skips a heading level', async () => {
    const { wrapper } = await mountDashboard()
    const levels = wrapper.findAll('h1, h2, h3, h4, h5, h6').map((heading) => Number(heading.element.tagName[1]))

    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1], `heading ${index + 1}`).toBeLessThanOrEqual(1)
    })
  })

  it('has a section for each thing it tracks, each named by its heading', async () => {
    const { wrapper } = await mountDashboard()
    const headings = wrapper.findAll('section[aria-labelledby]').map((section) => {
      const heading = wrapper.find(`#${section.attributes('aria-labelledby')}`)
      // A section inside another is named one level lower.
      expect(heading.element.tagName).toBe(section.element.parentElement.closest('section') ? 'H3' : 'H2')
      return heading.text()
    })

    expect(headings).toEqual([
      'Start here.',
      'Streak',
      'Lessons',
      'Revision and practice',
      'Interview practice',
      'Topics to practise',
      'Recently opened',
      'Bookmarks',
      'Quiz scores',
      'Move your progress',
      'Start over',
    ])
  })

  it('says that everything is counted from real activity and stays on the device', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.find('.lead').text()).toContain('Every number is counted from your own activity')
    expect(wrapper.find('.lead').text()).toContain('nothing leaves this device')
  })

  it('no longer says that no lessons exist', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.text()).not.toContain('Why everything says zero')
    expect(wrapper.text()).not.toContain('No lessons have been built')
  })

  it('suggests the first lesson of the curriculum, with a button that opens it', async () => {
    const { wrapper } = await mountDashboard()
    const card = wrapper.find('.continue')

    expect(card.find('h2').text()).toBe('Start here.')
    expect(card.find('.continue-name').text()).toBe(first.title)
    expect(card.find('.continue-lesson .label').text()).toBe(first.moduleTitle)
    expect(card.find('a.button').attributes('href')).toBe(`/learn/${first.id}`)
  })

  it('shows zero of the lessons that exist, with an empty bar for each topic that has lessons', async () => {
    const { wrapper } = await mountDashboard()

    expect(text(wrapper, '.tally-line')).toBe(`0 of ${totals.lessons} lessons finished`)
    expect(bars(wrapper)).toEqual([
      ['All lessons', `0 of ${totals.lessons}`],
      ...built.map((module) => [module.title, `0 of ${module.lessons.length}`]),
    ])
    expect(wrapper.findAll('.facts li').map((item) => item.text())).toEqual(['0 lessons opened', '0 exercises solved'])
  })

  it('counts the topics that have lessons from the curriculum', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.find('.topics-built').text()).toBe(
      `${totals.builtModules} of ${totals.modules} topics have lessons so far.`,
    )
  })

  it('shows a streak of zero, with the rule in plain words', async () => {
    const { wrapper } = await mountDashboard()

    expect(text(wrapper, '.streak-count')).toBe('0 days in a row')
    expect(wrapper.find('.streak-status').text()).toBe('No active days yet.')
    expect(text(wrapper, '.streak-longest')).toBe('Longest so far 0 days')
    expect(wrapper.find('.streak-rule').text()).toContain(
      'A day counts when you finish a lesson, solve an exercise or take a quiz.',
    )
  })

  it('draws the last 14 days with none of them active, and says so in words', async () => {
    const { wrapper } = await mountDashboard()
    const strip = wrapper.find('.streak .days')

    expect(strip.findAll('.day')).toHaveLength(14)
    expect(strip.findAll('.day.is-active')).toHaveLength(0)
    expect(strip.attributes('role')).toBe('img')
    expect(strip.attributes('aria-label')).toBe('The last 14 days: no active days.')
  })

  it.each([
    ['recently opened lessons', '[aria-labelledby="recent-title"]', 'The lessons you open will be listed here'],
    ['bookmarks', '[aria-labelledby="bookmarks-title"]', 'The lessons you bookmark will be kept here'],
    ['quiz scores', '#quizzes', 'No quiz taken yet'],
  ])('says what will appear under %s instead of showing sample rows', async (label, selector, words) => {
    const { wrapper } = await mountDashboard()
    const section = wrapper.find(selector)

    expect(section.find('.empty').text()).toContain(words)
    expect(section.findAll('.lesson')).toHaveLength(0)
    expect(section.findAll('table')).toHaveLength(0)
  })

  it('states the rule for weak topics, and lists none', async () => {
    const { wrapper } = await mountDashboard()
    const card = wrapper.find('#practice .weak')

    expect(card.text()).toContain('average below 70% over at least 2 results')
    expect(card.findAll('.weak-topic')).toHaveLength(0)
    expect(card.find('.empty').text()).toContain('Nothing to go on yet')
  })

  it('offers nothing to erase, and no button that would do nothing', async () => {
    const { wrapper } = await mountDashboard()
    const section = wrapper.find('.reset')

    expect(section.text()).toContain('Nothing is stored on this device yet, so there is nothing to erase.')
    expect(section.findAll('button').filter((button) => button.isVisible())).toHaveLength(0)
  })

  it('stores nothing on the device just by being opened', async () => {
    await mountDashboard()

    expect(localStorage.length).toBe(0)
  })

  it('still refuses to record a lesson that is not in the curriculum', async () => {
    const { wrapper, progress } = await mountDashboard()

    expect(progress.visitLesson('a-lesson-that-does-not-exist')).toBe(false)
    expect(progress.completeLesson('a-lesson-that-does-not-exist')).toBe(false)
    expect(progress.recordQuiz('a-lesson-that-does-not-exist', { correct: 5, total: 5 })).toBe(false)
    await flushPromises()

    expect(progress.isEmpty).toBe(true)
    expect(text(wrapper, '.tally-line')).toBe(`0 of ${totals.lessons} lessons finished`)
    expect(localStorage.length).toBe(0)
  })

  it('links only to pages that exist, and never repeats an id', async () => {
    const { wrapper, router } = await mountDashboard()
    const ids = wrapper.findAll('[id]').map((element) => element.attributes('id'))

    expect(brokenLinks(wrapper, router)).toEqual([])
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('DashboardPage driven by the real lessons', () => {
  it('counts a real lesson once it is opened and finished', async () => {
    const { wrapper } = await mountDashboard((progress) => {
      progress.visitLesson(first.id)
      progress.completeLesson(first.id)
      progress.visitLesson(second.id)
    })

    expect(text(wrapper, '.tally-line')).toBe(`1 of ${totals.lessons} lessons finished`)
    expect(bars(wrapper)[1]).toEqual([built[0].title, `1 of ${built[0].lessons.length}`])
    expect(wrapper.findAll('.facts li')[0].text()).toBe('2 lessons opened')
    expect(text(wrapper, '.streak-count')).toBe('1 day in a row')
  })

  it('offers to pick up the real lesson that was opened last', async () => {
    // The two things happen a minute apart, as they would for a real learner.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 11, 10, 0))

    const { wrapper } = await mountDashboard((progress) => {
      progress.completeLesson(first.id)
      vi.setSystemTime(new Date(2026, 11, 11, 10, 1))
      progress.visitLesson(second.id)
    })
    const card = wrapper.find('.continue')

    expect(card.find('h2').text()).toBe('Pick up where you stopped.')
    expect(card.find('.continue-name').text()).toBe(second.title)
    expect(card.find('a.button').attributes('href')).toBe(`/learn/${second.id}`)
  })

  it('names lessons as links that lead to real lesson pages', async () => {
    const { wrapper, router } = await mountDashboard((progress) => {
      progress.visitLesson(first.id)
      progress.toggleBookmark(second.id)
      progress.recordQuiz(first.id, { correct: 3, total: 5 })
    })
    const links = wrapper.findAll('a.lesson-ref')
    const known = new Set(lessonCatalog.map((lesson) => lesson.id))

    // Recently opened, bookmarks, the quiz table and the continue card each name a lesson.
    expect(links.length).toBeGreaterThanOrEqual(4)
    for (const link of links) {
      const target = router.resolve(link.attributes('href'))
      expect(target.name, link.attributes('href')).toBe('lesson')
      expect(known.has(target.params.lessonId), link.attributes('href')).toBe(true)
    }
    expect(wrapper.find('[aria-labelledby="recent-title"] a.lesson-ref').attributes('href')).toBe(`/learn/${first.id}`)
    expect(wrapper.find('[aria-labelledby="bookmarks-title"] a.lesson-ref').attributes('href')).toBe(`/learn/${second.id}`)
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('can clear damaged saved data', async () => {
    localStorage.setItem('dsa:progress', 'not json at all')
    const { wrapper, progress } = await mountDashboard()
    const button = () =>
      wrapper
        .find('.reset')
        .findAll('button')
        .find((candidate) => candidate.text() === 'Erase my progress')

    expect(wrapper.text()).toContain('Your saved progress could not be read')

    await button().trigger('click')
    await flushPromises()
    await wrapper.find('.reset dialog').findAll('button').find((candidate) => candidate.text() === 'Erase everything').trigger('click')
    await flushPromises()

    expect(localStorage.getItem('dsa:progress')).toBeNull()
    expect(progress.loadFailed).toBe(false)
    expect(wrapper.text()).not.toContain('Your saved progress could not be read')
    expect(button()).toBeUndefined()
  })
})

describe('the dashboard inside the app', () => {
  it('is reached from the header, which then marks it as the current page', async () => {
    const { wrapper, router } = await mountApp('/')

    await wrapper.find('header nav a[href="/dashboard"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('dashboard')
    expect(wrapper.find('main h1').text()).toBe('Dashboard')
    expect(wrapper.find('header nav a[aria-current="page"]').text()).toBe('Dashboard')
    expect(document.activeElement).toBe(wrapper.find('main').element)
  })

  it('opens the first lesson from the continue card', async () => {
    const { wrapper, router } = await mountApp('/dashboard')

    await wrapper.find('main .continue a.button').trigger('click')
    // The lesson page and the lesson itself are both loaded on demand.
    await vi.dynamicImportSettled()
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('lesson')
    expect(router.currentRoute.value.params.lessonId).toBe(first.id)
    expect(wrapper.find('main h1').text()).toBe(first.title)
  })

  it('shows on the dashboard what was done on a lesson page', async () => {
    const { wrapper, router } = await mountApp(`/learn/${first.id}`)
    await vi.dynamicImportSettled()
    await flushPromises()

    // Opening the lesson was recorded. Now bookmark it and mark it as finished.
    const pressed = (label) => wrapper.findAll('main button').find((button) => button.text() === label)
    await pressed('Bookmark').trigger('click')
    await pressed('I have finished this lesson').trigger('click')

    await router.push('/dashboard')
    await flushPromises()

    expect(text(wrapper, '.tally-line')).toBe(`1 of ${totals.lessons} lessons finished`)
    expect(wrapper.find('[aria-labelledby="recent-title"] .lesson-title').text()).toBe(first.title)
    expect(wrapper.find('[aria-labelledby="recent-title"] .tag').text()).toBe('Finished')
    expect(wrapper.find('[aria-labelledby="bookmarks-title"] .lesson-title').text()).toBe(first.title)
    expect(text(wrapper, '.streak-count')).toBe('1 day in a row')
    expect(wrapper.find('.continue h2').text()).toBe('Next up.')
    expect(wrapper.find('.continue .continue-name').text()).toBe(second.title)
  })
})
