import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { curriculumTotals, isBuilt, levels, modules, modulesByLevel } from '@/content/curriculum'
import CurriculumPage from '@/pages/CurriculumPage.vue'
import HomePage from '@/pages/HomePage.vue'
import NotFoundPage from '@/pages/NotFoundPage.vue'
import { accessibleText, brokenLinks, routerAt } from './helpers'

enableAutoUnmount(afterEach)

async function mountPage(component, path) {
  const router = await routerAt(path)
  const wrapper = mount(component, { attachTo: document.body, global: { plugins: [router] } })
  return { wrapper, router }
}

/** The heading levels on a page, in order: [1, 2, 3, 3, 2, ...]. */
const headingLevels = (wrapper) =>
  wrapper.findAll('h1, h2, h3, h4, h5, h6').map((heading) => Number(heading.element.tagName[1]))

/** Checks that no heading skips a level on the way down (an h2 followed by an h4). */
function expectNoSkippedHeadings(wrapper) {
  const sequence = headingLevels(wrapper)
  sequence.forEach((level, index) => {
    if (index > 0) expect(level - sequence[index - 1], `heading ${index + 1}`).toBeLessThanOrEqual(1)
  })
}

/** In-page links (#section) whose target is missing from the page. */
const brokenAnchors = (wrapper) =>
  wrapper
    .findAll('a[href^="#"]')
    .map((link) => link.attributes('href'))
    .filter((href) => !wrapper.find(href).exists())

