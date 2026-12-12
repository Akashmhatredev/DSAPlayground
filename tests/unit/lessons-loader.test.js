import { describe, expect, it } from 'vitest'
import { modules } from '@/content/curriculum'
import { findLesson, lessonCatalog, lessonPlace, loadLesson } from '@/content/lessons'
import { lessonLocation } from '@/router/locations'
import { routerAt } from './helpers'

const first = lessonCatalog[0]
const last = lessonCatalog.at(-1)

describe('lessonCatalog', () => {
  it('lists every lesson of the curriculum, in teaching order', () => {
    expect(lessonCatalog.map((lesson) => lesson.id)).toEqual(
      modules.flatMap((module) => module.lessons.map((lesson) => lesson.id)),
    )
  })

  it('carries the title and the topic of each lesson', () => {
    expect(first).toEqual({
      id: 'what-is-an-algorithm',
      title: 'What is an algorithm?',
      moduleId: 'foundations',
      moduleTitle: 'Programming foundations',
    })
  })

  it('cannot be changed by the code that reads it', () => {
    expect(Object.isFrozen(lessonCatalog)).toBe(true)
  })
})

describe('findLesson', () => {
  it('finds a lesson by its id', () => {
    expect(findLesson('loops')).toMatchObject({ id: 'loops', title: 'Loops: repeating work', moduleId: 'foundations' })
  })

  it.each(['no-such-lesson', 'foundations', '', undefined, 'constructor', '__proto__'])('finds nothing for %j', (id) => {
    expect(findLesson(id)).toBeUndefined()
  })
})

describe('lessonPlace', () => {
  it('says which topic a lesson belongs to and where it sits in it', () => {
    const place = lessonPlace('conditions')

    expect(place.lesson.id).toBe('conditions')
    expect(place.module.id).toBe('foundations')
    expect([place.number, place.total]).toEqual([3, 6])
  })

  it('gives the lessons before and after', () => {
    const place = lessonPlace('conditions')

    expect(place.previous.id).toBe('variables-and-values')
    expect(place.next.id).toBe('loops')
  })

  it('has nothing before the first lesson', () => {
    expect(lessonPlace(first.id).previous).toBeNull()
    expect(lessonPlace(first.id).next.id).toBe(lessonCatalog[1].id)
  })

  it('has nothing after the last lesson', () => {
    expect(lessonPlace(last.id).next).toBeNull()
    expect(lessonPlace(last.id).previous.id).toBe(lessonCatalog.at(-2).id)
  })

  it('is null for something that is not a lesson', () => {
    expect(lessonPlace('no-such-lesson')).toBeNull()
    expect(lessonPlace('foundations')).toBeNull()
  })
})

describe('loadLesson', () => {
  it('loads a known lesson', async () => {
    const lesson = await loadLesson('loops')

    expect(lesson.id).toBe('loops')
    expect(lesson.title).toBe('Loops: repeating work')
    expect(lesson.walkthrough.steps.length).toBeGreaterThan(2)
  })

  it.each(lessonCatalog.map((lesson) => [lesson.id, lesson]))('loads "%s" with the title the curriculum gives it', async (id, entry) => {
    const lesson = await loadLesson(id)

    expect(lesson.id).toBe(id)
    expect(lesson.title).toBe(entry.title)
    expect(lesson.module).toBe(entry.moduleId)
  })

  it('gives nothing for an unknown id, without throwing', async () => {
    await expect(loadLesson('no-such-lesson')).resolves.toBeNull()
    await expect(loadLesson('../curriculum')).resolves.toBeNull()
    await expect(loadLesson('foundations/loops')).resolves.toBeNull()
    await expect(loadLesson(undefined)).resolves.toBeNull()
  })

  it('gives back the same lesson when asked twice', async () => {
    expect(await loadLesson('loops')).toBe(await loadLesson('loops'))
  })
})

describe('lessonLocation', () => {
  it('names the lesson route with the lesson id', () => {
    expect(lessonLocation('loops')).toEqual({ name: 'lesson', params: { lessonId: 'loops' } })
  })

  it('leaves the first phase out of the address, and adds the others', async () => {
    const router = await routerAt('/')
    const path = (phase) => router.resolve(lessonLocation('loops', phase)).path

    expect(lessonLocation('loops', 'learn')).toEqual(lessonLocation('loops'))
    expect([path('learn'), path('experiment'), path('understand')]).toEqual([
      '/learn/loops',
      '/learn/loops/experiment',
      '/learn/loops/understand',
    ])
  })

  it.each(lessonCatalog.map((lesson) => [lesson.id]))('leads to /learn/%s', async (id) => {
    const router = await routerAt('/')
    const target = router.resolve(lessonLocation(id))

    expect(target.path).toBe(`/learn/${id}`)
    expect(target.name).toBe('lesson')
  })
})
