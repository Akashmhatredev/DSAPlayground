// The adjustable explorers: the growth chart, the step counter and the
// bounds explorer. Their numbers come from pure "model" functions, checked
// here first, and then the components are checked through their controls.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { COUNTING_IDS, countingProgram } from '@/visualizers/counting'
import BoundsExplorer from '@/visualizers/explorers/BoundsExplorer.vue'
import GrowthExplorer from '@/visualizers/explorers/GrowthExplorer.vue'
import StepCounter from '@/visualizers/explorers/StepCounter.vue'
import { BOUNDS_DEFAULTS, boundsProblem, boundsView, describeBounds, statement } from '@/visualizers/explorers/boundsModel'
import { COUNTER_DEFAULTS, countRun, counterProblem, describeCount, fitSize, offered } from '@/visualizers/explorers/counterModel'
import { GROWTH_DEFAULTS, SIZE_MAX, SIZE_MIN, describeGrowth, growthChart, growthProblem } from '@/visualizers/explorers/growthModel'
import LessonVisualizer from '@/visualizers/LessonVisualizer.vue'
import { isExplorer, loadVisualizer, visualizerIds } from '@/visualizers/registry'
import { BOUNDS, FUNCTIONS, byId } from '@/utils/bounds'
import { GROWTH_IDS } from '@/utils/growth'

enableAutoUnmount(afterEach)

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definitions = Object.fromEntries(Object.entries(files).map(([path, definition]) => [path.match(/([^/]+)\.js$/)[1], definition]))
const explorerIds = visualizerIds.filter((id) => isExplorer(definitions[id]))
const clean = (text) => text.replace(/\s+/g, ' ').trim()

