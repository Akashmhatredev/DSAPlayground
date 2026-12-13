// The array lab, its model, and the live example on the landing page.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import LiveArrayDemo from '@/components/home/LiveArrayDemo.vue'
import { OPERATION_IDS, runOperation } from '@/visualizers/arrayOps'
import ArrayLab from '@/visualizers/explorers/ArrayLab.vue'
import { LAB_DEFAULTS, MAX_ITEMS, costInWords, describeRun, labProblem, offeredOperations, parseArgument, parseArray, runLab, stepsInWords } from '@/visualizers/explorers/labModel'
import { SPEEDS } from '@/visualizers/player'
import { routerAt } from './helpers'

enableAutoUnmount(afterEach)
const clean = (text) => text.replace(/\s+/g, ' ').trim()

describe('the lab model', () => {
  it('starts from a small array, with every operation offered', () => {
    expect(LAB_DEFAULTS).toEqual({ start: [4, 9, 2, 7], operations: OPERATION_IDS, operation: 'insert' })
    expect(labProblem(LAB_DEFAULTS)).toBeNull()
  })

  it('offers the operations a lesson allows, in their usual order', () => {
    expect(offeredOperations(['set', 'get']).map((operation) => operation.id)).toEqual(['get', 'set'])
  })

  it('reads a starting array, and refuses one that breaks the rules', () => {
    expect(parseArray('4, 9, 2')).toEqual({ value: [4, 9, 2] })
    expect(parseArray('')).toEqual({ value: [] })
    expect(parseArray('1 2 3 4 5 6 7 8 9 10 11').error).toContain(`at most ${MAX_ITEMS} numbers`)
    expect(parseArray('4, x').error).toContain('Use whole numbers')
  })

  it('reads a position from -5 to 15 and a value from 0 to 99', () => {
    expect(parseArgument('index', '-5')).toEqual({ value: -5 })
    expect(parseArgument('index', '16').error).toBe('Use a number from -5 to 15.')
    expect(parseArgument('value', '99')).toEqual({ value: 99 })
    expect(parseArgument('value', '100').error).toBe('Use a number from 0 to 99.')
    expect(parseArgument('value', '').error).toBe('Enter a whole number from 0 to 99.')
  })

  it('runs an operation for real, and records what it did', () => {
    const outcome = runLab([4, 9, 2, 7], 'insert', { index: 0, value: 5 })

    expect(outcome.items).toEqual([5, 4, 9, 2, 7])
    expect(outcome.trace.steps.length).toBeGreaterThan(4)
    expect(outcome.entry).toEqual({ label: 'Insert at a position: position 0, value 5', size: 4, moved: 4, visited: 1, steps: 5, growth: 'linear', refused: null })
  })

  it('counts exactly what the operation itself counts', () => {
    for (const [id, args] of [['insert', { index: 2, value: 1 }], ['delete', { index: 1 }], ['find', { value: 7 }], ['push', { value: 3 }], ['pop', {}], ['get', { index: 3 }], ['set', { index: 0, value: 8 }]]) {
      const direct = runOperation(id, [4, 9, 2, 7], args)
      const { entry } = runLab([4, 9, 2, 7], id, args)
      expect([entry.moved, entry.visited, entry.steps], id).toEqual([direct.counts.moved, direct.counts.visited, direct.steps])
    }
  })

  it('keeps the array as it was when an operation is refused, and says why', () => {
    const outcome = runLab([], 'delete', { index: 0 })

    expect(outcome.items).toEqual([])
    expect(outcome.entry.refused).toBe('The array is empty, so there is nothing to delete.')
    expect(outcome.entry.steps).toBe(0)
  })

  it('stops the array growing past its limit, before anything runs, and says that this is the lab’s own limit', () => {
    const full = Array.from({ length: MAX_ITEMS }, (unused, index) => index)

    for (const [id, args] of [['push', { value: 1 }], ['insert', { index: 0, value: 1 }]]) {
      const outcome = runLab(full, id, args)
      expect(outcome.trace).toBeNull()
      expect(outcome.items).toBe(full)
      expect(outcome.limit).toContain(`The lab's array holds at most ${MAX_ITEMS} items`)
      expect(outcome.entry.refused).toBe(outcome.limit)
    }
    expect(runLab(full, 'pop', {}).items).toHaveLength(MAX_ITEMS - 1)
  })

  it('explains the count with this run’s own numbers', () => {
    expect(costInWords('insert', 4, { index: 1 })).toBe('Inserting at position i moves n − i items: here 4 − 1 = 3. Then 1 write.')
    expect(costInWords('delete', 4, { index: 1 })).toBe('Deleting at position i moves n − i − 1 items: here 4 − 1 − 1 = 2. Then the last place is given up: 1 step.')
    for (const id of OPERATION_IDS) expect(costInWords(id, 4, { index: 0 }), id).toMatch(/\.$/)
  })

  it('says the steps in words', () => {
    expect(stepsInWords({ moved: 3, visited: 1, steps: 4 })).toBe('3 moves and 1 other step: 4 steps in all.')
    expect(stepsInWords({ moved: 0, visited: 1, steps: 1 })).toBe('1 step.')
    expect(stepsInWords({ moved: 0, visited: 4, steps: 4 })).toBe('4 steps.')
  })

  it('names a run by its operation and what it was given', () => {
    expect(describeRun('pop', {})).toBe('Remove from the end')
    expect(describeRun('set', { index: 2, value: 9 })).toBe('Change a position: position 2, value 9')
  })
})

