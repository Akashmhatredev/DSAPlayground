// The lesson page, opened through the app's own router on the real lessons.
import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { findPhase, lessonPhases } from '@/components/lesson/sections'
import { site } from '@/config/site'
import { lessonCatalog, loadLesson } from '@/content/lessons'
import { readingMinutes } from '@/content/schema'
import { storage } from '@/services/storage'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { plainText } from '@/utils/richText'
import { brokenLinks, mountApp } from './helpers'
import { buttonNamed, takeQuiz } from './quiz-helpers'

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.restoreAllMocks()
  storage.remove(PROGRESS_KEY)
  localStorage.clear()
})

const first = lessonCatalog[0]
const last = lessonCatalog.at(-1)
const middle = lessonCatalog[3]

const sectionsOf = (phase) => findPhase(phase).sections
const learnSections = sectionsOf('learn')

/** Lets the lesson page, the lesson and its figures finish loading. */
async function settle() {
  await vi.dynamicImportSettled()
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
}

async function openLesson(id, phase = 'learn') {
  const { wrapper, router, pinia } = await mountApp(phase === 'learn' ? `/learn/${id}` : `/learn/${id}/${phase}`)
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

  it('opens on the Learn phase, with every section of it in order', async () => {
    const { wrapper } = await openLesson('loops')

    expect(wrapper.findAll('main section.part').map((section) => section.attributes('id'))).toEqual(
      learnSections.map((section) => section.id),
    )
  })

  it('lists every section of the phase under "On this page", each linking to a section that exists', async () => {
    const { wrapper } = await openLesson('loops')
    const nav = wrapper.find('nav[aria-label="On this page"]')
    const links = nav.findAll('a')

    expect(links.map((link) => link.text())).toEqual(learnSections.map((section) => section.title))
    for (const link of links) expect(wrapper.find(link.attributes('href')).exists(), link.attributes('href')).toBe(true)
  })

  it('runs the animated demonstration inside the Learn phase', async () => {
    const { wrapper } = await openLesson('loops')
    const demo = wrapper.find('#watch-it-run')

    expect(demo.find('.viz').attributes('aria-label')).toBe('A loop adding up a list')
    expect(demo.find('.viz .code-pre').text()).toContain('const prices = [3, 5, 2]')
    expect(demo.find('form').exists()).toBe(false)
  })

  it('keeps the lesson title in the tab when a link to a section is followed', async () => {
    const { router } = await openLesson('loops')

    await router.push({ hash: '#why' })
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/learn/loops#why')
    expect(document.title).toBe(`Loops: repeating work · ${site.name}`)
  })

  it('shows nothing as a placeholder', async () => {
    for (const phase of ['learn', 'experiment', 'understand']) {
      const { wrapper } = await openLesson('loops', phase)

      expect(wrapper.find('main').text(), phase).not.toMatch(/coming soon|placeholder|not available yet/i)
      wrapper.unmount()
    }
  })
})

