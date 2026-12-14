// The pictures and controls of step 9: the bars view, ruled-out cells in the
// array view, the offer to put a list in order, making an array of a chosen
// arrangement, the comparison of two sorts, and tables that link to lessons.
import { enableAutoUnmount, flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import ProseBlocks from '@/components/lesson/ProseBlocks.vue'
import { validateCurriculum, validateLesson } from '@/content/validate'
import binarySearch from '@/visualizers/definitions/binary-search'
import bubbleSort from '@/visualizers/definitions/bubble-sort'
import SortCompare from '@/visualizers/explorers/SortCompare.vue'
import { COMPARE_DEFAULTS, compareRun } from '@/visualizers/explorers/compareModel'
import InputEditor from '@/visualizers/InputEditor.vue'
import { sortTrace } from '@/visualizers/sorts'
import VisualizerShell from '@/visualizers/VisualizerShell.vue'
import ArrayView from '@/visualizers/views/ArrayView.vue'
import BarsView from '@/visualizers/views/BarsView.vue'
import { fixtureLesson } from './fixtures/lesson'

enableAutoUnmount(afterEach)
const clean = (text) => text.replace(/\s+/g, ' ').trim()

describe('BarsView', () => {
  const first = sortTrace('bubble', [5, 1, 5, 2]).steps

  it('draws one bar per item, as tall as its value, with the value and its tag above', () => {
    const wrapper = mount(BarsView, { props: { bars: first[0].bars, counts: first[0].counts } })
    const bars = wrapper.findAll('.bar')

    expect(bars.map((bar) => clean(bar.find('.bar-value').text()))).toEqual(['5a', '1', '5b', '2'])
    expect(bars.map((bar) => bar.find('.bar-body').attributes('style'))).toEqual(['block-size: 100%;', 'block-size: 20%;', 'block-size: 100%;', 'block-size: 40%;'])
    expect(bars.map((bar) => bar.find('.bar-index').text())).toEqual(['0', '1', '2', '3'])
  })

  it('marks the pair being compared, and then the swap, and puts both into words', () => {
    const compare = first.find((step) => step.operation === 'compare')
    const swap = first.find((step) => step.operation === 'swap')

    const compared = mount(BarsView, { props: { bars: compare.bars, counts: compare.counts } })
    expect(compared.findAll('.bar.is-compared').map((bar) => bar.attributes('data-bar'))).toEqual(['0', '1'])
    expect(compared.find('.bars-picture').attributes('aria-label')).toContain('5 (copy a) at position 0 (compared, i points here)')

    const swapped = mount(BarsView, { props: { bars: swap.bars, counts: swap.counts } })
    expect(swapped.findAll('.bar.is-moved').map((bar) => clean(bar.find('.bar-value').text()))).toEqual(['1', '5a'])
    expect(swapped.find('.bars-picture').attributes('aria-label')).toContain('So far: 1 comparison, 1 swap and 0 writes.')
  })

  it('keeps a running tally of comparisons, swaps and writes', () => {
    const last = first.at(-1)
    const wrapper = mount(BarsView, { props: { bars: last.bars, counts: last.counts } })

    expect(wrapper.findAll('.bars-count').map((entry) => clean(entry.text()))).toEqual([
      `Comparisons ${last.counts.comparisons}`,
      `Swaps ${last.counts.swaps}`,
      `Writes ${last.counts.writes}`,
    ])
    expect(wrapper.findAll('.bar.is-done')).toHaveLength(4)
    expect(wrapper.findAll('.bar-mark').every((mark) => mark.text() === '✓')).toBe(true)
  })

  it('explains in a key only the states this step uses', () => {
    const compare = first.find((step) => step.operation === 'compare')
    const wrapper = mount(BarsView, { props: { bars: compare.bars } })

    expect(wrapper.findAll('.bars-key-item').map((item) => clean(item.text()))).toEqual(['compared'])
    expect(wrapper.find('.bars-key').attributes('aria-hidden')).toBe('true')
  })

  it('draws a helper row under the part being merged, lined up with its positions', () => {
    const step = sortTrace('merge', [4, 3, 2, 1]).steps.find((candidate) => candidate.operation === 'compare and take' && candidate.bars.range[0] === 2)
    const wrapper = mount(BarsView, { props: { bars: step.bars } })

    expect(wrapper.find('.helper').attributes('style')).toContain('--offset: 2')
    expect(wrapper.findAll('.helper-cell').map((cell) => cell.find('.helper-box').text())).toEqual(['1', ''])
    expect(wrapper.findAll('.bar.is-muted').map((bar) => bar.attributes('data-bar'))).toEqual(['0', '1'])
    expect(wrapper.find('.bars-picture').attributes('aria-label')).toContain('The array merged, under positions 2 to 3: 1 (just put there), empty.')
  })

  it('shows the pivot, the boundary, and a card held to one side', () => {
    const pivot = sortTrace('quick', [7, 2, 9, 4, 5]).steps.find((step) => step.operation === 'compare' && step.bars.boundary === 1)
    const quick = mount(BarsView, { props: { bars: pivot.bars } })
    expect(quick.find('.bar.is-pivot .bar-value').text()).toBe('5')
    expect(quick.find('.bar.has-boundary').attributes('data-bar')).toBe('1')
    expect(quick.find('.bars-picture').attributes('aria-label')).toContain('A dividing line stands just before position 1.')

    const hold = sortTrace('insertion', [7, 2]).steps.find((step) => step.operation === 'shift')
    const insertion = mount(BarsView, { props: { bars: hold.bars } })
    expect(clean(insertion.find('.bars-held').text())).toBe('card 2')
    expect(insertion.find('.bars-picture').attributes('aria-label')).toContain('Held to one side, as card: 2.')
  })

  it('says an empty array has nothing to put in order', () => {
    const wrapper = mount(BarsView, { props: { bars: sortTrace('bubble', []).steps[0].bars } })

    expect(wrapper.find('.bars-empty').text()).toBe('empty: nothing to put in order')
    expect(wrapper.find('.bars-picture').attributes('aria-label')).toBe('The array items is empty.')
  })

  it('scrolls a long row inside a region the keyboard can reach', () => {
    const wrapper = mount(BarsView, { props: { bars: first[0].bars } })
    const region = wrapper.find('.bars-scroll')

    expect(region.attributes('role')).toBe('region')
    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('aria-label')).toBe('The array items, drawn as bars')
  })
})

