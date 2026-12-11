import { describe, expect, it } from 'vitest'
import {
  curriculumTotals,
  isBuilt,
  levels,
  modules,
  modulesByLevel,
  requiredTopics,
} from '@/content/curriculum'
import source from '@/content/curriculum.js?raw'

const levelIds = levels.map((level) => level.id)

describe('curriculum data', () => {
  it('is pure data: the file imports nothing', () => {
    expect(source).not.toMatch(/^\s*import\s/m)
  })

  it('has three levels in learning order, each with a title and a summary', () => {
    expect(levelIds).toEqual(['beginner', 'intermediate', 'advanced'])
    for (const level of levels) {
      expect(level.title, level.id).toBeTruthy()
      expect(level.summary.length, level.id).toBeGreaterThan(20)
    }
  })

  it('gives every module a unique id', () => {
    const ids = modules.map((module) => module.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('uses ids that are safe in an address: lowercase words joined by hyphens', () => {
    for (const module of modules) expect(module.id).toMatch(/^[a-z]+(-[a-z]+)*$/)
  })

  it('gives every module a unique title', () => {
    const titles = modules.map((module) => module.title)

    expect(new Set(titles).size).toBe(titles.length)
  })

  it('numbers the modules 1, 2, 3, ... in teaching order, with no gaps or repeats', () => {
    expect(modules.map((module) => module.order)).toEqual(modules.map((module, index) => index + 1))
  })

  it.each(modules.map((module) => [module.id, module]))('%s has every required field', (id, module) => {
    expect(module.title).toBeTruthy()
    expect(levelIds).toContain(module.level)
    expect(Array.isArray(module.lessons)).toBe(true)
    expect(module.topics.length).toBeGreaterThan(0)

    // A real sentence a beginner can read, not a placeholder.
    expect(module.summary.length).toBeGreaterThan(25)
    expect(module.summary).toMatch(/[.?!]$/)
    expect(module.analogy.length).toBeGreaterThan(15)
    expect(module.analogy).toMatch(/[.?!]$/)
  })

  it('keeps each level together: no level appears, stops, then appears again', () => {
    const sequence = modules.map((module) => module.level)
    const runs = sequence.filter((level, index) => level !== sequence[index - 1])

    expect(runs).toEqual(levelIds)
  })

  it('cannot be changed by the code that reads it', () => {
    expect(Object.isFrozen(modules)).toBe(true)
    expect(Object.isFrozen(modules[0])).toBe(true)
    expect(Object.isFrozen(levels)).toBe(true)
    for (const module of modules) {
      expect(Object.isFrozen(module.lessons), module.id).toBe(true)
      for (const lesson of module.lessons) expect(Object.isFrozen(lesson), lesson.id).toBe(true)
    }
  })
})

// The curriculum has no lessons yet, so these pass on an empty list today.
// They are here so the first lesson added is held to the rules from the start.
describe('curriculum lessons', () => {
  const lessons = modules.flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, module: module.id })))

  it('gives every lesson an id that is safe in an address and a title', () => {
    for (const lesson of lessons) {
      expect(lesson.id, lesson.module).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(lesson.id.length, lesson.id).toBeLessThanOrEqual(80)
      expect(lesson.title, lesson.id).toBeTruthy()
    }
  })

  it('never uses a lesson id twice anywhere in the curriculum', () => {
    const ids = lessons.map((lesson) => lesson.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('never gives a lesson the id of a topic, so the two cannot be confused', () => {
    const moduleIds = new Set(modules.map((module) => module.id))

    for (const lesson of lessons) expect(moduleIds.has(lesson.id), lesson.id).toBe(false)
  })
})

describe('curriculum coverage', () => {
  const taught = new Set(modules.flatMap((module) => module.topics))
  const required = requiredTopics.map((topic) => topic.id)

  it('lists the 32 topics the project set out to cover', () => {
    expect(requiredTopics).toHaveLength(32)
    expect(new Set(required).size).toBe(32)
  })

  it.each(requiredTopics.map((topic) => [topic.title, topic.id]))('teaches "%s"', (title, id) => {
    expect(taught.has(id)).toBe(true)
  })

  it('only refers to topics that exist', () => {
    for (const module of modules) {
      for (const topic of module.topics) expect(required, `${module.id} -> ${topic}`).toContain(topic)
    }
  })
})

describe('curriculum helpers', () => {
  it('treats a module as built only when it has lessons', () => {
    expect(isBuilt({ lessons: [] })).toBe(false)
    expect(isBuilt({ lessons: [{ id: 'arrays-intro', title: 'What is an array?' }] })).toBe(true)
  })

  it('groups every module under its level, keeping teaching order', () => {
    const grouped = modulesByLevel()

    expect(grouped.map((level) => level.id)).toEqual(levelIds)
    expect(grouped.flatMap((level) => level.modules)).toEqual([...modules])
    for (const level of grouped) {
      expect(level.modules.length, level.id).toBeGreaterThan(0)
      for (const module of level.modules) expect(module.level).toBe(level.id)
    }
  })

  it('counts totals from the data, not from a number typed in', () => {
    const totals = curriculumTotals()

    expect(totals.modules).toBe(modules.length)
    expect(totals.builtModules).toBe(modules.filter(isBuilt).length)
    expect(totals.lessons).toBe(modules.reduce((sum, module) => sum + module.lessons.length, 0))
  })
})
