// A small index of every exercise in every lesson, for the playground's list
// of problems.
//
// Lessons are fetched one at a time when they are opened, and a lesson file is
// large: loading all of them to list their exercises would fetch the whole
// course. Instead this plugin reads the lesson files while the site is built
// (they are plain data, so Node can import them) and offers the result as the
// module "virtual:exercise-index":
//
//   [{ id, lessonId, title, level, kind }]   in no particular order
//
// The lesson files stay the only place an exercise is written down.
import { readdir, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const EXERCISE_INDEX = 'virtual:exercise-index'
const RESOLVED = `\0${EXERCISE_INDEX}`

/** Reads every lesson file under `folder` and lists its exercises. */
export async function readExerciseIndex(folder) {
  const entries = []
  const files = []
  for (const module of (await readdir(folder, { withFileTypes: true })).filter((entry) => entry.isDirectory())) {
    for (const file of await readdir(join(folder, module.name))) {
      if (file.endsWith('.js')) files.push(join(folder, module.name, file))
    }
  }

  for (const path of files.sort()) {
    // The time the file last changed is part of the address, so an edited
    // lesson is read again instead of being taken from Node's cache.
    const { mtimeMs } = await stat(path)
    const lesson = (await import(`${pathToFileURL(path).href}?changed=${mtimeMs}`)).default
    for (const exercise of lesson?.exercises ?? []) {
      entries.push({ id: exercise.id, lessonId: lesson.id, title: exercise.title, level: exercise.level, kind: exercise.kind })
    }
  }
  return { entries, files }
}

export default function exerciseIndex({ lessons = resolve('src/content/lessons') } = {}) {
  return {
    name: 'dsa-exercise-index',

    resolveId(id) {
      return id === EXERCISE_INDEX ? RESOLVED : undefined
    },

    async load(id) {
      if (id !== RESOLVED) return undefined
      const { entries, files } = await readExerciseIndex(lessons)
      for (const file of files) this.addWatchFile(file)
      return `export default ${JSON.stringify(entries)}\n`
    },

    // While developing, a changed lesson file rebuilds the index and reloads the page.
    configureServer(server) {
      const refresh = (file) => {
        if (!resolve(file).startsWith(lessons)) return
        const module = server.moduleGraph.getModuleById(RESOLVED)
        if (!module) return
        server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('change', refresh)
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}
