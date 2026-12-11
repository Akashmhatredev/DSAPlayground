import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { iconNames } from '@/components/ui/icons'
import StyleguidePage from '@/pages/StyleguidePage.vue'
import { contrastPairs } from '@/styles/contrast-pairs'
import css from '@/styles/tokens.css?raw'
import { parseTokens, tokenGroup } from '@/utils/tokens'
import { brokenLinks, routerAt } from './helpers'

enableAutoUnmount(afterEach)

const tokens = parseTokens(css)
const sectionIds = ['brand', 'colour', 'type', 'space', 'layout', 'components']
const componentNames = [
  'BaseButton',
  'BaseTag',
  'BaseCard',
  'BaseCallout',
  'CodeBlock',
  'BaseTabs',
  'ProgressBar',
  'BaseField',
  'EmptyState',
  'RevealBox',
  'BaseDialog',
  'BaseIcon',
  'AnnotationNote',
]

let wrapper
let router

beforeEach(async () => {
  router = await routerAt('/styleguide')
  wrapper = mount(StyleguidePage, { attachTo: document.body, global: { plugins: [router] } })
  await flushPromises()
})

const specimen = (title) =>
  wrapper.findAll('.specimen').find((candidate) => candidate.find('.specimen-title').text().includes(title))

describe('styleguide page', () => {
  it('has one top-level heading', () => {
    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe('Styleguide')
  })

  it('has the six sections, in order, each named by its heading', () => {
    const sections = wrapper.findAll('section.sg-section')

    expect(sections.map((section) => section.attributes('id'))).toEqual(sectionIds)
    for (const section of sections) {
      const heading = section.find('h2')
      expect(section.attributes('aria-labelledby')).toBe(heading.attributes('id'))
      expect(heading.text()).not.toBe('')
    }
  })

  it('lists every section in its contents, and every entry leads to a section', () => {
    const nav = wrapper.find('nav[aria-label="Styleguide sections"]')
    const targets = nav.findAll('a').map((link) => link.attributes('href'))

    expect(targets).toEqual(sectionIds.map((id) => `#${id}`))
    for (const target of targets) expect(wrapper.find(target).exists(), target).toBe(true)
  })

  it('never repeats an id', () => {
    const ids = wrapper.findAll('[id]').map((element) => element.attributes('id'))

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has no link to a missing page', () => {
    expect(brokenLinks(wrapper, router)).toEqual([])
  })

  it('points every in-page link at something that exists', () => {
    const anchors = wrapper
      .findAll('a[href^="#"]')
      .map((link) => link.attributes('href'))

    for (const anchor of anchors) expect(wrapper.find(anchor).exists(), anchor).toBe(true)
  })
})

describe('styleguide: tokens', () => {
  it('shows a swatch for every colour in the palette', () => {
    const shown = wrapper.findAll('#colour .swatch code').map((code) => code.text())

    expect(shown).toEqual(tokenGroup(tokens, '--color-').map((token) => token.name))
  })

  it('reports that every allowed colour pair passes, with one table row per pair', () => {
    expect(wrapper.find('.contrast-summary').text()).toBe(`All ${contrastPairs.length} allowed pairs pass.`)

    const rows = wrapper.findAll('#colour table tbody tr')
    expect(rows).toHaveLength(contrastPairs.length)
    for (const row of rows) expect(row.findAll('td').at(-1).text()).toMatch(/^Pass \(AA/)
  })

  it('makes the wide contrast table scrollable by keyboard', () => {
    const region = wrapper.find('#colour .scroll-x')

    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('role')).toBe('region')
    expect(region.attributes('aria-label')).toBe('Contrast table')
  })

  it('shows all six visualizer states', () => {
    const states = wrapper.findAll('#colour .viz-cell .label').map((label) => label.text())

    expect(states).toEqual(['idle', 'active', 'compare', 'done', 'found', 'discarded'])
  })

  it('names the four typefaces', () => {
    const names = wrapper.findAll('#type .family-name').map((name) => name.text())

    expect(names).toEqual([
      'Bricolage Grotesque',
      'Atkinson Hyperlegible Next',
      'Atkinson Hyperlegible Mono',
      'Shantell Sans',
    ])
  })

  it('shows every step of the type scale and the spacing scale', () => {
    const sizes = wrapper.findAll('#type .scale-row code').map((code) => code.text())
    const spaces = wrapper.findAll('#space .space-row code').map((code) => code.text())

    expect(sizes.toSorted()).toEqual(tokenGroup(tokens, '--font-size-').map((token) => token.name).toSorted())
    expect(spaces).toEqual(tokenGroup(tokens, '--space-').map((token) => token.name))
  })

  it('shows every shadow, tilt and duration token', () => {
    const shown = wrapper.findAll('#space .tile code').map((code) => code.text())

    for (const prefix of ['--shadow-', '--tilt-', '--duration-']) {
      for (const { name } of tokenGroup(tokens, prefix)) expect(shown, name).toContain(name)
    }
  })
})

