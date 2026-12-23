// The dashboard with lessons to learn. The real curriculum has none yet, so a
// small stand-in curriculum is used, and every figure on the page is driven
// through the progress store's actions, exactly as lessons will drive it.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DashboardPage from '@/pages/DashboardPage.vue'
import { storage } from '@/services/storage'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { brokenLinks, routerAt } from './helpers'

vi.mock('@/content/curriculum', async () => ({ ...(await import('./fixtures/curriculum')) }))

const SAVED_KEY = 'dsa:progress'
const at = (day, hour = 10, minute = 0) => new Date(2026, 11, day, hour, minute)

enableAutoUnmount(afterEach)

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

/** Mounts the dashboard. `before` runs against the store first, to record activity. */
async function mountDashboard({ before } = {}) {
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
const rows = (wrapper, selector) =>
  wrapper.findAll(`${selector} .lesson`).map((row) => ({
    title: row.find('.lesson-title').text(),
    meta: row.find('.lesson-meta').text(),
    finished: row.find('.tag').exists(),
  }))

/** A week of realistic activity. */
function aWeekOfLearning(progress) {
  vi.setSystemTime(at(9))
  progress.visitLesson('arrays-intro')
  progress.completeLesson('arrays-intro')
  progress.recordQuiz('arrays-intro', { correct: 2, total: 5 })

  vi.setSystemTime(at(10))
  progress.visitLesson('array-reading')
  progress.completeLesson('array-reading')
  progress.completeExercise('array-reading', 'swap-two-items')
  progress.toggleBookmark('array-reading')

  vi.setSystemTime(at(11, 9))
  progress.visitLesson('strings-intro')
  progress.recordQuiz('strings-intro', { correct: 5, total: 5 })
  vi.setSystemTime(at(11, 9, 30))
  progress.toggleBookmark('string-searching')
  progress.recordQuiz('arrays-intro', { correct: 3, total: 5 })
  vi.setSystemTime(at(11))
}

describe('DashboardPage with lessons but nothing recorded', () => {
  it('does not claim that no lessons exist', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.text()).not.toContain('Why everything says zero')
    expect(wrapper.find('.topics-built').text()).toBe('2 of 3 topics have lessons so far.')
  })

  it('suggests the first lesson', async () => {
    const { wrapper } = await mountDashboard()
    const card = wrapper.find('.continue')

    expect(card.find('h2').text()).toBe('Start here.')
    expect(card.find('.continue-name').text()).toBe('What is an array?')
    expect(card.find('.continue-lesson .label').text()).toBe('Arrays')
  })

  it('shows zero of the lessons that exist, with an empty bar for each topic that has lessons', async () => {
    const { wrapper } = await mountDashboard()

    expect(text(wrapper, '.tally-line')).toBe('0 of 5 lessons finished')
    expect(wrapper.find('.tally-none').exists()).toBe(false)
    expect(bars(wrapper)).toEqual([
      ['All lessons', '0 of 5'],
      ['Arrays', '0 of 3'],
      ['Strings', '0 of 2'],
    ])
  })

  it('still has nothing to list and nothing to erase', async () => {
    const { wrapper } = await mountDashboard()

    expect(wrapper.findAll('.lesson')).toHaveLength(0)
    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.find('.reset').text()).toContain('there is nothing to erase')
  })
})

