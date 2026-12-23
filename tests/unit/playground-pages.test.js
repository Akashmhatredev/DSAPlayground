// The playground's pages, on the real curriculum: the list of problems drawn
// from every lesson, and the page of one problem. The index of exercises is
// built from the lesson files by plugins/exercise-index.js.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readExerciseIndex } from '../../plugins/exercise-index.js'
import index from 'virtual:exercise-index'
import { lessonCatalog } from '@/content/lessons'
import PlaygroundPage from '@/pages/PlaygroundPage.vue'
import ProblemPage from '@/pages/ProblemPage.vue'
import { findProblem, loadProblem, problems, problemsByTopic } from '@/playground/problems'
import { RUNNER_FACTORY } from '@/playground/useRunner'
import { storage } from '@/services/storage'
import { PLAYGROUND_KEY } from '@/stores/playground'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { brokenLinks, routerAt } from './helpers'

const lessonFiles = import.meta.glob('/src/content/lessons/*/*.js', { eager: true, import: 'default' })
const lessons = Object.values(lessonFiles)

enableAutoUnmount(afterEach)
afterEach(() => {
  storage.remove(PROGRESS_KEY)
  storage.remove(PLAYGROUND_KEY)
  localStorage.clear()
})

const noRunner = () => ({ run: vi.fn(), stop: vi.fn() })

async function mountPage(component, path, props = {}) {
  const router = await routerAt(path)
  const wrapper = mount(component, {
    props,
    attachTo: document.body,
    global: { plugins: [createPinia(), router], provide: { [RUNNER_FACTORY]: noRunner } },
  })
  await vi.dynamicImportSettled()
  await flushPromises()
  return { wrapper, router }
}

describe('the index of exercises', () => {
  it('lists every exercise of every lesson, with its lesson, title, level and kind', () => {
    const expected = lessons.flatMap((lesson) =>
      lesson.exercises.map((exercise) => ({ id: exercise.id, lessonId: lesson.id, title: exercise.title, level: exercise.level, kind: exercise.kind })),
    )
    expect([...index].sort((a, b) => a.id.localeCompare(b.id))).toEqual(expected.sort((a, b) => a.id.localeCompare(b.id)))
  })

  // Reading 135 lesson files from disk can take more than the usual five
  // seconds on a cold start while other test files run beside it.
  it('is read from the lesson files themselves', async () => {
    const { entries, files } = await readExerciseIndex(`${process.cwd()}/src/content/lessons`)
    expect(files).toHaveLength(lessons.length)
    expect(entries).toHaveLength(index.length)
  }, 60000)
})

describe('the problems', () => {
  it('are the exercises solved by writing code, in teaching order', () => {
    const runnable = lessonCatalog.flatMap((entry) =>
      lessons.find((lesson) => lesson.id === entry.id).exercises.filter((exercise) => exercise.kind !== 'steps').map((exercise) => exercise.id),
    )
    expect(problems.map((problem) => problem.id)).toEqual(runnable)
    expect(problems.every((problem) => problem.lesson.id && problem.lesson.moduleTitle)).toBe(true)
  })

  it('are grouped by topic without changing their order', () => {
    const groups = problemsByTopic()
    expect(groups.flatMap((group) => group.problems)).toEqual(problems)
    expect(new Set(groups.map((group) => group.moduleId)).size).toBe(groups.length)
  })

  it('load their full exercise from the lesson, and nothing for an exercise done on paper', async () => {
    const first = problems[0]
    const loaded = await loadProblem(first.id)
    expect(loaded.exercise.id).toBe(first.id)
    expect(loaded.lesson.id).toBe(first.lesson.id)

    const paper = lessons.flatMap((lesson) => lesson.exercises).find((exercise) => exercise.kind === 'steps')
    expect(findProblem(paper.id)).toBeUndefined()
    expect(await loadProblem(paper.id)).toBeNull()
    expect(await loadProblem('no-such-problem')).toBeNull()
  })
})

