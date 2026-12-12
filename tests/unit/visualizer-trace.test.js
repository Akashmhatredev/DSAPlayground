import { describe, expect, it } from 'vitest'
import { reactive, ref } from 'vue'
import { MAX_STEPS, TraceTooLongError, copy, createRecorder, formatValue } from '@/visualizers/trace'

const start = () => createRecorder({ code: 'let a = 1\na = 2\n' })

describe('createRecorder', () => {
  it('returns the code, the language, the steps and the result', () => {
    const recorder = start()
    recorder.step({ line: 1, operation: 'declare', note: 'Declare a.', variables: { a: 1 } })
    const trace = recorder.finish({ answer: 1, text: 'a is 1.' })

    expect(trace.code).toBe('let a = 1\na = 2\n')
    expect(trace.language).toBe('javascript')
    expect(trace.steps).toHaveLength(1)
    expect(trace.result).toEqual({ answer: 1, text: 'a is 1.' })
  })

  it('records plain steps written in words as "text"', () => {
    expect(createRecorder({ code: 'Do this.\n', language: 'text' }).finish({ answer: 0, text: '' }).language).toBe('text')
  })

  it('gives every step the same shape, filling in what was left out', () => {
    const recorder = start()
    recorder.step({ operation: 'think', note: 'Nothing to show.' })

    expect(recorder.finish({}).steps[0]).toEqual({
      line: null,
      operation: 'think',
      note: 'Nothing to show.',
      scopes: [],
      array: null,
      printed: [],
    })
  })

  it('marks a variable as new when it first appears, and idle after that', () => {
    const recorder = start()
    recorder.step({ operation: 'a', note: 'a', variables: { a: 1 } })
    recorder.step({ operation: 'b', note: 'b', variables: { a: 1, b: 5 } })
    const [first, second] = recorder.finish({}).steps

    expect(first.scopes[0].variables).toEqual([{ name: 'a', value: 1, state: 'new' }])
    expect(second.scopes[0].variables).toEqual([
      { name: 'a', value: 1, state: 'idle' },
      { name: 'b', value: 5, state: 'new' },
    ])
  })

  it('marks a variable as changed when its value differs from the step before', () => {
    const recorder = start()
    recorder.step({ operation: 'a', note: 'a', variables: { a: 1 } })
    recorder.step({ operation: 'b', note: 'b', variables: { a: 2 } })
    recorder.step({ operation: 'c', note: 'c', variables: { a: 2 } })

    expect(recorder.finish({}).steps.map((step) => step.scopes[0].variables[0].state)).toEqual(['new', 'changed', 'idle'])
  })

  it('notices a change from "nothing yet" to a value', () => {
    const recorder = start()
    recorder.step({ operation: 'a', note: 'a', variables: { grade: undefined } })
    recorder.step({ operation: 'b', note: 'b', variables: { grade: 'B' } })
    const [first, second] = recorder.finish({}).steps

    expect(first.scopes[0].variables[0]).toEqual({ name: 'grade', value: undefined, state: 'new' })
    expect(second.scopes[0].variables[0].state).toBe('changed')
  })

  it('does not call a list changed when it holds the same items', () => {
    const recorder = start()
    recorder.step({ operation: 'a', note: 'a', variables: { numbers: [1, 2] } })
    recorder.step({ operation: 'b', note: 'b', variables: { numbers: [1, 2] } })

    expect(recorder.finish({}).steps[1].scopes[0].variables[0].state).toBe('idle')
  })

  it('marks variables that are being read as active, unless they also changed', () => {
    const recorder = start()
    recorder.step({ operation: 'a', note: 'a', variables: { a: 1, b: 2 } })
    recorder.step({ operation: 'b', note: 'b', variables: { a: 1, b: 3 }, active: ['a', 'b'] })
    const states = recorder.finish({}).steps[1].scopes[0].variables.map((variable) => [variable.name, variable.state])

    expect(states).toEqual([
      ['a', 'active'],
      ['b', 'changed'],
    ])
  })

  it('keeps the variables of separate scopes apart, even when they share a name', () => {
    const recorder = start()
    recorder.step({ operation: 'a', note: 'a', scopes: [{ title: 'The program', variables: { n: 1 } }] })
    recorder.step({
      operation: 'b',
      note: 'b',
      scopes: [
        { title: 'The program', variables: { n: 1 } },
        { title: 'Inside double', variables: { n: 7 } },
      ],
    })
    const [, second] = recorder.finish({}).steps

    expect(second.scopes.map((scope) => [scope.title, scope.variables[0].state])).toEqual([
      ['The program', 'idle'],
      ['Inside double', 'new'],
    ])
  })

  it('treats a scope that comes back after going away as new', () => {
    const recorder = start()
    const inside = { title: 'Inside f', variables: { x: 1 } }
    recorder.step({ operation: 'a', note: 'a', scopes: [inside] })
    recorder.step({ operation: 'b', note: 'b', scopes: [] })
    recorder.step({ operation: 'c', note: 'c', scopes: [inside] })

    expect(recorder.finish({}).steps[2].scopes[0].variables[0].state).toBe('new')
  })

  it('gives every cell of an array its index, its value and its state', () => {
    const recorder = start()
    recorder.step({
      operation: 'a',
      note: 'a',
      array: { name: 'numbers', items: [4, 9, 2, 7], active: [1], compared: [2], done: [0], pointers: { number: 1 } },
    })
    const { array } = recorder.finish({}).steps[0]

    expect(array.name).toBe('numbers')
    expect(array.cells).toEqual([
      { index: 0, value: 4, state: 'done' },
      { index: 1, value: 9, state: 'active' },
      { index: 2, value: 2, state: 'compared' },
      { index: 3, value: 7, state: 'idle' },
    ])
    expect(array.pointers).toEqual([{ name: 'number', index: 1 }])
  })

  it('shows a cell that both changed and is done as changed: the newest news wins', () => {
    const recorder = start()
    recorder.step({ operation: 'a', note: 'a', array: { name: 'n', items: [1], changed: [0], done: [0], active: [0] } })

    expect(recorder.finish({}).steps[0].array.cells[0].state).toBe('changed')
  })

  it('draws an empty array as an array with no cells', () => {
    const recorder = start()
    recorder.step({ operation: 'a', note: 'a', array: { name: 'prices', items: [] } })

    expect(recorder.finish({}).steps[0].array).toEqual({ name: 'prices', cells: [], pointers: [] })
  })

  it('copies what it is given, so later changes do not rewrite recorded steps', () => {
    const recorder = start()
    const variables = { total: 0 }
    const items = [3, 5]
    const printed = []

    recorder.step({ operation: 'a', note: 'a', variables, array: { name: 'prices', items }, printed })
    variables.total = 99
    items.push(7)
    printed.push('99')
    const [step] = recorder.finish({}).steps

    expect(step.scopes[0].variables[0].value).toBe(0)
    expect(step.array.cells).toHaveLength(2)
    expect(step.printed).toEqual([])
  })

  it('copies the result too', () => {
    const answer = ['80']
    const trace = start().finish({ answer, text: 'Printed 80.' })
    answer.push('120')

    expect(trace.result.answer).toEqual(['80'])
  })

  it('stops a run that goes on too long instead of recording for ever', () => {
    const recorder = start()
    for (let count = 0; count < MAX_STEPS; count += 1) recorder.step({ operation: 'spin', note: 'Again.' })

    expect(() => recorder.step({ operation: 'spin', note: 'Again.' })).toThrow(TraceTooLongError)
    expect(recorder.finish({}).steps).toHaveLength(MAX_STEPS)
  })
})