describe('DashboardPage with recorded activity', () => {
  it('counts finished lessons overall and topic by topic', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })

    expect(text(wrapper, '.tally-line')).toBe('2 of 5 lessons finished')
    expect(bars(wrapper)).toEqual([
      ['All lessons', '2 of 5'],
      ['Arrays', '2 of 3'],
      ['Strings', '0 of 2'],
    ])
    expect(wrapper.findAll('.facts li').map((item) => item.text())).toEqual(['3 lessons opened', '1 exercise solved'])
  })

  it('fills each bar to match its count', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })
    const [all, arrays, strings] = wrapper.findAll('[role="progressbar"]')

    expect([all.attributes('aria-valuenow'), all.attributes('aria-valuemax')]).toEqual(['2', '5'])
    expect([arrays.attributes('aria-valuenow'), arrays.attributes('aria-valuemax')]).toEqual(['2', '3'])
    expect([strings.attributes('aria-valuenow'), strings.attributes('aria-valuemax')]).toEqual(['0', '2'])
  })

  it('turns a topic bar green once the whole topic is finished', async () => {
    const { wrapper } = await mountDashboard({
      before(progress) {
        progress.completeLesson('strings-intro')
        progress.completeLesson('string-searching')
      },
    })
    const [, arrays, strings] = wrapper.findAll('.progress')

    expect(arrays.classes()).toContain('progress-accent')
    expect(strings.classes()).toContain('progress-success')
  })

  it('shows the streak, the longest run and where it stands today', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })

    expect(text(wrapper, '.streak-count')).toBe('3 days in a row')
    expect(text(wrapper, '.streak-longest')).toBe('Longest so far 3 days')
    expect(wrapper.find('.streak-status').text()).toBe('Today is counted. Come back tomorrow to keep it going.')
  })

  it('says "1 day", not "1 days"', async () => {
    const { wrapper } = await mountDashboard({ before: (progress) => progress.completeLesson('arrays-intro') })

    expect(text(wrapper, '.streak-count')).toBe('1 day in a row')
    expect(text(wrapper, '.streak-longest')).toBe('Longest so far 1 day')
  })

  it('stamps the active days on the strip and names them in words', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })
    const days = wrapper.findAll('.streak .day')

    expect(days.map((day) => day.classes('is-active')).slice(-4)).toEqual([false, true, true, true])
    expect(wrapper.find('.streak .days').attributes('aria-label')).toBe(
      'The last 14 days: active on 3, 2 days ago, yesterday and today.',
    )
  })

  it('asks for something today when the streak is alive but today is not counted yet', async () => {
    const { wrapper } = await mountDashboard({
      before(progress) {
        vi.setSystemTime(at(10))
        progress.completeLesson('arrays-intro')
        vi.setSystemTime(at(11))
      },
    })

    expect(text(wrapper, '.streak-count')).toBe('1 day in a row')
    expect(wrapper.find('.streak-status').text()).toBe('Finish something today to keep it going.')
  })

  it('shows a broken streak as zero and says when the learner was last active', async () => {
    const { wrapper } = await mountDashboard({
      before(progress) {
        vi.setSystemTime(at(7))
        progress.completeLesson('arrays-intro')
        vi.setSystemTime(at(8))
        progress.completeLesson('array-reading')
        vi.setSystemTime(at(11))
      },
    })

    expect(text(wrapper, '.streak-count')).toBe('0 days in a row')
    expect(text(wrapper, '.streak-longest')).toBe('Longest so far 2 days')
    expect(wrapper.find('.streak-status').text()).toBe('Last active 3 days ago. Finish something to start again.')
  })

  it('offers the lesson to continue with', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })
    const card = wrapper.find('.continue')

    expect(card.find('h2').text()).toBe('Pick up where you stopped.')
    expect(card.find('.continue-name').text()).toBe('What is a string?')
    expect(card.find('.continue-lesson .label').text()).toBe('Strings')
  })

  it('names the lesson just finished when it suggests the next one', async () => {
    const { wrapper } = await mountDashboard({ before: (progress) => progress.completeLesson('arrays-intro') })
    const card = wrapper.find('.continue')

    expect(card.find('h2').text()).toBe('Next up.')
    expect(card.text()).toContain('You finished “What is an array?”. This one comes next.')
    expect(card.find('.continue-name').text()).toBe('Reading and changing items')
  })

  it('says so when every lesson is finished, and points to the curriculum', async () => {
    const { wrapper } = await mountDashboard({
      before(progress) {
        for (const id of ['arrays-intro', 'array-reading', 'array-inserting', 'strings-intro', 'string-searching']) {
          progress.completeLesson(id)
        }
      },
    })
    const card = wrapper.find('.continue')

    expect(card.find('h2').text()).toBe('Every lesson is finished.')
    expect(card.find('a').attributes('href')).toBe('/learn')
    expect(text(wrapper, '.tally-line')).toBe('5 of 5 lessons finished')
  })

  it('lists recently opened lessons, newest first, with when and whether finished', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })

    expect(rows(wrapper, '[aria-labelledby="recent-title"]')).toEqual([
      { title: 'What is a string?', meta: 'Strings · opened today', finished: false },
      { title: 'Reading and changing items', meta: 'Arrays · opened yesterday', finished: true },
      { title: 'What is an array?', meta: 'Arrays · opened 2 days ago', finished: true },
    ])
    expect(wrapper.find('[aria-labelledby="recent-title"] .empty').exists()).toBe(false)
  })

  it('lists bookmarks, most recently added first', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })

    expect(rows(wrapper, '[aria-labelledby="bookmarks-title"]')).toEqual([
      { title: 'Finding text inside text', meta: 'Strings · bookmarked today', finished: false },
      { title: 'Reading and changing items', meta: 'Arrays · bookmarked yesterday', finished: true },
    ])
  })

  it('lists quiz scores with the latest and the best for each lesson', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })
    const table = wrapper.find('#quizzes table')

    expect(table.findAll('thead th').map((cell) => cell.text())).toEqual(['Lesson', 'Latest', 'Best', 'Tries'])
    expect(table.findAll('thead th').every((cell) => cell.attributes('scope') === 'col')).toBe(true)
    expect(
      table.findAll('tbody tr').map((row) => row.findAll('td').map((cell) => cell.text().replace(/\s+/g, ' '))),
    ).toEqual([
      ['What is an array? Arrays', '3 of 5 (60%)', '3 of 5 (60%)', '2'],
      ['What is a string? Strings', '5 of 5 (100%)', '5 of 5 (100%)', '1'],
    ])
    expect(text(wrapper, '.quiz-summary')).toBe('2 quizzes taken, 3 tries in all. Your best scores average 80%.')
  })

  it('lets a keyboard user scroll the quiz table, and gives the table a caption', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })
    const region = wrapper.find('#quizzes .scroll-x')

    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('role')).toBe('region')
    expect(region.attributes('aria-label')).toBe('Quiz scores table')
    expect(region.find('caption').text()).toContain('latest and best score')
  })

  it('lists a topic whose results average below 70%, with the reasons', async () => {
    const { wrapper } = await mountDashboard({
      before: (progress) => {
        progress.recordQuiz('arrays-intro', { correct: 2, total: 5 })
        progress.recordQuiz('array-reading', { correct: 3, total: 5 })
      },
    })
    const topics = wrapper.findAll('#practice .weak-topic')

    expect(topics).toHaveLength(1)
    expect(topics[0].find('.weak-name').text().replace(/\s+/g, ' ')).toBe('Arrays 50% across 2 results')
    expect(topics[0].findAll('.weak-reasons li').map((reason) => reason.text())).toEqual(['Quizzes: your latest scores average 50% across 2 quizzes.'])
    expect(topics[0].find('a').attributes('href')).toBe('/interview?topic=arrays')
  })

  it('does not call a topic weak on one result, nor when its results average 70% or more', async () => {
    const one = await mountDashboard({ before: (progress) => progress.recordQuiz('arrays-intro', { correct: 1, total: 5 }) })
    expect(one.wrapper.findAll('#practice .weak-topic')).toHaveLength(0)
    expect(one.wrapper.find('#practice .weak').text()).toContain('None right now')

    const good = await mountDashboard({
      before: (progress) => {
        progress.recordQuiz('arrays-intro', { correct: 4, total: 5 })
        progress.recordQuiz('array-reading', { correct: 5, total: 5 })
      },
    })
    expect(good.wrapper.findAll('#practice .weak-topic')).toHaveLength(0)
  })

  it('changes as soon as the store records something', async () => {
    const { wrapper, progress } = await mountDashboard()
    expect(text(wrapper, '.tally-line')).toBe('0 of 5 lessons finished')

    progress.visitLesson('arrays-intro')
    progress.completeLesson('arrays-intro')
    await flushPromises()

    expect(text(wrapper, '.tally-line')).toBe('1 of 5 lessons finished')
    expect(text(wrapper, '.streak-count')).toBe('1 day in a row')
    expect(bars(wrapper)[1]).toEqual(['Arrays', '1 of 3'])
    expect(rows(wrapper, '[aria-labelledby="recent-title"]')).toHaveLength(1)
    expect(wrapper.find('.continue h2').text()).toBe('Next up.')

    progress.uncompleteLesson('arrays-intro')
    await flushPromises()

    expect(text(wrapper, '.tally-line')).toBe('0 of 5 lessons finished')
    expect(wrapper.find('.continue h2').text()).toBe('Pick up where you stopped.')
  })

  it('shows exactly what is saved, after a reload', async () => {
    const first = await mountDashboard({ before: aWeekOfLearning })
    const before = first.wrapper.find('.dashboard').text()
    first.wrapper.unmount()

    const second = await mountDashboard()

    expect(second.progress).not.toBe(first.progress)
    expect(second.wrapper.find('.dashboard').text()).toBe(before)
  })

  it('shows what another tab recorded', async () => {
    const { wrapper } = await mountDashboard()

    useProgressStore(createPinia()).completeLesson('arrays-intro')
    window.dispatchEvent(new StorageEvent('storage', { key: SAVED_KEY, storageArea: localStorage }))
    await flushPromises()

    expect(text(wrapper, '.tally-line')).toBe('1 of 5 lessons finished')
  })

  it('moves "today" on when the tab is looked at again after midnight', async () => {
    const { wrapper } = await mountDashboard({ before: (progress) => progress.completeLesson('arrays-intro') })
    expect(wrapper.find('.streak-status').text()).toContain('Today is counted')

    vi.setSystemTime(at(12, 7))
    document.dispatchEvent(new Event('visibilitychange'))
    await flushPromises()

    expect(wrapper.find('.streak-status').text()).toBe('Finish something today to keep it going.')
    expect(rows(wrapper, '[aria-labelledby="recent-title"]')[0].meta).toBe('Arrays · opened yesterday')
  })

  it('links only to pages that exist, and never repeats an id', async () => {
    const { wrapper, router } = await mountDashboard({ before: aWeekOfLearning })
    const ids = wrapper.findAll('[id]').map((element) => element.attributes('id'))

    expect(brokenLinks(wrapper, router)).toEqual([])
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('DashboardPage: lesson names', () => {
  it('are links to the lesson, everywhere a lesson is named', async () => {
    const { wrapper, router } = await mountDashboard({ before: aWeekOfLearning })
    const names = wrapper.findAll('.lesson-ref')

    expect(names.length).toBeGreaterThan(5)
    for (const name of names) {
      expect(name.element.tagName).toBe('A')
      expect(router.resolve(name.attributes('href')).name).toBe('lesson')
    }
    expect(wrapper.find('[aria-labelledby="recent-title"] .lesson-ref').attributes('href')).toBe('/learn/strings-intro')
    expect(wrapper.find('#quizzes .lesson-ref').attributes('href')).toBe('/learn/arrays-intro')
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('give the continue card a button that opens the lesson', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })
    const button = wrapper.find('.continue a.button')

    expect(button.text()).toBe('Back to this lesson')
    expect(button.attributes('href')).toBe('/learn/strings-intro')
  })

  it('leave the continue card without a lesson button when every lesson is finished', async () => {
    const { wrapper } = await mountDashboard({
      before(progress) {
        for (const id of ['arrays-intro', 'array-reading', 'array-inserting', 'strings-intro', 'string-searching']) {
          progress.completeLesson(id)
        }
      },
    })

    expect(wrapper.find('.continue a.button').attributes('href')).toBe('/learn')
  })
})

describe('DashboardPage: erasing progress', () => {
  const resetSection = (wrapper) => wrapper.find('.reset')
  const eraseButton = (wrapper) =>
    resetSection(wrapper)
      .findAll('button')
      .find((button) => button.text() === 'Erase my progress')
  const dialog = (wrapper) => wrapper.find('.reset dialog')
  const dialogButton = (wrapper, label) =>
    dialog(wrapper)
      .findAll('button')
      .find((button) => button.text() === label)

  it('says what is stored and offers to erase it', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })

    expect(resetSection(wrapper).text()).toContain(
      'Stored on this device: 3 lessons opened, 2 lessons finished, 1 exercise tried, 1 exercise solved, 2 quiz results, 2 bookmarks and 3 active days.',
    )
    expect(eraseButton(wrapper).exists()).toBe(true)
    expect(dialog(wrapper).element.open).toBe(false)
  })

  it('asks before erasing, and lists what will go', async () => {
    const { wrapper, progress } = await mountDashboard({ before: aWeekOfLearning })

    await eraseButton(wrapper).trigger('click')
    await flushPromises()

    expect(dialog(wrapper).element.open).toBe(true)
    expect(dialog(wrapper).find('h2').text()).toBe('Erase all progress?')
    expect(dialog(wrapper).findAll('li').map((item) => item.text())).toContain('2 lessons finished')
    expect(dialog(wrapper).text()).toContain('It cannot be undone.')
    // Opening the dialog erases nothing.
    expect(progress.lessonTotals.completed).toBe(2)
    expect(localStorage.getItem(SAVED_KEY)).not.toBeNull()
  })

  it('keeps everything when the learner backs out', async () => {
    const { wrapper, progress } = await mountDashboard({ before: aWeekOfLearning })
    const savedBefore = localStorage.getItem(SAVED_KEY)
    await eraseButton(wrapper).trigger('click')
    await flushPromises()

    await dialogButton(wrapper, 'Keep my progress').trigger('click')
    await flushPromises()

    expect(dialog(wrapper).element.open).toBe(false)
    expect(progress.lessonTotals.completed).toBe(2)
    expect(localStorage.getItem(SAVED_KEY)).toBe(savedBefore)
    expect(text(wrapper, '.tally-line')).toBe('2 of 5 lessons finished')
    expect(eraseButton(wrapper).exists()).toBe(true)
  })

  it('keeps everything when the dialog is closed with its close button', async () => {
    const { wrapper, progress } = await mountDashboard({ before: aWeekOfLearning })
    await eraseButton(wrapper).trigger('click')
    await flushPromises()

    await dialog(wrapper).find('button.dialog-close').trigger('click')
    await flushPromises()

    expect(dialog(wrapper).element.open).toBe(false)
    expect(progress.lessonTotals.completed).toBe(2)
  })

  it('erases everything once the learner confirms', async () => {
    const { wrapper, progress } = await mountDashboard({ before: aWeekOfLearning })
    await eraseButton(wrapper).trigger('click')
    await flushPromises()

    await dialogButton(wrapper, 'Erase everything').trigger('click')
    await flushPromises()

    expect(dialog(wrapper).element.open).toBe(false)
    expect(progress.isEmpty).toBe(true)
    expect(localStorage.getItem(SAVED_KEY)).toBeNull()
    expect(text(wrapper, '.tally-line')).toBe('0 of 5 lessons finished')
    expect(text(wrapper, '.streak-count')).toBe('0 days in a row')
    expect(wrapper.findAll('.lesson')).toHaveLength(0)
    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.find('.continue h2').text()).toBe('Start here.')
  })

  it('says that it was erased, and moves the keyboard to that message', async () => {
    const { wrapper } = await mountDashboard({ before: aWeekOfLearning })
    await eraseButton(wrapper).trigger('click')
    await flushPromises()

    await dialogButton(wrapper, 'Erase everything').trigger('click')
    await flushPromises()

    const note = resetSection(wrapper).find('[role="status"]')
    expect(note.text()).toBe('Your progress was erased. Nothing is stored on this device now.')
    expect(document.activeElement).toBe(note.element)
    expect(eraseButton(wrapper)).toBeUndefined()
  })

  it('stays erased after a reload', async () => {
    const first = await mountDashboard({ before: aWeekOfLearning })
    await eraseButton(first.wrapper).trigger('click')
    await flushPromises()
    await dialogButton(first.wrapper, 'Erase everything').trigger('click')
    await flushPromises()
    first.wrapper.unmount()

    const second = await mountDashboard()

    expect(second.progress.isEmpty).toBe(true)
    expect(text(second.wrapper, '.tally-line')).toBe('0 of 5 lessons finished')
  })

  it('offers to erase again once something new is recorded', async () => {
    const { wrapper, progress } = await mountDashboard({ before: aWeekOfLearning })
    await eraseButton(wrapper).trigger('click')
    await flushPromises()
    await dialogButton(wrapper, 'Erase everything').trigger('click')
    await flushPromises()

    progress.visitLesson('arrays-intro')
    await flushPromises()

    expect(resetSection(wrapper).find('[role="status"]').exists()).toBe(false)
    expect(resetSection(wrapper).text()).toContain('Stored on this device: 1 lesson opened.')
    expect(eraseButton(wrapper).exists()).toBe(true)
  })

  it('can erase saved progress on lessons that no longer exist', async () => {
    localStorage.setItem(
      SAVED_KEY,
      JSON.stringify({
        version: 1,
        data: { lessons: { 'heaps-intro': { firstVisitedAt: 1, lastVisitedAt: 1, completedAt: 1 } } },
      }),
    )
    const { wrapper, progress } = await mountDashboard()

    // Not counted anywhere on the page...
    expect(text(wrapper, '.tally-line')).toBe('0 of 5 lessons finished')
    // ...but named honestly as stored, and erasable.
    expect(resetSection(wrapper).text()).toContain('Stored on this device: 1 lesson opened and 1 lesson finished.')

    await eraseButton(wrapper).trigger('click')
    await flushPromises()
    await dialogButton(wrapper, 'Erase everything').trigger('click')
    await flushPromises()

    expect(progress.isEmpty).toBe(true)
    expect(localStorage.getItem(SAVED_KEY)).toBeNull()
  })
})

