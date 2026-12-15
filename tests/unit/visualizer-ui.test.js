// The visualizer on screen: the shell with its controls, the two views and
// the input editor. Traces come from the real tracers.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import InputEditor from '@/visualizers/InputEditor.vue'
import LessonVisualizer from '@/visualizers/LessonVisualizer.vue'
import VisualizerShell from '@/visualizers/VisualizerShell.vue'
import functionCall from '@/visualizers/definitions/function-call'
import gradeBranch from '@/visualizers/definitions/grade-branch'
import largestBug from '@/visualizers/definitions/largest-bug'
import largestSteps from '@/visualizers/definitions/largest-steps'
import sumLoop from '@/visualizers/definitions/sum-loop'
import { canAnimate, loadGsap, loadedGsap } from '@/visualizers/motion'
import { SPEEDS } from '@/visualizers/player'
import ArrayView from '@/visualizers/views/ArrayView.vue'
import VariablesView from '@/visualizers/views/VariablesView.vue'

enableAutoUnmount(afterEach)

const clean = (text) => text.replace(/\s+/g, ' ').trim()
const interval = (id) => SPEEDS.find((speed) => speed.id === id).interval

function mountShell(definition = sumLoop, input = definition.presets[0].input) {
  const trace = definition.trace(input)
  const wrapper = mount(VisualizerShell, {
    props: { title: definition.title, trace, views: definition.views, complexity: definition.complexity },
    attachTo: document.body,
  })
  return { wrapper, trace }
}

const button = (wrapper, label) => wrapper.findAll('.viz-buttons button').find((candidate) => clean(candidate.text()) === label)
const count = (wrapper) => wrapper.find('.viz-count').text()
const note = (wrapper) => wrapper.find('.viz-note').text()
const marked = (wrapper) => wrapper.findAll('.code-line.is-marked .code-number').map((number) => Number(number.text()))
const key = (wrapper, name, selector = '.viz') => wrapper.find(selector).trigger('keydown', { key: name })

describe('motion', () => {
  it('is off in a browser that cannot say whether the learner wants less of it', () => {
    // The test browser has no matchMedia, so nothing here animates and every check below sees the final picture.
    expect(typeof window.matchMedia).not.toBe('function')
    expect(canAnimate()).toBe(false)
  })

  it('fetches the animation library only when asked, once, and keeps it', async () => {
    // Nothing in these tests animates, so nothing has fetched it yet.
    expect(loadedGsap()).toBeNull()

    const [first, second] = await Promise.all([loadGsap(), loadGsap()])

    expect(first).toBe(second)
    expect(typeof first.fromTo).toBe('function')
    expect(typeof first.killTweensOf).toBe('function')
    expect(loadedGsap()).toBe(first)
    expect(await loadGsap()).toBe(first)
  })

  it('is on when the learner has not asked for less, and off when they have', () => {
    window.matchMedia = vi.fn((query) => ({ matches: false, media: query }))
    expect(canAnimate()).toBe(true)
    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')

    window.matchMedia = vi.fn(() => ({ matches: true }))
    expect(canAnimate()).toBe(false)

    delete window.matchMedia
  })
})