describe('LessonPage: the three phases', () => {
  const phaseLinks = (wrapper) => wrapper.findAll('nav[aria-label="Parts of this lesson"] a')
  const doneTags = (wrapper) => phaseLinks(wrapper).map((link) => link.find('.tag').exists())

  it('offers Learn, Experiment and Understand, each with its own address', async () => {
    const { wrapper } = await openLesson('loops')
    const links = phaseLinks(wrapper)

    expect(links.map((link) => link.find('.phase-title').text())).toEqual(['Learn', 'Experiment', 'Understand'])
    expect(links.map((link) => link.attributes('href'))).toEqual(['/learn/loops', '/learn/loops/experiment', '/learn/loops/understand'])
    expect(links.map((link) => link.find('.phase-summary').text())).toEqual(lessonPhases.map((phase) => phase.summary))
  })

  it.each([
    ['learn', 0],
    ['experiment', 1],
    ['understand', 2],
  ])('marks %s as the phase you are in, and no other', async (phase, position) => {
    const { wrapper } = await openLesson('loops', phase)
    const current = phaseLinks(wrapper).map((link) => link.attributes('aria-current'))

    expect(current.map((value) => value === 'step')).toEqual([0, 1, 2].map((index) => index === position))
    expect(phaseLinks(wrapper)[position].classes()).toContain('is-current')
  })

  it('opens straight on Experiment from its address: the visualizer with the input in the learner hands', async () => {
    const { wrapper } = await openLesson('loops', 'experiment')

    expect(wrapper.find('main h1').text()).toBe('Loops: repeating work')
    expect(wrapper.findAll('main section.part').map((section) => section.attributes('id'))).toEqual(['try-it'])
    expect(wrapper.find('main form.editor input').element.value).toBe('3, 5, 2')
    expect(wrapper.find('main .tasks h3').text()).toBe('Things to try')
    expect(document.title).toBe(`Loops: repeating work: Experiment · ${site.name}`)
  })

  it('needs no "On this page" list for a phase with a single section', async () => {
    const { wrapper } = await openLesson('loops', 'experiment')

    expect(wrapper.find('nav[aria-label="On this page"]').exists()).toBe(false)
  })

  it('opens straight on Understand from its address: the quiz first, then interview questions and practice', async () => {
    const { wrapper } = await openLesson('loops', 'understand')

    expect(wrapper.findAll('main section.part').map((section) => section.attributes('id'))).toEqual(
      sectionsOf('understand').map((section) => section.id),
    )
    expect(wrapper.find('main .quiz-count').text()).toBe('Question 1 of 5')
    expect(wrapper.findAll('nav[aria-label="On this page"] a').map((link) => link.text())).toEqual(
      sectionsOf('understand').map((section) => section.title),
    )
    expect(document.title).toBe(`Loops: repeating work: Understand · ${site.name}`)
  })

  it('moves between phases without loading or recording the lesson again', async () => {
    const { wrapper, router, progress } = await openLesson('loops')
    const visitedAt = JSON.parse(localStorage.getItem('dsa:progress')).data.lessons.loops.lastVisitedAt

    await phaseLinks(wrapper)[1].trigger('click')
    await settle()

    expect(router.currentRoute.value.fullPath).toBe('/learn/loops/experiment')
    expect(wrapper.find('main form.editor').exists()).toBe(true)
    expect(wrapper.find('main #new-words').exists()).toBe(false)
    expect(wrapper.find('main [role="status"]').exists()).toBe(false)
    expect(progress.recentLessons).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem('dsa:progress')).data.lessons.loops.lastVisitedAt).toBe(visitedAt)
    expect(document.activeElement).toBe(wrapper.find('main').element)
  })

  it('keeps the title and the tab title of the lesson on every phase', async () => {
    const { wrapper, router } = await openLesson('loops')

    await router.push('/learn/loops/understand')
    await settle()
    expect(document.title).toBe(`Loops: repeating work: Understand · ${site.name}`)

    await router.push('/learn/loops')
    await settle()
    expect(document.title).toBe(`Loops: repeating work · ${site.name}`)
    expect(wrapper.find('main h1').text()).toBe('Loops: repeating work')
  })

  it('shows a page-not-found for a phase that does not exist', async () => {
    const { wrapper } = await openLesson('loops', 'quiz')

    expect(wrapper.find('main h1').text()).toBe('Page not found')
  })

  it('shows "lesson not found" for a phase of a lesson that does not exist', async () => {
    const { wrapper } = await openLesson('how-to-fly', 'experiment')

    expect(wrapper.find('main h1').text()).toBe('Lesson not found')
    expect(wrapper.find('nav[aria-label="Parts of this lesson"]').exists()).toBe(false)
  })

  it('starts with no phase marked as done', async () => {
    const { wrapper } = await openLesson('loops')

    expect(doneTags(wrapper)).toEqual([false, false, false])
  })

  it('offers the next phase at the foot of Learn and of Experiment, and nothing further after Understand', async () => {
    const onward = async (phase) => {
      const { wrapper } = await openLesson('loops', phase)
      const card = wrapper.find('main .lesson-onward')
      const result = card.exists() ? [card.find('.card-label').text(), card.find('a').attributes('href')] : null
      wrapper.unmount()
      return result
    }

    expect(await onward('learn')).toEqual(['Next: Experiment', '/learn/loops/experiment'])
    expect(await onward('experiment')).toEqual(['Next: Understand', '/learn/loops/understand'])
    expect(await onward('understand')).toBeNull()
  })

  it('marks Learn as done when the learner reaches the end and moves on', async () => {
    const { wrapper, router, progress } = await openLesson('loops')

    await wrapper.find('main .lesson-onward a').trigger('click')
    await settle()

    expect(router.currentRoute.value.fullPath).toBe('/learn/loops/experiment')
    expect(progress.phasesOf('loops')).toEqual({ learn: true, experiment: false, understand: false })
    expect(doneTags(wrapper)).toEqual([true, false, false])
    expect(phaseLinks(wrapper)[0].find('.tag').text()).toBe('Done')
  })

  it('does not mark Learn as done just for switching phase at the top', async () => {
    const { wrapper, progress } = await openLesson('loops')

    await phaseLinks(wrapper)[1].trigger('click')
    await settle()

    expect(progress.phasesOf('loops').learn).toBe(false)
  })

  it('says, on each onward card, what makes the phase count as done', async () => {
    const learn = await openLesson('loops')
    expect(learn.wrapper.find('.lesson-onward-rule').text()).toBe('Learn: done when you reach the end and move on.')
    learn.wrapper.unmount()

    const experiment = await openLesson('loops', 'experiment')
    expect(experiment.wrapper.find('.lesson-onward-rule').text()).toBe(
      'Experiment: done when you have followed a run to its last step, or changed a setting and seen what it does.',
    )
  })

  it('marks Experiment as done once a run has been followed to its last step', async () => {
    const { wrapper, progress } = await openLesson('loops', 'experiment')
    expect(progress.phasesOf('loops').experiment).toBe(false)

    await wrapper.find('main .viz').trigger('keydown', { key: 'End' })

    expect(progress.phasesOf('loops').experiment).toBe(true)
    expect(doneTags(wrapper)).toEqual([false, true, false])
  })

  it('does not mark Experiment as done for watching the demonstration in Learn', async () => {
    const { wrapper, progress } = await openLesson('loops')

    await wrapper.find('main #watch-it-run .viz').trigger('keydown', { key: 'End' })

    expect(progress.phasesOf('loops').experiment).toBe(false)
  })

  it('shows the same phases as done after leaving and coming back', async () => {
    const earlier = await openLesson('loops', 'experiment')
    await earlier.wrapper.find('main .viz').trigger('keydown', { key: 'End' })
    earlier.wrapper.unmount()

    const { wrapper } = await openLesson('loops')

    expect(doneTags(wrapper)).toEqual([false, true, false])
  })
})