describe('VisualizerShell with bars', () => {
  it('draws the bars view and reports the counts the trace carries', () => {
    const trace = sortTrace('selection', [5, 8, 5, 2])
    const wrapper = mount(VisualizerShell, {
      props: { title: 'Selection sort', trace, views: ['bars', 'variables'], complexity: bubbleSort.complexity },
    })

    expect(wrapper.find('.bars').exists()).toBe(true)
    expect(clean(wrapper.find('.viz-fact dd').text())).toBe(trace.counted)
  })
})

describe('ArrayView: ruled out', () => {
  it('crosses out the positions a search has ruled out, and says so', () => {
    const step = binarySearch.trace({ numbers: [3, 8, 12, 19, 27, 33, 41, 56], target: 33 }).steps.find((candidate) => candidate.operation === 'go right')
    const wrapper = mount(ArrayView, { props: { array: step.array } })

    expect(wrapper.findAll('.cell.is-discarded').map((cell) => cell.attributes('data-place'))).toEqual(['0', '1', '2', '3'])
    expect(wrapper.find('.array-picture').attributes('aria-label')).toContain('position 0 holds 3 (ruled out)')
  })
})

describe('InputEditor', () => {
  const host = (definition, input) =>
    mount(InputEditor, {
      props: {
        fields: definition.inputs,
        presets: definition.presets,
        random: definition.random,
        arrange: definition.arrange ?? null,
        modelValue: input,
        'onUpdate:modelValue': () => {},
      },
    })

  it('explains a list that is not in order, and puts it in order only when asked', async () => {
    const wrapper = host(binarySearch, { numbers: [3, 8, 12], target: 8 })
    await wrapper.findAll('input')[0].setValue('4, 9, 2')

    expect(wrapper.text()).toContain('Binary search only works on a sorted array.')
    expect(wrapper.findAll('input')[0].element.value).toBe('4, 9, 2')
    const fix = wrapper.find('.editor-fix')
    expect(fix.text()).toBe('Put them in order')

    await fix.trigger('click')
    expect(wrapper.findAll('input')[0].element.value).toBe('2, 4, 9')
    expect(wrapper.find('.editor-fix').exists()).toBe(false)
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([{ numbers: [2, 4, 9], target: 8 }])
  })

  it('makes an array of the size and arrangement chosen', async () => {
    const wrapper = host(bubbleSort, { numbers: [5, 1, 4, 2, 8] })
    const [size, arrangement] = wrapper.findAll('.editor-make select')

    expect(size.findAll('option').map((option) => option.text())).toEqual(['2', '3', '4', '5', '6', '7', '8'])
    await size.setValue('6')
    await arrangement.setValue('reversed')
    await wrapper.findAll('.editor-make button').at(-1).trigger('click')

    const [made] = wrapper.emitted('update:modelValue').at(-1)
    expect(made.numbers).toHaveLength(6)
    expect(made.numbers).toEqual([...made.numbers].sort((a, b) => b - a))
  })

  it('offers no way to make an array for a visualizer that does not ask for one', () => {
    expect(host(binarySearch, { numbers: [3, 8], target: 8 }).find('.editor-make').exists()).toBe(false)
  })
})