describe('VisualizerShell: what it shows', () => {
  it('names itself, and is one group that can take the keyboard', () => {
    const { wrapper } = mountShell()
    const shell = wrapper.find('.viz')

    expect(shell.attributes('role')).toBe('group')
    expect(shell.attributes('aria-label')).toBe('A loop adding up a list')
    expect(shell.attributes('tabindex')).toBe('0')
    expect(wrapper.find('h3').text()).toBe('A loop adding up a list')
  })

  it('starts on the first step: its note, its operation, its line and the step count', () => {
    const { wrapper, trace } = mountShell()

    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)
    expect(note(wrapper)).toBe(trace.steps[0].note)
    expect(wrapper.find('.viz-now .tag').text()).toBe(trace.steps[0].operation)
    expect(marked(wrapper)).toEqual([trace.steps[0].line])
  })

  it('shows the code that is really being run, with the input in it', () => {
    const { wrapper } = mountShell(sumLoop, { prices: [8, 1] })

    expect(wrapper.find('.code-caption').text()).toBe('The code')
    expect(wrapper.find('.code-pre').text()).toContain('const prices = [8, 1]')
  })

  it('calls plain steps "The steps", not code', () => {
    const { wrapper } = mountShell(largestSteps)

    expect(wrapper.find('.code-caption').text()).toBe('The steps')
    expect(wrapper.find('.code-pre').text()).toContain('Remember the first number as the largest so far.')
  })

  it('reads the explanation out as it changes', () => {
    const { wrapper } = mountShell()

    expect(wrapper.find('.viz-note').attributes('aria-live')).toBe('polite')
  })

  it('draws the pictures the visualizer asks for, in its order', () => {
    const both = mountShell(functionCall).wrapper
    const one = mountShell(gradeBranch).wrapper

    // function-call asks for the variables first, then the list.
    expect(both.find('.viz-stage > :first-child').classes()).toContain('variables')
    expect(one.find('.viz-stage .variables').exists()).toBe(true)
    expect(one.find('.viz-stage .array').exists()).toBe(false)
  })

  it('shows what has been printed so far, and says so when nothing has been', async () => {
    const { wrapper, trace } = mountShell()
    expect(wrapper.find('.viz-printed-none').text()).toBe('nothing yet')

    await key(wrapper, 'End')

    expect(wrapper.find('.viz-printed-text').text()).toBe(trace.steps.at(-1).printed.join('\n'))
  })

  it('has no "printed" box for steps that never print', () => {
    expect(mountShell(largestSteps).wrapper.find('.viz-printed').exists()).toBe(false)
  })

  it('keeps counted facts apart from estimates: the steps of this run, then how work and memory grow', () => {
    const { wrapper, trace } = mountShell()
    const facts = wrapper.findAll('.viz-fact').map((fact) => [fact.find('dt').text(), fact.find('dd').text()])

    expect(facts).toEqual([
      ['Counted in this run', `${trace.steps.length} steps from start to finish.`],
      ['How the work grows', sumLoop.complexity.time],
      ['How the memory grows', sumLoop.complexity.space],
    ])
  })

  it('says which keys it answers to', () => {
    const { wrapper } = mountShell()

    expect(clean(wrapper.find('.viz-keys').text())).toContain('Space plays or pauses, Left and Right step, Home goes to the start, End to the finish.')
  })
})

describe('VisualizerShell: the result', () => {
  it('appears only on the last step, as a sentence', async () => {
    const { wrapper, trace } = mountShell()
    expect(wrapper.find('.viz-result').exists()).toBe(false)

    await key(wrapper, 'End')

    expect(wrapper.find('.viz-result').attributes('role')).toBe('status')
    expect(wrapper.find('.viz-result-text').text()).toBe(trace.result.text)
    expect(trace.result.text).toBe('The prices add up to 10.')
  })

  it('goes away again when the learner steps back', async () => {
    const { wrapper } = mountShell()
    await key(wrapper, 'End')

    await key(wrapper, 'ArrowLeft')

    expect(wrapper.find('.viz-result').exists()).toBe(false)
  })

  it('carries no verdict for code that is simply being shown', async () => {
    const { wrapper } = mountShell()

    await key(wrapper, 'End')

    expect(wrapper.find('.viz-result .tag').exists()).toBe(false)
  })

  it('says plainly when buggy code got the answer wrong, and when it happened to be right', async () => {
    const wrong = mountShell(largestBug, { numbers: [-5, -2, -9] }).wrapper
    const right = mountShell(largestBug, { numbers: [4, 9, 2] }).wrapper
    await key(wrong, 'End')
    await key(right, 'End')

    expect(wrong.find('.viz-result .tag').text()).toBe('Wrong answer')
    expect(clean(wrong.find('.viz-result-text').text())).toContain('the largest number in the list is -2')
    expect(right.find('.viz-result .tag').text()).toBe('Right answer')
  })
})