describe('LessonPage: finishing a lesson by passing its quiz', () => {
  it('marks the lesson as finished and Understand as done when the quiz is passed', async () => {
    const { wrapper, progress } = await openLesson('loops', 'understand')
    const lesson = await loadLesson('loops')
    expect(progress.isCompleted('loops')).toBe(false)

    await takeQuiz(wrapper.find('main .quiz'), lesson.quiz, lesson.quiz.map(() => true))

    expect(wrapper.find('main .quiz-result-title').text()).toBe('You passed.')
    expect(progress.isCompleted('loops')).toBe(true)
    expect(progress.phasesOf('loops').understand).toBe(true)
    expect(wrapper.findAll('.lesson-meta .tag').map((tag) => tag.text())).toContain('Finished')
    expect(buttonNamed(wrapper.find('main'), 'I have finished this lesson').attributes('aria-pressed')).toBe('true')
    expect(wrapper.findAll('nav[aria-label="Parts of this lesson"] a')[2].find('.tag').text()).toBe('Done')
  })

  it('does not finish the lesson when the quiz is not passed, but keeps the score', async () => {
    const { wrapper, progress } = await openLesson('loops', 'understand')
    const lesson = await loadLesson('loops')

    await takeQuiz(wrapper.find('main .quiz'), lesson.quiz, lesson.quiz.map((unused, index) => index < 3))

    expect(wrapper.find('main .quiz-result-title').text()).toBe('Not a pass yet.')
    expect(progress.isCompleted('loops')).toBe(false)
    expect(progress.phasesOf('loops').understand).toBe(false)
    expect(progress.quizOf('loops')).toMatchObject({ attempts: 1, last: { correct: 3, total: 5, percent: 60 } })
  })

  it('still lets the learner mark the lesson as finished by hand', async () => {
    const { wrapper, progress } = await openLesson('loops', 'understand')

    await buttonNamed(wrapper.find('main'), 'I have finished this lesson').trigger('click')

    expect(progress.isCompleted('loops')).toBe(true)
    // Finishing by hand is not the same as passing the quiz.
    expect(progress.phasesOf('loops').understand).toBe(false)
  })

  it('shows the quiz score on the dashboard', async () => {
    const { wrapper, router } = await openLesson('loops', 'understand')
    const lesson = await loadLesson('loops')
    await takeQuiz(wrapper.find('main .quiz'), lesson.quiz, [true, true, true, true, false])

    await router.push('/dashboard')
    await settle()

    const row = wrapper.find('main #quizzes tbody tr').findAll('td').map((cell) => clean(cell.text()))
    expect(row).toEqual(['Loops: repeating work Programming foundations', '4 of 5 (80%)', '4 of 5 (80%)', '1'])
    expect(clean(wrapper.find('main .tally-line').text())).toBe(`1 of ${lessonCatalog.length} lessons finished`)
  })

  it.each(lessonCatalog.map((lesson) => [lesson.id]))('"%s": its real quiz can be passed through the page', async (id) => {
    const { wrapper, progress } = await openLesson(id, 'understand')
    const lesson = await loadLesson(id)

    await takeQuiz(wrapper.find('main .quiz'), lesson.quiz, lesson.quiz.map(() => true))

    expect(clean(wrapper.find('main .quiz-score').text())).toBe(`${lesson.quiz.length} of ${lesson.quiz.length} right, which is 100%`)
    expect(progress.isCompleted(id)).toBe(true)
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
    expect(wrapper.findAll('main section.part')).toHaveLength(learnSections.length)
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
    expect(wrapper.findAll('main section.part')).toHaveLength(learnSections.length)
  })
})