describe('copy', () => {
  it('makes a separate copy of nested lists and objects', () => {
    const original = { numbers: [4, 9, { deep: [1] }], name: 'a', nothing: undefined }
    const copied = copy(original)

    expect(copied).toEqual(original)
    expect(copied).not.toBe(original)
    expect(copied.numbers).not.toBe(original.numbers)
    expect(copied.numbers[2].deep).not.toBe(original.numbers[2].deep)
  })

  it('gives plain values back as they are', () => {
    expect([copy(5), copy('a'), copy(true), copy(null), copy(undefined)]).toEqual([5, 'a', true, null, undefined])
  })

  it('copies data that Vue has wrapped, which the built-in copy refuses', () => {
    const wrapped = reactive({ numbers: [4, 9, 2] })

    expect(() => structuredClone(wrapped)).toThrow()
    expect(copy(wrapped)).toEqual({ numbers: [4, 9, 2] })
    expect(copy(ref([1, 2]).value)).toEqual([1, 2])
  })
})

describe('createRecorder with data that Vue has wrapped', () => {
  it('records a step from wrapped variables, lists and printed lines without failing', () => {
    const state = reactive({ variables: { total: 3 }, items: [3, 5, 2], printed: ['3'] })
    const recorder = createRecorder({ code: 'let total = 0\n' })

    expect(() =>
      recorder.step({
        operation: 'add',
        note: 'Add the price.',
        variables: state.variables,
        array: { name: 'prices', items: state.items, active: [0] },
        printed: state.printed,
      }),
    ).not.toThrow()

    const [step] = recorder.finish({ answer: state.items, text: 'Done.' }).steps
    expect(step.array.cells.map((cell) => cell.value)).toEqual([3, 5, 2])
    expect(step.scopes[0].variables[0]).toEqual({ name: 'total', value: 3, state: 'new' })
  })
})

describe('formatValue', () => {
  it.each([
    [12, '12'],
    [-3, '-3'],
    ['Asha', "'Asha'"],
    [true, 'true'],
    [false, 'false'],
    [undefined, 'undefined'],
    [[4, 9, 2], '[4, 9, 2]'],
    [[], '[]'],
    [['a', 'b'], "['a', 'b']"],
  ])('writes %j as %s', (value, text) => {
    expect(formatValue(value)).toBe(text)
  })
})
