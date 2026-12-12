import { describe, expect, it } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import { site } from '@/config/site'
import { createAppRouter, pageTitle, scrollBehavior, setPageMeta } from '@/router'
import { routes } from '@/router/routes'
import { routerAt } from './helpers'

describe('route table', () => {
  it('resolves / to the home route', () => {
    const router = createAppRouter(createMemoryHistory())
    expect(router.resolve('/').name).toBe('home')
  })

  it('resolves /learn to the curriculum route', () => {
    const router = createAppRouter(createMemoryHistory())
    expect(router.resolve('/learn').name).toBe('learn')
  })

  it('resolves /learn/<lesson id> to the lesson route, with the id as a parameter', () => {
    const router = createAppRouter(createMemoryHistory())
    const target = router.resolve('/learn/loops')

    expect(target.name).toBe('lesson')
    expect(target.params).toEqual({ lessonId: 'loops' })
  })

  it('keeps /learn itself as the curriculum, not a lesson', () => {
    const router = createAppRouter(createMemoryHistory())

    expect(router.resolve('/learn').name).toBe('learn')
    expect(router.resolve('/learn/').name).toBe('learn')
    expect(router.resolve('/learn/loops/extra').name).toBe('not-found')
  })

  it('resolves a phase of a lesson, with the phase as a second parameter', () => {
    const router = createAppRouter(createMemoryHistory())

    expect(router.resolve('/learn/loops/experiment').params).toEqual({ lessonId: 'loops', phase: 'experiment' })
    expect(router.resolve('/learn/loops/understand').params).toEqual({ lessonId: 'loops', phase: 'understand' })
    expect(router.resolve('/learn/loops/experiment').name).toBe('lesson')
  })

  it('gives the first phase the plain address, and no other', () => {
    const router = createAppRouter(createMemoryHistory())

    expect(router.resolve('/learn/loops').params.phase).toBeFalsy()
    // "learn" is where a lesson opens, so it has no address of its own to go stale.
    expect(router.resolve('/learn/loops/learn').name).toBe('not-found')
  })

  it.each(['quiz', 'practice', 'experiments', 'experiment/extra'])('treats /learn/loops/%s as a page that does not exist', (tail) => {
    const router = createAppRouter(createMemoryHistory())

    expect(router.resolve(`/learn/loops/${tail}`).name).toBe('not-found')
  })

  it('hands the lesson id and the phase to the lesson page as props', () => {
    const { props } = routes.find((route) => route.name === 'lesson')

    expect(props({ params: { lessonId: 'loops' } })).toEqual({ lessonId: 'loops', phase: 'learn' })
    expect(props({ params: { lessonId: 'loops', phase: '' } })).toEqual({ lessonId: 'loops', phase: 'learn' })
    expect(props({ params: { lessonId: 'loops', phase: 'understand' } })).toEqual({ lessonId: 'loops', phase: 'understand' })
  })

  it('does not mind capital letters in the phase', () => {
    const router = createAppRouter(createMemoryHistory())
    const { props } = routes.find((route) => route.name === 'lesson')
    const target = router.resolve('/learn/loops/Experiment')

    expect(target.name).toBe('lesson')
    expect(props(target).phase).toBe('experiment')
  })

  it('resolves /dashboard to the dashboard route', () => {
    const router = createAppRouter(createMemoryHistory())
    expect(router.resolve('/dashboard').name).toBe('dashboard')
  })

  it('resolves /styleguide to the styleguide route', () => {
    const router = createAppRouter(createMemoryHistory())
    expect(router.resolve('/styleguide').name).toBe('styleguide')
  })

  it('resolves unknown paths to the not-found route', () => {
    const router = createAppRouter(createMemoryHistory())
    expect(router.resolve('/no-such-page').name).toBe('not-found')
    expect(router.resolve('/deeply/nested/missing/page').name).toBe('not-found')
  })

  it('keeps the catch-all route last so it cannot shadow real pages', () => {
    expect(routes.at(-1).name).toBe('not-found')
  })

  it('gives every route a unique name and a component that loads', async () => {
    const names = routes.map((route) => route.name)
    expect(new Set(names).size).toBe(names.length)

    for (const route of routes) {
      const module = await route.component()
      expect(module.default, `component for "${route.name}"`).toBeTruthy()
    }
  })
})

