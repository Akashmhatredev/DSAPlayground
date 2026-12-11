import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { site } from '@/config/site'
import { accessibleText, brokenLinks, mountApp } from './helpers'

enableAutoUnmount(afterEach)

describe('app shell', () => {
  it('mounts with the router and Pinia installed', async () => {
    const { wrapper, router, pinia } = await mountApp('/')
    const globals = wrapper.vm.$.appContext.config.globalProperties

    expect(globals.$router).toBe(router)
    expect(globals.$pinia).toBe(pinia)
  })

  it('offers a skip link that targets the main landmark', async () => {
    const { wrapper } = await mountApp('/')
    const skipLink = wrapper.find('a.skip-link')
    const main = wrapper.find('main')

    expect(skipLink.attributes('href')).toBe('#main')
    expect(main.attributes('id')).toBe('main')
    // The skip link has to be the first thing a keyboard user reaches.
    expect(document.body.querySelector('a, button, input, select, textarea')).toBe(skipLink.element)
  })

  it('has exactly one banner, one main landmark and one footer', async () => {
    const { wrapper } = await mountApp('/')

    expect(wrapper.findAll('.site > header')).toHaveLength(1)
    expect(wrapper.findAll('main')).toHaveLength(1)
    expect(wrapper.findAll('.site > footer')).toHaveLength(1)
  })

  it('shows the product name as a link to the home page', async () => {
    const { wrapper } = await mountApp('/no-such-page')
    const brand = wrapper.find('header a.brand')

    // The logo mark is a picture of the letters; the name is read out once.
    expect(accessibleText(brand.element)).toBe(site.name)
    expect(brand.attributes('href')).toBe('/')
  })

  it('links to the styleguide from the footer', async () => {
    const { wrapper } = await mountApp('/')
    const link = wrapper.find('footer nav a')

    expect(wrapper.find('footer nav').attributes('aria-label')).toBe('Footer')
    expect(link.text()).toBe('Styleguide')
    expect(link.attributes('href')).toBe('/styleguide')
  })

  it.each(['/', '/styleguide', '/no-such-page'])('has no link to a missing page on %s', async (path) => {
    const { wrapper, router } = await mountApp(path)

    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('renders the home page at /', async () => {
    const { wrapper } = await mountApp('/')

    expect(wrapper.find('main h1').text()).toBe(site.name)
  })

  it('renders the not-found page at an unknown path', async () => {
    const { wrapper } = await mountApp('/no-such-page')

    expect(wrapper.find('main h1').text()).toBe('Page not found')
    expect(wrapper.find('main').text()).toContain('/no-such-page')
  })

  it('returns home from the not-found page through its link', async () => {
    const { wrapper, router } = await mountApp('/no-such-page')

    await wrapper.find('main a').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('home')
    expect(wrapper.find('main h1').text()).toBe(site.name)
  })

  it('reaches the styleguide from the home page', async () => {
    const { wrapper, router } = await mountApp('/')

    await wrapper.find('main a[href="/styleguide"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('styleguide')
    expect(wrapper.find('main h1').text()).toBe('Styleguide')
    expect(document.activeElement).toBe(wrapper.find('main').element)
  })
})

describe('focus management', () => {
  it('leaves focus alone on the first page load', async () => {
    const { wrapper } = await mountApp('/')

    expect(document.activeElement).not.toBe(wrapper.find('main').element)
  })

  it('moves focus to the main landmark after an in-app navigation', async () => {
    const { wrapper, router } = await mountApp('/')

    await router.push('/no-such-page')
    await flushPromises()

    expect(document.activeElement).toBe(wrapper.find('main').element)
  })

  it('does not move focus when only the hash changes', async () => {
    const { wrapper, router } = await mountApp('/')
    const brand = wrapper.find('header a.brand').element
    brand.focus()

    await router.push('/#main')
    await flushPromises()

    expect(document.activeElement).toBe(brand)
  })
})