// One way of breaking each explorer's settings, for the check that every explorer has.
const broken = {
  'array-lab': [{ start: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, { start: [-1] }, { start: [1.5] }, { start: 'four' }, { operations: [] }, { operations: ['sort'] }, { operations: ['get'], operation: 'insert' }, { colour: 'red' }],
  'linked-list-lab': [{ start: [1, 2, 3, 4, 5, 6, 7, 8, 9] }, { start: [100] }, { start: 'four' }, { operations: [] }, { operations: ['sort'] }, { operations: ['find'], operation: 'get' }, { colour: 'red' }],
  'stack-lab': [{ start: [-1] }, { start: [1.5] }, { operations: ['push', 'shift'] }, { operations: ['pop'], operation: 'push' }, { colour: 'red' }],
  'queue-lab': [{ start: Array(9).fill(1) }, { operations: [] }, { operations: ['enqueue'], operation: 'dequeue' }, { tail: 3 }],
  'hash-lab': [
    { start: ['Cat'] },
    { start: ['toolong'] },
    { start: Array(9).fill('a') },
    { method: 'buckets' },
    { hashing: 'random' },
    { size: 0 },
    { size: 12 },
    { method: 'probing', size: 2, start: ['a', 'b', 'c'] },
    { operations: ['get'], operation: 'set' },
    { load: 0.75 },
  ],
  'bst-lab': [{ start: Array(9).fill(1) }, { start: [100] }, { operations: [] }, { operations: ['rotate'] }, { operations: ['search'], operation: 'insert' }, { shape: 'round' }],
  'heap-lab': [{ start: [-1] }, { start: 'many' }, { operations: ['extract'], operation: 'peek' }, { operations: ['sort'] }, { kind: 'max' }],
  'graph-lab': [
    { start: [1, 2] },
    { start: { directed: true, nodes: ['A', 'B'], links: [['A', 'B']] } },
    { start: { directed: false, nodes: ['B', 'A'], links: [['A', 'B']] } },
    { start: { directed: false, nodes: 'ABCDEFGHI'.split(''), links: [['A', 'B']] } },
    { operations: ['colour'] },
    { operations: ['check'], operation: 'add-node' },
    { weighted: true },
  ],
  'growth-rates': [{ size: 99 }, { size: 2.5 }, { curves: [] }, { curves: ['cubic'] }, { scale: 'sideways' }, { colour: 'red' }],
  'step-counter': [{ program: 'nonsense' }, { size: 0 }, { program: 'doubling', size: 17 }, { programs: [] }, { programs: ['loop'], program: 'grid' }, { names: 'yes' }, { speed: 2 }],
  bounds: [{ f: 'n-cubed' }, { g: 'log-n' }, { claim: 'exact' }, { constant: 0 }, { constant: 11 }, { start: 21 }, { lowerConstant: 1.5 }, { claims: ['upper'], claim: 'tight' }, { extra: 1 }],
  'sort-compare': [
    { left: 'bogo' },
    { left: 'merge', right: 'merge' },
    { sorts: ['merge'] },
    { sorts: ['merge', 'heap'] },
    { sorts: ['merge', 'quick'], left: 'bubble', right: 'quick' },
    { arrangement: 'sideways' },
    { start: [1] },
    { start: [0, 5] },
    { start: Array(17).fill(3) },
    { start: [2.5, 3] },
    { speed: 'fast' },
  ],
}

describe('the explorers', () => {
  it('are the labs, the growth chart, the step counter, the bounds explorer and the comparison of sorts', () => {
    expect(explorerIds).toEqual(['array-lab', 'bounds', 'bst-lab', 'graph-lab', 'growth-rates', 'hash-lab', 'heap-lab', 'linked-list-lab', 'queue-lab', 'sort-compare', 'stack-lab', 'step-counter'])
  })

  it('each have a list of broken settings in this test, so a new one cannot go unchecked', () => {
    expect(Object.keys(broken).sort()).toEqual([...explorerIds])
  })

  it.each(explorerIds.map((id) => [id, definitions[id]]))('"%s" says what it is, and can fetch its component', async (id, definition) => {
    expect(definition.id).toBe(id)
    expect(definition.title.length).toBeGreaterThan(8)
    expect(await loadVisualizer(id)).toBe(definition)

    const component = (await definition.component()).default
    expect(component.props).toHaveProperty('settings')
    expect(component.props).toHaveProperty('editable')
    expect(component.emits).toContain('finished')
  })

  it.each(explorerIds.map((id) => [id, definitions[id]]))('"%s" accepts its own defaults, alone or with nothing changed', (id, definition) => {
    expect(definition.check(definition.defaults)).toBeNull()
    expect(definition.check({})).toBeNull()
    expect(definition.check(undefined)).toBeNull()
  })

  it.each(explorerIds.flatMap((id) => broken[id].map((settings) => [id, JSON.stringify(settings), settings])))(
    '"%s" refuses %s, and says why',
    (id, label, settings) => {
      expect(definitions[id].check(settings)).toMatch(/^".+" .{8,}/)
    },
  )
})

// ---------------------------------------------------------------- growth
describe('growthChart', () => {
  const chart = (settings) => growthChart({ ...GROWTH_DEFAULTS, ...settings })
  const all = [...GROWTH_IDS]

  it('draws one line for each growth rate switched on, in the order of the ladder', () => {
    const { series } = chart({ curves: ['quadratic', 'constant', 'linear'] })

    expect(series.map((entry) => entry.id)).toEqual(['constant', 'linear', 'quadratic'])
    expect(series.map((entry) => entry.color)).toEqual(['--growth-constant', '--growth-linear', '--growth-quadratic'])
  })

  it('gives each line a point for every size from 1 to the chosen one, worked out from its formula', () => {
    const { series } = chart({ size: 5, curves: ['quadratic', 'exponential'] })

    expect(series[0].points).toEqual([1, 2, 3, 4, 5].map((n) => ({ x: n, y: n * n })))
    expect(series[1].points).toEqual([1, 2, 3, 4, 5].map((n) => ({ x: n, y: 2 ** n })))
  })

  it('makes the ordinary chart as tall as the slower growth rates, and cuts the faster ones off', () => {
    const { yMax, top, cut } = chart({ size: 10, curves: all })

    expect(yMax).toBe(100)
    expect(top).toBe(100)
    expect(cut.map((entry) => [entry.id, entry.from, entry.steps])).toEqual([
      ['exponential', 7, '1,024'],
      ['factorial', 5, '3,628,800'],
    ])
  })

  it('cuts nothing off when nothing outgrows the chart', () => {
    expect(chart({ size: 30 }).cut).toEqual([])
    // At 4 items 2ⁿ and n² are both 16.
    expect(chart({ size: 4, curves: ['quadratic', 'exponential'] }).cut).toEqual([])
  })

  it('draws the two fastest whole when nothing slower is switched on', () => {
    const { yMax, cut } = chart({ size: 10, curves: ['exponential'] })

    expect(yMax).toBe(1024)
    expect(cut).toEqual([])
  })

  it('keeps the chart at least as tall as the input size when a fast rate is drawn with a slow one', () => {
    const { yMax, cut } = chart({ size: 10, curves: ['constant', 'exponential'] })

    expect(yMax).toBe(10)
    expect(cut.map((entry) => entry.id)).toEqual(['exponential'])
  })

  it('fits everything on the tenfold scale, and cuts nothing', () => {
    const { yMax, top, cut } = chart({ size: 30, curves: all, scale: 'log' })

    expect(yMax).toBeGreaterThan(2.6e32)
    expect(top).toBeGreaterThanOrEqual(yMax)
    expect(cut).toEqual([])
  })

  it('tables the steps for the chosen size, exactly, with what that many would feel like', () => {
    const { rows } = chart({ size: 20, curves: all })

    expect(rows.map((row) => [row.name, row.steps, row.time])).toEqual([
      ['Constant', '1', 'less than a second'],
      ['Logarithmic', 'about 4.3', 'less than a second'],
      ['Linear', '20', 'less than a second'],
      ['Linearithmic', 'about 86.4', 'less than a second'],
      ['Quadratic', '400', 'less than a second'],
      ['Exponential', '1,048,576', 'about 17 minutes'],
      ['Factorial', '2,432,902,008,176,640,000', 'about 77,000,000 years'],
    ])
  })

  it('has a row in the full table for every size, with a value for every line', () => {
    const { table, columns } = chart({ size: 6, curves: ['linear', 'quadratic'] })

    expect(columns.map((column) => column.name)).toEqual(['Linear', 'Quadratic'])
    expect(table).toEqual([1, 2, 3, 4, 5, 6].map((n) => ({ n, values: [String(n), String(n * n)] })))
  })

  it('puts the whole chart into words, including what is cut off', () => {
    const settings = { size: 10, curves: ['linear', 'exponential'], scale: 'linear' }

    expect(describeGrowth(settings, growthChart(settings))).toBe(
      'Steps taken as the input grows from 1 to 10, on an ordinary scale. At 10 items: Linear (n): 10; Exponential (2ⁿ): 1,024. Cut off at the top of the chart: Exponential.',
    )
  })
})

describe('GrowthExplorer', () => {
  function mountGrowth(settings = {}, editable = true) {
    return mount(GrowthExplorer, {
      props: { title: 'How fast the work grows', settings: { ...GROWTH_DEFAULTS, ...settings }, editable },
      attachTo: document.body,
    })
  }
  const lines = (wrapper) => wrapper.findAll('.chart-series').map((series) => series.attributes('data-series'))
  const rows = (wrapper) => wrapper.findAll('.explorer-table:not(.is-full) tbody tr').map((row) => row.findAll('th, td').map((cell) => clean(cell.text())))

  it('names itself, and is one group', () => {
    const wrapper = mountGrowth()

    expect(wrapper.find('.explorer').attributes('role')).toBe('group')
    expect(wrapper.find('.explorer').attributes('aria-label')).toBe('How fast the work grows')
    expect(wrapper.find('h3').text()).toBe('How fast the work grows')
  })

  it('starts on the settings it was given', () => {
    const wrapper = mountGrowth({ size: 8, curves: ['linear', 'quadratic'] })

    expect(wrapper.find('.explorer-size input').element.value).toBe('8')
    expect(lines(wrapper)).toEqual(['linear', 'quadratic'])
    expect(rows(wrapper)).toEqual([
      ['Linear n', '8', 'less than a second'],
      ['Quadratic n²', '64', 'less than a second'],
    ])
  })

  it('redraws the chart and the table when the size is changed', async () => {
    const wrapper = mountGrowth({ size: 8, curves: ['quadratic'] })

    await wrapper.find('.explorer-size input').setValue('20')

    expect(rows(wrapper)).toEqual([['Quadratic n²', '400', 'less than a second']])
    expect(wrapper.find('.explorer-table caption').text()).toBe('For an input of 20 items')
    expect(wrapper.find('svg').attributes('aria-label')).toContain('from 1 to 20')
  })

  it('keeps the size inside its limits', async () => {
    const wrapper = mountGrowth()
    const slider = wrapper.find('.explorer-size input')

    expect(slider.attributes('min')).toBe(String(SIZE_MIN))
    expect(slider.attributes('max')).toBe(String(SIZE_MAX))
  })

  it('offers a labelled switch for each growth rate, with a key in its colour', () => {
    const wrapper = mountGrowth()
    const boxes = wrapper.findAll('input[type="checkbox"]')

    expect(boxes).toHaveLength(7)
    expect(boxes.map((box) => clean(wrapper.find(`label[for="${box.attributes('id')}"]`).text()))).toEqual([
      'Constant 1',
      'Logarithmic log n',
      'Linear n',
      'Linearithmic n log n',
      'Quadratic n²',
      'Exponential 2ⁿ',
      'Factorial n!',
    ])
    expect(boxes.map((box) => box.element.checked)).toEqual([true, true, true, true, true, false, false])
    expect(wrapper.findAll('.explorer-key')[0].attributes('style')).toBe('background: var(--growth-constant);')
  })

  it('adds and removes a line when its switch is used', async () => {
    const wrapper = mountGrowth({ curves: ['linear'] })
    const [, , linear, , quadratic] = wrapper.findAll('input[type="checkbox"]')

    await quadratic.setValue(true)
    expect(lines(wrapper)).toEqual(['linear', 'quadratic'])

    await linear.setValue(false)
    expect(lines(wrapper)).toEqual(['quadratic'])
  })

  it('will not switch the last line off: its switch is turned off, ticked, and says why', async () => {
    const wrapper = mountGrowth({ curves: ['linear', 'quadratic'] })
    const boxes = () => wrapper.findAll('input[type="checkbox"]')
    expect(boxes().some((box) => box.element.disabled)).toBe(false)

    await boxes()[4].setValue(false)

    expect(lines(wrapper)).toEqual(['linear'])
    expect(boxes()[2].element.disabled).toBe(true)
    expect(boxes()[2].element.checked).toBe(true)
    expect(wrapper.find('.explorer-set .explorer-note').text()).toBe('One growth rate always stays switched on.')
  })

  it('frees that switch again as soon as a second line is switched on', async () => {
    const wrapper = mountGrowth({ curves: ['linear'] })
    const boxes = () => wrapper.findAll('input[type="checkbox"]')

    await boxes()[4].setValue(true)

    expect(boxes()[2].element.disabled).toBe(false)
    expect(wrapper.find('.explorer-set .explorer-note').exists()).toBe(false)
  })

  it('keeps the tick and the line in step even if a change gets through to the last switch', async () => {
    const wrapper = mountGrowth({ curves: ['linear'] })

    await wrapper.findAll('input[type="checkbox"]')[2].trigger('change')

    expect(lines(wrapper)).toEqual(['linear'])
    expect(wrapper.emitted('finished')).toBeUndefined()
  })

  it('explains, in words, which lines leave the chart and how to see them whole', async () => {
    const wrapper = mountGrowth({ size: 10 })
    expect(wrapper.find('.explorer-note').exists()).toBe(false)

    await wrapper.findAll('input[type="checkbox"]')[5].setValue(true)

    expect(clean(wrapper.find('.explorer-note').text())).toBe(
      '2ⁿ leaves the top of this chart, marked with ▲. The chart is 100 steps tall, and at 10 items 2ⁿ is already 1,024. Switch to the tenfold scale to see it whole.',
    )
    expect(wrapper.findAll('.chart-exit')).toHaveLength(1)
  })

  it('switches to the tenfold scale, where nothing is cut off, and explains that scale', async () => {
    const wrapper = mountGrowth({ size: 10, curves: [...GROWTH_IDS] })
    expect(wrapper.findAll('.chart-exit').length).toBeGreaterThan(0)

    await wrapper.findAll('input[type="radio"]')[1].setValue(true)

    expect(wrapper.findAll('.chart-exit')).toHaveLength(0)
    expect(clean(wrapper.find('.explorer-note').text())).toContain('On the tenfold scale equal distances mean “ten times as many”')
    expect(wrapper.find('svg').attributes('aria-label')).toContain('on a tenfold scale')
  })

  it('says plainly that the times are an illustration and that nothing was timed', () => {
    const text = clean(mountGrowth().find('.explorer-caveat').text())

    expect(text).toContain('The steps are worked out from each formula.')
    expect(text).toContain('The times are an illustration')
    expect(text).toContain('nothing here was timed')
    expect(mountGrowth().find('.explorer-table thead').text()).toContain('At one step every millisecond')
  })

  it('has every number of the chart in a table as well', () => {
    const wrapper = mountGrowth({ size: 5, curves: ['linear', 'exponential'] })
    const full = wrapper.find('.explorer-table.is-full')

    expect(full.findAll('thead th').map((cell) => cell.text())).toEqual(['Input size', 'Linear', 'Exponential'])
    expect(full.findAll('tbody tr').map((row) => row.findAll('th, td').map((cell) => cell.text()))).toEqual([
      ['1', '1', '2'],
      ['2', '2', '4'],
      ['3', '3', '8'],
      ['4', '4', '16'],
      ['5', '5', '32'],
    ])
  })

  it('in a demonstration fixes the lines and the scale, and leaves the size to move', async () => {
    const wrapper = mountGrowth({ size: 12, curves: ['linear', 'quadratic'] }, false)

    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(0)
    expect(wrapper.findAll('input[type="radio"]')).toHaveLength(0)
    // With no switches to name the lines, the chart lists them itself.
    expect(wrapper.findAll('.chart-legend-item').map((item) => item.text())).toEqual(['Linear', 'Quadratic'])

    await wrapper.find('.explorer-size input').setValue('6')
    expect(rows(wrapper)[1]).toEqual(['Quadratic n²', '36', 'less than a second'])
  })

  it('says it has been tried once, the first time anything is changed', async () => {
    const wrapper = mountGrowth()
    expect(wrapper.emitted('finished')).toBeUndefined()

    await wrapper.find('.explorer-size input').setValue('15')
    await wrapper.findAll('input[type="checkbox"]')[5].setValue(true)
    await wrapper.findAll('input[type="radio"]')[1].setValue(true)

    expect(wrapper.emitted('finished')).toHaveLength(1)
  })

  it('takes new settings when a lesson gives it some', async () => {
    const wrapper = mountGrowth({ size: 8, curves: ['linear'] })

    await wrapper.setProps({ settings: { size: 4, curves: ['quadratic'], scale: 'linear' } })

    expect(lines(wrapper)).toEqual(['quadratic'])
    expect(wrapper.find('.explorer-size input').element.value).toBe('4')
  })
})

// --------------------------------------------------------------- counter
describe('countRun', () => {
  it('reports the count from running the code, and the formula beside it', () => {
    const run = countRun(countingProgram('pairs'), 8)

    expect(run.counted).toBe(28)
    expect(run.formula).toBe(28)
    expect(run.agrees).toBe(true)
    expect(run.growth.id).toBe('quadratic')
  })

  it('gets every dot on the chart from a real run of that size', () => {
    // The same program, with its `count` watched, so that every call to it is seen.
    const real = countingProgram('grid')
    const program = { ...real, count: vi.fn(real.count) }

    const run = countRun(program, 6)

    expect(program.count.mock.calls.map(([n]) => n).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 6])
    expect(run.series[1]).toMatchObject({ id: 'counted', kind: 'dots', points: [1, 2, 3, 4, 5, 6].map((n) => ({ x: n, y: n * n })) })
    expect(run.series[0]).toMatchObject({ id: 'formula', label: 'The formula: n × n' })
  })

  it('says whether the size is small enough to walk through', () => {
    expect(countRun(countingProgram('grid'), 5).canStep).toBe(true)
    expect(countRun(countingProgram('grid'), 6).canStep).toBe(false)
  })

  it('tables the same numbers it draws', () => {
    expect(countRun(countingProgram('halving'), 8).rows).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ n, counted: String(n.toString(2).length), formula: String(n.toString(2).length) })),
    )
  })

  it('samples the sizes for a large run instead of running a thousand of them', () => {
    const run = countRun(countingProgram('halving'), 1024)

    expect(run.rows.length).toBeLessThanOrEqual(48)
    expect(run.rows[0].n).toBe(1)
    expect(run.rows.at(-1)).toEqual({ n: 1024, counted: '11', formula: '11' })
  })

  it('keeps a size inside the limits of the code', () => {
    expect(fitSize(countingProgram('doubling'), 99)).toBe(16)
    expect(fitSize(countingProgram('doubling'), -3)).toBe(1)
    expect(fitSize(countingProgram('loop'), 7.6)).toBe(8)
  })

  it('offers only the programs a lesson allows, in their usual order', () => {
    expect(offered(['loop', 'constant']).map((program) => program.id)).toEqual(['constant', 'loop'])
    expect(offered(COUNTING_IDS)).toHaveLength(6)
  })

  it('puts the chart into words', () => {
    const program = countingProgram('loop')

    expect(describeCount(program, 4, countRun(program, 4))).toBe(
      'Steps counted by running “One loop” for input sizes from 1 to 4, as dots, with the formula n as a line through them. For 4 the code took 4 steps and the formula gives 4.',
    )
  })
})