describe('VisualizerShell: the controls', () => {
  it('has the four playback buttons, a speed and a way to jump to a step', () => {
    const { wrapper, trace } = mountShell()

    expect(wrapper.find('.viz-buttons').attributes('aria-label')).toBe('Playback')
    expect(wrapper.findAll('.viz-buttons button').map((candidate) => clean(candidate.text()))).toEqual(['Start again', 'Back', 'Play', 'Forward'])
    expect(wrapper.find('.viz-speed label').text()).toBe('Speed')
    expect(wrapper.findAll('.viz-speed option').map((option) => option.text())).toEqual(['Slow', 'Normal', 'Fast', 'Very fast'])
    expect(wrapper.find('.viz-seek label').text()).toBe('Go to step')
    expect(wrapper.find('.viz-seek input').attributes('max')).toBe(String(trace.steps.length))
  })

  it('steps forward: the count, the note and the marked line all move together', async () => {
    const { wrapper, trace } = mountShell()

    await button(wrapper, 'Forward').trigger('click')

    expect(count(wrapper)).toBe(`Step 2 of ${trace.steps.length}`)
    expect(note(wrapper)).toBe(trace.steps[1].note)
    expect(marked(wrapper)).toEqual([trace.steps[1].line])
    expect(wrapper.find('.viz-now .tag').text()).toBe(trace.steps[1].operation)
  })

  it('keeps the marked line, the note and the picture in step at every step of the run', async () => {
    const { wrapper, trace } = mountShell()

    for (const [position, step] of trace.steps.entries()) {
      expect(count(wrapper), `step ${position + 1}`).toBe(`Step ${position + 1} of ${trace.steps.length}`)
      expect(note(wrapper), `step ${position + 1}`).toBe(step.note)
      expect(marked(wrapper), `step ${position + 1}`).toEqual([step.line])
      expect(wrapper.findAll('.cell').map((cell) => cell.classes().find((name) => name.startsWith('is-'))), `step ${position + 1}`).toEqual(
        step.array.cells.map((cell) => `is-${cell.state}`),
      )
      expect(wrapper.findAll('.box-name').map((name) => name.text()), `step ${position + 1}`).toEqual(
        step.scopes.flatMap((scope) => scope.variables.map((variable) => variable.name)),
      )
      await button(wrapper, 'Forward').trigger('click')
    }
  })

  it('steps back', async () => {
    const { wrapper, trace } = mountShell()
    await button(wrapper, 'Forward').trigger('click')
    await button(wrapper, 'Forward').trigger('click')

    await button(wrapper, 'Back').trigger('click')

    expect(count(wrapper)).toBe(`Step 2 of ${trace.steps.length}`)
    expect(note(wrapper)).toBe(trace.steps[1].note)
  })

  it('starts again from the first step', async () => {
    const { wrapper, trace } = mountShell()
    await key(wrapper, 'End')

    await button(wrapper, 'Start again').trigger('click')

    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)
  })

  it('says which buttons have nothing to do at each end, without taking the keyboard away from them', async () => {
    const { wrapper } = mountShell()
    const off = (label) => button(wrapper, label).attributes('aria-disabled')

    expect([off('Start again'), off('Back'), off('Forward')]).toEqual(['true', 'true', undefined])
    // They stay real, focusable buttons: a disabled button would drop the keyboard focus.
    expect(button(wrapper, 'Back').element.disabled).toBe(false)

    await key(wrapper, 'End')
    expect([off('Start again'), off('Back'), off('Forward')]).toEqual([undefined, undefined, 'true'])
  })

  it('does nothing when Back is pressed on the first step or Forward on the last', async () => {
    const { wrapper, trace } = mountShell()

    await button(wrapper, 'Back').trigger('click')
    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)

    await key(wrapper, 'End')
    await button(wrapper, 'Forward').trigger('click')
    expect(count(wrapper)).toBe(`Step ${trace.steps.length} of ${trace.steps.length}`)
  })

  it('jumps to a step from the slider', async () => {
    const { wrapper, trace } = mountShell()

    await wrapper.find('.viz-seek input').setValue('4')

    expect(count(wrapper)).toBe(`Step 4 of ${trace.steps.length}`)
    expect(note(wrapper)).toBe(trace.steps[3].note)
    expect(wrapper.find('.viz-seek output').text()).toBe('4')
  })
})

