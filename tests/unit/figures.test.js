import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import FigureExperiment from '@/components/figures/FigureExperiment.vue'
import FigureLearn from '@/components/figures/FigureLearn.vue'
import FigureLockers from '@/components/figures/FigureLockers.vue'
import FigureUnderstand from '@/components/figures/FigureUnderstand.vue'

enableAutoUnmount(afterEach)

const figures = { FigureLockers, FigureLearn, FigureExperiment, FigureUnderstand }

// The text drawn inside a picture, as a list of its separate pieces.
const drawnText = (wrapper) => wrapper.findAll('text').map((text) => text.text())

describe.each(Object.entries(figures))('%s', (name, component) => {
  it('is announced as one image with a full description', () => {
    const wrapper = mount(component)

    expect(wrapper.element.tagName.toLowerCase()).toBe('svg')
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label').length).toBeGreaterThan(80)
    expect(wrapper.attributes('aria-label')).toMatch(/[.!?]$/)
  })

  it('scales with its container', () => {
    const wrapper = mount(component)

    expect(wrapper.classes()).toContain('figure')
    expect(wrapper.attributes('viewBox')).toMatch(/^0 0 \d+ \d+$/)
    expect(wrapper.attributes('width')).toBeUndefined()
  })

  it('puts into words every piece of text it draws', () => {
    // Someone who cannot see the picture must not miss anything written in it.
    const wrapper = mount(component)
    const description = wrapper.attributes('aria-label').toLowerCase()
    const words = drawnText(wrapper)
      .join(' ')
      .toLowerCase()
      .match(/[a-z]{4,}|\d+/g)

    for (const word of new Set(words)) expect(description, word).toContain(word)
  })
})

describe('FigureLockers', () => {
  it('draws five lockers numbered from 0, with one marked as the current one', () => {
    const wrapper = mount(FigureLockers)
    const lockers = wrapper.findAll('g.locker')

    expect(lockers).toHaveLength(5)
    expect(lockers.map((locker) => locker.findAll('text')[1].text())).toEqual(['0', '1', '2', '3', '4'])
    expect(wrapper.findAll('rect.fig-active')).toHaveLength(1)
  })

  it('describes the same locker that it marks', () => {
    const wrapper = mount(FigureLockers)
    const marked = wrapper.findAll('g.locker').find((locker) => locker.find('rect.fig-active').exists())
    const [value, index] = marked.findAll('text').map((text) => text.text())

    expect(wrapper.attributes('aria-label')).toContain(`locker number ${index}, which holds ${value}`)
  })
})

describe('FigureExperiment', () => {
  it('shows finished items, then the current one, then the ones still to come', () => {
    const wrapper = mount(FigureExperiment)
    const states = wrapper
      .findAll('g rect')
      .map((cell) => cell.classes().find((name) => name.startsWith('fig-')))

    expect(states).toEqual(['fig-done', 'fig-done', 'fig-active', 'fig-sheet', 'fig-sheet'])
  })
})

describe('FigureUnderstand', () => {
  it('ticks exactly one answer, the correct one', () => {
    const wrapper = mount(FigureUnderstand)

    expect(wrapper.findAll('rect.fig-done')).toHaveLength(1)
    expect(wrapper.findAll('g path')).toHaveLength(1)
    expect(wrapper.find('g:has(rect.fig-done) text').text()).toBe('the one you put on last')
  })
})