describe('StepCounter', () => {
  function mountCounter(settings = {}, editable = true) {
    return mount(StepCounter, {
      props: { title: 'Counting steps', settings: { ...COUNTER_DEFAULTS, ...settings }, editable },
      attachTo: document.body,
    })
  }
  const verdict = (wrapper) => clean(wrapper.find('.explorer-verdict').text())

  it('counts the steps of the code it starts on, by running it', () => {
    const wrapper = mountCounter({ program: 'loop', size: 5 })

    expect(wrapper.find('.explorer-verdict').attributes('role')).toBe('status')
    expect(verdict(wrapper)).toContain('5 steps Counted by running the code')
    expect(verdict(wrapper)).toContain('For n = 5 the code ran its counted line 5 times. The formula n gives 5: the same number.')
  })

  it('offers the programs as a labelled menu and the size as a labelled slider', () => {
    const wrapper = mountCounter()

    expect(wrapper.findAll('.explorer-controls label').map((label) => label.text())).toEqual(['Code to run', 'Input size (n)'])
    expect(wrapper.findAll('.explorer-controls select option').map((option) => option.text())).toEqual(COUNTING_IDS.map((id) => countingProgram(id).label))
  })

  it('offers only the programs the lesson allows', () => {
    const wrapper = mountCounter({ programs: ['constant', 'loop'] })

    expect(wrapper.findAll('.explorer-controls select option').map((option) => option.attributes('value'))).toEqual(['constant', 'loop'])
  })

  it('counts again when the size is changed', async () => {
    const wrapper = mountCounter({ program: 'grid', size: 4 })

    await wrapper.find('.explorer-controls input[type="range"]').setValue('8')

    expect(verdict(wrapper)).toContain('64 steps')
    expect(verdict(wrapper)).toContain('For n = 8 the code ran its counted line 64 times.')
  })

  it('changes the code, and starts it on a size that suits it', async () => {
    const wrapper = mountCounter({ program: 'loop', size: 40 })

    await wrapper.find('.explorer-controls select').setValue('doubling')

    expect(wrapper.find('.explorer-controls input[type="range"]').attributes('max')).toBe('16')
    expect(wrapper.find('.explorer-controls input[type="range"]').element.value).toBe('3')
    expect(verdict(wrapper)).toContain('7 steps')
    expect(wrapper.find('.viz .code-pre').text()).toContain('explore(3)')
  })

  it('can be followed step by step while the run is small, with the code that is being run', async () => {
    const wrapper = mountCounter({ program: 'loop', size: 5 })
    const shell = wrapper.find('.viz')

    expect(shell.attributes('aria-label')).toBe('One loop')
    expect(shell.find('.code-pre').text()).toContain('const n = 5')
    await shell.trigger('keydown', { key: 'End' })
    expect(shell.find('.viz-printed-text').text()).toBe('5')
  })

  it('keeps the count the code made apart from the number of moves it is shown in', () => {
    const wrapper = mountCounter({ program: 'loop', size: 5 })

    expect(clean(wrapper.find('.viz-fact dd').text())).toBe('The code counted 5 steps for n = 5. It is shown here in 14 moves.')
  })

  it('still counts a run that is too long to follow, and says how to follow a shorter one', () => {
    const wrapper = mountCounter({ program: 'grid', size: 30 })

    expect(verdict(wrapper)).toContain('900 steps')
    expect(wrapper.find('.viz').exists()).toBe(false)
    expect(wrapper.find('.code-pre').text()).toContain('const n = 30')
    expect(clean(wrapper.find('.callout').text())).toContain('choose a size of 5 or less')
  })

  it('plots the counts from real runs as dots, with the formula as a line', () => {
    const wrapper = mountCounter({ program: 'pairs', size: 6 })

    expect(wrapper.findAll('.chart-dot')).toHaveLength(6)
    expect(wrapper.findAll('.chart-legend-item').map((item) => item.text())).toEqual(['The formula: n × (n − 1) ÷ 2', 'Counted by running the code'])
    expect(wrapper.find('svg[role="img"]').attributes('aria-label')).toContain('For 6 the code took 15 steps and the formula gives 15.')
  })

  it('has every number of the chart in a table as well', () => {
    const wrapper = mountCounter({ program: 'pairs', size: 4 })

    expect(wrapper.findAll('.explorer-table thead th').map((cell) => cell.text())).toEqual(['Input size', 'Counted by running', 'From the formula'])
    expect(wrapper.findAll('.explorer-table tbody tr').map((row) => row.findAll('th, td').map((cell) => cell.text()))).toEqual([
      ['1', '0', '0'],
      ['2', '1', '1'],
      ['3', '3', '3'],
      ['4', '6', '6'],
    ])
  })

  it('names the growth rate of the code, unless the lesson comes before growth rates are taught', () => {
    const named = mountCounter({ program: 'grid', size: 4 })
    const unnamed = mountCounter({ program: 'grid', size: 4, names: false })

    expect(clean(named.find('.counter-growth').text())).toContain('This kind of growth is called Quadratic O(n²), growth rate 5 of 7')
    expect(unnamed.find('.counter-growth').exists()).toBe(false)
    expect(unnamed.text()).not.toContain('O(n')
  })

  it('in a demonstration is only the walk-through, with no controls of its own', () => {
    const wrapper = mountCounter({ program: 'grid', size: 3 }, false)

    expect(wrapper.find('.explorer').exists()).toBe(false)
    expect(wrapper.find('.explorer-controls').exists()).toBe(false)
    expect(wrapper.findAll('.chart')).toHaveLength(0)
    expect(wrapper.find('.viz').attributes('aria-label')).toBe('Counting steps: a loop inside a loop')
    expect(wrapper.find('.viz .code-pre').text()).toContain('const n = 3')
  })

  it('says it has been tried when something is changed, or when a run is followed to its end', async () => {
    const changed = mountCounter()
    await changed.find('.explorer-controls input[type="range"]').setValue('9')
    await changed.find('.explorer-controls input[type="range"]').setValue('10')
    expect(changed.emitted('finished')).toHaveLength(1)

    const followed = mountCounter()
    await followed.find('.viz').trigger('keydown', { key: 'End' })
    expect(followed.emitted('finished')).toHaveLength(1)
  })
})

