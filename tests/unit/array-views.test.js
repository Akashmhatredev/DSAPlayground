// The array view, version 2, the grid view and the string view, drawn from
// real traces, and the two new kinds of visualizer input.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { operationTrace } from '@/visualizers/arrayOps'
import dynamicPush from '@/visualizers/definitions/dynamic-push'
import gridWalk from '@/visualizers/definitions/grid-walk'
import stringEdit from '@/visualizers/definitions/string-edit'
import stringOps from '@/visualizers/definitions/string-ops'
import { formatField, inputProblem, parseField } from '@/visualizers/inputs'
import VisualizerShell from '@/visualizers/VisualizerShell.vue'
import ArrayView from '@/visualizers/views/ArrayView.vue'
import GridView from '@/visualizers/views/GridView.vue'
import StringView from '@/visualizers/views/StringView.vue'

enableAutoUnmount(afterEach)
const clean = (text) => text.replace(/\s+/g, ' ').trim()
const states = (wrapper, selector) => wrapper.findAll(selector).map((cell) => cell.classes().find((name) => name.startsWith('is-') && name !== 'is-empty' && name !== 'is-moved'))

describe('ArrayView: shifts', () => {
  const insert = operationTrace('insert', [4, 9, 2, 7], { index: 1, value: 5 })
  const shifts = insert.steps.filter((step) => step.operation === 'shift')

  it('marks the value that has just moved, and where it came from', () => {
    const wrapper = mount(ArrayView, { props: { array: shifts[0].array } })
    const moved = wrapper.find('.cell.is-moved')

    // The first shift copies 7 from index 3 into the new index 4.
    expect(moved.attributes('data-place')).toBe('4')
    expect(moved.find('.cell-box').text()).toBe('7')
    expect(clean(moved.find('.cell-move').text())).toBe('→ from 3')
    expect(wrapper.findAll('.cell.is-moved')).toHaveLength(1)
  })

  it('shows a shift to the left with an arrow pointing left', () => {
    const remove = operationTrace('delete', [4, 9, 2, 7], { index: 1 })
    const wrapper = mount(ArrayView, { props: { array: remove.steps.find((step) => step.operation === 'shift').array } })

    expect(clean(wrapper.find('.cell.is-moved .cell-move').text())).toBe('← from 2')
  })

  it('says in words which position just took a value from which', () => {
    const wrapper = mount(ArrayView, { props: { array: shifts[0].array } })

    expect(wrapper.find('.array-picture').attributes('aria-label')).toContain('position 4 holds 7 (just changed, just copied from position 3, i points here')
  })

  it('shows one shift at a time, each from the one before it, starting at the end', () => {
    const moves = shifts.map((step) => step.array.moves[0])

    expect(moves).toEqual([
      { from: 3, to: 4 },
      { from: 2, to: 3 },
      { from: 1, to: 2 },
    ])
  })
})

describe('ArrayView: room to spare', () => {
  const steps = dynamicPush.trace({ values: [4, 9, 2], capacity: 4 }).steps
  const afterTwo = steps.filter((step) => step.operation === 'write')[1].array

  it('draws the empty places after the values, with their indexes', () => {
    const wrapper = mount(ArrayView, { props: { array: afterTwo } })

    expect(wrapper.findAll('.cell').map((cell) => cell.find('.cell-index').text())).toEqual(['0', '1', '2', '3'])
    expect(wrapper.findAll('.cell.is-empty').map((cell) => cell.find('.cell-box').text())).toEqual(['', ''])
    expect(wrapper.findAll('.cell:not(.is-empty) .cell-box').map((cell) => cell.text())).toEqual(['4', '9'])
  })

  it('says in words which places are empty', () => {
    const wrapper = mount(ArrayView, { props: { array: afterTwo } })

    expect(wrapper.find('.array-picture').attributes('aria-label')).toContain('Positions 2 and 3 are empty places, ready for more items.')
  })

  it('says it differently for one empty place', () => {
    const array = { name: 'storage', cells: [{ index: 0, value: 4, state: 'idle' }], pointers: [], capacity: 2, moves: [], outside: null }

    expect(mount(ArrayView, { props: { array } }).find('.array-picture').attributes('aria-label')).toContain('Position 1 is an empty place, ready for one more item.')
  })
})

