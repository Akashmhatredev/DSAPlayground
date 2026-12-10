import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { site } from '@/config/site'
import { mountApp } from './helpers'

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

  it('has exactly one main landmark and one banner', async () => {
    const { wrapper } = await mountApp('/')

    expect(wrapper.findAll('main')).toHaveLength(1)
    expect(wrapper.findAll('header')).toHaveLength(1)
  })

  it('shows the product name as a link to the home page', async () => {
    const { wrapper } = await mountApp('/no-such-page')
    const brand = wrapper.find('header a.brand')

    expect(brand.text()).toBe(site.name)
    expect(brand.attributes('href')).toBe('/')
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