// ---------------------------------------------------------------- bounds
describe('boundsView', () => {
  const view = (settings) => boundsView({ ...BOUNDS_DEFAULTS, ...settings })

  it('writes the claim out, in its notation and in plain words', () => {
    expect(view({}).statement).toEqual({ short: '3n + 5 is O(n)', name: 'Big O', meaning: 'from n = 5 on, 3n + 5 is never more than 4 × n' })
    expect(view({ claim: 'lower', constant: 3, start: 1 }).statement).toMatchObject({ short: '3n + 5 is Ω(n)', meaning: 'from n = 1 on, 3n + 5 is never less than 3 × n' })
    expect(view({ claim: 'tight' }).statement).toMatchObject({ short: '3n + 5 is Θ(n)', meaning: 'from n = 5 on, 3n + 5 stays between 3 × n and 4 × n' })
  })

  it('says yes, for ever, when the claim holds', () => {
    const result = view({})

    expect(result.holds).toBe(true)
    expect(result.summary).toBe('Yes. From n = 5 on, 3n + 5 is never more than 4 × n, however large n gets.')
    expect(result.problems).toEqual([])
  })

  it('says where it breaks and from where it would hold', () => {
    const result = view({ start: 2 })

    expect(result.holds).toBe(false)
    expect(result.summary).toBe('No. This does not hold from n = 2 on.')
    expect(result.problems).toEqual([
      { broken: 'At n = 2, 3n + 5 is 11, which is more than 4 × n = 8.', fix: 'It does hold from n = 5 on. Move the starting point there.' },
    ])
  })

  it('asks for a bigger constant when no starting point will do', () => {
    expect(view({ constant: 3 }).problems[0].fix).toBe(
      'No starting point rescues it with this constant: 3n + 5 keeps ahead of 3 × n for ever. Try a bigger constant.',
    )
  })

  it('says so when no constant can ever work', () => {
    expect(view({ f: 'n-squared-plus-three-n', constant: 10, start: 1 }).problems[0]).toEqual({
      broken: 'At n = 8, n² + 3n is 88, which is more than 10 × n = 80.',
      fix: 'No constant can make this true. n² + 3n grows faster than n, so it overtakes any multiple of it in the end.',
    })
    expect(view({ claim: 'lower', g: 'n-squared', constant: 1, start: 1 }).problems[0].fix).toBe(
      'No constant can make this true. n² grows faster than 3n + 5, so any multiple of it gets ahead in the end.',
    )
  })

  it('explains each side of a Big Theta that fails', () => {
    const result = view({ claim: 'tight', g: 'n-squared', constant: 1, lowerConstant: 1 })

    expect(result.holds).toBe(false)
    expect(result.problems).toHaveLength(1)
    expect(result.problems[0].broken).toBe('At n = 5, 3n + 5 is 20, which is less than 1 × n² = 25.')
  })

  it('draws the method, and the ceiling, the floor or both', () => {
    expect(view({}).series.map((entry) => [entry.id, entry.label, entry.color])).toEqual([
      ['f', 'The method: 3n + 5', '--chart-1'],
      ['upper', 'The ceiling: 4 × n', '--chart-2'],
    ])
    expect(view({ claim: 'lower', constant: 3 }).series.map((entry) => entry.label)).toEqual(['The method: 3n + 5', 'The floor: 3 × n'])
    expect(view({ claim: 'tight' }).series.map((entry) => entry.label)).toEqual(['The method: 3n + 5', 'The ceiling: 4 × n', 'The floor: 3 × n'])
  })

  it('draws far enough past the starting point to show what happens next', () => {
    expect(view({ start: 1 }).upTo).toBe(20)
    expect(view({ start: 20 }).upTo).toBe(30)
    expect(view({ start: 20 }).series[0].points).toHaveLength(30)
  })

  it('tables every value it draws, and whether the claim holds at each size', () => {
    const { rows, columns } = view({ claim: 'tight', start: 5 })

    expect(columns.map((column) => column.label)).toEqual(['3n + 5', 'Floor: 3 × n', 'Ceiling: 4 × n'])
    expect(rows.slice(3, 6)).toEqual([
      { n: 4, f: '17', lower: '12', upper: '16', counts: false, inside: false },
      { n: 5, f: '20', lower: '15', upper: '20', counts: true, inside: true },
      { n: 6, f: '23', lower: '18', upper: '24', counts: true, inside: true },
    ])
  })

  it('gives a verdict that matches its own table over the part that is drawn', () => {
    for (const fn of FUNCTIONS) {
      for (const bound of BOUNDS) {
        for (const claim of ['upper', 'lower', 'tight']) {
          for (const constant of [1, 3, 4, 10]) {
            for (const start of [1, 5, 12]) {
              const result = view({ f: fn.id, g: bound.id, claim, constant, lowerConstant: 1, start })
              const drawn = result.rows.filter((row) => row.counts).every((row) => row.inside)

              // If it holds for ever it holds on the chart. The chart alone cannot prove the reverse.
              if (result.holds) expect(drawn, JSON.stringify({ f: fn.label, g: bound.label, claim, constant, start })).toBe(true)
            }
          }
        }
      }
    }
  })

  it('puts the chart and the verdict into words', () => {
    const settings = { ...BOUNDS_DEFAULTS, start: 2 }

    expect(describeBounds(settings, boundsView(settings))).toBe(
      'The method: 3n + 5; The ceiling: 4 × n, for n from 1 to 20, with the part from the starting point n = 2 shaded. No. This does not hold from n = 2 on. At n = 2, 3n + 5 is 11, which is more than 4 × n = 8.',
    )
  })

  it('writes the claim for every function and bound it offers', () => {
    for (const fn of FUNCTIONS) {
      for (const bound of BOUNDS) {
        expect(statement({ f: fn, g: bound, claim: 'upper', constant: 2, lowerConstant: 1, start: 3 }).short).toBe(`${fn.label} is O(${bound.label})`)
      }
    }
    expect(byId(FUNCTIONS, 'seven').label).toBe('7')
  })
})

