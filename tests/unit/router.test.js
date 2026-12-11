import { describe, expect, it } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import { site } from '@/config/site'
import { createAppRouter, pageTitle, scrollBehavior } from '@/router'
import { routes } from '@/router/routes'
import { routerAt } from './helpers'

describe('route table', () => {
  it('resolves / to the home route', () => {
    const router = createAppRouter(createMemoryHistory())
    expect(router.resolve('/').name).toBe('home')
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

    await router.push('/')
    expect(document.title).toBe(site.name)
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
