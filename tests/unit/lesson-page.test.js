// The lesson page, opened through the app's own router on the real lessons.
import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { lessonSections } from '@/components/lesson/sections'
import { site } from '@/config/site'
import { lessonCatalog, loadLesson } from '@/content/lessons'
import { readingMinutes } from '@/content/schema'
import { storage } from '@/services/storage'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { plainText } from '@/utils/richText'
import { brokenLinks, mountApp } from './helpers'

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.restoreAllMocks()
  storage.remove(PROGRESS_KEY)
  localStorage.clear()
})

const first = lessonCatalog[0]
const last = lessonCatalog.at(-1)
const middle = lessonCatalog[3]

/** Lets the lesson page, the lesson and its figures finish loading. */
async function settle() {
  await vi.dynamicImportSettled()
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
}

async function openLesson(id) {
  const { wrapper, router, pinia } = await mountApp(`/learn/${id}`)
  await settle()
  return { wrapper, router, progress: useProgressStore(pinia) }
}

const clean = (text) => text.replace(/\s+/g, ' ').trim()
const button = (wrapper, label) => wrapper.findAll('main button').find((candidate) => clean(candidate.text()) === label)
const description = () => document.querySelector('meta[name="description"]').getAttribute('content')

describe('LessonPage: a real lesson', () => {
  it('shows the title, the topic, the position and the summary', async () => {
    const { wrapper } = await openLesson('loops')
    const lesson = await loadLesson('loops')

    expect(wrapper.findAll('main h1')).toHaveLength(1)
    expect(wrapper.find('main h1').text()).toBe('Loops: repeating work')
    expect(clean(wrapper.find('.lesson-trail').text())).toBe('Programming foundations Lesson 4 of 6')
    expect(wrapper.find('.lesson-trail a').attributes('href')).toBe('/learn#topic-foundations')
    expect(wrapper.find('.lesson-summary').text()).toBe(plainText(lesson.summary))
  })

  it('shows the level and a reading time worked out from the lesson itself', async () => {
    const { wrapper } = await openLesson('loops')
    const lesson = await loadLesson('loops')
    const tags = wrapper.findAll('.lesson-meta .tag').map((tag) => tag.text())

    expect(tags).toEqual(['Beginner', `About ${readingMinutes(lesson)} minutes to read`])
  })

  it('puts the name of the lesson in the tab title, and its summary in the description', async () => {
    await openLesson('loops')
    const lesson = await loadLesson('loops')

    expect(document.title).toBe(`Loops: repeating work · ${site.name}`)
    expect(description()).toBe(plainText(lesson.summary))
  })

  it('renders every section, in order', async () => {
    const { wrapper } = await openLesson('loops')

    expect(wrapper.findAll('main section.part').map((section) => section.attributes('id'))).toEqual(
      lessonSections.map((section) => section.id),
    )
  })

  it('lists every section under "On this page", each linking to a section that exists', async () => {
    const { wrapper } = await openLesson('loops')
    const nav = wrapper.find('nav[aria-label="On this page"]')
    const links = nav.findAll('a')

    expect(links.map((link) => link.text())).toEqual(lessonSections.map((section) => section.title))
    for (const link of links) expect(wrapper.find(link.attributes('href')).exists(), link.attributes('href')).toBe(true)
  })

  it('keeps the lesson title in the tab when a link to a section is followed', async () => {
    const { router } = await openLesson('loops')

    await router.push({ hash: '#why' })
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/learn/loops#why')
    expect(document.title).toBe(`Loops: repeating work · ${site.name}`)
  })

  it('shows no section, button or note for the parts that are not built: animation, experiment and quiz', async () => {
    const { wrapper } = await openLesson('loops')
    const headings = wrapper.findAll('main h2').map((heading) => heading.text().toLowerCase())

    for (const word of ['animation', 'demonstration', 'experiment', 'quiz']) {
      expect(headings.some((heading) => heading.includes(word)), word).toBe(false)
    }
    expect(wrapper.find('main').text()).not.toMatch(/coming soon|placeholder/i)
  })
})

