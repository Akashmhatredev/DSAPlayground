// Finding and loading lessons.
//
// The curriculum says which lessons exist. Each lesson's content lives in its
// own file and is fetched only when that lesson is opened, so the first page
// load never carries lessons nobody asked for.
import { catalogLessons } from '@/utils/progress'
import { modules } from './curriculum'

// One loader per lesson file. Vite turns each into its own chunk.
const files = import.meta.glob('./lessons/*/*.js')

/** Every lesson, in teaching order: { id, title, moduleId, moduleTitle }. */
export const lessonCatalog = Object.freeze(catalogLessons(modules))

const positions = new Map(lessonCatalog.map((lesson, index) => [lesson.id, index]))

/** The catalog entry for a lesson id, or undefined when there is no such lesson. */
export function findLesson(id) {
  return lessonCatalog[positions.get(id)]
}

/**
 * Where a lesson sits: the module it belongs to, its number within that
 * module, and the lessons before and after it in the whole curriculum.
 * Returns null for an id that is not a lesson.
 */
export function lessonPlace(id) {
  const index = positions.get(id)
  if (index === undefined) return null

  const lesson = lessonCatalog[index]
  const module = modules.find((candidate) => candidate.id === lesson.moduleId)

  return {
    lesson,
    module,
    number: module.lessons.findIndex((entry) => entry.id === id) + 1,
    total: module.lessons.length,
    previous: lessonCatalog[index - 1] ?? null,
    next: lessonCatalog[index + 1] ?? null,
  }
}

/**
 * Fetches a lesson's content. Resolves to null when there is no such lesson,
 * and rejects only if the lesson exists but its file could not be fetched.
 */
export async function loadLesson(id) {
  const lesson = findLesson(id)
  const load = lesson && files[`./lessons/${lesson.moduleId}/${id}.js`]
  if (!load) return null

  return (await load()).default
}