describe('VisualizerShell: playing', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('plays through the steps by itself and stops on the last one', async () => {
    const { wrapper, trace } = mountShell()

    await button(wrapper, 'Play').trigger('click')
    expect(button(wrapper, 'Pause').exists()).toBe(true)

    await vi.advanceTimersByTimeAsync(interval('normal'))
    expect(count(wrapper)).toBe(`Step 2 of ${trace.steps.length}`)

    await vi.advanceTimersByTimeAsync(interval('normal') * trace.steps.length)
    expect(count(wrapper)).toBe(`Step ${trace.steps.length} of ${trace.steps.length}`)
    expect(button(wrapper, 'Play again').exists()).toBe(true)
    expect(wrapper.find('.viz-result').exists()).toBe(true)
  })

  it('pauses', async () => {
    const { wrapper, trace } = mountShell()
    await button(wrapper, 'Play').trigger('click')
    await vi.advanceTimersByTimeAsync(interval('normal'))

    await button(wrapper, 'Pause').trigger('click')
    await vi.advanceTimersByTimeAsync(interval('normal') * 3)

    expect(count(wrapper)).toBe(`Step 2 of ${trace.steps.length}`)
    expect(button(wrapper, 'Play').exists()).toBe(true)
  })

  it('plays from the beginning again when played on the last step', async () => {
    const { wrapper, trace } = mountShell()
    await key(wrapper, 'End')

    await button(wrapper, 'Play again').trigger('click')

    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)
    expect(button(wrapper, 'Pause').exists()).toBe(true)
  })

  it('plays faster or slower when the speed is changed', async () => {
    const { wrapper, trace } = mountShell()

    await wrapper.find('.viz-speed select').setValue('fast')
    await button(wrapper, 'Play').trigger('click')
    await vi.advanceTimersByTimeAsync(interval('fast') * 2)

    expect(count(wrapper)).toBe(`Step 3 of ${trace.steps.length}`)
  })

  it('stops playing when the learner steps by hand', async () => {
    const { wrapper, trace } = mountShell()
    await button(wrapper, 'Play').trigger('click')

    await button(wrapper, 'Forward').trigger('click')
    await vi.advanceTimersByTimeAsync(interval('normal') * 3)

    expect(count(wrapper)).toBe(`Step 2 of ${trace.steps.length}`)
    expect(button(wrapper, 'Play').exists()).toBe(true)
  })

  it('leaves no timer running after it is taken off the page', async () => {
    const { wrapper } = mountShell()
    await button(wrapper, 'Play').trigger('click')

    wrapper.unmount()

    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('VisualizerShell: the keyboard', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('steps with Right and Left, and jumps with End and Home', async () => {
    const { wrapper, trace } = mountShell()
    const last = trace.steps.length

    await key(wrapper, 'ArrowRight')
    await key(wrapper, 'ArrowRight')
    expect(count(wrapper)).toBe(`Step 3 of ${last}`)

    await key(wrapper, 'ArrowLeft')
    expect(count(wrapper)).toBe(`Step 2 of ${last}`)

    await key(wrapper, 'End')
    expect(count(wrapper)).toBe(`Step ${last} of ${last}`)

    await key(wrapper, 'Home')
    expect(count(wrapper)).toBe(`Step 1 of ${last}`)
  })

  it('plays and pauses with Space', async () => {
    const { wrapper } = mountShell()

    await key(wrapper, ' ')
    expect(button(wrapper, 'Pause').exists()).toBe(true)

    await key(wrapper, ' ')
    expect(button(wrapper, 'Play').exists()).toBe(true)
  })

  it('stops the page from scrolling when it uses a key', async () => {
    const { wrapper } = mountShell()
    const used = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })
    const unused = new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true })

    wrapper.find('.viz').element.dispatchEvent(used)
    wrapper.find('.viz').element.dispatchEvent(unused)

    expect(used.defaultPrevented).toBe(true)
    expect(unused.defaultPrevented).toBe(false)
  })

  it('lets Space press a button that has the focus, instead of also playing', async () => {
    const { wrapper, trace } = mountShell()

    // Space on the Forward button: the browser presses the button. The shell must not start playing as well.
    await key(wrapper, ' ', '.viz-buttons button:last-child')

    expect(button(wrapper, 'Play').exists()).toBe(true)
    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)
  })

  it('still steps with the arrow keys while a button has the focus', async () => {
    const { wrapper, trace } = mountShell()

    await key(wrapper, 'ArrowRight', '.viz-buttons button:last-child')

    expect(count(wrapper)).toBe(`Step 2 of ${trace.steps.length}`)
  })

  it('leaves the keys alone inside the speed menu and the slider, which need them', async () => {
    const { wrapper, trace } = mountShell()

    await key(wrapper, 'ArrowRight', '.viz-speed select')
    await key(wrapper, 'End', '.viz-seek input')
    await key(wrapper, ' ', '.viz-speed select')

    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)
    expect(button(wrapper, 'Play').exists()).toBe(true)
  })

  it('still steps from the code panel while all of the code fits in it', async () => {
    const { wrapper, trace } = mountShell()

    await key(wrapper, 'ArrowRight', '.code-scroll')

    expect(count(wrapper)).toBe(`Step 2 of ${trace.steps.length}`)
  })

  it('leaves the keys to the code panel when it has to scroll, as it does on a narrow screen', async () => {
    const { wrapper, trace } = mountShell()
    const panel = wrapper.find('.code-scroll').element
    Object.defineProperty(panel, 'scrollWidth', { value: 640, configurable: true })
    Object.defineProperty(panel, 'clientWidth', { value: 280, configurable: true })
    const pressed = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })

    panel.dispatchEvent(pressed)
    await key(wrapper, 'End', '.code-scroll')
    await key(wrapper, ' ', '.code-scroll')

    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)
    expect(button(wrapper, 'Play').exists()).toBe(true)
    // Not cancelled, so the browser goes on to scroll the code.
    expect(pressed.defaultPrevented).toBe(false)
  })

  it('ignores keys pressed with Ctrl, Alt or Command, which belong to the browser', async () => {
    const { wrapper, trace } = mountShell()

    await wrapper.find('.viz').trigger('keydown', { key: 'ArrowRight', altKey: true })
    await wrapper.find('.viz').trigger('keydown', { key: 'ArrowRight', ctrlKey: true })
    await wrapper.find('.viz').trigger('keydown', { key: 'ArrowRight', metaKey: true })

    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)
  })

  it('does nothing when the keyboard is somewhere else on the page', async () => {
    const { wrapper, trace } = mountShell()
    const elsewhere = document.createElement('button')
    document.body.append(elsewhere)

    for (const name of ['ArrowRight', ' ', 'End']) {
      elsewhere.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }))
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }))
    }
    await flushPromises()

    expect(count(wrapper)).toBe(`Step 1 of ${trace.steps.length}`)
    expect(button(wrapper, 'Play').exists()).toBe(true)
    elsewhere.remove()
  })
})