describe('BoundsExplorer', () => {
  function mountBounds(settings = {}, editable = true) {
    return mount(BoundsExplorer, {
      props: { title: 'Ceilings and floors', settings: { ...BOUNDS_DEFAULTS, ...settings }, editable },
      attachTo: document.body,
    })
  }
  const field = (wrapper, label) => {
    const found = wrapper.findAll('.explorer-controls label').find((candidate) => candidate.text() === label)
    return found ? wrapper.find(`#${found.attributes('for')}`) : null
  }
  // The verdict is a few short paragraphs. Read them as a learner would, one after another.
  const verdict = (wrapper) => wrapper.findAll('.explorer-verdict p').map((paragraph) => clean(paragraph.text())).join(' ')

  it('states the claim, its everyday promise and the verdict', () => {
    const wrapper = mountBounds()

    expect(clean(wrapper.find('.explorer-claim').text())).toBe('The claim: 3n + 5 is O(n). In words: from n = 5 on, 3n + 5 is never more than 4 × n.')
    expect(wrapper.find('.explorer-promise').text()).toContain('at most 3 days')
    expect(wrapper.find('.explorer-verdict').attributes('role')).toBe('status')
    expect(verdict(wrapper)).toBe(
      'It holds Yes. From n = 5 on, 3n + 5 is never more than 4 × n, however large n gets. This was checked for every n, not only for the part of the chart you can see.',
    )
  })

  it('gives every control a label', () => {
    const wrapper = mountBounds()

    expect(wrapper.findAll('.explorer-controls label').map((label) => label.text())).toEqual([
      'Steps the method takes',
      'Compare it with',
      'The claim',
      'The constant',
      'Starting point (n)',
    ])
  })

  it('breaks the claim when the starting point is moved too early, and says how to mend it', async () => {
    const wrapper = mountBounds()

    await field(wrapper, 'Starting point (n)').setValue('3')

    expect(verdict(wrapper)).toBe(
      'It does not hold No. This does not hold from n = 3 on. At n = 3, 3n + 5 is 14, which is more than 4 × n = 12. It does hold from n = 5 on. Move the starting point there.',
    )
    expect(wrapper.find('.explorer-verdict .tag').classes()).toContain('tag-danger')
  })

  it('judges again when the constant, the function or the bound is changed', async () => {
    const wrapper = mountBounds()

    await field(wrapper, 'The constant').setValue('3')
    expect(verdict(wrapper)).toContain('Try a bigger constant.')

    await field(wrapper, 'The constant').setValue('10')
    await field(wrapper, 'Steps the method takes').setValue('n-squared-plus-three-n')
    expect(verdict(wrapper)).toContain('No constant can make this true.')

    await field(wrapper, 'Compare it with').setValue('n-squared')
    expect(verdict(wrapper)).toContain('It holds')
  })

  it('offers a floor constant only for Big Theta, and draws both bounds', async () => {
    const wrapper = mountBounds()
    expect(field(wrapper, 'Constant for the floor')).toBeNull()

    await field(wrapper, 'The claim').setValue('tight')

    expect(field(wrapper, 'Constant for the floor').element.value).toBe('3')
    expect(field(wrapper, 'Constant for the ceiling').element.value).toBe('4')
    expect(clean(wrapper.find('.explorer-claim').text())).toContain('3n + 5 is Θ(n)')
    expect(wrapper.findAll('.chart-line')).toHaveLength(3)
    expect(wrapper.find('.explorer-promise').text()).toContain('between 2 and 3 days')
  })

  it('offers only the claims a lesson has taught, and no menu when there is only one', () => {
    const wrapper = mountBounds({ claims: ['upper'] })

    expect(field(wrapper, 'The claim')).toBeNull()
    expect(wrapper.text()).not.toMatch(/Omega|Theta|Ω|Θ/)
  })

  it('shades the chart from the starting point and marks it', async () => {
    const wrapper = mountBounds({ start: 5 })
    const before = Number(wrapper.find('.chart-shade').attributes('x'))

    await field(wrapper, 'Starting point (n)').setValue('12')

    expect(Number(wrapper.find('.chart-shade').attributes('x'))).toBeGreaterThan(before)
    expect(wrapper.find('.chart-marker-line').exists()).toBe(true)
    expect(wrapper.findAll('.chart-legend-item').at(-1).text()).toContain('The starting point')
  })

  it('has every number of the chart in a table, with whether the claim holds at each size', () => {
    const wrapper = mountBounds({ start: 5 })
    const rows = wrapper.findAll('.explorer-table tbody tr').map((row) => row.findAll('th, td').map((cell) => cell.text()))

    expect(wrapper.findAll('.explorer-table thead th').map((cell) => cell.text())).toEqual(['Input size', '3n + 5', 'Ceiling: 4 × n', 'At this size'])
    expect(rows).toHaveLength(20)
    expect(rows[3]).toEqual(['4', '17', '16', 'before the starting point'])
    expect(rows[4]).toEqual(['5', '20', '20', 'holds'])
  })

  it('marks a size where the claim is broken in that table', async () => {
    const wrapper = mountBounds({ start: 3 })

    expect(wrapper.findAll('.explorer-table tbody tr')[2].findAll('td').at(-1).text()).toBe('broken')
  })

  it('in a demonstration leaves only the starting point to move', async () => {
    const wrapper = mountBounds({ claims: ['upper'] }, false)

    expect(wrapper.findAll('.explorer-controls label').map((label) => label.text())).toEqual(['Starting point (n)'])
    await field(wrapper, 'Starting point (n)').setValue('1')
    expect(verdict(wrapper)).toContain('It does not hold')
  })

  it('says it has been tried once, the first time anything is changed', async () => {
    const wrapper = mountBounds()

    await field(wrapper, 'Starting point (n)').setValue('6')
    await field(wrapper, 'The constant').setValue('5')

    expect(wrapper.emitted('finished')).toHaveLength(1)
  })
})

