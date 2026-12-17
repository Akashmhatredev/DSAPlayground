// Trees, heaps and prefix trees: the tree input, the binary search tree and
// heap operations against simple references over long random runs, the views
// that draw them, and the labs. Heap sort is checked in sorts.test.js.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import BstLab from '@/visualizers/explorers/BstLab.vue'
import { LAB_LIMIT, bstLab, heapLab, sortedArrayWork, unsortedArrayWork } from '@/visualizers/explorers/structureLabs'
import { KINDS, heapCommandTrace, isHeap, makeHeap } from '@/visualizers/heapOps'
import { formatField, parseField } from '@/visualizers/inputs'
import { createRecorder } from '@/visualizers/trace'
import { buildBST, buildTree, heightOf, inOrder } from '@/visualizers/treeOps'
import HeapView from '@/visualizers/views/HeapView.vue'
import TreeView from '@/visualizers/views/TreeView.vue'
import TrieView from '@/visualizers/views/TrieView.vue'

enableAutoUnmount(afterEach)

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definition = (id) => files[`/src/visualizers/definitions/${id}.js`]

function sequence(seed) {
  let state = seed
  return (min, max) => {
    state = (state * 1103515245 + 12345) % 2147483648
    return min + (state % (max - min + 1))
  }
}

const described = (wrapper, selector) => wrapper.find(selector).attributes('aria-label')

describe('the tree input', () => {
  const field = definition('tree-count').inputs[0]

  it('reads a tree in level order, with - for an empty place, and writes it back the same way', () => {
    expect(parseField(field, '8 3 10 1 6 - 14')).toEqual({ value: [8, 3, 10, 1, 6, null, 14] })
    expect(formatField(field, [8, 3, 10, 1, 6, null, 14])).toBe('8 3 10 1 6 - 14')
  })

  it('drops empty places at the end, and allows an empty tree', () => {
    expect(parseField(field, '5 3 - - -')).toEqual({ value: [5, 3] })
    expect(parseField(field, '')).toEqual({ value: [] })
  })

  it.each([
    ['5 - 3 1', 'Place 4 holds 1, but the place above it, place 2, is empty. A node needs a parent node.'],
    ['5 x', 'Use whole numbers, with - for an empty place, such as 4 2 6 - 3.'],
    ['5 100', 'Every number must be from 0 to 99.'],
    [Array(16).fill(1).join(' '), 'Use at most 15 places, so that every step stays easy to follow.'],
  ])('refuses %j and says why', (text, error) => {
    expect(parseField(field, text).error).toBe(error)
  })
})

describe('the binary tree snapshot', () => {
  const step = (bintree) => {
    const recorder = createRecorder({ code: 'let x = 1' })
    recorder.step({ operation: 'a', note: 'a', bintree })
    return recorder.finish({}).steps[0].bintree
  }

  it('works out every depth from the top, and gives columns by in-order when none are given', () => {
    const tree = step({ name: 't', root: 'a', nodes: [{ id: 'a', value: 2, left: 'b', right: 'c' }, { id: 'b', value: 1, left: null, right: null }, { id: 'c', value: 3, left: null, right: null }] })
    expect(tree.nodes.map((node) => [node.value, node.depth, node.slot])).toEqual([
      [2, 0, 1],
      [1, 1, 0],
      [3, 1, 2],
    ])
  })

  it('marks a node the top cannot reach with no depth, so it is drawn below the tree', () => {
    const tree = step({ name: 't', root: 'a', nodes: [{ id: 'a', value: 2, left: null, right: null }, { id: 'b', value: 9, left: null, right: null }] })
    expect(tree.nodes.find((node) => node.id === 'b').depth).toBeNull()
  })
})