describe('page titles', () => {
  it('formats a page title with the site name', () => {
    expect(pageTitle('Page not found')).toBe(`Page not found · ${site.name}`)
  })

  it('falls back to the site name alone', () => {
    expect(pageTitle(null)).toBe(site.name)
    expect(pageTitle(undefined)).toBe(site.name)
  })

  it('updates the document title on every navigation', async () => {
    const router = await routerAt('/')
    expect(document.title).toBe(site.name)

    await router.push('/no-such-page')
    expect(document.title).toBe(`Page not found · ${site.name}`)

    await router.push('/styleguide')
    expect(document.title).toBe(`Styleguide · ${site.name}`)

    await router.push('/learn')
    expect(document.title).toBe(`Curriculum · ${site.name}`)

    await router.push('/dashboard')
    expect(document.title).toBe(`Dashboard · ${site.name}`)

    await router.push('/')
    expect(document.title).toBe(site.name)
  })
})

describe('titles set by a page for itself', () => {
  it('sets the tab title and the description together', () => {
    setPageMeta('Loops', 'About loops.')

    expect(document.title).toBe(`Loops · ${site.name}`)
    expect(document.querySelector('meta[name="description"]').getAttribute('content')).toBe('About loops.')
  })

  it('falls back to the site description', () => {
    setPageMeta('Loops')

    expect(document.querySelector('meta[name="description"]').getAttribute('content')).toBe(site.description)
  })

  it('are kept when the learner follows a link to another part of the same page', async () => {
    const router = await routerAt('/learn/loops')
    setPageMeta('Loops: repeating work', 'About loops.')

    await router.push('/learn/loops#why')

    expect(document.title).toBe(`Loops: repeating work · ${site.name}`)
    expect(document.querySelector('meta[name="description"]').getAttribute('content')).toBe('About loops.')
  })

  it('are replaced when the learner goes to a different page', async () => {
    const router = await routerAt('/learn/loops')
    setPageMeta('Loops: repeating work', 'About loops.')

    await router.push('/dashboard')

    expect(document.title).toBe(`Dashboard · ${site.name}`)
  })

  it('are replaced when the learner goes from one lesson to another', async () => {
    const router = await routerAt('/learn/loops')
    setPageMeta('Loops: repeating work', 'About loops.')

    await router.push('/learn/functions')

    // The route's own title, until the new lesson has loaded and set its own.
    expect(document.title).toBe(`Lesson · ${site.name}`)
  })

  it('still sets the title on the very first page load', async () => {
    document.title = 'something else'

    await routerAt('/')

    expect(document.title).toBe(site.name)
  })
})

describe('page descriptions', () => {
  const description = () => document.querySelector('meta[name="description"]')?.getAttribute('content')

  it('gives every route a description of its own', () => {
    const descriptions = routes.map((route) => route.meta.description)

    for (const route of routes) expect(route.meta.description?.length, route.name).toBeGreaterThan(30)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })

  it('describes the home page with the site description', () => {
    expect(routes.find((route) => route.name === 'home').meta.description).toBe(site.description)
  })

  it('updates the description tag on every navigation', async () => {
    const router = await routerAt('/')
    expect(description()).toBe(site.description)

    await router.push('/learn')
    expect(description()).toBe(routes.find((route) => route.name === 'learn').meta.description)

    await router.push('/dashboard')
    expect(description()).toBe(routes.find((route) => route.name === 'dashboard').meta.description)

    await router.push('/no-such-page')
    expect(description()).toBe(routes.find((route) => route.name === 'not-found').meta.description)
  })

  it('keeps a single description tag, adding one only if the page has none', async () => {
    document.querySelector('meta[name="description"]')?.remove()

    const router = await routerAt('/')
    await router.push('/learn')
    await router.push('/')

    expect(document.querySelectorAll('meta[name="description"]')).toHaveLength(1)
  })
})

describe('scroll behaviour', () => {
  it('restores the saved position on back and forward', () => {
    const saved = { left: 0, top: 480 }
    expect(scrollBehavior({ hash: '' }, {}, saved)).toBe(saved)
  })

  it('scrolls to the element named by a hash', () => {
    expect(scrollBehavior({ hash: '#main' }, {}, null)).toEqual({ el: '#main' })
  })

  it('starts a new page at the top', () => {
    expect(scrollBehavior({ hash: '' }, {}, null)).toEqual({ top: 0 })
  })
})