// ------------------------------------------------------ in a lesson's page
describe('LessonVisualizer with an explorer', () => {
  async function mountLesson(props) {
    const wrapper = mount(LessonVisualizer, { props, attachTo: document.body })
    await vi.dynamicImportSettled()
    await flushPromises()
    return wrapper
  }

  it('shows the explorer on its defaults, with the lesson settings laid over them', async () => {
    const wrapper = await mountLesson({ visualizer: 'growth-rates', input: { size: 7 }, editable: true })

    expect(wrapper.find('.explorer').attributes('aria-label')).toBe('How fast the work grows')
    expect(wrapper.find('.explorer-size input').element.value).toBe('7')
    expect(wrapper.findAll('.chart-series')).toHaveLength(GROWTH_DEFAULTS.curves.length)
  })

  it('has no input editor: an explorer has its own controls', async () => {
    const wrapper = await mountLesson({ visualizer: 'bounds', editable: true })

    expect(wrapper.find('form.editor').exists()).toBe(false)
    expect(wrapper.find('.explorer select').exists()).toBe(true)
  })

  it('passes on whether the settings may be changed', async () => {
    const fixed = await mountLesson({ visualizer: 'growth-rates', input: { size: 7 } })

    expect(fixed.findAll('input[type="checkbox"]')).toHaveLength(0)
  })

  it('passes on the news that the explorer has been tried', async () => {
    const wrapper = await mountLesson({ visualizer: 'bounds', editable: true })

    await wrapper.find('.explorer-controls input[type="range"]').setValue('2')

    expect(wrapper.emitted('finished')).toHaveLength(1)
  })

  it('does not change the defaults of the explorer, or the settings a lesson gave', async () => {
    const input = { size: 7, curves: ['linear'] }
    const wrapper = await mountLesson({ visualizer: 'growth-rates', input, editable: true })

    await wrapper.findAll('input[type="checkbox"]')[4].setValue(true)

    expect(input).toEqual({ size: 7, curves: ['linear'] })
    expect(GROWTH_DEFAULTS.curves).toEqual(['constant', 'logarithmic', 'linear', 'linearithmic', 'quadratic'])
  })
})
