// The views added in step 14: a dynamic programming table, numbers as binary
// digits, a pattern looked for in a text, and stretches of a line. Each is
// mounted with a snapshot made by the recorder, as a visualizer would make it,
// and checked for what it draws and what it says in words.
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createRecorder } from '@/visualizers/trace'
import BitsView from '@/visualizers/views/BitsView.vue'
import DPTableView from '@/visualizers/views/DPTableView.vue'
import IntervalView from '@/visualizers/views/IntervalView.vue'
import PatternView from '@/visualizers/views/PatternView.vue'
import TreeDiagram from '@/visualizers/views/TreeDiagram.vue'

/** The recorder's picture of a structure, as a step would hold it. */
function snapshot(field, value) {
  const recorder = createRecorder({ code: '' })
  recorder.step({ operation: 'show', note: 'The structure as it is.', [field]: value })
  return recorder.finish({}).steps[0][field]
}

const described = (wrapper) => wrapper.find('[role="img"]').attributes('aria-label')

describe('the dynamic programming table', () => {
  const dp = snapshot('dp', {
    name: 'ways',
    rows: [
      [1, 1, 1],
      [1, 2, null],
    ],
    active: [1, 1],
    reads: [
      [0, 1],
      [1, 0],
    ],
    blocked: [],
  })

  it('draws a place for every value, the empty ones dashed, and an arrow from each place read', () => {
    const wrapper = mount(DPTableView, { props: { dp } })
    expect(wrapper.findAll('.place')).toHaveLength(6)
    expect(wrapper.findAll('.place.is-empty')).toHaveLength(1)
    expect(wrapper.findAll('.place.is-read')).toHaveLength(2)
    expect(wrapper.findAll('.dp-arrow')).toHaveLength(2)
  })

  it('says the table, the place being filled and where its value comes from, in words', () => {
    expect(described(mount(DPTableView, { props: { dp } }))).toBe('ways: a table of 2 rows and 3 columns, 5 filled. row 0: 1, 1, 1; row 1: 1, 2, empty. Now: row 1, column 1, 2, worked out from row 0, column 1 (1) and row 1, column 0 (1).')
  })

  it('draws a single row with no names down the side, and writes Infinity as ∞', () => {
    const wrapper = mount(DPTableView, { props: { dp: snapshot('dp', { name: 'fewest', rows: [[0, Infinity, 1]], path: [[0, 2]] }) } })
    expect(wrapper.findAll('.place-value').map((text) => text.text())).toEqual(['0', '∞', '1'])
    expect(described(wrapper)).toContain('a row of 3 places')
    expect(described(wrapper)).toContain('The answer is made from place 2.')
  })
})

describe('the binary digits', () => {
  const bits = snapshot('bits', {
    width: 8,
    rows: [
      { label: 'a', value: 12 },
      { label: 'b', value: 10 },
      { label: 'a & b', value: 8, role: 'result' },
    ],
    operator: '&',
    column: 3,
    changed: [3],
  })

  it('writes each number in binary digits, under the place values, with the result under a rule', () => {
    const wrapper = mount(BitsView, { props: { bits } })
    expect(wrapper.findAll('.place').map((cell) => cell.text())).toEqual(['128', '64', '32', '16', '8', '4', '2', '1'])
    expect(wrapper.findAll('.digit').slice(0, 8).map((cell) => cell.text()).join('')).toBe('00001100')
    expect(wrapper.findAll('.bits-rule')).toHaveLength(1)
    expect(wrapper.findAll('.digit.is-changed')).toHaveLength(1)
  })

  it('keeps a negative number in 32 digits, as JavaScript does', () => {
    const wide = snapshot('bits', { width: 32, rows: [{ label: '~5', value: ~5, role: 'result' }] })
    expect(wide.rows[0].digits.join('')).toBe('11111111111111111111111111111010')
  })

  it('says every row and the column being worked on', () => {
    expect(described(mount(BitsView, { props: { bits } }))).toBe('3 numbers in 8 binary digits. a: 0 0 0 0 1 1 0 0, which is 12. b: 0 0 0 0 1 0 1 0, which is 10. a & b: 0 0 0 0 1 0 0 0, which is 8, the result. The operation is AND. Working on the digit at position 3, worth 8.')
  })
})

describe('the pattern and the text', () => {
  const match = snapshot('match', { text: 'abcab', pattern: 'ab', shift: 3, compare: 1, matched: 1, state: 'match', found: [0], table: { name: 'fall back', values: [0, 0], under: 'pattern' } })

  it('lines the pattern up under the text at its shift, and marks the pair compared', () => {
    const wrapper = mount(PatternView, { props: { match } })
    const pattern = wrapper.findAll('.char.is-pattern')
    expect(pattern.map((cell) => cell.attributes('style'))).toEqual(['grid-column: 5;', 'grid-column: 6;'])
    expect(pattern[1].classes()).toContain('is-match')
    expect(wrapper.findAll('.char.is-occurrence')).toHaveLength(2)
  })

  it('says what is compared, how much matches and where the pattern was found', () => {
    expect(described(mount(PatternView, { props: { match } }))).toBe('Text "abcab", 5 letters. Pattern "ab". The pattern is placed at position 3. Comparing pattern letter 1, "b", with text letter 4, "b": they match. 1 letter matches so far. Found so far at 0. fall back: 0, 0.')
  })
})

describe('the stretches of a line', () => {
  const intervals = snapshot('intervals', { name: 'meetings', items: [[1, 3], [2, 6]], chosen: [0], rejected: [1], cursor: 3, result: [[1, 6]] })

  it('draws a bar for each stretch on its own lane, the sweep line and the result lane', () => {
    const wrapper = mount(IntervalView, { props: { intervals } })
    expect(wrapper.findAll('.bar:not(.is-result)')).toHaveLength(2)
    expect(wrapper.findAll('.bar.is-result')).toHaveLength(1)
    expect(wrapper.find('.cursor').exists()).toBe(true)
  })

  it('says every stretch, the sweep line and the result', () => {
    expect(described(mount(IntervalView, { props: { intervals } }))).toBe('meetings: 2 stretches on a line from 0 to 6. 1 to 3 (chosen); 2 to 6 (left out). A line across the stretches stands at 3. result: 1 to 6.')
  })
})

describe('calls answered from a memo', () => {
  it('are marked as remembered, not as work done again', () => {
    const tree = snapshot('tree', {
      nodes: [
        { id: 1, parent: null, label: 'fib(3)', state: 'active' },
        { id: 2, parent: 1, label: 'fib(2)', state: 'done', result: 1 },
        { id: 3, parent: 1, label: 'fib(1)', state: 'done', result: 1, repeated: true, remembered: true },
      ],
    })
    const wrapper = mount(TreeDiagram, { props: { tree, whole: tree, name: 'calls', kind: 'calls' } })
    expect(wrapper.findAll('.node-remembered')).toHaveLength(1)
    expect(wrapper.findAll('.node-again')).toHaveLength(0)
    expect(described(wrapper)).toContain('1 of them was answered from memory.')
  })
})