describe('LessonPage: progress', () => {
  it('records that the lesson was opened', async () => {
    const { progress } = await openLesson('loops')

    expect(progress.recentLessons.map((lesson) => lesson.id)).toEqual(['loops'])
    expect(progress.lessonTotals.opened).toBe(1)
    expect(JSON.parse(localStorage.getItem('dsa:progress')).data.lessons.loops.completedAt).toBeNull()
  })

  it('does not count opening a lesson as finishing it', async () => {
    const { wrapper, progress } = await openLesson('loops')

    expect(progress.isCompleted('loops')).toBe(false)
    expect(progress.streak.current).toBe(0)
    expect(wrapper.findAll('.lesson-meta .tag').map((tag) => tag.text())).not.toContain('Finished')
  })

  it('bookmarks the lesson, and takes the bookmark off again', async () => {
    const { wrapper, progress } = await openLesson('loops')
    const bookmark = button(wrapper, 'Bookmark')
    expect(bookmark.attributes('aria-pressed')).toBe('false')

    await bookmark.trigger('click')
    expect(progress.isBookmarked('loops')).toBe(true)
    expect(bookmark.attributes('aria-pressed')).toBe('true')

    await bookmark.trigger('click')
    expect(progress.isBookmarked('loops')).toBe(false)
    expect(bookmark.attributes('aria-pressed')).toBe('false')
  })

  it('marks the lesson as finished, and takes that back', async () => {
    const { wrapper, progress } = await openLesson('loops')
    const finish = button(wrapper, 'I have finished this lesson')
    expect(finish.attributes('aria-pressed')).toBe('false')

    await finish.trigger('click')
    expect(progress.isCompleted('loops')).toBe(true)
    expect(progress.streak.current).toBe(1)
    expect(finish.attributes('aria-pressed')).toBe('true')
    expect(wrapper.findAll('.lesson-meta .tag').map((tag) => tag.text())).toContain('Finished')

    await finish.trigger('click')
    expect(progress.isCompleted('loops')).toBe(false)
    expect(finish.attributes('aria-pressed')).toBe('false')
    expect(wrapper.findAll('.lesson-meta .tag').map((tag) => tag.text())).not.toContain('Finished')
  })

  it('shows a lesson finished earlier as finished when it is opened again', async () => {
    const earlier = await openLesson('loops')
    await button(earlier.wrapper, 'I have finished this lesson').trigger('click')
    await button(earlier.wrapper, 'Bookmark').trigger('click')
    earlier.wrapper.unmount()

    const { wrapper } = await openLesson('loops')

    expect(button(wrapper, 'I have finished this lesson').attributes('aria-pressed')).toBe('true')
    expect(button(wrapper, 'Bookmark').attributes('aria-pressed')).toBe('true')
    expect(wrapper.findAll('.lesson-meta .tag').map((tag) => tag.text())).toContain('Finished')
  })

  it('points to the dashboard, where the progress is shown', async () => {
    const { wrapper } = await openLesson('loops')

    expect(wrapper.find('.lesson-finish a').attributes('href')).toBe('/dashboard')
  })

  it('says so when progress cannot be saved on this device', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded', 'QuotaExceededError')
    })

    const { wrapper, progress } = await openLesson('loops')
    const warning = wrapper.findAll('.callout').find((callout) => callout.text().includes('cannot be saved'))

    expect(warning.text()).toContain('Your progress cannot be saved on this device')
    expect(warning.text()).toContain('will be forgotten when you close this tab')
    // The lesson still works, and the visit still counts for this session.
    expect(wrapper.findAll('main section.part')).toHaveLength(lessonSections.length)
    expect(progress.lessonTotals.opened).toBe(1)
  })

  it('shows no such warning when saving works', async () => {
    const { wrapper } = await openLesson('loops')

    expect(wrapper.find('main').text()).not.toContain('cannot be saved')
  })
})

describe('LessonPage: moving between lessons', () => {
  const turn = (wrapper, side) => wrapper.find(`nav[aria-label="Lessons"] .turn-${side}`)

  it('links to the lessons before and after', async () => {
    const { wrapper } = await openLesson(middle.id)

    expect(clean(turn(wrapper, 'previous').text())).toBe(`Previous lesson ${lessonCatalog[2].title}`)
    expect(turn(wrapper, 'previous').attributes('href')).toBe(`/learn/${lessonCatalog[2].id}`)
    expect(clean(turn(wrapper, 'next').text())).toBe(`Next lesson ${lessonCatalog[4].title}`)
    expect(turn(wrapper, 'next').attributes('href')).toBe(`/learn/${lessonCatalog[4].id}`)
  })

  it('has no previous lesson before the first one: it offers the curriculum instead', async () => {
    const { wrapper } = await openLesson(first.id)

    expect(clean(turn(wrapper, 'previous').text())).toBe('This is the first lesson See the whole curriculum')
    expect(turn(wrapper, 'previous').attributes('href')).toBe('/learn')
    expect(turn(wrapper, 'next').attributes('href')).toBe(`/learn/${lessonCatalog[1].id}`)
  })

  it('has no next lesson after the last one, and says so', async () => {
    const { wrapper } = await openLesson(last.id)

    expect(clean(turn(wrapper, 'next').text())).toBe('No more lessons yet See what is coming')
    expect(turn(wrapper, 'next').attributes('href')).toBe('/learn')
    expect(turn(wrapper, 'previous').attributes('href')).toBe(`/learn/${lessonCatalog.at(-2).id}`)
  })

  it('opens the next lesson in place: new content, new title, the visit recorded, focus at the top', async () => {
    const { wrapper, router, progress } = await openLesson(first.id)

    await turn(wrapper, 'next').trigger('click')
    await settle()

    const second = lessonCatalog[1]
    expect(router.currentRoute.value.params.lessonId).toBe(second.id)
    expect(wrapper.find('main h1').text()).toBe(second.title)
    expect(document.title).toBe(`${second.title} · ${site.name}`)
    expect(clean(wrapper.find('.lesson-trail').text())).toContain('Lesson 2 of 6')
    expect(progress.recentLessons.map((lesson) => lesson.id).sort()).toEqual([first.id, second.id].sort())
    expect(document.activeElement).toBe(wrapper.find('main').element)
  })

  it('is reached from the curriculum map', async () => {
    const { wrapper, router } = await mountApp('/learn')
    await settle()

    await wrapper.find(`main a[href="/learn/${first.id}"]`).trigger('click')
    await settle()

    expect(router.currentRoute.value.name).toBe('lesson')
    expect(wrapper.find('main h1').text()).toBe(first.title)
  })

  it('is reached from the landing page', async () => {
    const { wrapper, router } = await mountApp('/')
    await settle()

    await wrapper.find('main .hero-actions a').trigger('click')
    await settle()

    expect(router.currentRoute.value.params.lessonId).toBe(first.id)
  })
})