describe('LessonPage: lessons whose experiment is something to adjust', () => {
  const doneTags = (wrapper) => wrapper.findAll('nav[aria-label="Parts of this lesson"] a').map((link) => link.find('.tag').exists())

  it('shows the growth chart in the experiment, with every control unlocked', async () => {
    const { wrapper } = await openLesson('common-growth-rates', 'experiment')

    expect(wrapper.find('main .explorer').attributes('aria-label')).toBe('How fast the work grows')
    expect(wrapper.findAll('main .explorer input[type="checkbox"]')).toHaveLength(7)
    expect(wrapper.find('main form.editor').exists()).toBe(false)
    expect(wrapper.find('main .tasks h3').text()).toBe('Things to try')
  })

  it('marks Experiment as done once a setting has been changed', async () => {
    const { wrapper, progress } = await openLesson('common-growth-rates', 'experiment')
    expect(progress.phasesOf('common-growth-rates').experiment).toBe(false)

    await wrapper.find('main .explorer-size input').setValue('20')

    expect(progress.phasesOf('common-growth-rates').experiment).toBe(true)
    expect(doneTags(wrapper)).toEqual([false, true, false])
  })

  it('does not mark Experiment as done for moving the slider of the demonstration in Learn', async () => {
    const { wrapper, progress } = await openLesson('common-growth-rates')
    const demo = wrapper.find('main #watch-it-run')

    // In the demonstration the curves are fixed. Only the size moves.
    expect(demo.findAll('input[type="checkbox"]')).toHaveLength(0)
    await demo.find('.explorer-size input').setValue('20')

    expect(progress.phasesOf('common-growth-rates').experiment).toBe(false)
  })

  it('starts the experiment on the settings the lesson gives', async () => {
    const { wrapper } = await openLesson('big-o-notation', 'experiment')
    const labels = wrapper.findAll('main .explorer-controls label').map((label) => label.text())

    // Only Big O has been taught by this lesson, so there is no menu of claims.
    expect(labels).toEqual(['Steps the method takes', 'Compare it with', 'The constant', 'Starting point (n)'])
    expect(clean(wrapper.find('main .explorer-claim').text())).toContain('from n = 1 on, 3n + 5 is never more than 4 × n')
    expect(wrapper.find('main').text()).not.toMatch(/Omega|Theta/)
  })

  it('offers all three claims once the lesson has taught them', async () => {
    const { wrapper } = await openLesson('best-average-worst', 'experiment')

    expect(wrapper.findAll('main .explorer-controls label').map((label) => label.text())).toContain('The claim')
    expect(clean(wrapper.find('main .explorer-claim').text())).toContain('3n + 5 is Θ(n)')
  })

  it('counts steps in the first lesson without naming a growth rate, which has not been taught yet', async () => {
    const { wrapper } = await openLesson('counting-steps', 'experiment')

    expect(wrapper.findAll('main .explorer-controls select option').map((option) => option.text())).toEqual(['One step, whatever the size', 'One loop'])
    expect(wrapper.find('main .counter-growth').exists()).toBe(false)
    expect(wrapper.find('main').text()).not.toMatch(/O\(n\)|Linear/)
  })

  it('names the growth rate in the last lesson, and offers all six pieces of code', async () => {
    const { wrapper } = await openLesson('analyzing-code', 'experiment')

    expect(wrapper.findAll('main .explorer-controls select option')).toHaveLength(6)
    expect(clean(wrapper.find('main .counter-growth').text())).toContain('Quadratic O(n²)')
  })

  it('marks Experiment as done when a run of the step counter is followed to its end', async () => {
    const { wrapper, progress } = await openLesson('analyzing-code', 'experiment')

    await wrapper.find('main .viz').trigger('keydown', { key: 'End' })

    expect(progress.phasesOf('analyzing-code').experiment).toBe(true)
  })

  it('shows the memory meter with a menu for the way of doing the job', async () => {
    const { wrapper } = await openLesson('space-complexity', 'experiment')

    expect(wrapper.find('main form.editor select').element.value).toBe('in-place')
    expect(wrapper.find('main .viz .memory').exists()).toBe(true)

    await wrapper.find('main form.editor select').setValue('copy')
    await flushPromises()

    expect(wrapper.find('main .viz .code-pre').text()).toContain('reversed.push(numbers[i])')
  })

  it('names growth rates from the lesson that teaches Big O, and not before', async () => {
    const before = await openLesson('counting-steps')
    expect(before.wrapper.find('main #time .growth').exists()).toBe(false)
    before.wrapper.unmount()

    const { wrapper } = await openLesson('big-o-notation')
    expect(wrapper.findAll('main #time .growth-notation').map((badge) => badge.text())).toEqual(['O(n²)', 'O(n²)', 'O(n²)'])
    expect(wrapper.find('main #space .growth-notation').text()).toBe('O(1)')
  })
})