describe('ArrayLab', () => {
  function mountLab(settings = {}, editable = true) {
    return mount(ArrayLab, { props: { title: 'The array lab', settings: { ...LAB_DEFAULTS, ...settings }, editable }, attachTo: document.body })
  }
  const field = (wrapper, label) => {
    const found = wrapper.findAll('label').find((candidate) => candidate.text() === label)
    return found ? wrapper.find(`#${found.attributes('for')}`) : null
  }
  const run = async (wrapper, operation, { index, value } = {}) => {
    await field(wrapper, 'Operation').setValue(operation)
    if (index !== undefined) await field(wrapper, 'Position').setValue(String(index))
    if (value !== undefined) await field(wrapper, 'Value').setValue(String(value))
    await wrapper.find('form.lab-run').trigger('submit')
    await flushPromises()
  }
  const now = (wrapper) => wrapper.find('.lab-items').text()
  const rows = (wrapper) => wrapper.findAll('.lab-history tbody tr').map((row) => row.findAll('th, td').map((cell) => clean(cell.text())))

  it('names itself, and shows the array it starts with', () => {
    const wrapper = mountLab()

    expect(wrapper.find('.explorer').attributes('aria-label')).toBe('The array lab')
    expect(now(wrapper)).toBe('[4, 9, 2, 7]')
    expect(wrapper.find('.array .array-picture').attributes('aria-label')).toBe('The list items: position 0 holds 4; position 1 holds 9; position 2 holds 2; position 3 holds 7.')
  })

  it('offers only the operations the lesson allows, and asks only for what each needs', async () => {
    const wrapper = mountLab({ operations: ['get', 'set', 'pop'], operation: 'get' })

    expect(field(wrapper, 'Operation').findAll('option').map((option) => option.text())).toEqual(['Read a position', 'Change a position', 'Remove from the end'])
    expect(field(wrapper, 'Position')).not.toBeNull()
    expect(field(wrapper, 'Value')).toBeNull()

    await field(wrapper, 'Operation').setValue('pop')
    expect(field(wrapper, 'Position')).toBeNull()
  })

  it('runs an insertion for real: the array changes, the steps are counted and the cost explained', async () => {
    const wrapper = mountLab()

    await run(wrapper, 'insert', { index: 0, value: 5 })

    expect(now(wrapper)).toBe('[5, 4, 9, 2, 7]')
    const report = clean(wrapper.find('.lab-report').text())
    expect(report).toContain('Insert at a position: position 0, value 5 Done')
    expect(report).toContain('4 moves and 1 other step: 5 steps in all. Counted while the code ran.')
    expect(report).toContain('Inserting at position i moves n − i items: here 4 − 0 = 4.')
    expect(report).toContain('At worst, as the array grows: Linear O(n)')
  })

  it('shows the run as a trace that can be followed step by step', async () => {
    const wrapper = mountLab()

    await run(wrapper, 'insert', { index: 1, value: 5 })
    const shell = wrapper.find('.viz')

    expect(shell.find('.code-pre').text()).toContain('const items = [4, 9, 2, 7]')
    await shell.trigger('keydown', { key: 'End' })
    expect(shell.find('.viz-printed-text').text()).toBe('[4, 5, 9, 2, 7]')
    expect(clean(shell.find('.viz-fact dd').text())).toMatch(/^3 moves and 1 other step: 4 steps in all\. Shown here in \d+ moves\.$/)
  })

  it('keeps the changed array for the next operation', async () => {
    const wrapper = mountLab()

    await run(wrapper, 'push', { value: 8 })
    await run(wrapper, 'delete', { index: 0 })

    expect(now(wrapper)).toBe('[9, 2, 7, 8]')
  })

  it('lists every run, so that their costs can be compared', async () => {
    const wrapper = mountLab()

    await run(wrapper, 'insert', { index: 0, value: 5 })
    await run(wrapper, 'push', { value: 5 })

    expect(wrapper.find('.lab-history-title').text()).toBe('What you have done')
    expect(rows(wrapper)).toEqual([
      ['1', 'Insert at a position: position 0, value 5', '4', '4', '1', '5', 'Linear O(n), growth rate 3 of 7, where 1 is the slowest growth'],
      ['2', 'Add to the end: value 5', '5', '0', '1', '1', 'Constant O(1), growth rate 1 of 7, where 1 is the slowest growth'],
    ])
  })

  it('refuses a position that does not exist, says why, and leaves the array alone', async () => {
    const wrapper = mountLab()

    await run(wrapper, 'set', { index: 7, value: 1 })

    expect(now(wrapper)).toBe('[4, 9, 2, 7]')
    // The report is a few paragraphs; read them one after another.
    const report = wrapper.findAll('.lab-report p').map((paragraph) => clean(paragraph.text()))
    expect(report).toEqual(['Change a position: position 7, value 1 Refused', 'There is no position 7. The positions run from 0 to 3. Your array has not changed.'])
    expect(rows(wrapper)[0].slice(3, 6)).toEqual(['', '', 'refused'])
    // The trace still runs, so the failed check can be followed too.
    expect(wrapper.find('.viz').exists()).toBe(true)
  })

  it('refuses to delete from an empty array', async () => {
    const wrapper = mountLab({ start: [] })

    await run(wrapper, 'delete', { index: 0 })

    expect(clean(wrapper.find('.lab-report').text())).toContain('The array is empty, so there is nothing to delete.')
    expect(now(wrapper)).toBe('[]')
  })

  it('refuses to grow past its limit, saying it is the lab’s limit', async () => {
    const wrapper = mountLab({ start: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] })

    await run(wrapper, 'push', { value: 1 })

    expect(clean(wrapper.find('.lab-report').text())).toContain("The lab's array holds at most 10 items")
    expect(wrapper.find('.viz').exists()).toBe(false)
  })

  it('will not run with a position or value outside its limits, and says why beside the box', async () => {
    const wrapper = mountLab()

    await run(wrapper, 'insert', { index: 20, value: 5 })

    expect(wrapper.find('.lab-report').text()).toBe('')
    expect(wrapper.find('.field-error').text()).toContain('Use a number from -5 to 15.')
    expect(field(wrapper, 'Position').attributes('aria-invalid')).toBe('true')
  })

  it('takes an array the learner types, and starts the record again', async () => {
    const wrapper = mountLab()
    await run(wrapper, 'pop')

    await field(wrapper, 'Your array').setValue('1, 2, 3')
    await wrapper.find('form.lab-row').trigger('submit')

    expect(now(wrapper)).toBe('[1, 2, 3]')
    expect(wrapper.find('.lab-history').exists()).toBe(false)
  })

  it('refuses an array that breaks the rules, and says why', async () => {
    const wrapper = mountLab()

    await field(wrapper, 'Your array').setValue('1, two')
    await wrapper.find('form.lab-row').trigger('submit')

    expect(wrapper.find('.field-error').text()).toContain('Use whole numbers')
    expect(now(wrapper)).toBe('[4, 9, 2, 7]')
  })

  it('starts again from the lesson’s array', async () => {
    const wrapper = mountLab()
    await run(wrapper, 'push', { value: 3 })

    await wrapper.findAll('.lab-history button').find((button) => clean(button.text()) === 'Start again').trigger('click')

    expect(now(wrapper)).toBe('[4, 9, 2, 7]')
    expect(wrapper.find('.lab-history').exists()).toBe(false)
    expect(wrapper.find('.viz').exists()).toBe(false)
  })

  it('has no box for a starting array in a demonstration', () => {
    expect(mountLab({}, false).find('form.lab-row').exists()).toBe(false)
  })

  it('says it has been tried after the first run, once', async () => {
    const wrapper = mountLab()

    await run(wrapper, 'pop')
    await run(wrapper, 'pop')

    expect(wrapper.emitted('finished')).toHaveLength(1)
  })

  it('reads out the result, and puts the keyboard on it', async () => {
    const wrapper = mountLab()

    await run(wrapper, 'get', { index: 1 })

    expect(wrapper.find('.lab-report').attributes('role')).toBe('status')
    expect(document.activeElement).toBe(wrapper.find('.explorer-verdict-title').element)
  })
})