describe('ArrayView: positions that do not exist', () => {
  const ghostOf = (index, items = [4, 9, 2, 7]) => mount(ArrayView, { props: { array: operationTrace('get', items, { index }).steps.at(-1).array } })

  it('draws a dashed ghost after the last place for a position that is too big', () => {
    const wrapper = ghostOf(4)
    const cells = wrapper.findAll('.cell')

    expect(cells.at(-1).classes()).toContain('is-outside')
    expect(cells.at(-1).find('.cell-index').text()).toBe('4')
    expect(cells.at(-1).find('.cell-box').text()).toBe('?')
    expect(wrapper.find('.cell-gap').exists()).toBe(false)
    expect(wrapper.find('.array-outside').text()).toBe('no position 4')
  })

  it('leaves a gap before a ghost that is further off', () => {
    const wrapper = ghostOf(9)

    expect(wrapper.find('.cell-gap').text()).toBe('…')
    expect(wrapper.findAll('.cell').at(-1).find('.cell-index').text()).toBe('9')
  })

  it('draws the ghost before the first place for a negative position', () => {
    const wrapper = ghostOf(-1)

    expect(wrapper.findAll('.cell')[0].classes()).toContain('is-outside')
    expect(wrapper.findAll('.cell')[0].find('.cell-index').text()).toBe('-1')
  })

  it('puts the pointer under the ghost and says so in words', () => {
    const wrapper = ghostOf(4)

    expect(wrapper.find('.is-outside .cell-pointer').text()).toBe('index')
    expect(wrapper.find('.array-picture').attributes('aria-label')).toContain('Position 4 was asked for, and it does not exist: index points there.')
  })

  it('draws a ghost even for an empty array', () => {
    const wrapper = ghostOf(0, [])

    expect(wrapper.find('.array-empty').exists()).toBe(false)
    expect(wrapper.findAll('.cell.is-outside')).toHaveLength(1)
  })
})

describe('ArrayView: long arrays', () => {
  const array = { name: 'items', cells: Array.from({ length: 10 }, (unused, index) => ({ index, value: index * 11, state: 'idle' })), pointers: [], capacity: 10, moves: [], outside: null }

  it('keeps the cells in one row that scrolls inside its own box', () => {
    const wrapper = mount(ArrayView, { props: { array } })
    const box = wrapper.find('.array-scroll')

    expect(box.attributes('tabindex')).toBe('0')
    expect(box.attributes('role')).toBe('region')
    expect(box.attributes('aria-label')).toBe('The list items')
    expect(box.find('.array-picture').attributes('role')).toBe('img')
  })
})

describe('GridView', () => {
  const steps = gridWalk.trace({ grid: [[1, 2, 3], [4, 5, 6]], job: 'rows' }).steps
  const midway = steps.find((step) => step.operation === 'visit' && step.grid.rows[1][1].state === 'active')

  it('draws every value in rows, with the row numbers down the side and the column numbers along the top', () => {
    const wrapper = mount(GridView, { props: { grid: midway.grid } })

    expect(wrapper.findAll('.grid-box').map((box) => box.text())).toEqual(['1', '2', '3', '4', '5', '6'])
    expect(wrapper.findAll('.grid-head').map((head) => clean(head.text()))).toEqual(['0', '1', '2'])
    expect(wrapper.findAll('.grid-side').map((side) => clean(side.text())).map((text) => text.at(-1))).toEqual(['0', '1'])
  })

  it('marks the place being visited and the places already visited', () => {
    const wrapper = mount(GridView, { props: { grid: midway.grid } })

    expect(states(wrapper, '.grid-cell')).toEqual(['is-done', 'is-done', 'is-done', 'is-done', 'is-active', 'is-idle'])
  })

  it('labels the row being walked along', () => {
    const wrapper = mount(GridView, { props: { grid: midway.grid } })

    expect(clean(wrapper.findAll('.grid-side')[1].text())).toBe('row 1')
  })

  it('puts the whole grid into words', () => {
    const wrapper = mount(GridView, { props: { grid: midway.grid } })

    expect(wrapper.find('.grid-picture').attributes('aria-label')).toBe(
      'The grid grid has 2 rows of 3. row 0: 1 (done), 2 (done), 3 (done); row 1: 4 (done), 5 (being looked at), 6. row marks row 1.',
    )
  })

  it('labels a column when the walk goes by columns', () => {
    const byColumn = gridWalk.trace({ grid: [[1, 2], [3, 4]], job: 'columns' }).steps.find((step) => step.operation === 'next column')
    const wrapper = mount(GridView, { props: { grid: byColumn.grid } })

    expect(clean(wrapper.findAll('.grid-head')[0].text())).toBe('column 0')
  })

  it('scrolls inside its own box', () => {
    expect(mount(GridView, { props: { grid: midway.grid } }).find('.grid-scroll').attributes('tabindex')).toBe('0')
  })
})

