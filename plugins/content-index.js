// Small indexes of the lessons' content, for the pages that list or search
// across every lesson: the interview bank, the glossary and the search.
//
// A lesson file is large and is fetched only when that lesson is opened.
// Loading all of them to list their interview questions or their words would
// fetch the whole course. Instead this plugin reads the lesson files while the
// site is built (they are plain data, so Node can import them) and offers what
// those pages need as three modules, each fetched only by the page that uses it:
//
//   virtual:interview-index    [{ id, lessonId, level, type, question, hasAnswer }]
//                              every interview question, its text without markings
//   virtual:glossary           [{ term, meaning, lessonId }]  every word a lesson teaches
//   virtual:lesson-summaries   { [lessonId]: summary }  each lesson's one-sentence summary
//
// The lesson files stay the only place any of this is written down.
import { readdir, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const INTERVIEW_INDEX = 'virtual:interview-index'
export const GLOSSARY = 'virtual:glossary'
export const LESSON_SUMMARIES = 'virtual:lesson-summaries'
const MODULES = [INTERVIEW_INDEX, GLOSSARY, LESSON_SUMMARIES]
const resolved = (id) => `\0${id}`

/** Lesson text without its two markings, **bold** and `code`: what a reader reads. */
export const unmarked = (text) => String(text).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1')

/** Reads every lesson file under `folder`. Resolves to { lessons, files }, in file order. */
export async function readLessons(folder) {
  const files = []
  for (const module of (await readdir(folder, { withFileTypes: true })).filter((entry) => entry.isDirectory())) {
    for (const file of await readdir(join(folder, module.name))) {
      if (file.endsWith('.js')) files.push(join(folder, module.name, file))
    }
  }
  files.sort()

  const lessons = []
  for (const path of files) {
    // The time the file last changed is part of the address, so an edited
    // lesson is read again instead of being taken from Node's cache.
    const { mtimeMs } = await stat(path)
    const lesson = (await import(`${pathToFileURL(path).href}?changed=${mtimeMs}`)).default
    if (lesson && typeof lesson === 'object') lessons.push(lesson)
  }
  return { lessons, files }
}

/** The three indexes, worked out from the lessons. */
export function buildIndexes(lessons) {
  const questions = []
  const glossary = []
  const summaries = {}
  for (const lesson of lessons) {
    summaries[lesson.id] = unmarked(lesson.summary ?? '')
    for (const question of lesson.interview ?? []) {
      questions.push({
        id: question.id,
        lessonId: lesson.id,
        level: question.level,
        type: question.type,
        question: unmarked(question.question),
        hasAnswer: Boolean(question.answer),
      })
    }
    for (const entry of lesson.terms ?? []) {
      glossary.push({ term: entry.term, meaning: entry.meaning, lessonId: lesson.id })
    }
  }
  return { [INTERVIEW_INDEX]: questions, [GLOSSARY]: glossary, [LESSON_SUMMARIES]: summaries }
}

export default function contentIndex({ lessons: folder = resolve('src/content/lessons') } = {}) {
  return {
    name: 'dsa-content-index',

    resolveId(id) {
      return MODULES.includes(id) ? resolved(id) : undefined
    },

    async load(id) {
      const name = MODULES.find((candidate) => resolved(candidate) === id)
      if (!name) return undefined
      const { lessons, files } = await readLessons(folder)
      for (const file of files) this.addWatchFile(file)
      return `export default ${JSON.stringify(buildIndexes(lessons)[name])}\n`
    },

    // While developing, a changed lesson file rebuilds the indexes and reloads the page.
    configureServer(server) {
      const refresh = (file) => {
        if (!resolve(file).startsWith(folder)) return
        let changed = false
        for (const name of MODULES) {
          const module = server.moduleGraph.getModuleById(resolved(name))
          if (!module) continue
          server.moduleGraph.invalidateModule(module)
          changed = true
        }
        if (changed) server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('change', refresh)
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}
