import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import BrandMark from '@/components/brand/BrandMark.vue'
import BrandWordmark from '@/components/brand/BrandWordmark.vue'
import { site } from '@/config/site'
import { accessibleText } from './helpers'

enableAutoUnmount(afterEach)

describe('BrandMark', () => {
  it('spells DSA, one letter per cell', () => {
    const wrapper = mount(BrandMark)

    expect(wrapper.findAll('.mark-cell')).toHaveLength(3)
    expect(wrapper.findAll('.mark-letter').map((letter) => letter.text())).toEqual(['D', 'S', 'A'])
  })

  it('shows no indexes unless asked', () => {
    const wrapper = mount(BrandMark)

    expect(wrapper.findAll('.mark-index')).toHaveLength(0)
    expect(wrapper.attributes('viewBox')).toBe('0 0 104 42')
  })

  it('numbers the cells from 0, the way arrays are numbered', () => {
    const wrapper = mount(BrandMark, { props: { indexes: true } })

    expect(wrapper.findAll('.mark-index').map((index) => index.text())).toEqual(['0', '1', '2'])
    // The drawing grows taller to make room for the row of indexes.
    expect(wrapper.attributes('viewBox')).toBe('0 0 104 56')
  })

  it('is hidden from screen readers when it has no label', () => {
    const wrapper = mount(BrandMark)

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('role')).toBeUndefined()
  })

  it('is announced as an image when it has a label', () => {
    const wrapper = mount(BrandMark, { props: { label: 'DSA Playground' } })

    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('DSA Playground')
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
  })

  it.each(['sm', 'md', 'lg'])('renders the %s size', (size) => {
    expect(mount(BrandMark, { props: { size } }).classes()).toContain(`mark-${size}`)
  })

  it('has a version for dark surfaces', () => {
    expect(mount(BrandMark).classes()).toContain('mark-light')
    expect(mount(BrandMark, { props: { tone: 'dark' } }).classes()).toContain('mark-dark')
  })
})

describe('BrandWordmark', () => {
  it('reads as the product name, once', () => {
    const wrapper = mount(BrandWordmark)

    expect(accessibleText(wrapper.element)).toBe(site.name)
  })

  it('shows the mark followed by the word Playground', () => {
    const wrapper = mount(BrandWordmark)

    expect(wrapper.find('svg.mark').exists()).toBe(true)
    expect(wrapper.find('.wordmark-word').text()).toBe('Playground')
  })

  it('passes its size, tone and indexes on to the mark', () => {
    const wrapper = mount(BrandWordmark, { props: { size: 'lg', tone: 'dark', indexes: true } })
    const mark = wrapper.find('svg.mark')

    expect(wrapper.classes()).toEqual(expect.arrayContaining(['wordmark-lg', 'wordmark-dark']))
    expect(mark.classes()).toEqual(expect.arrayContaining(['mark-lg', 'mark-dark']))
    expect(mark.findAll('.mark-index')).toHaveLength(3)
  })
})