describe('VisualizerShell: finishing and starting over', () => {
  it('says when the learner reaches the last step', async () => {
    const { wrapper } = mountShell()
    expect(wrapper.emitted('finished')).toBeUndefined()

    await key(wrapper, 'End')

    expect(wrapper.emitted('finished')).toHaveLength(1)
  })

  it('says so again each time the end is reached, not on every step', async () => {
    const { wrapper } = mountShell()

    await key(wrapper, 'End')
    await key(wrapper, 'ArrowLeft')
    await key(wrapper, 'ArrowRight')

    expect(wrapper.emitted('finished')).toHaveLength(2)
  })

  it('goes back to the first step when it is given a new trace', async () => {
    const { wrapper } = mountShell()
    await key(wrapper, 'End')
    const next = sumLoop.trace({ prices: [9, 9, 9, 9] })

    await wrapper.setProps({ trace: next })

    expect(count(wrapper)).toBe(`Step 1 of ${next.steps.length}`)
    expect(wrapper.find('.code-pre').text()).toContain('[9, 9, 9, 9]')
    expect(wrapper.find('.viz-result').exists()).toBe(false)
  })
})

describe('ArrayView', () => {
  const stepAt = (position, input = { prices: [3, 5, 2] }) => sumLoop.trace(input).steps[position].array

  it('draws one cell for each item, with its value and its position', () => {
    const wrapper = mount(ArrayView, { props: { array: stepAt(0) } })

    expect(wrapper.find('.array-name').text()).toBe('prices')
    expect(wrapper.findAll('.cell-box').map((cell) => cell.text())).toEqual(['3', '5', '2'])
    expect(wrapper.findAll('.cell-index').map((index) => index.text())).toEqual(['0', '1', '2'])
  })

  it('marks each cell with its state, and puts each pointer under its cell', () => {
    // The step where the loop takes the second item.
    const array = stepAt(4)
    const wrapper = mount(ArrayView, { props: { array } })
    const cells = wrapper.findAll('.cell')

    expect(cells.map((cell) => cell.classes().find((name) => name.startsWith('is-')))).toEqual(['is-done', 'is-active', 'is-idle'])
    expect(cells.map((cell) => cell.findAll('.cell-pointer').map((pointer) => pointer.text()))).toEqual([[], ['price'], []])
  })

  it('is one picture to a screen reader, described in full', () => {
    const wrapper = mount(ArrayView, { props: { array: stepAt(4) } })
    const picture = wrapper.find('.array-picture')

    expect(picture.attributes('role')).toBe('img')
    expect(picture.attributes('aria-label')).toBe(
      'The list prices: position 0 holds 3 (done); position 1 holds 5 (being looked at, price points here); position 2 holds 2.',
    )
  })

  it('says so when the list is empty, in the picture and in words', () => {
    const wrapper = mount(ArrayView, { props: { array: stepAt(0, { prices: [] }) } })

    expect(wrapper.find('.array-empty').text()).toBe('empty: no items')
    expect(wrapper.find('.array-picture').attributes('aria-label')).toBe('The list prices is empty.')
    expect(wrapper.findAll('.cell')).toHaveLength(0)
  })

  it('writes text in quotation marks, so it cannot be mistaken for a name', () => {
    const array = { name: 'names', cells: [{ index: 0, value: 'Asha', state: 'idle' }], pointers: [] }

    expect(mount(ArrayView, { props: { array } }).find('.cell-box').text()).toBe("'Asha'")
  })

  it('changes with the step it is given', async () => {
    const wrapper = mount(ArrayView, { props: { array: stepAt(2) } })

    await wrapper.setProps({ array: stepAt(4) })

    expect(wrapper.findAll('.cell.is-active')).toHaveLength(1)
    expect(wrapper.find('.cell.is-active .cell-box').text()).toBe('5')
  })
})