describe('LessonPage: the arrays and strings lessons', () => {
  const doneTags = (wrapper) => wrapper.findAll('nav[aria-label="Parts of this lesson"] a').map((link) => link.find('.tag').exists())

  it('offers the array lab in the experiment, with only the operations taught so far', async () => {
    const { wrapper } = await openLesson('array-access-and-update', 'experiment')
    const menu = wrapper.findAll('main .lab-run label').find((label) => label.text() === 'Operation')

    expect(wrapper.find('main .explorer').attributes('aria-label')).toBe('The array lab')
    expect(wrapper.find(`#${menu.attributes('for')}`).findAll('option').map((option) => option.text())).toEqual(['Read a position', 'Change a position'])
  })

  it('marks Experiment as done once an operation has been run in the lab', async () => {
    const { wrapper, progress } = await openLesson('array-insert-and-delete', 'experiment')
    expect(progress.phasesOf('array-insert-and-delete').experiment).toBe(false)

    await wrapper.find('main form.lab-run').trigger('submit')
    await flushPromises()

    expect(progress.phasesOf('array-insert-and-delete').experiment).toBe(true)
    expect(doneTags(wrapper)).toEqual([false, true, false])
    expect(wrapper.find('main .lab-items').text()).toBe('[4, 5, 9, 2, 7]')
  })

  it('shows each shift of an insertion in the demonstration', async () => {
    const { wrapper } = await openLesson('array-insert-and-delete')
    const demo = wrapper.find('main #watch-it-run .viz')

    for (let i = 0; i < 3; i += 1) await demo.trigger('keydown', { key: 'ArrowRight' })

    expect(clean(demo.find('.cell.is-moved .cell-move').text())).toBe('→ from 3')
  })

  it('shows a grid in the lesson on two-dimensional arrays', async () => {
    const { wrapper } = await openLesson('two-dimensional-arrays')

    expect(wrapper.find('main #watch-it-run .grid').exists()).toBe(true)
  })

  it('shows a new string being made, and the old one kept, in the first strings lesson', async () => {
    const { wrapper } = await openLesson('strings-intro')
    const demo = wrapper.find('main #watch-it-run .viz')

    await demo.trigger('keydown', { key: 'End' })

    expect(demo.findAll('.string-picture').map((picture) => picture.attributes('aria-label'))).toEqual([
      "The string word: 'cat', 3 characters.",
      "The string changed: 'bat', 3 characters.",
    ])
  })

  it('names the growth rate of every case in the arrays lessons', async () => {
    const { wrapper } = await openLesson('array-insert-and-delete')

    expect(wrapper.findAll('main #time .growth-notation').map((badge) => badge.text())).toEqual(['O(1)', 'O(n)', 'O(n)'])
  })
})