describe('SortCompare', () => {
  const mountCompare = (settings = {}, editable = true) =>
    mount(SortCompare, { props: { title: 'Two sorts, one array', settings: { ...COMPARE_DEFAULTS, ...settings }, editable } })

  it('runs both sorts on the same array, side by side, under one set of controls', () => {
    const wrapper = mountCompare()

    expect(wrapper.findAll('.compare-side-title').map((title) => title.text())).toEqual(['Insertion sort', 'Merge sort'])
    expect(wrapper.findAll('.compare-side .bars')).toHaveLength(2)
    expect(wrapper.findAll('[aria-label="Playback"] button')).toHaveLength(4)
    expect(wrapper.find('.explorer-note').text()).toContain('These are counts of operations, not times.')
  })

  it('moves both forward together, one operation at a time', async () => {
    const wrapper = mountCompare()
    const forward = wrapper.findAll('[aria-label="Playback"] button')[3]
    for (let tick = 0; tick < 5; tick += 1) await forward.trigger('click')

    expect(wrapper.find('.compare-tick').text()).toMatch(/^Tick 5 of /)
    for (const work of wrapper.findAll('.compare-work')) expect(Number(work.text().match(/^(\d+)/)[1])).toBeLessThanOrEqual(5)
  })

  it('shows which finished first at the end, and marks the first as finished while the other goes on', async () => {
    const wrapper = mountCompare()
    const run = compareRun('insertion', 'merge', COMPARE_DEFAULTS.start)
    const shorter = Math.min(run.left.work, run.right.work)

    await wrapper.find('.compare').trigger('keydown', { key: 'End' })
    expect(wrapper.find('.compare-result').text()).toContain('finished first')
    expect(wrapper.emitted('finished')).toHaveLength(1)

    await wrapper.find('.compare').trigger('keydown', { key: 'Home' })
    for (let tick = 0; tick < shorter; tick += 1) await wrapper.find('.compare').trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.findAll('.compare-side').map((side) => side.find('.tag').exists())).toEqual([run.left.work === shorter, run.right.work === shorter])
  })

  it('never offers the same sort on both sides', () => {
    const wrapper = mountCompare()
    const [left, right] = wrapper.findAll('.compare-controls select')

    expect(left.findAll('option').map((option) => option.element.value)).not.toContain('merge')
    expect(right.findAll('option').map((option) => option.element.value)).not.toContain('insertion')
  })

  it('refuses an array typed with a value out of range, and uses one that is fine', async () => {
    const wrapper = mountCompare()
    const typed = wrapper.find('.compare-numbers input')

    await typed.setValue('3, 99')
    await wrapper.find('form.compare-row').trigger('submit')
    expect(wrapper.text()).toContain('Every number must be from 1 to 20.')

    await typed.setValue('3, 1, 2')
    await wrapper.find('form.compare-row').trigger('submit')
    expect(wrapper.find('.compare-array code').text()).toBe('[3, 1, 2]')
  })

  it('counts both on bigger arrays when asked, without drawing them', async () => {
    const wrapper = mountCompare()
    expect(wrapper.find('.compare-table').exists()).toBe(false)

    await wrapper.find('.compare-big button').trigger('click')
    const rows = wrapper.findAll('.compare-table tbody tr')
    expect(rows.map((row) => row.find('th').text())).toEqual(['16', '64', '256', '1,024'])
    expect(wrapper.find('.compare-table caption').text()).toContain('random')
  })

  it('has no controls for the sorts or the array in a demonstration', () => {
    expect(mountCompare({}, false).find('.compare-controls').exists()).toBe(false)
  })
})

describe('tables that link to lessons', () => {
  const table = {
    type: 'table',
    head: ['Sort', 'Stable'],
    rows: [
      ['Merge sort', 'yes'],
      ['Something else', 'no'],
    ],
    links: ['merge-sort', null],
    caption: 'Sorts',
  }

  it('makes the first cell of a linked row lead to its lesson', async () => {
    const wrapper = mount(ProseBlocks, { props: { blocks: [table] }, global: { stubs: { RouterLink: RouterLinkStub } } })
    await flushPromises()
    const links = wrapper.findAllComponents(RouterLinkStub)

    expect(links).toHaveLength(1)
    expect(links[0].text()).toBe('Merge sort')
    expect(links[0].props('to')).toEqual({ name: 'lesson', params: { lessonId: 'merge-sort' } })
  })

  it('are checked: one link for each row, each a lesson that exists', () => {
    const at = fixtureLesson.technical.length
    const lesson = (links) => ({ ...fixtureLesson, technical: [...fixtureLesson.technical, { ...table, links }] })

    expect(validateLesson(lesson(['merge-sort']))).toContain(`technical[${at}].links: must give one lesson id (or null) for each row`)
    expect(validateLesson(lesson(['Merge Sort', null]))).toContain(`technical[${at}].links[0]: is not a lesson id`)
    expect(validateLesson(lesson(['merge-sort', null]))).toEqual([])

    const modules = [{ id: fixtureLesson.module, title: 'Arrays', lessons: [{ id: fixtureLesson.id, title: fixtureLesson.title }] }]
    const found = validateCurriculum({ modules, lessons: [{ module: fixtureLesson.module, id: fixtureLesson.id, lesson: lesson(['nowhere', null]) }] })
    expect(found).toContain(`${fixtureLesson.id}: a table links to "nowhere", which is not a lesson`)
  })
})