describe('VariablesView', () => {
  const scopesAt = (definition, input, position) => definition.trace(input).steps[position].scopes

  it('draws each variable as a box holding its value, labelled with its name', () => {
    const wrapper = mount(VariablesView, { props: { scopes: scopesAt(gradeBranch, { score: 72 }, 1) } })

    expect(wrapper.findAll('.box').map((box) => [box.find('.box-name').text(), box.find('.box-value').text()])).toEqual([
      ['score', '72'],
      ['grade', 'undefined'],
    ])
  })

  it('marks a variable that is new, has changed or is being read', () => {
    const steps = gradeBranch.trace({ score: 72 }).steps
    const states = (position) =>
      mount(VariablesView, { props: { scopes: steps[position].scopes } })
        .findAll('.box')
        .map((box) => box.classes().find((name) => name.startsWith('is-')))

    expect(states(0)).toEqual(['is-new'])
    expect(states(2)).toEqual(['is-active', 'is-idle'])
    expect(states(4)).toEqual(['is-idle', 'is-changed'])
  })

  it('keeps the variables of a function apart from those of the program, each under its title', () => {
    const wrapper = mount(VariablesView, { props: { scopes: scopesAt(functionCall, { numbers: [4, 9] }, 2) } })
    const scopes = wrapper.findAll('.scope')

    expect(scopes.map((scope) => scope.find('.scope-title').text())).toEqual(['The program', 'Inside largest'])
    expect(scopes[0].find('.scope-empty').text()).toBe('nothing yet')
    expect(scopes[1].findAll('.box-name').map((name) => name.text())).toEqual(['numbers', 'best'])
    expect(scopes[1].find('.box-value').text()).toBe('[4, 9]')
  })

  it('is one picture to a screen reader, described in full', () => {
    const wrapper = mount(VariablesView, { props: { scopes: scopesAt(functionCall, { numbers: [4, 9] }, 2) } })

    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('The program: nothing yet. Inside largest: numbers holds [4, 9]; best holds 4 (new).')
  })

  it('says so when there is nothing at all to show', () => {
    const wrapper = mount(VariablesView, { props: { scopes: [] } })

    expect(wrapper.find('.scope-empty').text()).toBe('nothing yet')
    expect(wrapper.attributes('aria-label')).toBe('Nothing is being remembered yet.')
  })
})

