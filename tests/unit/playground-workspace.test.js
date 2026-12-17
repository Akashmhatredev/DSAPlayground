// The workspace (editor, input, run, tests, console) and the store that keeps
// a learner's work. The runner is replaced by one that calls the real runner
// core directly, without a worker: everything shown is still the result of
// really running the code.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CodeEditor from '@/components/playground/CodeEditor.vue'
import ExerciseWorkspace from '@/components/playground/ExerciseWorkspace.vue'
import { runJob } from '@/playground/javascript/core'
import { TIME_LIMIT_MS } from '@/playground/runner'
import { RUNNER_FACTORY, formatTime } from '@/playground/useRunner'
import { storage } from '@/services/storage'
import { MAX_CUSTOM_TESTS, PLAYGROUND_KEY, SCRATCH, cleanDrafts, usePlaygroundStore } from '@/stores/playground'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'

vi.mock('@/content/curriculum', async () => ({ ...(await import('./fixtures/curriculum')) }))

enableAutoUnmount(afterEach)
afterEach(() => {
  storage.remove(PROGRESS_KEY)
  storage.remove(PLAYGROUND_KEY)
  localStorage.clear()
})

const LESSON = 'arrays-intro'

const addExercise = {
  id: 'arrays-intro-add',
  title: 'Add two numbers',
  kind: 'function',
  functionName: 'add',
  starter: { javascript: 'function add(a, b) {\n  return 0\n}\n' },
  tests: [
    { args: [1, 2], returns: 3 },
    { args: [0, 0], returns: 0 },
  ],
}

const countExercise = {
  id: 'arrays-intro-count',
  title: 'Count down',
  kind: 'program',
  given: ['start'],
  starter: { javascript: '// start is set for you\nconsole.log(start)\n' },
  tests: [
    { given: { start: 2 }, prints: ['2', '1'] },
    { given: { start: 1 }, prints: ['1'] },
  ],
}

/** A runner that runs jobs with the real core, or answers as the test says. */
function directRunner({ outcome = null } = {}) {
  const jobs = []
  const runner = {
    jobs,
    running: false,
    stopped: 0,
    async run(job, { onProgress } = {}) {
      jobs.push(job)
      if (outcome) return outcome(job)
      return { status: 'done', reply: runJob(job, { onProgress }) }
    },
    stop() {
      runner.stopped += 1
    },
  }
  return runner
}

async function mountWorkspace(props, runner = directRunner()) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(ExerciseWorkspace, {
    props,
    attachTo: document.body,
    global: { plugins: [pinia], provide: { [RUNNER_FACTORY]: () => runner } },
  })
  await flushPromises()
  return { wrapper, runner }
}

const button = (wrapper, name) => wrapper.findAll('button').find((candidate) => candidate.text() === name)
const setCode = async (wrapper, code) => {
  wrapper.findComponent(CodeEditor).vm.$emit('update:modelValue', code)
  await flushPromises()
}
const press = async (wrapper, name) => {
  await button(wrapper, name).trigger('click')
  await flushPromises()
}
const status = (wrapper) => wrapper.find('.workspace-status').text()

describe('the editor', () => {
  it('shows the code with line numbers, named for screen readers, with the way out by keyboard described', async () => {
    const { wrapper } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    const content = wrapper.find('.cm-content')

    expect(content.exists()).toBe(true)
    expect(content.attributes('aria-label')).toBe('Your code: Add two numbers')
    expect(document.getElementById(content.attributes('aria-describedby')).textContent).toContain('press Esc, then Tab')
    expect(content.text()).toContain('return 0')
    expect(wrapper.findAll('.cm-lineNumbers .cm-gutterElement').length).toBeGreaterThan(1)
  })

  it('marks the line an error was reported on, and moves there when asked', async () => {
    const { wrapper } = await mountWorkspace({ starter: 'let a = 1\nlet b = (2\nconsole.log(a)\n' })
    await press(wrapper, 'Run')

    expect(wrapper.find('.run-error').text()).toContain('SyntaxError on line 3')
    expect(wrapper.findAll('.cm-error-line')).toHaveLength(1)
    expect(wrapper.find('.cm-error-line').text()).toBe('console.log(a)')
    await button(wrapper, 'Show line 3 in the editor').trigger('click')
    expect(wrapper.find('.cm-content').element.contains(document.activeElement)).toBe(true)
  })
})