const everyPhase = lessonCatalog.flatMap((lesson) => lessonPhases.map((phase) => [lesson.id, phase.id, lesson]))

describe.each(everyPhase)('LessonPage: "%s", %s phase, as a whole page', (id, phase, entry) => {
  it('has one top-level heading, and never skips a heading level', async () => {
    const { wrapper } = await openLesson(id, phase)
    const levels = wrapper.findAll('main h1, main h2, main h3, main h4, main h5, main h6').map((heading) => Number(heading.element.tagName[1]))

    expect(wrapper.find('main h1').text()).toBe(entry.title)
    expect(levels.filter((level) => level === 1)).toHaveLength(1)
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1], `heading ${index + 1}`).toBeLessThanOrEqual(1)
    })
  })

  it('links only to pages and sections that exist, and never repeats an id', async () => {
    const { wrapper, router } = await openLesson(id, phase)
    const ids = wrapper.findAll('main [id]').map((element) => element.attributes('id'))
    const anchors = wrapper.findAll('main a[href^="#"]').map((link) => link.attributes('href'))

    expect(brokenLinks(wrapper, router)).toEqual([])
    for (const anchor of anchors) expect(wrapper.find(anchor).exists(), anchor).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('links to lessons that exist, wherever it names one', async () => {
    const { wrapper, router } = await openLesson(id, phase)
    const known = new Set(lessonCatalog.map((lesson) => lesson.id))
    const targets = wrapper
      .findAll('main a[href^="/learn/"]')
      .map((link) => router.resolve(link.attributes('href')).params.lessonId)

    expect(targets.length).toBeGreaterThan(0)
    for (const target of targets) expect(known.has(target), target).toBe(true)
  })

  it('gives every button a name and a type', async () => {
    const { wrapper } = await openLesson(id, phase)

    for (const candidate of wrapper.findAll('main button')) {
      const name = clean(candidate.text()) || candidate.attributes('aria-label')
      expect(name, candidate.html().slice(0, 80)).toBeTruthy()
      // A button sends its form only when it says so, and only from inside a form.
      const type = candidate.attributes('type')
      expect(['button', 'submit'], candidate.html().slice(0, 80)).toContain(type)
      if (type === 'submit') expect(candidate.element.closest('form'), candidate.html().slice(0, 80)).not.toBeNull()
    }
  })

  it('gives every box to type in a label', async () => {
    const { wrapper } = await openLesson(id, phase)

    for (const box of wrapper.findAll('main input:not([type="radio"]), main textarea, main select')) {
      expect(wrapper.find(`label[for="${box.attributes('id')}"]`).exists(), box.html().slice(0, 80)).toBe(true)
    }
  })
})

describe.each(lessonCatalog.map((lesson) => [lesson.id]))('LessonPage: "%s" pictures', (id) => {
  it('draws its illustration, described in words', async () => {
    const { wrapper } = await openLesson(id)
    const figure = wrapper.find('#picture svg.figure')

    expect(figure.attributes('role')).toBe('img')
    expect(figure.attributes('aria-label').length).toBeGreaterThan(80)
  })

  it('describes the pictures of its demonstration in words too', async () => {
    const { wrapper } = await openLesson(id)

    for (const picture of wrapper.findAll('#watch-it-run [role="img"]')) {
      expect(picture.attributes('aria-label').length).toBeGreaterThan(15)
    }
    expect(wrapper.findAll('#watch-it-run [role="img"]').length).toBeGreaterThan(0)
  })
})