describe('PlaygroundPage', () => {
  it('offers the scratchpad and every problem, grouped by topic, each linked to its page', async () => {
    const { wrapper, router } = await mountPage(PlaygroundPage, '/playground')

    expect(wrapper.find('h1').text()).toBe('Playground')
    expect(wrapper.find('#scratch-title').text()).toBe('Scratchpad')
    expect(wrapper.find('.workspace').exists()).toBe(true)
    expect(wrapper.findAll('.topic-title').length).toBe(problemsByTopic().length)
    const links = wrapper.findAll('.problem-link')
    expect(links.map((link) => link.text())).toEqual(problems.map((problem) => problem.title))
    expect(links[0].attributes('href')).toBe(`/playground/${problems[0].id}`)
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('says how many are solved, and can show only the solved or only the rest', async () => {
    const { wrapper } = await mountPage(PlaygroundPage, '/playground')
    const [first, second] = problems
    useProgressStore().completeExercise(first.lesson.id, first.id)
    await flushPromises()

    expect(wrapper.text()).toContain(`You have solved 1 of ${problems.length}.`)
    const select = wrapper.find('.playground-filter select')
    await select.setValue('solved')
    expect(wrapper.findAll('.problem-link').map((link) => link.text())).toEqual([first.title])
    await select.setValue('open')
    expect(wrapper.findAll('.problem-link').map((link) => link.text())).toContain(second.title)
    expect(wrapper.findAll('.problem-link')).toHaveLength(problems.length - 1)
  })
})

describe('ProblemPage', () => {
  const problem = problems.find((candidate) => candidate.id === 'loops-countdown') ?? problems[0]

  it('shows the problem, its lesson, the editor, and sets the page title', async () => {
    const { wrapper, router } = await mountPage(ProblemPage, `/playground/${problem.id}`, { exerciseId: problem.id })
    const { exercise } = await loadProblem(problem.id)

    expect(wrapper.find('h1').text()).toBe(exercise.title)
    expect(wrapper.find('.problem-from a').attributes('href')).toBe(`/learn/${problem.lesson.id}`)
    expect(wrapper.find('.exercise-statement').exists()).toBe(true)
    expect(wrapper.find('.workspace .cm-content').exists()).toBe(true)
    expect(document.title).toBe(`${exercise.title} · DSA Playground`)
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('gives the hints one at a time', async () => {
    const { wrapper } = await mountPage(ProblemPage, `/playground/${problem.id}`, { exerciseId: problem.id })
    const { exercise } = await loadProblem(problem.id)
    const showNext = () => wrapper.findAll('.problem-section button').find((button) => button.text().startsWith('Show hint'))

    expect(wrapper.findAll('.problem-hints li')).toHaveLength(0)
    for (let shown = 1; shown <= exercise.hints.length; shown += 1) {
      expect(showNext().text()).toBe(`Show hint ${shown} of ${exercise.hints.length}`)
      await showNext().trigger('click')
      expect(wrapper.findAll('.problem-hints li')).toHaveLength(shown)
    }
    expect(showNext()).toBeUndefined()
    expect(wrapper.find('.problem-note').text()).toBe('That is every hint.')
  })

  it('keeps every approach closed until it is opened, each with its cost', async () => {
    const { wrapper } = await mountPage(ProblemPage, `/playground/${problem.id}`, { exerciseId: problem.id })
    const { exercise } = await loadProblem(problem.id)
    const boxes = wrapper.findAll('.problem-section details')

    expect(boxes).toHaveLength(exercise.solutions.length)
    for (const box of boxes) expect(box.element.open).toBe(false)
    expect(boxes.map((box) => box.find('summary').text())).toEqual(
      exercise.solutions.map((solution, index) => (exercise.solutions.length === 1 ? `Show the solution: ${solution.title}` : `Show approach ${index + 1}: ${solution.title}`)),
    )
    expect(wrapper.findAll('.solution-cost')).toHaveLength(exercise.solutions.length)
    expect(wrapper.text()).toContain('not measurements')
  })

  it('says so when there is no such problem', async () => {
    const { wrapper } = await mountPage(ProblemPage, '/playground/no-such-problem', { exerciseId: 'no-such-problem' })

    expect(wrapper.find('h1').text()).toBe('Problem not found')
    expect(wrapper.find('.problem-missing a').attributes('href')).toBe('/playground')
    expect(document.title).toBe('Problem not found · DSA Playground')
  })
})