describe('binary search trees', () => {
  const after = (values, id, value) => bstLab.run(values, id, { value })

  it('keep their order and their values the same as a Set over 600 random inserts, removes and searches', () => {
    const pick = sequence(23)
    let values = []
    const set = new Set()
    for (let round = 0; round < 600; round += 1) {
      const value = pick(0, 12)
      const id = ['insert', 'insert', 'remove', 'search'][pick(0, 3)]
      if (id === 'insert' && !set.has(value) && set.size >= LAB_LIMIT) continue
      const outcome = after(values, id, value)
      if (id === 'insert') set.add(value)
      if (id === 'remove') set.delete(value)
      values = outcome.state
      const { root } = buildBST(values)
      // The tree's in-order is the sorted set: every value once, and the order rule holds everywhere.
      expect(inOrder(root), `${id} ${value}`).toEqual([...set].sort((a, b) => a - b))
      if (id === 'search') expect(outcome.trace.result.answer).toBe(set.has(value))
    }
  })

  it('show which of the three cases a delete is', () => {
    const tree = [8, 3, 10, 1, 6, 14, 4, 7]
    const cases = [4, 10, 3].map((value) => definition('bst-delete').trace({ values: tree, value }).result.text)
    expect(cases[0]).toContain('no children')
    expect(cases[1]).toContain('one child')
    expect(cases[2]).toContain('two children')
  })

  it('turn into a long thin line when the values go in sorted: the worst case', () => {
    expect(heightOf(buildBST([1, 2, 3, 4, 5, 6, 7, 8]).root)).toBe(7)
    expect(heightOf(buildBST([4, 2, 6, 1, 3, 5, 7, 8]).root)).toBe(3)
  })

  it('give the very same tree back when their pre-order is inserted into an empty tree, which is how the tree builder keeps them', () => {
    const shape = (node) => (node ? `(${shape(node.left)} ${node.value} ${shape(node.right)})` : '.')
    const pick = sequence(61)
    for (let round = 0; round < 200; round += 1) {
      const start = Array.from({ length: pick(0, 8) }, () => pick(0, 40))
      expect(shape(buildBST(bstLab.initial({ ...bstLab.defaults, start })).root), JSON.stringify(start)).toBe(shape(buildBST(start).root))
    }
  })

  it('keep the in-order the same through a rotation, while the height can drop', () => {
    const trace = definition('tree-rotation').trace({ values: [3, 2, 1], direction: 'right' })
    expect(trace.steps.at(-1).printed).toEqual(['1 2 3', '1 2 3'])
    expect(trace.result.answer[0]).toBe(1)
    expect(trace.steps.filter((one) => one.bintree.rewired.length > 0)).toHaveLength(2)
  })
})

describe('heaps', () => {
  for (const kind of ['min', 'max']) {
    it(`keep the heap rule after every one of 800 random inserts and takes: ${kind}-heap`, () => {
      const pick = sequence(kind.length * 37)
      let heap = []
      const reference = []
      const best = () => (kind === 'min' ? Math.min(...reference) : Math.max(...reference))
      for (let round = 0; round < 800; round += 1) {
        if (pick(0, 2) > 0 || reference.length === 0) {
          const value = pick(0, 50)
          heap = heapCommandTrace(heap, kind, 'insert', value).heap
          reference.push(value)
        } else {
          const outcome = heapCommandTrace(heap, kind, 'extract')
          expect(Number(outcome.printed[0])).toBe(best())
          reference.splice(reference.indexOf(best()), 1)
          heap = outcome.heap
        }
        expect(isHeap(heap, kind), JSON.stringify(heap)).toBe(true)
        expect([...heap].sort((a, b) => a - b)).toEqual([...reference].sort((a, b) => a - b))
      }
    })
  }

  it('give back their values in sorted order when taken from the top one by one', () => {
    const heap = makeHeap([7, 3, 9, 1, 5, 8, 3], 'min')
    expect(definition('heap-extract').trace({ values: [7, 3, 9, 1, 5, 8, 3], kind: 'min', times: 7 }).result.answer).toEqual(['1', '3', '3', '5', '7', '8', '9'])
    expect(isHeap(heap, 'min')).toBe(true)
  })

  it('draw the tree and the array from the same cells, so they always agree', () => {
    const steps = definition('heap-insert').trace({ values: [7, 3, 9, 1, 5], kind: 'min' }).steps
    for (const one of steps) {
      const wrapper = mount(HeapView, { props: { heap: one.heap } })
      const tree = wrapper.findAll('.node .node-value').map((text) => text.text())
      const array = wrapper.findAll('.cell .cell-box').map((cell) => cell.text())
      expect(tree.sort()).toEqual([...array].sort())
      const treeStates = wrapper.findAll('.node').map((node) => node.classes().find((name) => name.startsWith('is-') && name !== 'is-loose'))
      const arrayStates = wrapper.findAll('.cell').map((cell) => cell.classes().find((name) => name.startsWith('is-') && name !== 'is-empty' && name !== 'is-moved'))
      expect(treeStates).toEqual(arrayStates)
    }
  })

  it('label every node of the tree with its position in the array', () => {
    const wrapper = mount(HeapView, { props: { heap: definition('heap-check').trace({ items: [1, 3, 2, 7], kind: 'min' }).steps[0].heap } })
    expect(wrapper.findAll('.node-note').map((note) => note.text())).toEqual(['[0]', '[1]', '[2]', '[3]'])
  })
})

