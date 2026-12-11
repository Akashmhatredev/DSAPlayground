import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import SiteHeader from '@/components/layout/SiteHeader.vue'
import { site } from '@/config/site'
import { footerNavigation, headerNavigation, navigation } from '@/router/navigation'
import { routes } from '@/router/routes'
import { accessibleText, brokenLinks, routerAt } from './helpers'

enableAutoUnmount(afterEach)

describe('navigation config', () => {
  const routeNames = routes.map((route) => route.name)

  it.each(navigation.map((item) => [item.label, item.route]))(
    '"%s" points at a route that exists',
    (label, route) => {
      expect(routeNames).toContain(route)
      expect(route).not.toBe('not-found')
    },
  )

  it('has no two entries with the same label or the same route', () => {
    expect(new Set(navigation.map((item) => item.label)).size).toBe(navigation.length)
    expect(new Set(navigation.map((item) => item.route)).size).toBe(navigation.length)
  })

  it('places every entry somewhere', () => {
    for (const item of navigation) expect(item.header || item.footer, item.label).toBe(true)
  })

  it('offers the dashboard in the header and in the footer', () => {
    const dashboard = navigation.find((item) => item.route === 'dashboard')

    expect(dashboard).toEqual({ route: 'dashboard', label: 'Dashboard', header: true, footer: true })
  })

  it('feeds the header and the footer from the one list', () => {
    expect(headerNavigation).toEqual(navigation.filter((item) => item.header))
    expect(footerNavigation).toEqual(navigation.filter((item) => item.footer))
    expect(headerNavigation.length).toBeGreaterThan(1)
  })
})

async function mountHeader(path = '/') {
  const router = await routerAt(path)
  const wrapper = mount(SiteHeader, { attachTo: document.body, global: { plugins: [router] } })
  await flushPromises()

  // The test browser has a wide window, where the stylesheet hides the Menu
  // button and a hidden button cannot take focus. Showing it stands in for a
  // narrow screen; the real narrow layout is checked in a real browser.
  wrapper.find('button.menu-toggle').element.style.display = 'inline-flex'

  return {
    wrapper,
    router,
    toggle: wrapper.find('button.menu-toggle'),
    menu: wrapper.find('#site-menu'),
    links: () => wrapper.findAll('#site-menu a'),
  }
}