describe('LiveArrayDemo', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  async function mountDemo() {
    const router = await routerAt('/')
    return mount(LiveArrayDemo, { global: { plugins: [router] }, attachTo: document.body })
  }
  const button = (wrapper, label) => wrapper.findAll('button').find((candidate) => clean(candidate.text()) === label)
  const interval = SPEEDS.find((speed) => speed.id === 'normal').interval

  it('offers two ways of adding the same value, the first chosen', async () => {
    const wrapper = await mountDemo()

    expect(wrapper.find('h2').text()).toBe('Try it: one new value, two ways')
    expect(wrapper.findAll('.live-ways button').map((choice) => [clean(choice.text()), choice.attributes('aria-pressed')])).toEqual([
      ['Insert at the front', 'true'],
      ['Add to the end', 'false'],
    ])
  })

  it('does not start by itself', async () => {
    const wrapper = await mountDemo()

    await vi.advanceTimersByTimeAsync(interval * 5)

    expect(wrapper.find('.live-count').text()).toBe('Step 1 of 10')
  })

  it('plays the real insertion, shift by shift, and says what it cost', async () => {
    const wrapper = await mountDemo()

    await button(wrapper, 'Play').trigger('click')
    await vi.advanceTimersByTimeAsync(interval * 12)

    expect(wrapper.find('.live-count').text()).toBe('Step 10 of 10')
    expect(wrapper.find('.live-summary').text()).toBe('5 elements moved one place to make room, then 1 write: 6 steps.')
    expect(wrapper.findAll('.array .cell-box').map((box) => box.text())).toEqual(['5', '7', '3', '9', '4', '1'])
  })

  it('reads out each step as it changes', async () => {
    const wrapper = await mountDemo()

    expect(wrapper.find('.live-note').attributes('aria-live')).toBe('polite')
    await button(wrapper, 'Step').trigger('click')
    expect(wrapper.find('.live-note').text()).toContain('Step 2 of 10')
  })

  it('adds to the end instead, with nothing moving', async () => {
    const wrapper = await mountDemo()

    await button(wrapper, 'Add to the end').trigger('click')
    for (let i = 0; i < 5; i += 1) await button(wrapper, 'Step').trigger('click')

    expect(wrapper.find('.live-summary').text()).toBe('Nothing had to move: 1 step.')
    expect(wrapper.findAll('.array .cell-box').map((box) => box.text())).toEqual(['7', '3', '9', '4', '1', '5'])
    expect(button(wrapper, 'Add to the end').attributes('aria-pressed')).toBe('true')
  })

  it('starts again from the first step when played after the end', async () => {
    const wrapper = await mountDemo()
    await button(wrapper, 'Add to the end').trigger('click')
    for (let i = 0; i < 5; i += 1) await button(wrapper, 'Step').trigger('click')

    await button(wrapper, 'Play again').trigger('click')

    expect(wrapper.find('.live-count').text()).toBe('Step 1 of 4')
  })

  it('leads to the array lab', async () => {
    const wrapper = await mountDemo()

    expect(wrapper.find('a').attributes('href')).toBe('/learn/array-insert-and-delete/experiment')
  })
})