describe('StringView', () => {
  const edit = stringEdit.trace({ word: 'cat', index: 0, letter: 'b' }).steps
  const building = edit.find((step) => step.operation === 'copy letter')

  it('draws each string as its characters, with their positions', () => {
    const wrapper = mount(StringView, { props: { strings: edit[0].strings } })

    expect(wrapper.findAll('.char-box').map((box) => box.text())).toEqual(['c', 'a', 't'])
    expect(wrapper.findAll('.char-index').map((index) => index.text())).toEqual(['0', '1', '2'])
  })

  it('marks a string that has just been made as new, and the one it replaced as no longer used', () => {
    const wrapper = mount(StringView, { props: { strings: building.strings } })
    const strings = wrapper.findAll('.string')

    expect(strings.map((string) => string.classes().find((name) => name.startsWith('is-')))).toEqual(['is-kept', 'is-old', 'is-new'])
    expect(strings.map((string) => string.find('.string-tag').exists() ? string.find('.string-tag').text() : '')).toEqual(['', 'no longer used', 'new string'])
  })

  it('never changes the original string, at any step', () => {
    for (const step of edit) {
      const word = step.strings.find((string) => string.name === 'word')
      expect(word.chars.map((char) => char.char).join('')).toBe('cat')
      expect(word.status).toBe('kept')
    }
  })

  it('shows a space as a dot, and says it is a space', () => {
    const strings = stringOps.trace({ text: 'a b', job: 'count', letter: 'b' }).steps.find((step) => step.operation === 'compare' && step.strings[0].chars[1].state === 'compared').strings
    const wrapper = mount(StringView, { props: { strings } })

    expect(wrapper.findAll('.char-box').map((box) => box.text())).toEqual(['a', '·', 'b'])
    expect(wrapper.find('.string-picture').attributes('aria-label')).toContain('position 1, a space, is being compared')
  })

  it('draws the empty string as empty, and says so', () => {
    const wrapper = mount(StringView, { props: { strings: [{ name: 'changed', chars: [], status: 'new', pointers: [] }] } })

    expect(wrapper.find('.string-empty').text()).toBe("'' empty")
    expect(wrapper.find('.string-picture').attributes('aria-label')).toBe('The string changed, a new string, just made: empty, no characters.')
  })

  it('gives every string its own box that scrolls, and its own description', () => {
    const wrapper = mount(StringView, { props: { strings: building.strings } })

    expect(wrapper.findAll('.string-scroll').map((box) => box.attributes('tabindex'))).toEqual(['0', '0', '0'])
    expect(wrapper.findAll('.string-picture').map((picture) => picture.attributes('aria-label'))).toEqual([
      "The string word: 'cat', 3 characters. position 1, 'a', is being looked at and i points here.",
      "The string changed, before, no longer used: 'b', 1 character.",
      "The string changed, a new string, just made: 'ba', 2 characters. position 1, 'a', is just changed.",
    ])
    // The name and the tag are said by the picture, so they are not read twice.
    expect(wrapper.findAll('.string-head').every((head) => head.attributes('aria-hidden') === 'true')).toBe(true)
  })

  it('puts the marks of a two-end check under the right characters', () => {
    const step = stringOps.trace({ text: 'level', job: 'palindrome', letter: 'e' }).steps.find((candidate) => candidate.operation === 'compare')
    const wrapper = mount(StringView, { props: { strings: step.strings } })

    expect(wrapper.findAll('.char').map((char) => char.findAll('.char-pointer').map((pointer) => pointer.text()).join())).toEqual(['left', '', '', '', 'right'])
  })
})