describe('DashboardPage: when progress cannot be saved or read', () => {
  const warning = (wrapper, title) => wrapper.findAll('.callout').find((callout) => callout.text().includes(title))

  it('says that progress will not be saved when the device refuses to store it', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded', 'QuotaExceededError')
    })

    const { wrapper } = await mountDashboard()

    const note = warning(wrapper, 'Your progress cannot be saved on this device')
    expect(note.exists()).toBe(true)
    expect(note.text()).toContain('will be forgotten when you close this tab')
  })

  it('still shows what was done in this session when it cannot be saved', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded', 'QuotaExceededError')
    })
    const { wrapper, progress } = await mountDashboard()

    progress.completeLesson('arrays-intro')
    await flushPromises()

    expect(text(wrapper, '.tally-line')).toBe('1 of 5 lessons finished')
    expect(warning(wrapper, 'Your progress cannot be saved on this device').exists()).toBe(true)
  })

  it('shows the warning the moment saving starts to fail', async () => {
    const { wrapper, progress } = await mountDashboard()
    expect(warning(wrapper, 'Your progress cannot be saved on this device')).toBeUndefined()

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded', 'QuotaExceededError')
    })
    progress.completeLesson('arrays-intro')
    await flushPromises()

    expect(warning(wrapper, 'Your progress cannot be saved on this device').exists()).toBe(true)
  })

  it('says so when saved progress was damaged, and starts from zero without breaking', async () => {
    localStorage.setItem(SAVED_KEY, '{"version":1,"data":{"lessons":{"arrays-in')

    const { wrapper } = await mountDashboard()

    expect(warning(wrapper, 'Your saved progress could not be read').text()).toContain('was not loaded')
    expect(text(wrapper, '.tally-line')).toBe('0 of 5 lessons finished')
    expect(wrapper.find('h1').text()).toBe('Dashboard')
  })

  it('points from that warning to the place where the damaged data can be cleared', async () => {
    localStorage.setItem(SAVED_KEY, 'not json at all')

    const { wrapper } = await mountDashboard()
    const link = warning(wrapper, 'Your saved progress could not be read').find('a')

    expect(link.attributes('href')).toBe('#start-over')
    expect(wrapper.find('#start-over').exists()).toBe(true)
    expect(wrapper.find('#start-over h2').text()).toBe('Start over')
  })

  it('lets the learner erase damaged data, which clears the warning', async () => {
    localStorage.setItem(SAVED_KEY, 'not json at all')
    const { wrapper, progress } = await mountDashboard()
    const section = wrapper.find('.reset')

    // Nothing readable is recorded, but something is stored, so erasing is offered.
    expect(progress.isEmpty).toBe(true)
    expect(section.text()).not.toContain('Stored on this device:')
    expect(section.find('.reset-unreadable').text()).toContain('could not be read')

    await section.findAll('button').find((button) => button.text() === 'Erase my progress').trigger('click')
    await flushPromises()
    expect(wrapper.find('.reset dialog').findAll('li').map((item) => item.text())).toEqual([
      'the saved progress that could not be read',
    ])

    await wrapper.find('.reset dialog').findAll('button').find((button) => button.text() === 'Erase everything').trigger('click')
    await flushPromises()

    expect(localStorage.getItem(SAVED_KEY)).toBeNull()
    expect(progress.loadFailed).toBe(false)
    expect(warning(wrapper, 'Your saved progress could not be read')).toBeUndefined()
    expect(section.find('[role="status"]').text()).toContain('Your progress was erased.')
  })
})