describe('styleguide: components', () => {
  it('has a live example of every component', () => {
    const titles = wrapper.findAll('#components .specimen-title').map((title) => title.text())

    for (const name of componentNames) {
      expect(titles.some((title) => title.includes(name)), name).toBe(true)
    }
  })

  it('shows every icon with its name', () => {
    const names = specimen('BaseIcon')
      .findAll('.icon-cell .label')
      .map((label) => label.text())

    expect(names).toEqual([...iconNames])
  })

  it('has a working on/off button', async () => {
    const toggle = specimen('BaseButton').find('button[aria-pressed]')
    expect(toggle.attributes('aria-pressed')).toBe('false')

    await toggle.trigger('click')

    expect(toggle.attributes('aria-pressed')).toBe('true')
    expect(toggle.text()).toBe('Pinned')
  })

  it('has working tabs', async () => {
    const tabs = specimen('BaseTabs')

    await tabs.findAll('[role="tab"]')[1].trigger('click')

    const open = tabs.findAll('[role="tabpanel"]').filter((panel) => panel.attributes('hidden') === undefined)
    expect(open).toHaveLength(1)
    expect(open[0].text()).toContain('watch the real algorithm run')
  })

  it('drives the progress bars from the slider', async () => {
    const block = specimen('ProgressBar')
    const bars = () => block.findAll('[role="progressbar"]').map((bar) => bar.attributes('aria-valuetext'))
    expect(bars()).toEqual(['5 of 12', '42%', '42%'])

    await block.find('input[type="range"]').setValue('9')

    expect(bars()).toEqual(['9 of 12', '75%', '75%'])
  })

  it('validates the example field as the learner types', async () => {
    const block = specimen('ProgressBar')
    const input = block.find('input[type="text"]')
    expect(block.find('.field-error').exists()).toBe(false)

    await input.setValue('4, nine, 2')
    expect(block.find('.field-error').text()).toContain('whole numbers separated by commas')
    expect(input.attributes('aria-invalid')).toBe('true')

    await input.setValue('-3, 10 ,7')
    expect(block.find('.field-error').exists()).toBe(false)
  })

  it('opens and closes the example dialog', async () => {
    const block = specimen('BaseDialog')
    const dialog = block.find('dialog')
    expect(dialog.element.open).toBe(false)

    await block.find('button').trigger('click')
    await flushPromises()
    expect(dialog.element.open).toBe(true)

    await dialog.find('.dialog-actions button').trigger('click')
    await flushPromises()
    expect(dialog.element.open).toBe(false)
  })

  it('shows the example code with its marked lines', () => {
    const marked = specimen('CodeBlock')
      .findAll('.code-line.is-marked .code-number')
      .map((number) => number.text())

    expect(marked).toEqual(['6', '7', '8', '3'])
  })
})
