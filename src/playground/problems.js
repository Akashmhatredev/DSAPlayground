// The playground's problems: every exercise in the curriculum that is solved
// by writing code, in teaching order. Exercises answered on paper stay in
// their lessons.
import index from 'virtual:exercise-index'
import { findLesson, lessonCatalog, loadLesson } from '@/content/lessons'
import { RUNNABLE_KINDS } from './kinds'

export { RUNNABLE_KINDS }

const order = new Map(lessonCatalog.map((lesson, position) => [lesson.id, position]))

/**
 * Every runnable exercise: { id, title, level, kind, lesson: { id, title, moduleId, moduleTitle } },
 * in the order the lessons are taught. An exercise of a lesson that is not in
 * the curriculum is left out.
 */
export const problems = Object.freeze(
  index
    .filter((entry) => RUNNABLE_KINDS.includes(entry.kind) && order.has(entry.lessonId))
    .map((entry, position) => ({ ...entry, position, lesson: findLesson(entry.lessonId) }))
    .sort((a, b) => order.get(a.lessonId) - order.get(b.lessonId) || a.position - b.position)
    .map(({ position, lessonId, ...entry }) => Object.freeze(entry)),
)

/** The problems grouped by topic: [{ moduleId, moduleTitle, problems }], in teaching order. */
export function problemsByTopic(list = problems) {
  const groups = []
  for (const problem of list) {
    const last = groups.at(-1)
    if (last?.moduleId === problem.lesson.moduleId) last.problems.push(problem)
    else groups.push({ moduleId: problem.lesson.moduleId, moduleTitle: problem.lesson.moduleTitle, problems: [problem] })
  }
  return groups
}

/** The problem with this exercise id, or undefined. */
export function findProblem(id) {
  return problems.find((problem) => problem.id === id)
}

/**
 * Fetches the full exercise for a problem, from its lesson. Resolves to
 * { problem, exercise, lesson } or null when there is no such problem.
 */
export async function loadProblem(id) {
  const problem = findProblem(id)
  if (!problem) return null
  const lesson = await loadLesson(problem.lesson.id)
  const exercise = lesson?.exercises.find((candidate) => candidate.id === id)
  return exercise ? { problem, exercise, lesson } : null
}
