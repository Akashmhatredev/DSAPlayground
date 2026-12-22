// What the end-to-end tests share: the routes to visit, a page that fails on
// any console error, and the course data, read straight from the source so the
// tests know the ids without asking the page.
import { expect } from '@playwright/test'
import crossTopic from '../../src/content/interview/crossTopic.js'
import { modules } from '../../src/content/curriculum.js'

/** Every lesson id, in teaching order, with its module. */
export const lessonIds = modules.flatMap((module) => module.lessons.map((lesson) => ({ id: lesson.id, module: module.id })))

/** A lesson file, read as the app reads it. */
export async function lessonFile(id) {
  const entry = lessonIds.find((lesson) => lesson.id === id)
  return (await import(`../../src/content/lessons/${entry.module}/${id}.js`)).default
}

/** Every interview question id and every exercise id, from the lesson files. */
export async function contentIds() {
  const questions = new Set(crossTopic.map((question) => question.id))
  const exercises = new Set()
  for (const { id } of lessonIds) {
    const lesson = await lessonFile(id)
    for (const question of lesson.interview) questions.add(question.id)
    for (const exercise of lesson.exercises) if (exercise.kind !== 'steps') exercises.add(exercise.id)
  }
  return { lessons: new Set(lessonIds.map((lesson) => lesson.id)), questions, exercises }
}

const sample = await lessonFile('arrays-intro')
const sampleQuestion = sample.interview.find((question) => question.type === 'coding') ?? sample.interview[0]
const sampleExercise = sample.exercises.find((exercise) => exercise.kind !== 'steps')

/** Real ids from the course, for the routes that need one. */
export const SAMPLE = { lesson: 'arrays-intro', question: sampleQuestion.id, exercise: sampleExercise.id }

/**
 * One address for every route, and the heading each must show (null: the
 * page's own title, from its content). A route with an id uses a real one.
 */
export const ROUTES = [
  { path: '/', heading: 'Learn algorithms by watching them run.' },
  { path: '/learn', heading: 'Curriculum' },
  { path: '/learn/arrays-intro', heading: null },
  { path: '/learn/arrays-intro/experiment', heading: null },
  { path: '/learn/arrays-intro/understand', heading: null },
  { path: '/learn/the-seven-steps', heading: null },
  { path: '/playground', heading: 'Playground' },
  { path: `/playground/${SAMPLE.exercise}`, heading: null },
  { path: '/interview', heading: 'Interview practice' },
  { path: `/interview/${SAMPLE.question}`, heading: null },
  { path: '/interview/mock', heading: 'Mock interview' },
  { path: '/review', heading: 'Revision' },
  { path: '/search?q=stack', heading: 'Search' },
  { path: '/glossary', heading: 'Glossary' },
  { path: '/dashboard', heading: 'Dashboard' },
  { path: '/styleguide', heading: null },
  { path: '/no-such-page', heading: 'Page not found' },
]

/**
 * Watches a page for console errors and warnings, and for requests that fail.
 * Call `clean()` at the end of a test: it fails the test if anything went wrong.
 */
export function watch(page) {
  const problems = []
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(`${message.type()}: ${message.text()}`)
  })
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`))
  page.on('requestfailed', (request) => problems.push(`failed request: ${request.url()}`))
  return { problems, clean: () => expect(problems).toEqual([]) }
}

/** Opens a page and waits until its main heading is on screen. */
export async function open(page, path) {
  await page.goto(path)
  await expect(page.locator('#main h1').first()).toBeVisible()
  // A page that fetches its content says "Loading…" first.
  await expect(page.getByText(/^Loading the /)).toHaveCount(0)
}
