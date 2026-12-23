// The interview bank: every interview question in the course, from the
// lessons and from the questions across topics, ready to list, filter and open.
//
// Listing needs only a question's id, topic, level, type and text, which come
// from a small index built from the lesson files (plugins/content-index.js).
// The full question, with its model answer, is fetched with its lesson when
// it is opened. The questions across topics are few, so they are kept whole.
import index from 'virtual:interview-index'
import crossTopic from '@/content/interview/crossTopic'
import { modules } from '@/content/curriculum'
import { findLesson, lessonCatalog, loadLesson } from '@/content/lessons'
import { plainText } from '@/utils/richText'
import { QUESTION_LEVELS, QUESTION_TYPES, markingOf } from './types'

/** The value of a filter that lets everything through. */
export const ALL = 'all'

/** The filters, in the order they are shown and written into the address. */
export const FILTERS = Object.freeze(['topic', 'level', 'type'])

const lessonOrder = new Map(lessonCatalog.map((lesson, position) => [lesson.id, position]))
const moduleTitles = new Map(modules.map((module) => [module.id, module.title]))

/**
 * Every question: { id, level, type, question (its text without markings),
 * marking, topics: [module id], lesson: catalog entry or null, crossTopic }.
 * Lessons' questions come first, in teaching order and in the order each
 * lesson asks them; the questions across topics follow. A question of a lesson
 * that is not in the curriculum is left out.
 */
export const bank = Object.freeze(
  [
    ...index
      .filter((entry) => lessonOrder.has(entry.lessonId))
      .map((entry, position) => ({ entry, position }))
      .sort((a, b) => lessonOrder.get(a.entry.lessonId) - lessonOrder.get(b.entry.lessonId) || a.position - b.position)
      .map(({ entry }) => {
        const lesson = findLesson(entry.lessonId)
        return {
          id: entry.id,
          level: entry.level,
          type: entry.type,
          question: entry.question,
          marking: markingOf({ type: entry.type, answer: entry.hasAnswer }),
          topics: Object.freeze([lesson.moduleId]),
          lesson,
          crossTopic: false,
        }
      }),
    ...crossTopic.map((question) => ({
      id: question.id,
      level: question.level,
      type: question.type,
      question: plainText(question.question),
      marking: markingOf(question),
      topics: Object.freeze([...question.topics]),
      lesson: null,
      crossTopic: true,
    })),
  ].map((entry) => Object.freeze(entry)),
)

const byId = new Map(bank.map((entry) => [entry.id, entry]))

/** The bank entry for a question id, or undefined. */
export const findQuestion = (id) => byId.get(id)

/** The title of a topic, by module id. */
export const topicTitle = (id) => moduleTitles.get(id) ?? id

/** The topics that have questions, in teaching order: [{ id, title, count }]. */
export const bankTopics = Object.freeze(
  modules
    .map((module) => ({ id: module.id, title: module.title, count: bank.filter((entry) => entry.topics.includes(module.id)).length }))
    .filter((topic) => topic.count > 0)
    .map((topic) => Object.freeze(topic)),
)

const choices = {
  topic: new Set(bankTopics.map((topic) => topic.id)),
  level: new Set(QUESTION_LEVELS.map((level) => level.id)),
  type: new Set(QUESTION_TYPES.map((type) => type.id)),
}

/**
 * The filters held in an address's query: { topic, level, type }, each a real
 * value or ALL. Anything unknown, misspelled or repeated is read as ALL, so a
 * damaged link still opens the bank.
 */
export function readFilters(query = {}) {
  const filters = {}
  for (const name of FILTERS) {
    const value = Array.isArray(query[name]) ? query[name][0] : query[name]
    filters[name] = typeof value === 'string' && choices[name].has(value) ? value : ALL
  }
  return filters
}

/** The query that holds these filters: only those that narrow the list, so the plain address means "everything". */
export function filtersQuery(filters) {
  return Object.fromEntries(FILTERS.filter((name) => filters[name] && filters[name] !== ALL).map((name) => [name, filters[name]]))
}

/** The questions that pass every filter, in the bank's order. */
export function filterQuestions(list, filters) {
  return list.filter(
    (entry) =>
      (filters.topic === ALL || entry.topics.includes(filters.topic)) &&
      (filters.level === ALL || entry.level === filters.level) &&
      (filters.type === ALL || entry.type === filters.type),
  )
}

/** How many questions there are of each value of a filter, among `list`: { [value]: count }. */
export function countBy(list, name) {
  const counts = {}
  for (const entry of list) {
    const values = name === 'topic' ? entry.topics : [entry[name]]
    for (const value of values) counts[value] = (counts[value] ?? 0) + 1
  }
  return counts
}

/**
 * Fetches a whole question. Resolves to { entry, question, lesson } (lesson is
 * null for a question across topics), or null when there is no such question.
 * Rejects only when the question exists but its lesson could not be fetched.
 */
export async function loadQuestion(id) {
  const entry = findQuestion(id)
  if (!entry) return null
  if (entry.crossTopic) return { entry, question: crossTopic.find((question) => question.id === id), lesson: null }

  const lesson = await loadLesson(entry.lesson.id)
  const question = lesson?.interview.find((candidate) => candidate.id === id)
  return question ? { entry, question, lesson } : null
}

/**
 * A coding question in the shape the playground's workspace runs: an exercise
 * with the question's starter and tests. `key` is where the workspace keeps the
 * learner's code; by default the question's id.
 */
export function runnableOf(question, key = question.id) {
  const { kind, functionName, given, starter, tests } = question.run
  return { id: key, kind, functionName, given, starter, tests }
}

/** The lessons to go back to for a question: its own lesson, or the first lesson of each topic it spans. */
export function lessonsOf(entry) {
  if (entry.lesson) return [entry.lesson]
  return entry.topics
    .map((topic) => modules.find((module) => module.id === topic)?.lessons[0])
    .filter(Boolean)
    .map((lesson) => findLesson(lesson.id))
}
