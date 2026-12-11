// The dashboard as it really is today: the curriculum has no lessons, so
// nothing can be recorded and every figure must be an honest zero.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { curriculumTotals } from '@/content/curriculum'
import DashboardPage from '@/pages/DashboardPage.vue'
import { storage } from '@/services/storage'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { brokenLinks, mountApp, routerAt } from './helpers'

enableAutoUnmount(afterEach)
afterEach(() => {
  storage.remove(PROGRESS_KEY)
  localStorage.clear()
})

async function mountDashboard() {
  const router = await routerAt('/dashboard')
  const pinia = createPinia()
  const wrapper = mount(DashboardPage, { attachTo: document.body, global: { plugins: [pinia, router] } })
  await flushPromises()
  return { wrapper, router, progress: useProgressStore(pinia) }
}

const text = (wrapper, selector) => wrapper.find(selector).text().replace(/\s+/g, ' ')

describe('DashboardPage with no lessons built and nothing recorded', () => {
  const totals = curriculumTotals()

  it('is being tested against a curriculum that really has no lessons', () => {
    // When the first lessons are added, this file's expectations change with them.
    expect(totals.lessons).toBe(0)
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
      expect(heading.element.tagName).toBe('H2')
      return heading.text()
    })

    expect(headings).toEqual([
      'Nothing to continue yet.',
      'Streak',
      'Lessons',
      'Recently opened',
      'Bookmarks',
      'Quiz scores',
      'Start over',
    ])
  })

  it('says that everything is counted from real activity and stays on the device', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.find('.lead').text()).toContain('Every number is counted from your own activity')
    expect(wrapper.find('.lead').text()).toContain('nothing leaves this device')
  })

  it('explains why everything says zero, and points to the curriculum', async () => {
    const { wrapper } = await mountDashboard()
    const note = wrapper.findAll('.callout').find((callout) => callout.text().includes('Why everything says zero'))

    expect(note.text()).toContain('No lessons have been built yet')
    expect(note.find('a').attributes('href')).toBe('/learn')
  })

  it('has nothing to continue, and points to the curriculum instead', async () => {
    const { wrapper } = await mountDashboard()
    const card = wrapper.find('.continue')

    expect(card.find('h2').text()).toBe('Nothing to continue yet.')
    expect(card.text()).toContain('No lessons have been built so far')
    expect(card.find('a').attributes('href')).toBe('/learn')
    expect(card.find('.continue-lesson').exists()).toBe(false)
  })

  it('shows zero lessons finished, and no bar to fill', async () => {
    const { wrapper } = await mountDashboard()

    expect(text(wrapper, '.tally-line')).toBe('0 lessons finished')
    expect(wrapper.find('.tally-none').text()).toBe('There are no lessons to finish yet.')
    expect(wrapper.findAll('.facts li').map((item) => item.text())).toEqual(['0 lessons opened', '0 exercises solved'])
    expect(wrapper.findAll('[role="progressbar"]')).toHaveLength(0)
  })

  it('counts the topics that have lessons from the curriculum', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.find('.topics-built').text()).toBe(`0 of ${totals.modules} topics have lessons so far.`)
    expect(wrapper.find('.topics .empty').text()).toContain('No topic has lessons yet')
    expect(wrapper.find('.topics .empty a').attributes('href')).toBe('/learn')
  })

  it('shows a streak of zero, with the rule in plain words', async () => {
    const { wrapper } = await mountDashboard()
    const card = wrapper.find('.streak')

    expect(text(wrapper, '.streak-count')).toBe('0 days in a row')
    expect(card.find('.streak-status').text()).toBe('No active days yet.')
    expect(text(wrapper, '.streak-longest')).toBe('Longest so far 0 days')
    expect(card.find('.streak-rule').text()).toContain(
      'A day counts when you finish a lesson, solve an exercise or take a quiz.',
    )
  })

  it('draws the last 14 days with none of them active, and says so in words', async () => {
    const { wrapper } = await mountDashboard()
    const strip = wrapper.find('.streak .days')

    expect(strip.findAll('.day')).toHaveLength(14)
    expect(strip.findAll('.day.is-active')).toHaveLength(0)
    expect(strip.findAll('.day.is-today')).toHaveLength(1)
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

  it('explains what a bookmark is before using the word on its own', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.find('[aria-labelledby="bookmarks-title"]').text()).toContain(
      'A bookmark marks a lesson you want to come back to.',
    )
  })

  it('states the rule for weak topics, and lists none', async () => {
    const { wrapper } = await mountDashboard()
    const card = wrapper.find('.weak')

    expect(card.find('h3').text()).toBe('Topics to practise')
    expect(card.text()).toContain('average below 70%')
    expect(card.find('.weak-none').text()).toBe('There is nothing to go on until you take a quiz.')
    expect(card.findAll('.weak-topic')).toHaveLength(0)
  })

  it('offers nothing to erase, and no button that would do nothing', async () => {
    const { wrapper } = await mountDashboard()
    const section = wrapper.find('.reset')

    expect(section.text()).toContain('Nothing is stored on this device yet, so there is nothing to erase.')
    expect(section.findAll('button').filter((button) => button.isVisible())).toHaveLength(0)
    expect(wrapper.find('dialog').element.open).toBe(false)
  })

  it('shows no warning about saving when the device can save', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.text()).not.toContain('cannot be saved')
    expect(wrapper.text()).not.toContain('could not be read')
  })

  it('stores nothing on the device just by being opened', async () => {
    await mountDashboard()

    expect(localStorage.length).toBe(0)
  })

  it('cannot be made to show progress: with no lessons, every recording is refused', async () => {
    const { wrapper, progress } = await mountDashboard()

    expect(progress.visitLesson('arrays-intro')).toBe(false)
    expect(progress.completeLesson('arrays-intro')).toBe(false)
    expect(progress.completeExercise('arrays-intro', 'sum-the-list')).toBe(false)
    expect(progress.recordQuiz('arrays-intro', { correct: 5, total: 5 })).toBe(false)
    expect(progress.toggleBookmark('arrays-intro')).toBe(false)
    await flushPromises()

    expect(progress.isEmpty).toBe(true)
    expect(text(wrapper, '.tally-line')).toBe('0 lessons finished')
    expect(text(wrapper, '.streak-count')).toBe('0 days in a row')
    expect(localStorage.length).toBe(0)
  })

  it('can clear damaged saved data even though nothing can be recorded yet', async () => {
    localStorage.setItem('dsa:progress', 'not json at all')
    const { wrapper, progress } = await mountDashboard()
    const button = () =>
      wrapper
        .find('.reset')
        .findAll('button')
        .find((candidate) => candidate.text() === 'Erase my progress')

    expect(wrapper.text()).toContain('Your saved progress could not be read')
    expect(button().exists()).toBe(true)

    await button().trigger('click')
    await flushPromises()
    await wrapper.find('dialog').findAll('button').find((candidate) => candidate.text() === 'Erase everything').trigger('click')
    await flushPromises()

    expect(localStorage.getItem('dsa:progress')).toBeNull()
    expect(progress.loadFailed).toBe(false)
    expect(wrapper.text()).not.toContain('Your saved progress could not be read')
    expect(button()).toBeUndefined()
  })

  it('links only to pages that exist, and never repeats an id', async () => {
    const { wrapper, router } = await mountDashboard()
    const ids = wrapper.findAll('[id]').map((element) => element.attributes('id'))

    expect(wrapper.findAll('a').length).toBeGreaterThan(1)
    expect(brokenLinks(wrapper, router)).toEqual([])
    expect(new Set(ids).size).toBe(ids.length)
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

  it('leads on to the curriculum', async () => {
    const { wrapper, router } = await mountApp('/dashboard')

    await wrapper.find('main .continue a').trigger('click')
    // The curriculum page is loaded on demand, which takes longer than one tick.
    await vi.dynamicImportSettled()
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('learn')
  })
})