describe('InputEditor', () => {
  function mountEditor(definition = sumLoop, input = definition.presets[0].input, random = definition.random) {
    return mount(InputEditor, {
      props: { fields: definition.inputs, presets: definition.presets, random, modelValue: input },
      attachTo: document.body,
    })
  }
  const updates = (wrapper) => (wrapper.emitted('update:modelValue') ?? []).map(([value]) => value)

  it('shows a labelled box for each input, filled with what is running, with the limits as a hint', () => {
    const wrapper = mountEditor()
    const box = wrapper.find('input')

    expect(wrapper.find(`label[for="${box.attributes('id')}"]`).text()).toBe('Prices')
    expect(box.element.value).toBe('3, 5, 2')
    expect(wrapper.find(`#${box.attributes('aria-describedby')}`).text()).toContain('Up to 8 whole numbers from 0 to 99')
  })

  it('shows one box for each input when there are several', () => {
    const basket = { id: 'x', inputs: [{ name: 'price', label: 'Price', kind: 'number', min: 0, max: 9 }, { name: 'quantity', label: 'Quantity', kind: 'number', min: 0, max: 9 }], presets: [] }
    const wrapper = mountEditor(basket, { price: 4, quantity: 2 }, null)

    expect(wrapper.findAll('label').map((label) => label.text())).toEqual(['Price', 'Quantity'])
    expect(wrapper.findAll('input').map((box) => box.element.value)).toEqual(['4', '2'])
  })

  it('runs a valid input as soon as it is typed', async () => {
    const wrapper = mountEditor()

    await wrapper.find('input').setValue('10, 20, 30')

    expect(updates(wrapper)).toEqual([{ prices: [10, 20, 30] }])
    expect(wrapper.find('.field-error').exists()).toBe(false)
  })

  it('accepts an empty list where the visualizer allows one', async () => {
    const wrapper = mountEditor()

    await wrapper.find('input').setValue('')

    expect(updates(wrapper)).toEqual([{ prices: [] }])
  })

  it('rejects an invalid input with a message, and keeps the last valid one running', async () => {
    const wrapper = mountEditor()
    const box = wrapper.find('input')

    await box.setValue('3, five, 2')

    expect(updates(wrapper)).toEqual([])
    expect(wrapper.find('.field-error').text()).toContain('Use whole numbers separated by commas, such as 4, 9, 2.')
    expect(box.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find(`#${box.attributes('aria-describedby')}`).text()).toContain('Use whole numbers separated by commas')
  })

  it('enforces the size limit, and gives the reason', async () => {
    const wrapper = mountEditor()

    await wrapper.find('input').setValue('1, 2, 3, 4, 5, 6, 7, 8, 9')

    expect(updates(wrapper)).toEqual([])
    expect(wrapper.find('.field-error').text()).toContain('Use at most 8 numbers, so that every step stays easy to follow.')
  })

  it('rejects a number outside the range', async () => {
    const wrapper = mountEditor()

    await wrapper.find('input').setValue('3, 100')

    expect(updates(wrapper)).toEqual([])
    expect(wrapper.find('.field-error').text()).toContain('Every number must be from 0 to 99.')
  })

  it('clears the message and runs again once the input is put right', async () => {
    const wrapper = mountEditor()
    await wrapper.find('input').setValue('3, five')

    await wrapper.find('input').setValue('3, 5')

    expect(wrapper.find('.field-error').exists()).toBe(false)
    expect(updates(wrapper)).toEqual([{ prices: [3, 5] }])
  })

  it('does not run the same input twice just because the spacing changed', async () => {
    const wrapper = mountEditor()

    await wrapper.find('input').setValue('3,5,2')
    await wrapper.find('input').setValue(' 3 5 2 ')

    expect(updates(wrapper)).toEqual([])
  })

  it('offers the ready-made inputs, and marks the one that is running', () => {
    const wrapper = mountEditor()
    const presets = wrapper.findAll('.editor-ready button').slice(0, sumLoop.presets.length)

    expect(presets.map((preset) => preset.text())).toEqual(sumLoop.presets.map((preset) => preset.label))
    expect(presets.map((preset) => preset.attributes('aria-pressed'))).toEqual(['true', 'false', 'false', 'false', 'false'])
  })

  it('fills in and runs a ready-made input when it is pressed', async () => {
    const wrapper = mountEditor()

    await wrapper.findAll('.editor-ready button')[3].trigger('click')

    expect(updates(wrapper)).toEqual([{ prices: [1, 2, 3, 4, 5, 6] }])
    expect(wrapper.find('input').element.value).toBe('1, 2, 3, 4, 5, 6')
  })

  it('clears an error when a ready-made input is chosen', async () => {
    const wrapper = mountEditor()
    await wrapper.find('input').setValue('nonsense')

    await wrapper.findAll('.editor-ready button')[2].trigger('click')

    expect(wrapper.find('.field-error').exists()).toBe(false)
    expect(wrapper.find('input').element.value).toBe('7')
  })

  it('runs a random input from the visualizer when asked', async () => {
    const random = vi.fn(() => ({ prices: [11, 12] }))
    const wrapper = mountEditor(sumLoop, sumLoop.presets[0].input, random)

    await wrapper.findAll('.editor-ready button').at(-1).trigger('click')

    expect(wrapper.findAll('.editor-ready button').at(-1).text()).toBe('Surprise me')
    expect(random).toHaveBeenCalledTimes(1)
    expect(updates(wrapper)).toEqual([{ prices: [11, 12] }])
    expect(wrapper.find('input').element.value).toBe('11, 12')
  })

  it('never hands the visualizer its own ready-made input to change', async () => {
    const wrapper = mountEditor()
    const original = JSON.stringify(sumLoop.presets[3].input)

    await wrapper.findAll('.editor-ready button')[3].trigger('click')
    updates(wrapper)[0].prices.push(99)

    expect(JSON.stringify(sumLoop.presets[3].input)).toBe(original)
  })

  it('does not reload the page when Enter is pressed in a box', async () => {
    const wrapper = mountEditor()
    const submit = new Event('submit', { cancelable: true })

    wrapper.find('form').element.dispatchEvent(submit)

    expect(submit.defaultPrevented).toBe(true)
  })
})

