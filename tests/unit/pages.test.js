import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { site } from '@/config/site'
import HomePage from '@/pages/HomePage.vue'
import NotFoundPage from '@/pages/NotFoundPage.vue'
import { brokenLinks, routerAt } from './helpers'

enableAutoUnmount(afterEach)

describe('HomePage', () => {
  it('has exactly one top-level heading, the product name', async () => {
    const wrapper = mount(HomePage, { global: { plugins: [await routerAt('/')] } })

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe(site.name)
  })

  it('says plainly that lessons are not built yet', async () => {
    const wrapper = mount(HomePage, { global: { plugins: [await routerAt('/')] } })

    expect(wrapper.text()).toContain('no lessons')
  })

  it('links only to pages that exist, and has no buttons that do nothing', async () => {
    const router = await routerAt('/')
    const wrapper = mount(HomePage, { global: { plugins: [router] } })
    const links = wrapper.findAll('a')

    expect(links.map((link) => link.attributes('href'))).toEqual(['/styleguide'])
    expect(brokenLinks(wrapper, router)).toEqual([])
    expect(wrapper.findAll('button')).toHaveLength(0)
  })
})

describe('NotFoundPage', () => {
  it('has exactly one top-level heading', async () => {
    const wrapper = mount(NotFoundPage, { global: { plugins: [await routerAt('/missing')] } })

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe('Page not found')
  })

  it('names the path that was not found', async () => {
    const wrapper = mount(NotFoundPage, { global: { plugins: [await routerAt('/missing/page')] } })

    expect(wrapper.find('code').text()).toBe('/missing/page')
  })

  it('shows a path containing markup as text, never as HTML', async () => {
    const wrapper = mount(NotFoundPage, {
      global: { plugins: [await routerAt('/<img src=x onerror=alert(1)>')] },
    })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('code').text()).toContain('img')
  })

  it('links back to the home page', async () => {
    const wrapper = mount(NotFoundPage, { global: { plugins: [await routerAt('/missing')] } })
    const link = wrapper.find('a')

    expect(link.attributes('href')).toBe('/')
    expect(link.text()).toBe('Go to the home page')
  })
})