describe('the views', () => {
  it('draw a binary tree with its links, the names over its nodes and the visit order', () => {
    const trace = definition('tree-traversal').trace({ tree: [8, 3, 10, 1, 6, null, 14], order: 'in' })
    const middle = trace.steps.find((one) => one.bintree.visit.length === 3)
    const wrapper = mount(TreeView, { props: { tree: middle.bintree } })
    expect(wrapper.findAll('.node')).toHaveLength(6)
    expect(wrapper.findAll('.edge')).toHaveLength(5)
    expect(wrapper.findAll('.visit-item').map((item) => item.text())).toEqual(['1', '3', '6'])
    expect(described(wrapper, 'svg')).toContain('8: left 3 and right 10')
    expect(described(wrapper, 'svg')).toContain('Visited so far, in order: 1, 3, 6.')
  })

  it('keep a node in its column when the links change, and mark the links just changed', () => {
    const trace = definition('tree-rotation').trace({ values: [3, 2, 1], direction: 'right' })
    const columns = (one) => Object.fromEntries(one.bintree.nodes.map((node) => [node.value, node.slot]))
    expect(columns(trace.steps[0])).toEqual(columns(trace.steps.at(-1)))
    const relink = trace.steps.find((one) => one.bintree.rewired.length > 0)
    expect(mount(TreeView, { props: { tree: relink.bintree } }).findAll('.edge.is-rewired').length).toBeLessThanOrEqual(1)
  })

  it('draw a prefix tree with a second ring where a word ends, and say which words are stored', () => {
    const trace = definition('trie-ops').trace(definition('trie-ops').presets[0].input)
    const whole = trace.steps.at(-1).trie.nodes.map(({ id, parent }) => ({ id, parent }))
    const wrapper = mount(TrieView, { props: { trie: trace.steps.at(-1).trie, whole } })
    expect(wrapper.findAll('.node-ring')).toHaveLength(3)
    expect(described(wrapper, 'svg')).toContain('Words stored: car, card and cat.')
  })

  it('tell a whole word from a beginning when searching a prefix tree', () => {
    const insert = (word) => ({ command: 'insert', args: [word] })
    const trace = definition('trie-ops').trace({ commands: [insert('card'), { command: 'search', args: ['car'] }, { command: 'prefix', args: ['car'] }] })
    expect(trace.result.answer).toEqual(['false', 'true', 'card'])
  })
})

describe('the labs', () => {
  it('count a sorted array doing the same job by running it, for the tree builder', () => {
    expect(sortedArrayWork([1, 3, 6, 8], 'insert', 2)).toMatchObject({ steps: 6, words: '3 moves and 3 other steps' })
    expect(sortedArrayWork([1, 3, 6, 8], 'search', 6).steps).toBe(2)
  })

  it('count an array in no order doing the same job, for the heap lab', () => {
    expect(unsortedArrayWork([5, 2, 9], 'extract')).toMatchObject({ steps: 4, words: '3 looks and 1 move' })
    expect(unsortedArrayWork([5, 2, 9], 'insert', 1).steps).toBe(1)
    expect(heapLab.run([2, 5, 3], 'peek', {}).entry.ours.steps).toBe(1)
  })

  it('build a tree from the learner’s values, and refuse to grow past the lab’s limit', () => {
    const full = bstLab.initial({ ...bstLab.defaults, start: [8, 4, 12, 2, 6, 10, 14, 1] })
    expect(bstLab.run(full, 'insert', { value: 3 }).entry.refused).toContain(`at most ${LAB_LIMIT} items`)
    expect(KINDS.min.above(1, 2)).toBe(true)
  })

  it('offer ready-made starts, one of them a long thin line, and start again from the one chosen', async () => {
    const thin = bstLab.presets.find((preset) => preset.label.includes('long thin'))
    expect(heightOf(buildBST(thin.start).root)).toBe(thin.start.length - 1)
    expect(Math.max(...bstLab.presets.map((preset) => preset.start.length))).toBeLessThanOrEqual(LAB_LIMIT)
    const wrapper = mount(BstLab, { props: { title: 'The tree builder', settings: bstLab.defaults, editable: true }, attachTo: document.body })
    await flushPromises()
    const button = wrapper.findAll('.lab-presets button').find((one) => one.text() === thin.label)
    await button.trigger('click')
    await flushPromises()
    expect(wrapper.find('.lab-start input').element.value).toBe(thin.start.join(', '))
    expect(wrapper.text()).toContain(`${thin.start.join(' ')} in order, height ${thin.start.length - 1}`)
    expect(button.attributes('aria-pressed')).toBe('true')
    wrapper.unmount()
  })

  it('run an insert from its controls, and keep a record of both counts', async () => {
    const wrapper = mount(BstLab, { props: { title: 'The tree builder', settings: bstLab.defaults, editable: true }, attachTo: document.body })
    await flushPromises()
    await wrapper.find('form.lab-run').trigger('submit')
    await flushPromises()
    expect(wrapper.emitted('finished')).toHaveLength(1)
    expect(wrapper.find('.explorer-verdict').text()).toContain('Binary search tree: 3 nodes looked at, 1 link changed.')
    expect(wrapper.findAll('.lab-table tbody tr')).toHaveLength(1)
    wrapper.unmount()
  })

  it('build real trees the way the code shown builds them', () => {
    const { root } = buildTree([8, 3, 10, null, 6])
    expect(inOrder(root)).toEqual([3, 6, 8, 10])
  })
})