describe('HomePage (landing)', () => {
  const totals = curriculumTotals()

  it('has exactly one top-level heading, saying what the product is for', async () => {
    const { wrapper } = await mountPage(HomePage, '/')

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe('Learn algorithms by watching them run.')
  })

  it('explains "data structure" and "algorithm" before using them', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const words = wrapper.findAll('.words .word')

    expect(words.map((word) => word.find('dt').text().replace(/\s*noun$/, ''))).toEqual([
      'data structure',
      'algorithm',
    ])
    for (const word of words) expect(word.find('dd').text().length).toBeGreaterThan(30)
  })

  it('has the four sections after the hero, each named by its heading', async () => {
    const { wrapper } = await mountPage(HomePage, '/')

    for (const id of ['how', 'path', 'different', 'status']) {
      const section = wrapper.find(`#${id}`)
      const heading = wrapper.find(`#${section.attributes('aria-labelledby')}`)
      expect(heading.element.tagName, id).toBe('H2')
      expect(heading.text(), id).not.toBe('')
    }
  })

  it('never skips a heading level', async () => {
    const { wrapper } = await mountPage(HomePage, '/')

    expectNoSkippedHeadings(wrapper)
  })

  it('shows the three phases of a lesson in order, each with a described picture', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const phases = wrapper.findAll('#how .phase')

    expect(phases.map((phase) => phase.find('h3').text())).toEqual(['Learn', 'Experiment', 'Understand'])
    for (const phase of phases) {
      const figure = phase.find('svg.figure')
      expect(figure.attributes('role')).toBe('img')
      expect(figure.attributes('aria-label').length).toBeGreaterThan(40)
    }
  })

  it('shows the three levels with topic counts taken from the curriculum', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const cards = wrapper.findAll('#path .level')

    expect(cards.map((card) => card.find('h3').text())).toEqual(levels.map((level) => level.title))
    modulesByLevel().forEach((level, index) => {
      expect(cards[index].find('.card-label').text()).toBe(`${level.modules.length} topics`)
    })
  })

  it('introduces sample topics by their everyday picture and then their name', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const pictures = wrapper.findAll('#path .picture')

    expect(pictures).toHaveLength(9)
    for (const picture of pictures) {
      const module = modules.find((candidate) => candidate.title === picture.find('.picture-name').text())
      expect(module, picture.text()).toBeDefined()
      expect(picture.find('.picture-analogy').text()).toBe(module.analogy)
    }
  })

  it('counts topics and lessons from the curriculum instead of quoting numbers', async () => {
    const { wrapper } = await mountPage(HomePage, '/')

    expect(wrapper.find('#path .section-head').text()).toContain(`${totals.modules} topics in three levels`)
    expect(wrapper.find('#path .path-actions a').text()).toBe(`See all ${totals.modules} topics`)
    expect(wrapper.find('#path .annotation-text').text()).toBe(
      totals.lessons === 0 ? 'no lessons built yet' : `${totals.lessons} lessons built so far`,
    )
  })

  it('gives three reasons it is different', async () => {
    const { wrapper } = await mountPage(HomePage, '/')

    expect(wrapper.findAll('#different .difference')).toHaveLength(3)
  })

  it('marks nothing as being built once every topic has its lessons', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const beingBuilt = wrapper.findAll('.tag').filter((tag) => tag.text() === 'Being built')

    expect(totals.builtModules).toBe(totals.modules)
    expect(beingBuilt).toHaveLength(0)
    expect(wrapper.find('.hero-building .tag').text()).toBe('Complete')
  })

  it('marks as ready only what a learner can really use today', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const ready = (selector) =>
      wrapper
        .findAll(selector)
        .filter((item) => item.findAll('.tag').some((tag) => tag.text() === 'Ready in every lesson'))
        .map((item) => item.find('h3').text())

    expect(ready('#how .phase')).toEqual(['Learn', 'Experiment', 'Understand'])
    expect(ready('#different .difference')).toEqual(['The animations are real.', 'No word goes unexplained.', 'It gets you ready for the interview.'])
  })

  it('offers the first lesson as the main action', async () => {
    const { wrapper, router } = await mountPage(HomePage, '/')
    const [main] = wrapper.findAll('.hero-actions a')
    const firstLesson = modules.flatMap((module) => module.lessons)[0]

    expect(main.text()).toBe('Start the first lesson')
    expect(main.attributes('href')).toBe(`/learn/${firstLesson.id}`)
    expect(router.resolve(main.attributes('href')).name).toBe('lesson')
  })

  it('says plainly what is ready and what is not', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const lists = wrapper.findAll('#status .status-list')

    expect(wrapper.find('#status-title').text()).toBe('What is here.')
    expect(lists).toHaveLength(1)
    expect(lists[0].findAll('li').map((item) => item.text())).toEqual([
      'This page',
      'The curriculum map',
      `All ${totals.lessons} lessons, each with something to run and a quiz: programming foundations, time and space complexity, arrays, strings, searching, sorting, recursion, linked lists, stacks and queues, hash maps and hash sets, two pointers, sliding window, prefix sums, binary search patterns, backtracking, trees and binary trees, binary search trees, heaps and priority queues, tries, graphs and graph traversal, greedy algorithms, bit manipulation, topological sorting, shortest path algorithms, disjoint set union, minimum spanning trees, dynamic programming, monotonic stacks and queues, advanced string algorithms, advanced algorithm patterns, interview problem-solving strategies and competitive programming fundamentals`,
      'The playground, where you write JavaScript, run it and check it against tests',
      'Interview practice: every question with hints and a model answer, and timed mock interviews',
      'Revision on a spaced schedule, and the topics your own results say need practice',
      'The dashboard, which keeps track of what you finish, and can move it to another device',
      'Search, and a glossary of every word the lessons teach',
      'The design system',
    ])
    expect(wrapper.find('#status').text()).not.toContain('Not built yet')
  })

  it('keeps a space between words that sit side by side, so they are never read as one word', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const [picture] = wrapper.findAll('#path .picture')

    expect(accessibleText(wrapper.find('.hero-building').element)).toBe(
      `Complete All ${totals.lessons} lessons in ${totals.modules} topics are ready: read them, run their animations, take their quizzes, solve their exercises, and practise for interviews.`,
    )
    expect(accessibleText(picture.element)).toBe(
      `${picture.find('.picture-analogy').text()} ${picture.find('.picture-name').text()}`,
    )
  })

  it('links only to pages and sections that exist', async () => {
    const { wrapper, router } = await mountPage(HomePage, '/')

    expect(wrapper.findAll('a').length).toBeGreaterThan(3)
    expect(brokenLinks(wrapper, router)).toEqual([])
    expect(brokenAnchors(wrapper)).toEqual([])
  })

  it('has no button that does nothing: every action is a real link', async () => {
    const { wrapper } = await mountPage(HomePage, '/')

    expect(wrapper.findAll('button')).toHaveLength(0)
    for (const link of wrapper.findAll('a')) expect(link.attributes('href')).toBeTruthy()
  })

  it('never repeats an id', async () => {
    const { wrapper } = await mountPage(HomePage, '/')
    const ids = wrapper.findAll('[id]').map((element) => element.attributes('id'))

    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('CurriculumPage', () => {
  const totals = curriculumTotals()

  it('has exactly one top-level heading', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe('Curriculum')
  })

  it('never skips a heading level', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')

    expectNoSkippedHeadings(wrapper)
  })

  it('has one section per level, in order, each named by its heading', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')
    const sections = wrapper.findAll('section.level')

    expect(sections.map((section) => section.attributes('id'))).toEqual(levels.map((level) => level.id))
    sections.forEach((section, index) => {
      const heading = section.find('h2')
      expect(heading.text()).toBe(levels[index].title)
      expect(section.attributes('aria-labelledby')).toBe(heading.attributes('id'))
      expect(section.find('.level-summary').text()).toBe(levels[index].summary)
    })
  })

  it('lets the learner jump to each level', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')
    const links = wrapper.findAll('nav[aria-label="Levels"] a')

    expect(links.map((link) => link.attributes('href'))).toEqual(levels.map((level) => `#${level.id}`))
    expect(brokenAnchors(wrapper)).toEqual([])
    modulesByLevel().forEach((level, index) => {
      expect(links[index].text()).toContain(`${level.modules.length} topics`)
    })
  })

  it('lists every topic exactly once, in teaching order', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')

    expect(wrapper.findAll('.module-title').map((title) => title.text())).toEqual(
      modules.map((module) => module.title),
    )
  })

  it('numbers the topics 01, 02, ... across the whole curriculum', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')
    const numbers = wrapper.findAll('.module .card-label').map((label) => label.text())

    expect(numbers).toEqual(modules.map((module) => String(module.order).padStart(2, '0')))
  })

  it('puts each topic under its own level', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')

    for (const level of modulesByLevel()) {
      const shown = wrapper.findAll(`#${level.id} .module-title`).map((title) => title.text())
      expect(shown, level.id).toEqual(level.modules.map((module) => module.title))
    }
  })

  it.each(modules.map((module) => [module.title, module]))(
    'shows the summary and the everyday picture for "%s"',
    async (title, module) => {
      const { wrapper } = await mountPage(CurriculumPage, '/learn')
      const card = wrapper.find(`#topic-${module.id}`)

      expect(card.find('.module-summary').text()).toBe(module.summary)
      expect(card.find('.module-analogy .hand').text()).toBe(module.analogy)
      expect(accessibleText(card.find('.module-analogy').element)).toBe(`Think of ${module.analogy}`)
    },
  )

  it('marks every topic without lessons as not built, and never makes it a link', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')
    const planned = modules.filter((module) => !isBuilt(module))

    for (const module of planned) {
      const card = wrapper.find(`#topic-${module.id}`)
      expect(card.classes(), module.id).toContain('is-planned')
      expect(card.find('.tag').text(), module.id).toBe('Not built yet')
      expect(card.findAll('a'), module.id).toHaveLength(0)
      expect(card.findAll('button'), module.id).toHaveLength(0)
    }
  })

  it('lists the lessons of every built topic, in order, each a link to its lesson page', async () => {
    const { wrapper, router } = await mountPage(CurriculumPage, '/learn')
    const builtModules = modules.filter(isBuilt)

    expect(builtModules.length).toBeGreaterThan(0)
    for (const module of builtModules) {
      const card = wrapper.find(`#topic-${module.id}`)
      const links = card.findAll('.module-lessons a')

      expect(card.classes(), module.id).not.toContain('is-planned')
      expect(card.find('.tag').text(), module.id).toBe(`${module.lessons.length} ${module.lessons.length === 1 ? 'lesson' : 'lessons'}`)
      expect(links.map((link) => link.text())).toEqual(module.lessons.map((lesson) => lesson.title))
      expect(links.map((link) => link.attributes('href'))).toEqual(module.lessons.map((lesson) => `/learn/${lesson.id}`))
      for (const link of links) expect(router.resolve(link.attributes('href')).name).toBe('lesson')
    }
  })

  it('says how much of the curriculum is built, counted from the data', async () => {
    const { wrapper } = await mountPage(CurriculumPage, '/learn')
    const note = wrapper.find('.callout').text()

    if (totals.builtModules === 0) expect(note).toContain('None of these topics has lessons yet')
    else expect(note).toContain(`${totals.builtModules} of ${totals.modules} topics`)
    expect(wrapper.find('.lead').text()).toContain(`${totals.modules} topics`)
  })

  it('has no link to a missing page and no repeated id', async () => {
    const { wrapper, router } = await mountPage(CurriculumPage, '/learn')
    const ids = wrapper.findAll('[id]').map((element) => element.attributes('id'))

    expect(brokenLinks(wrapper, router)).toEqual([])
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('NotFoundPage', () => {
  it('has exactly one top-level heading', async () => {
    const { wrapper } = await mountPage(NotFoundPage, '/missing')

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe('Page not found')
  })

  it('names the path that was not found', async () => {
    const { wrapper } = await mountPage(NotFoundPage, '/missing/page')

    expect(wrapper.find('code').text()).toBe('/missing/page')
  })

  it('shows a path containing markup as text, never as HTML', async () => {
    const { wrapper } = await mountPage(NotFoundPage, '/<img src=x onerror=alert(1)>')

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('code').text()).toContain('img')
  })

  it('links back to the home page', async () => {
    const { wrapper } = await mountPage(NotFoundPage, '/missing')
    const link = wrapper.find('a')

    expect(link.attributes('href')).toBe('/')
    expect(link.text()).toBe('Go to the home page')
  })
})
