// The pieces every lesson's cost sections are built from, the memory meter,
// and the choice kind of visualizer input.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it } from 'vitest'
import ComplexityBadge from '@/components/lesson/ComplexityBadge.vue'
import ComplexityTable from '@/components/lesson/ComplexityTable.vue'
import LessonLearn from '@/components/lesson/LessonLearn.vue'
import { GROWTH_RATES } from '@/utils/growth'
import reverseMemory from '@/visualizers/definitions/reverse-memory'
import InputEditor from '@/visualizers/InputEditor.vue'
import { formatField, inputProblem, parseField, parseInput } from '@/visualizers/inputs'
import { memoryOverTime } from '@/visualizers/memory'
import VisualizerShell from '@/visualizers/VisualizerShell.vue'
import MemoryView from '@/visualizers/views/MemoryView.vue'
import { fixtureLesson } from './fixtures/lesson'
import { routerAt } from './helpers'

enableAutoUnmount(afterEach)
const clean = (text) => text.replace(/\s+/g, ' ').trim()

describe('ComplexityBadge', () => {
  it.each(GROWTH_RATES.map((rate) => [rate.id, rate]))('names "%s": its everyday name and how it is written', (id, rate) => {
    const wrapper = mount(ComplexityBadge, { props: { growth: id } })

    expect(wrapper.find('.growth-name').text()).toBe(rate.name)
    expect(wrapper.find('.growth-notation').text()).toBe(rate.notation)
    expect(wrapper.attributes('data-growth')).toBe(id)
  })

  it('reads as a phrase, with its place on the ladder said in words', () => {
    const wrapper = mount(ComplexityBadge, { props: { growth: 'linear' } })

    expect(clean(wrapper.text())).toBe('Linear O(n), growth rate 3 of 7, where 1 is the slowest growth')
  })

  it('fills one more pip of its meter for each step up the ladder, so it does not rely on colour', () => {
    const filled = GROWTH_RATES.map((rate) => mount(ComplexityBadge, { props: { growth: rate.id } }).findAll('.growth-pip.is-on').length)

    expect(filled).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('always shows seven pips, and hides the meter from screen readers, who get the words', () => {
    const wrapper = mount(ComplexityBadge, { props: { growth: 'constant' } })

    expect(wrapper.findAll('.growth-pip')).toHaveLength(7)
    expect(wrapper.find('.growth-meter').attributes('aria-hidden')).toBe('true')
  })

  it('colours the filled pips from the growth ramp', () => {
    const wrapper = mount(ComplexityBadge, { props: { growth: 'quadratic' } })

    expect(wrapper.find('.growth-pip.is-on').attributes('style')).toBe('background: var(--growth-quadratic);')
    expect(wrapper.findAll('.growth-pip:not(.is-on)').every((pip) => pip.attributes('style') === undefined)).toBe(true)
  })

  it('draws nothing for a growth rate that does not exist', () => {
    expect(mount(ComplexityBadge, { props: { growth: 'cubic' } }).find('.growth').exists()).toBe(false)
  })
})

describe('ComplexityTable', () => {
  const time = {
    summary: 'About n steps.',
    best: 'The number is first: **one** step.',
    average: 'About half of the list.',
    worst: 'Every item is looked at.',
  }
  const withGrowth = { ...time, growth: { best: 'constant', average: 'linear', worst: 'linear' } }

  it('is a table of the three cases, each named in its row heading', () => {
    const wrapper = mount(ComplexityTable, { props: { time } })
    const rows = wrapper.findAll('tbody tr')

    expect(wrapper.find('caption').text()).toBe('The work in the best, the typical and the worst case')
    expect(rows.map((row) => row.find('th').attributes('scope'))).toEqual(['row', 'row', 'row'])
    expect(rows.map((row) => row.find('.case-name').text())).toEqual(['Best case', 'Typical case', 'Worst case'])
    expect(rows.map((row) => row.find('td').text())).toEqual(['The number is first: one step.', 'About half of the list.', 'Every item is looked at.'])
  })

  it('shows the markings of lesson text', () => {
    expect(mount(ComplexityTable, { props: { time } }).find('td strong').text()).toBe('one')
  })

  it('names no growth rate for a lesson that gives none', () => {
    const wrapper = mount(ComplexityTable, { props: { time } })

    expect(wrapper.find('.growth').exists()).toBe(false)
    expect(wrapper.find('table').classes()).not.toContain('has-growth')
  })

  it('names the growth rate of each case when the lesson gives them', () => {
    const wrapper = mount(ComplexityTable, { props: { time: withGrowth } })

    expect(wrapper.findAll('tbody tr').map((row) => [row.find('.case-name').text(), row.find('.growth-name').text(), row.find('.growth-notation').text()])).toEqual([
      ['Best case', 'Constant', 'O(1)'],
      ['Typical case', 'Linear', 'O(n)'],
      ['Worst case', 'Linear', 'O(n)'],
    ])
  })

  it('can be scrolled sideways with the keyboard on a narrow screen', () => {
    const region = mount(ComplexityTable, { props: { time } }).find('.scroll-x')

    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('role')).toBe('region')
    expect(region.attributes('aria-label')).toBe('Best, typical and worst case')
  })
})

describe('LessonLearn: the cost sections', () => {
  async function mountLearn(lesson) {
    const router = await routerAt('/')
    return mount(LessonLearn, { props: { lesson }, global: { plugins: [router, createPinia()] } })
  }
  const grown = {
    ...fixtureLesson,
    complexity: {
      time: { ...fixtureLesson.complexity.time, growth: { best: 'constant', average: 'linear', worst: 'quadratic' } },
      space: { ...fixtureLesson.complexity.space, growth: 'logarithmic' },
    },
  }

  it('shows the three cases without growth rates for a lesson that names none', async () => {
    const wrapper = await mountLearn(fixtureLesson)

    expect(wrapper.findAll('#time tbody tr')).toHaveLength(3)
    expect(wrapper.find('#time .growth').exists()).toBe(false)
    expect(wrapper.find('#space .growth').exists()).toBe(false)
  })

  it('names the growth rate of each case, and of the memory, for a lesson that gives them', async () => {
    const wrapper = await mountLearn(grown)

    expect(wrapper.findAll('#time .growth').map((badge) => badge.attributes('data-growth'))).toEqual(['constant', 'linear', 'quadratic'])
    expect(wrapper.findAll('#space .growth').map((badge) => badge.attributes('data-growth'))).toEqual(['logarithmic'])
  })
})

describe('MemoryView', () => {
  const trace = reverseMemory.trace({ numbers: [1, 2, 3, 4, 5, 6], method: 'in-place' })
  const mountView = (index) => mount(MemoryView, { props: { steps: trace.steps, index, memory: trace.memory }, attachTo: document.body })
  // Each meter is a name and a reading. The row of little cells is decoration: the reading says it in words.
  const meters = (wrapper) =>
    wrapper.findAll('.memory-meter').map((meter) => {
      const reading = meter.findAll('dd > span:not([aria-hidden])').map((part) => clean(part.text()))
      return `${clean(meter.find('dt').text())}: ${reading.join(' ')}`
    })

  it('shows the extra cells in use at this step, and the most so far', () => {
    // Step 5 keeps a value safe in `held`: left, right and held are three cells.
    const index = trace.steps.findIndex((step) => step.operation === 'hold')
    const wrapper = mountView(index)

    expect(meters(wrapper)[0]).toBe('Swap the items where they are (this run, now): 3 cells. Most so far: 3.')
    expect(wrapper.findAll('.memory-cell.is-own')).toHaveLength(3)
  })

  it('shows nothing in use before the first variable exists, in words as well as in cells', () => {
    const wrapper = mountView(0)

    expect(meters(wrapper)[0]).toBe('Swap the items where they are (this run, now): 0 cells. Most so far: 0.')
    expect(wrapper.findAll('.memory-cell.is-own')).toHaveLength(0)
    expect(wrapper.find('.memory-none').text()).toBe('none')
    expect(wrapper.find('.memory-cells').attributes('aria-hidden')).toBe('true')
  })

  it('remembers the most ever used, after the count has gone back down', () => {
    const wrapper = mountView(trace.steps.length - 1)

    expect(meters(wrapper)[0]).toContain('2 cells. Most so far: 3.')
  })

  it('shows the other way of doing the job beside it, at the same step', () => {
    const index = 9
    const other = trace.memory.other.cells
    const wrapper = mountView(index)

    expect(meters(wrapper)[1]).toBe(`Build a second list (the other way, at the same step): ${other[index]} cells. Most in its whole run: 7.`)
    expect(wrapper.findAll('.memory-cell.is-other')).toHaveLength(other[index])
  })

  it('holds the other way at its last value once it has finished', () => {
    const other = trace.memory.other.cells
    expect(other.length).toBeLessThan(trace.steps.length)

    const wrapper = mountView(trace.steps.length - 1)

    expect(meters(wrapper)[1]).toContain(`${other.at(-1)} cells.`)
  })

  it('charts both ways over the whole run, in words as well', () => {
    const wrapper = mountView(4)
    const chart = wrapper.find('svg[role="img"]')

    expect(wrapper.findAll('.chart-line')).toHaveLength(2)
    expect(chart.attributes('aria-label')).toBe(
      'Extra memory cells in use at each step. Swap the items where they are: 3 cells at most, over 20 steps. Build a second list: 7 cells at most, over 16 steps.',
    )
    expect(wrapper.findAll('.chart-legend-item').map((item) => item.text())).toEqual(['Swap the items where they are', 'Build a second list', 'The step being shown'])
  })

  it('has every number of the chart in a table, with the step being shown marked', () => {
    const wrapper = mountView(4)
    const rows = wrapper.findAll('.memory-table tbody tr')
    const own = memoryOverTime(trace)

    expect(wrapper.findAll('.memory-table thead th').map((cell) => cell.text())).toEqual(['Step', 'Swap the items where they are', 'Build a second list'])
    expect(rows).toHaveLength(20)
    expect(rows.map((row) => row.findAll('td')[0].text())).toEqual(own.map(String))
    expect(rows[19].findAll('td')[1].text()).toBe('finished')
    expect(rows.filter((row) => row.classes().includes('is-now')).map((row) => row.find('th').text())).toEqual(['5'])
  })

  it('moves its marker with the step', async () => {
    const wrapper = mountView(2)
    const before = wrapper.find('.chart-marker-line').attributes('x1')

    await wrapper.setProps({ index: 10 })

    expect(Number(wrapper.find('.chart-marker-line').attributes('x1'))).toBeGreaterThan(Number(before))
  })
})

describe('VisualizerShell with the memory meter', () => {
  const mountShell = (input) => {
    const trace = reverseMemory.trace(input)
    return mount(VisualizerShell, { props: { title: reverseMemory.title, trace, views: reverseMemory.views, complexity: reverseMemory.complexity }, attachTo: document.body })
  }

  it('draws the list, the variables and the meter, in that order', () => {
    const wrapper = mountShell({ numbers: [1, 2, 3, 4], method: 'in-place' })

    expect(wrapper.findAll('.viz-stage > *').map((element) => element.classes()[0]).slice(0, 3)).toEqual(['array', 'variables', 'memory'])
  })

  it('keeps the meter in step with the run', async () => {
    const wrapper = mountShell({ numbers: [1, 2, 3, 4], method: 'copy' })
    const count = () => wrapper.find('.memory-count').text()

    expect(count()).toBe('0 cells.')
    await wrapper.find('.viz').trigger('keydown', { key: 'End' })
    // The second list holds all four items. The counter is no longer needed.
    expect(count()).toBe('4 cells.')
  })

  it('says what was counted in its own words when a visualizer supplies them', () => {
    const trace = reverseMemory.trace({ numbers: [1, 2], method: 'copy' })
    const base = { title: 'A run', trace, views: ['variables'], complexity: reverseMemory.complexity }

    expect(mount(VisualizerShell, { props: base }).find('.viz-fact dd').text()).toBe(`${trace.steps.length} steps from start to finish.`)
    expect(mount(VisualizerShell, { props: { ...base, counted: 'The code counted 2 steps.' } }).find('.viz-fact dd').text()).toBe('The code counted 2 steps.')
  })
})

describe('a choice between ways of doing a job, as a visualizer input', () => {
  const field = reverseMemory.inputs.find((candidate) => candidate.kind === 'choice')

  it('accepts one of its options and gives back its value', () => {
    expect(parseField(field, 'copy')).toEqual({ value: 'copy' })
    expect(formatField(field, 'in-place')).toBe('in-place')
  })

  it('rejects anything else, and lists what can be chosen', () => {
    expect(parseField(field, 'sideways')).toEqual({ error: 'Choose one of: Swap the items where they are, Build a second list.' })
    expect(parseField(field, '')).toHaveProperty('error')
  })

  it('is checked with the other fields of an input', () => {
    expect(parseInput(reverseMemory.inputs, { numbers: '1, 2', method: 'copy' })).toEqual({ valid: true, values: { numbers: [1, 2], method: 'copy' }, errors: {}, fixes: {} })
    expect(inputProblem(reverseMemory.inputs, { numbers: [1, 2], method: 'sideways' })).toContain('"method"')
    expect(inputProblem(reverseMemory.inputs, { numbers: [1, 2] })).toBe('"method" is missing')
  })

  it('is offered as a labelled menu in the input editor, and runs when changed', async () => {
    const wrapper = mount(InputEditor, {
      props: { fields: reverseMemory.inputs, presets: reverseMemory.presets, random: reverseMemory.random, modelValue: { numbers: [1, 2, 3], method: 'in-place' } },
      attachTo: document.body,
    })
    const menu = wrapper.find('select')

    expect(wrapper.find(`label[for="${menu.attributes('id')}"]`).text()).toBe('How to do it')
    expect(menu.findAll('option').map((option) => option.text())).toEqual(['Swap the items where they are', 'Build a second list'])
    expect(menu.element.value).toBe('in-place')

    await menu.setValue('copy')

    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([{ numbers: [1, 2, 3], method: 'copy' }])
  })

  it('is set by a ready-made input', async () => {
    const wrapper = mount(InputEditor, {
      props: { fields: reverseMemory.inputs, presets: reverseMemory.presets, random: null, modelValue: reverseMemory.presets[0].input },
      attachTo: document.body,
    })

    await wrapper.findAll('.editor-ready button')[1].trigger('click')

    expect(wrapper.find('select').element.value).toBe('copy')
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([reverseMemory.presets[1].input])
  })
})