describe('LessonVisualizer', () => {
  async function mountLessonVisualizer(props) {
    const wrapper = mount(LessonVisualizer, { props, attachTo: document.body })
    await vi.dynamicImportSettled()
    await flushPromises()
    return wrapper
  }

  it('says it is getting ready, then shows the visualizer', async () => {
    const wrapper = mount(LessonVisualizer, { props: { visualizer: 'sum-loop' } })
    expect(wrapper.find('[role="status"]').text()).toBe('Getting the visualizer ready…')

    await vi.dynamicImportSettled()
    await flushPromises()

    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    expect(wrapper.find('.viz').attributes('aria-label')).toBe('A loop adding up a list')
  })

  it('runs on the input it is given', async () => {
    const wrapper = await mountLessonVisualizer({ visualizer: 'sum-loop', input: { prices: [7, 3, 9] } })

    expect(wrapper.find('.code-pre').text()).toContain('const prices = [7, 3, 9]')
  })

  it("runs on the visualizer's worked example when it is given no input", async () => {
    const wrapper = await mountLessonVisualizer({ visualizer: 'sum-loop' })

    expect(wrapper.find('.code-pre').text()).toContain('const prices = [3, 5, 2]')
  })

  it('has no input editor unless the learner may change the input', async () => {
    const fixed = await mountLessonVisualizer({ visualizer: 'sum-loop' })
    const editable = await mountLessonVisualizer({ visualizer: 'sum-loop', editable: true })

    expect(fixed.find('form.editor').exists()).toBe(false)
    expect(editable.find('form.editor').exists()).toBe(true)
  })

  it('runs the real algorithm again when the learner changes the input, and gives its real result', async () => {
    const wrapper = await mountLessonVisualizer({ visualizer: 'sum-loop', editable: true })

    await wrapper.find('form.editor input').setValue('20, 30, 50')
    await flushPromises()
    await wrapper.find('.viz').trigger('keydown', { key: 'End' })

    expect(wrapper.find('.code-pre').text()).toContain('const prices = [20, 30, 50]')
    expect(wrapper.find('.viz-result-text').text()).toBe('The prices add up to 100.')
    expect(wrapper.find('.viz-printed-text').text()).toBe('100')
  })

  it('keeps showing the last valid run while an invalid input is being typed', async () => {
    const wrapper = await mountLessonVisualizer({ visualizer: 'sum-loop', editable: true })

    await wrapper.find('form.editor input').setValue('3, 5, oops')
    await flushPromises()

    expect(wrapper.find('.field-error').exists()).toBe(true)
    expect(wrapper.find('.code-pre').text()).toContain('const prices = [3, 5, 2]')
  })

  it('passes on the news that a run was followed to its end', async () => {
    const wrapper = await mountLessonVisualizer({ visualizer: 'sum-loop' })

    await wrapper.find('.viz').trigger('keydown', { key: 'End' })

    expect(wrapper.emitted('finished')).toHaveLength(1)
  })

  it('says so, and shows no controls, when the visualizer does not exist', async () => {
    const wrapper = await mountLessonVisualizer({ visualizer: 'no-such-visualizer' })

    expect(wrapper.find('.callout').text()).toContain('This visualizer could not be loaded')
    expect(wrapper.find('.viz').exists()).toBe(false)
    expect(wrapper.findAll('button')).toHaveLength(0)
  })

  it('does not alter the input a lesson gave it', async () => {
    const input = { prices: [7, 3, 9] }
    const wrapper = await mountLessonVisualizer({ visualizer: 'sum-loop', input, editable: true })

    await wrapper.find('form.editor input').setValue('1, 2')
    await flushPromises()

    expect(input).toEqual({ prices: [7, 3, 9] })
  })
})