describe('the shell draws the new views', () => {
  it('draws a grid and the variables for a grid visualizer', () => {
    const trace = gridWalk.trace(gridWalk.presets[0].input)
    const wrapper = mount(VisualizerShell, { props: { title: gridWalk.title, trace, views: gridWalk.views, complexity: gridWalk.complexity } })

    expect(wrapper.find('.viz-stage .grid').exists()).toBe(true)
    expect(wrapper.find('.viz-stage .array').exists()).toBe(false)
  })

  it('draws the strings, and nothing for a step that has none', () => {
    const trace = stringEdit.trace(stringEdit.presets[0].input)
    const wrapper = mount(VisualizerShell, { props: { title: stringEdit.title, trace, views: stringEdit.views, complexity: stringEdit.complexity } })

    expect(wrapper.find('.viz-stage .strings').exists()).toBe(true)
  })
})

describe('input: a grid of numbers', () => {
  const field = { kind: 'number-grid', min: 0, max: 99, maxRows: 3, maxColumns: 4 }

  it('reads rows separated by slashes', () => {
    expect(parseField(field, '1 2 3 / 4 5 6')).toEqual({ value: [[1, 2, 3], [4, 5, 6]] })
    expect(parseField(field, '1,2/3,4')).toEqual({ value: [[1, 2], [3, 4]] })
    expect(parseField(field, '  7  ')).toEqual({ value: [[7]] })
  })

  it.each([
    ['', 'Enter at least one row of numbers'],
    ['1 2 / a b', 'Use whole numbers, with a slash between the rows'],
    ['1 / 2 / 3 / 4', 'Use at most 3 rows'],
    ['1 2 3 4 5', 'Use at most 4 numbers in a row'],
    ['1 2 / 3', 'Every row must have the same number of numbers.'],
    ['1 100', 'Every number must be from 0 to 99.'],
  ])('rejects %j and says why', (text, message) => {
    expect(parseField(field, text).error).toContain(message)
  })

  it('writes a grid back as it would be typed', () => {
    expect(formatField(field, [[1, 2], [3, 4]])).toBe('1 2 / 3 4')
    expect(parseField(field, formatField(field, [[9, 0, 1]]))).toEqual({ value: [[9, 0, 1]] })
  })
})

describe('input: text', () => {
  const field = { kind: 'text', minLength: 1, maxLength: 6 }
  const letter = { kind: 'text', minLength: 1, maxLength: 1 }

  it('takes letters and spaces, dropping spaces at the ends and keeping those inside', () => {
    expect(parseField(field, 'cat')).toEqual({ value: 'cat' })
    expect(parseField(field, '  a b ')).toEqual({ value: 'a b' })
    expect(parseField(field, 'Cat')).toEqual({ value: 'Cat' })
  })

  it.each([
    ['', 'Type at least one letter.'],
    ['   ', 'Type at least one letter.'],
    ["don't", 'Use letters and spaces only.'],
    ['a1', 'Use letters and spaces only.'],
    ['lockers', 'Use at most 6 characters'],
  ])('rejects %j and says why', (text, message) => {
    expect(parseField(field, text).error).toContain(message)
  })

  it('asks for exactly one letter when only one is allowed', () => {
    expect(parseField(letter, 'ab').error).toBe('Type a single letter.')
    expect(parseField(letter, 'b')).toEqual({ value: 'b' })
  })

  it('accepts the ready-made inputs of every string visualizer', () => {
    for (const definition of [stringEdit, stringOps]) {
      for (const preset of definition.presets) expect(inputProblem(definition.inputs, preset.input), preset.label).toBeNull()
    }
  })
})