describe('SiteHeader', () => {
  it('shows the product name as a link home', async () => {
    const { wrapper } = await mountHeader('/learn')
    const brand = wrapper.find('a.brand')

    expect(accessibleText(brand.element)).toBe(site.name)
    expect(brand.attributes('href')).toBe('/')
  })

  it('has a main navigation with one link per header entry, in order', async () => {
    const { wrapper, links } = await mountHeader()

    expect(wrapper.find('nav').attributes('aria-label')).toBe('Main')
    expect(links().map((link) => link.text())).toEqual(headerNavigation.map((item) => item.label))
  })

  it('links only to pages that exist', async () => {
    const { wrapper, router } = await mountHeader()

    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it.each([
    ['/', 'Home'],
    ['/learn', 'Curriculum'],
    ['/dashboard', 'Dashboard'],
  ])('marks the current page on %s', async (path, label) => {
    const { links } = await mountHeader(path)
    const current = links().filter((link) => link.attributes('aria-current') === 'page')

    expect(current.map((link) => link.text())).toEqual([label])
  })

  it('marks nothing as current on a page that is not in the menu', async () => {
    const { links } = await mountHeader('/styleguide')

    expect(links().filter((link) => link.attributes('aria-current') === 'page')).toHaveLength(0)
  })

  it('moves the mark when the page changes', async () => {
    const { router, links } = await mountHeader('/')

    await router.push('/learn')
    await flushPromises()

    const current = links().filter((link) => link.attributes('aria-current') === 'page')
    expect(current.map((link) => link.text())).toEqual(['Curriculum'])
  })
})

describe('SiteHeader: the menu on small screens', () => {
  it('starts closed, with a button that says so and names what it controls', async () => {
    const { toggle, menu } = await mountHeader()

    expect(toggle.text()).toBe('Menu')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(toggle.attributes('aria-controls')).toBe(menu.attributes('id'))
    expect(menu.classes()).not.toContain('is-open')
  })

  it('opens when the button is pressed, and says it is open', async () => {
    const { toggle, menu } = await mountHeader()

    await toggle.trigger('click')
    await flushPromises()

    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(menu.classes()).toContain('is-open')
  })

  it('moves the keyboard to the first link when it opens', async () => {
    const { toggle, links } = await mountHeader()

    await toggle.trigger('click')
    await flushPromises()

    expect(document.activeElement).toBe(links()[0].element)
  })

  it('closes when the button is pressed again', async () => {
    const { toggle, menu } = await mountHeader()

    await toggle.trigger('click')
    await flushPromises()
    await toggle.trigger('pointerdown')
    await toggle.trigger('click')

    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(menu.classes()).not.toContain('is-open')
  })

  it('stays closed if the press on the button first looks like focus leaving the menu', async () => {
    // Some browsers do not focus a button on click. The press then reaches the
    // menu as "focus went nowhere" before the click arrives.
    const { toggle, menu, links } = await mountHeader()
    await toggle.trigger('click')
    await flushPromises()

    await toggle.trigger('pointerdown')
    await links()[0].trigger('focusout', { relatedTarget: null })
    await toggle.trigger('click')

    expect(menu.classes()).not.toContain('is-open')
  })

  it('closes on Escape and returns the keyboard to the button', async () => {
    const { wrapper, toggle, menu } = await mountHeader()
    await toggle.trigger('click')
    await flushPromises()

    await wrapper.find('nav').trigger('keydown', { key: 'Escape' })

    expect(menu.classes()).not.toContain('is-open')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(toggle.element)
  })

  it('ignores Escape when it is already closed', async () => {
    const { wrapper, toggle } = await mountHeader()
    wrapper.find('a.brand').element.focus()

    await wrapper.find('nav').trigger('keydown', { key: 'Escape' })

    expect(document.activeElement).not.toBe(toggle.element)
  })

  it('stays open while the keyboard moves between its own links', async () => {
    const { toggle, menu, links } = await mountHeader()
    await toggle.trigger('click')
    await flushPromises()

    await links()[0].trigger('focusout', { relatedTarget: links()[1].element })

    expect(menu.classes()).toContain('is-open')
  })

  it('closes when the keyboard leaves the navigation', async () => {
    const { wrapper, toggle, menu, links } = await mountHeader()
    await toggle.trigger('click')
    await flushPromises()

    await links().at(-1).trigger('focusout', { relatedTarget: wrapper.find('a.brand').element })

    expect(menu.classes()).not.toContain('is-open')
  })

  it('closes when the page outside the navigation is pressed', async () => {
    const { toggle, menu } = await mountHeader()
    await toggle.trigger('click')
    await flushPromises()

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()

    expect(menu.classes()).not.toContain('is-open')
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })

  it('stays open when one of its own links is pressed', async () => {
    const { toggle, menu, links } = await mountHeader()
    await toggle.trigger('click')
    await flushPromises()

    links()[1].element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()

    expect(menu.classes()).toContain('is-open')
  })

  it('stops listening to the page once it is closed or removed', async () => {
    const { wrapper, toggle, menu } = await mountHeader()
    await toggle.trigger('click')
    await flushPromises()
    await wrapper.find('nav').trigger('keydown', { key: 'Escape' })

    // Closed: a press on the page must not do anything, and must not throw.
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(menu.classes()).not.toContain('is-open')

    await toggle.trigger('click')
    await flushPromises()
    wrapper.unmount()
    expect(() => document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))).not.toThrow()
  })

  it('closes after a link is followed', async () => {
    const { toggle, menu, links, router } = await mountHeader('/')
    await toggle.trigger('click')
    await flushPromises()

    await links()[1].trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('learn')
    expect(menu.classes()).not.toContain('is-open')
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })

  it('closes when the page changes for any other reason, such as the back button', async () => {
    const { toggle, menu, router } = await mountHeader('/')
    await toggle.trigger('click')
    await flushPromises()

    await router.push('/styleguide')
    await flushPromises()

    expect(menu.classes()).not.toContain('is-open')
  })
})

describe('SiteFooter', () => {
  async function mountFooter() {
    const router = await routerAt('/')
    const wrapper = mount(SiteFooter, { global: { plugins: [router] } })
    return { wrapper, router }
  }

  it('has a footer navigation with one link per footer entry, in order', async () => {
    const { wrapper } = await mountFooter()
    const nav = wrapper.find('nav')

    expect(nav.attributes('aria-label')).toBe('Footer')
    expect(nav.findAll('a[href^="/"]').map((link) => link.text())).toEqual(
      footerNavigation.map((item) => item.label),
    )
  })

  it('links only to pages that exist', async () => {
    const { wrapper, router } = await mountFooter()

    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('links to the source code', async () => {
    const { wrapper } = await mountFooter()
    const link = wrapper.find(`a[href="${site.repository}"]`)

    expect(link.text()).toBe('Source code on GitHub')
    expect(site.repository).toMatch(/^https:\/\/github\.com\/[\w-]+\/[\w-]+$/)
  })

  it('shows the product name and what it is', async () => {
    const { wrapper } = await mountFooter()

    expect(accessibleText(wrapper.find('.wordmark').element)).toBe(site.name)
    expect(wrapper.text()).toContain(site.tagline)
  })
})