describe('the scratchpad', () => {
  it('runs the code and shows what it printed, how long it took, and the console', async () => {
    const { wrapper, runner } = await mountWorkspace({ starter: "console.log('hello')\nconsole.warn('careful')\n" })

    expect(wrapper.find('.workspace-input').exists()).toBe(false)
    expect(button(wrapper, 'Run the tests')).toBeUndefined()
    await press(wrapper, 'Run')

    expect(runner.jobs[0]).toEqual({ action: 'run', kind: 'script', code: "console.log('hello')\nconsole.warn('careful')\n" })
    expect(status(wrapper)).toBe('The code ran and printed 1 line.')
    expect(wrapper.find('.workspace-printed').text()).toBe('hello')
    expect(wrapper.find('.workspace-time').text()).toContain('Measured on this device')
    expect(wrapper.find('.workspace-time').text()).toContain('It is not the time complexity')

    const consoleTab = wrapper.findAll('[role="tab"]').find((tab) => tab.text().startsWith('Console'))
    expect(consoleTab.text()).toBe('Console (2)')
    await consoleTab.trigger('click')
    expect(wrapper.findAll('.run-console-line').map((line) => line.text().replace(/\s+/g, ' '))).toEqual(['hello', 'warning careful'])
  })

  it('reports a loop that ran out of time without freezing anything', async () => {
    const runner = directRunner({ outcome: () => ({ status: 'timeout', limit: TIME_LIMIT_MS, finished: [] }) })
    const { wrapper } = await mountWorkspace({ starter: 'while (true) {}\n' }, runner)
    await press(wrapper, 'Run')

    expect(status(wrapper)).toBe('Stopped after 3 seconds: the code was still running.')
    expect(wrapper.find('.workspace-stopped').text()).toContain('A loop that never ends is the usual reason')
  })

  it('keeps the code on the device as it is typed, and brings it back', async () => {
    vi.useFakeTimers()
    try {
      const { wrapper } = await mountWorkspace({ starter: 'console.log(1)\n' })
      await setCode(wrapper, 'console.log(2)\n')
      vi.advanceTimersByTime(1000)
      expect(storage.read(PLAYGROUND_KEY).data.drafts[SCRATCH].code).toBe('console.log(2)\n')
      wrapper.unmount()

      const again = await mountWorkspace({ starter: 'console.log(1)\n' })
      expect(again.wrapper.find('.cm-content').text()).toContain('console.log(2)')
    } finally {
      vi.useRealTimers()
    }
  })

  it('puts the starting code back on request, as a change Undo can take back', async () => {
    const { wrapper } = await mountWorkspace({ starter: 'console.log(1)\n' })
    expect(button(wrapper, 'Start again').attributes('aria-disabled')).toBe('true')

    await setCode(wrapper, 'console.log(99)\n')
    await press(wrapper, 'Start again')

    expect(wrapper.find('.cm-content').text()).toContain('console.log(1)')
    expect(wrapper.find('.workspace-notice').text()).toContain('press Undo in the editor')
  })
})