describe('LessonPage: a lesson that does not exist', () => {
  it('says so clearly, names what was asked for, and offers the curriculum', async () => {
    const { wrapper } = await openLesson('how-to-fly')

    expect(wrapper.findAll('main h1')).toHaveLength(1)
    expect(wrapper.find('main h1').text()).toBe('Lesson not found')
    expect(wrapper.find('main code').text()).toBe('how-to-fly')
    expect(wrapper.find('main a').attributes('href')).toBe('/learn')
    expect(document.title).toBe(`Lesson not found · ${site.name}`)
  })

  it('shows nothing of a lesson: no sections, no bookmark, no finish button', async () => {
    const { wrapper } = await openLesson('how-to-fly')

    expect(wrapper.findAll('main section.part')).toHaveLength(0)
    expect(wrapper.findAll('main button')).toHaveLength(0)
    expect(wrapper.find('nav[aria-label="On this page"]').exists()).toBe(false)
  })

  it('records nothing', async () => {
    const { progress } = await openLesson('how-to-fly')

    expect(progress.isEmpty).toBe(true)
    expect(localStorage.length).toBe(0)
  })

  it('shows an address containing markup as text, never as HTML', async () => {
    const { wrapper } = await openLesson('<img src=x onerror=alert(1)>')

    expect(wrapper.find('main img').exists()).toBe(false)
    expect(wrapper.find('main code').text()).toContain('img')
  })

  it('treats the id of a topic as not a lesson', async () => {
    const { wrapper } = await openLesson('foundations')

    expect(wrapper.find('main h1').text()).toBe('Lesson not found')
  })

  it('recovers when a real lesson is opened afterwards', async () => {
    const { wrapper, router } = await openLesson('how-to-fly')

    await router.push(`/learn/${first.id}`)
    await settle()

    expect(wrapper.find('main h1').text()).toBe(first.title)
    expect(wrapper.findAll('main section.part')).toHaveLength(lessonSections.length)
  })
})

describe.each(lessonCatalog.map((lesson) => [lesson.id, lesson]))('LessonPage: "%s" as a whole page', (id, entry) => {
  it('has one top-level heading, and never skips a heading level', async () => {
    const { wrapper } = await openLesson(id)
    const levels = wrapper.findAll('main h1, main h2, main h3, main h4, main h5, main h6').map((heading) => Number(heading.element.tagName[1]))

    expect(wrapper.find('main h1').text()).toBe(entry.title)
    expect(levels.filter((level) => level === 1)).toHaveLength(1)
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1], `heading ${index + 1}`).toBeLessThanOrEqual(1)
    })
  })

  it('links only to pages and sections that exist, and never repeats an id', async () => {
    const { wrapper, router } = await openLesson(id)
    const ids = wrapper.findAll('main [id]').map((element) => element.attributes('id'))
    const anchors = wrapper.findAll('main a[href^="#"]').map((link) => link.attributes('href'))

    expect(brokenLinks(wrapper, router)).toEqual([])
    for (const anchor of anchors) expect(wrapper.find(anchor).exists(), anchor).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('links to lessons that exist, wherever it names one', async () => {
    const { wrapper, router } = await openLesson(id)
    const known = new Set(lessonCatalog.map((lesson) => lesson.id))
    const targets = wrapper
      .findAll('main a[href^="/learn/"]')
      .map((link) => router.resolve(link.attributes('href')).params.lessonId)

    expect(targets.length).toBeGreaterThan(0)
    for (const target of targets) expect(known.has(target), target).toBe(true)
  })

  it('draws its illustration, described in words', async () => {
    const { wrapper } = await openLesson(id)
    const figure = wrapper.find('#picture svg.figure')

    expect(figure.attributes('role')).toBe('img')
    expect(figure.attributes('aria-label').length).toBeGreaterThan(80)
  })

  it('gives every button a name and a type', async () => {
    const { wrapper } = await openLesson(id)

    for (const candidate of wrapper.findAll('main button')) {
      expect(clean(candidate.text()).length, candidate.html().slice(0, 80)).toBeGreaterThan(0)
      expect(candidate.attributes('type')).toBe('button')
    }
  })
})