describe('a function exercise', () => {
  it('starts the input from the first test, and runs the function with it', async () => {
    const { wrapper, runner } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    const field = wrapper.find('.workspace-input input')

    expect(field.element.value).toBe('1, 2')
    await setCode(wrapper, 'function add(a, b) {\n  return a + b\n}\n')
    await field.setValue('20, 22')
    await press(wrapper, 'Run')

    expect(runner.jobs[0]).toMatchObject({ action: 'run', kind: 'function', functionName: 'add', args: [20, 22] })
    expect(wrapper.find('.workspace-returned').text()).toBe('add(…) returned 42')
    expect(status(wrapper)).toBe('add returned 42.')
  })

  it('refuses input it cannot read, says why, and runs nothing', async () => {
    const { wrapper, runner } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    await wrapper.find('.workspace-input input').setValue('1 2')
    await press(wrapper, 'Run')

    expect(runner.jobs).toHaveLength(0)
    expect(wrapper.find('.field-error').text()).toContain('Expected a comma between two arguments')
    expect(status(wrapper)).toBe('The input has a mistake. It is marked under the field.')
  })

  it('runs the tests, records the attempt, and shows how each result differs', async () => {
    const { wrapper } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    await press(wrapper, 'Run the tests')

    expect(status(wrapper)).toBe('1 of 2 tests passed.')
    expect(wrapper.findAll('.test-result').map((result) => result.classes().find((name) => name.startsWith('is-')))).toEqual(['is-failed', 'is-passed'])
    expect(wrapper.find('.test-result-difference').text()).toBe('Expected 3, but got 0.')
    expect(wrapper.findAll('[role="tab"]').at(-1).text()).toBe('Tests (1 of 2)')
    expect(useProgressStore().exerciseOf(LESSON, addExercise.id)).toEqual({ attempts: 1, completedAt: null })
  })

  it('counts the exercise as solved only when all of its own tests pass', async () => {
    const { wrapper } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    await setCode(wrapper, 'function add(a, b) {\n  return a + b\n}\n')
    await press(wrapper, 'Run the tests')

    expect(status(wrapper)).toBe('2 of 2 tests passed. Solved!')
    expect(wrapper.find('.workspace-summary').text()).toContain('Solved: this counts on your dashboard.')
    expect(useProgressStore().exerciseOf(LESSON, addExercise.id).completedAt).toEqual(expect.any(Number))
    expect(wrapper.find('.workspace-top .tag').text()).toBe('Solved')
  })

  it('records nothing for a run stopped by hand, or for a lesson it does not belong to', async () => {
    const stopped = directRunner({ outcome: () => ({ status: 'stopped', finished: [] }) })
    const { wrapper } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title }, stopped)
    await press(wrapper, 'Run the tests')
    expect(useProgressStore().exerciseOf(LESSON, addExercise.id)).toBeNull()

    const loose = await mountWorkspace({ exercise: addExercise, title: addExercise.title })
    await press(loose.wrapper, 'Run the tests')
    expect(useProgressStore().exerciseOf(LESSON, addExercise.id)).toBeNull()
  })

  it('marks the test that was running when time ran out, and records the attempt', async () => {
    const runner = directRunner({
      outcome: (job) => ({ status: 'timeout', limit: TIME_LIMIT_MS, finished: [runJob({ ...job, tests: job.tests.slice(0, 1) }).results[0]] }),
    })
    const { wrapper } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title }, runner)
    await press(wrapper, 'Run the tests')

    expect(wrapper.findAll('.test-result .tag').map((tag) => tag.text())).toEqual(['Failed', 'Out of time'])
    expect(status(wrapper)).toBe('0 of 2 tests passed. The run was stopped after 3 seconds.')
    expect(useProgressStore().exerciseOf(LESSON, addExercise.id).attempts).toBe(1)
  })

  it('reports a syntax error once and runs no test', async () => {
    const { wrapper } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    await setCode(wrapper, 'function add(a, b) {\n  return a +\n')
    await press(wrapper, 'Run the tests')

    expect(status(wrapper)).toMatch(/^None of the tests ran: SyntaxError/)
    expect(wrapper.findAll('.run-error')).toHaveLength(1)
    expect(wrapper.findAll('.test-result .tag').map((tag) => tag.text())).toEqual(['Not run', 'Not run'])
  })
})

describe("the learner's own tests", () => {
  it('can be added, filled in, run with the others, and removed', async () => {
    const { wrapper, runner } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    await setCode(wrapper, 'function add(a, b) {\n  return a + b\n}\n')
    await press(wrapper, 'Add a test')

    const fields = wrapper.findAll('.custom-test input')
    await fields[0].setValue('-1, 1')
    await fields[1].setValue('0')
    await press(wrapper, 'Run the tests')

    expect(runner.jobs[0].tests.at(-1)).toMatchObject({ source: 'custom', args: [-1, 1], returns: 0 })
    expect(wrapper.findAll('.test-result-number').map((label) => label.text())).toEqual(['Test 1', 'Test 2', 'Your test'])
    expect(status(wrapper)).toBe('2 of 2 tests passed. Your own tests: 1 of 1. Solved!')

    await press(wrapper, 'Remove your test 1')
    expect(wrapper.findAll('.custom-test')).toHaveLength(0)
  })

  it('leaves out a test it cannot read, says why, and still solves the exercise on its own tests', async () => {
    const { wrapper, runner } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    await setCode(wrapper, 'function add(a, b) {\n  return a + b\n}\n')
    await press(wrapper, 'Add a test')
    await wrapper.findAll('.custom-test input')[0].setValue('[1, 2')
    await press(wrapper, 'Run the tests')

    expect(runner.jobs[0].tests).toHaveLength(2)
    expect(wrapper.find('.custom-test .field-error').text()).toContain('never closed')
    expect(wrapper.text()).toContain('1 test of yours could not be read, so it was left out.')
    expect(useProgressStore().exerciseOf(LESSON, addExercise.id).completedAt).not.toBeNull()
  })

  it('a wrong expectation fails only the learner test, never the exercise', async () => {
    const { wrapper } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    await setCode(wrapper, 'function add(a, b) {\n  return a + b\n}\n')
    await press(wrapper, 'Add a test')
    const fields = wrapper.findAll('.custom-test input')
    await fields[0].setValue('2, 2')
    await fields[1].setValue('5')
    await press(wrapper, 'Run the tests')

    expect(status(wrapper)).toBe('2 of 2 tests passed. Your own tests: 0 of 1. Solved!')
  })

  it('stops at the most a learner may add', async () => {
    const { wrapper } = await mountWorkspace({ exercise: addExercise, lessonId: LESSON, title: addExercise.title })
    for (let added = 0; added < MAX_CUSTOM_TESTS + 2; added += 1) await press(wrapper, 'Add a test')

    expect(wrapper.findAll('.custom-test')).toHaveLength(MAX_CUSTOM_TESTS)
    expect(wrapper.find('.custom-tests-full').text()).toContain(String(MAX_CUSTOM_TESTS))
  })
})

describe('a program exercise', () => {
  it('asks for each value the program starts with, and checks what it prints', async () => {
    const { wrapper, runner } = await mountWorkspace({ exercise: countExercise, lessonId: LESSON, title: countExercise.title })

    expect(wrapper.find('.workspace-input label').text()).toBe('start')
    expect(wrapper.find('.workspace-input input').element.value).toBe('2')
    await press(wrapper, 'Run')
    expect(runner.jobs[0]).toMatchObject({ kind: 'program', given: { start: 2 } })
    expect(wrapper.find('.workspace-printed').text()).toBe('2')

    await press(wrapper, 'Run the tests')
    expect(wrapper.find('.test-result-difference').text()).toBe('2 lines should be printed, but only 1 was. Line 2 should be "1".')

    await press(wrapper, 'Add a test')
    const custom = wrapper.find('.custom-test')
    await custom.find('input').setValue('3')
    await custom.find('textarea').setValue('3\n2\n1')
    await setCode(wrapper, 'for (let n = start; n >= 1; n--) console.log(n)\n')
    await press(wrapper, 'Run the tests')
    expect(status(wrapper)).toBe('2 of 2 tests passed. Your own tests: 1 of 1. Solved!')
  })
})

describe('the playground store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('keeps only drafts of the right shape', () => {
    expect(cleanDrafts(null)).toEqual({})
    expect(
      cleanDrafts({
        drafts: {
          a: { code: 'x', input: { args: '1', bad: 2 }, custom: [{ id: 't', args: '1', expected: '2' }, { nope: true }], savedAt: 5 },
          b: 'broken',
          c: { code: 7 },
        },
      }),
    ).toEqual({ a: { code: 'x', input: { args: '1' }, custom: [{ id: 't', args: '1', expected: '2' }], savedAt: 5 }, c: {} })
  })

  it('saves a little after a change, and at once when the page is hidden', () => {
    vi.useFakeTimers()
    try {
      const store = usePlaygroundStore()
      store.saveCode('one', 'a')
      expect(storage.read(PLAYGROUND_KEY).status).toBe('empty')
      window.dispatchEvent(new Event('pagehide'))
      expect(storage.read(PLAYGROUND_KEY).data.drafts.one.code).toBe('a')

      store.saveInput('one', { args: '1' })
      vi.advanceTimersByTime(1000)
      expect(storage.read(PLAYGROUND_KEY).data.drafts.one).toMatchObject({ code: 'a', input: { args: '1' } })

      store.clearDraft('one')
      expect(store.draftOf('one')).toBeNull()
      expect(storage.read(PLAYGROUND_KEY).data.drafts).toEqual({})
    } finally {
      vi.useRealTimers()
    }
  })

  it('writes measured times in a readable way', () => {
    expect([0.02, 0.44, 12.6, 2500, Number.NaN].map(formatTime)).toEqual(['under 0.1 ms', '0.4 ms', '13 ms', '2.50 s', 'not measured'])
  })
})
