// Functions that call themselves: the call tracker (src/visualizers/recursion.js),
// the rules every trace of one must keep, the layout of a tree of calls, and
// the views that draw calls, trees and boards.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import VisualizerShell from '@/visualizers/VisualizerShell.vue'
import { MAX_CALLS, TooManyCallsError, callLabel, createCallTracker } from '@/visualizers/recursion'
import { layoutTree } from '@/visualizers/treeLayout'
import BacktrackingTreeView from '@/visualizers/views/BacktrackingTreeView.vue'
import BoardView from '@/visualizers/views/BoardView.vue'
import CallStackView from '@/visualizers/views/CallStackView.vue'
import RecursionTreeView from '@/visualizers/views/RecursionTreeView.vue'

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definition = (id) => files[`/src/visualizers/definitions/${id}.js`]

enableAutoUnmount(afterEach)

// The visualizers that show calls, and inputs that reach every case they have.
const RECURSIVE = {
  'open-dolls': [1, 2, 4, 7].map((size) => ({ size })),
  'sum-list': [[], [5], [3, 5, 2], [1, -2, 3, -4, 5, -6]].map((numbers) => ({ numbers })),
  'missing-base-case': [1, 3, 5].flatMap((start) => ['with', 'without'].map((version) => ({ start, version }))),
  factorial: [0, 1, 2, 5, 7].map((n) => ({ n })),
  fibonacci: [0, 1, 2, 4, 6].map((n) => ({ n })),
  power: [0, 1, 5, 12].flatMap((exponent) => ['recursive', 'loop', 'halving'].map((method) => ({ base: 3, exponent, method }))),
  maze: definition('maze').presets.map((preset) => preset.input),
  subsets: [[], [4], [1, 2, 3], [1, 2, 3, 4], [2, 2]].map((items) => ({ items })),
  // Step 14: counting inversions by merge sort. (The segment tree makes a fresh top-level call for
  // each command, which the one-top-call checks here do not allow; patterns.test.js checks its calls.)
  inversions: definition('inversions').presets.map((preset) => preset.input),
  permutations: [[7], [1, 2], [1, 2, 3], [4, 4, 5]].map((items) => ({ items })),
  'n-queens': [1, 2, 3, 4].flatMap((n) => ['all', 'first'].map((mode) => ({ n, mode }))),
}

const traces = Object.entries(RECURSIVE).flatMap(([id, inputs]) => inputs.map((input) => [id, input, definition(id).trace(input)]))
const ids = (step) => step.calls.map((frame) => frame.id)

describe('the call tracker', () => {
  it('keeps the calls in progress and the tree of calls in step', () => {
    const calls = createCallTracker()
    const outer = calls.call('fact', { n: 2 })
    const inner = calls.call('fact', { n: 1 })

    expect(calls.depth).toBe(2)
    expect(calls.current).toBe(inner)
    let { calls: frames, tree } = calls.snapshot()
    expect(frames.map((frame) => [frame.label, frame.state, frame.note])).toEqual([
      ['fact(2)', 'waiting', 'waiting for fact(1)'],
      ['fact(1)', 'active', ''],
    ])
    expect(tree.nodes.map((node) => [node.id, node.parent, node.state])).toEqual([
      [outer, null, 'waiting'],
      [inner, outer, 'active'],
    ])

    calls.returning(inner, 1)
    expect(calls.snapshot().calls[1]).toMatchObject({ state: 'returning', note: 'returns 1' })
    calls.leave(inner, 1)
    ;({ calls: frames, tree } = calls.snapshot())
    expect(frames.map((frame) => frame.state)).toEqual(['active'])
    expect(tree.nodes[1]).toMatchObject({ state: 'done', result: '1' })
    expect(calls.made).toBe(2)
  })

  it('refuses to finish a call while a later one is still running', () => {
    const calls = createCallTracker()
    const outer = calls.call('f', { n: 1 })
    calls.call('f', { n: 0 })

    expect(() => calls.leave(outer, 0)).toThrow('cannot finish')
    expect(() => calls.returning(outer, 0)).toThrow('not the one running')
  })

  it('marks calls with the same arguments as an earlier call, and lets a call end as a dead end or an answer', () => {
    const calls = createCallTracker()
    const first = calls.call('fib', { n: 1 })
    calls.leave(first, 1)
    const again = calls.call('fib', { n: 1 })
    calls.leave(again, 1, { state: 'solution' })

    expect(calls.repeated).toBe(1)
    expect(calls.snapshot().tree.nodes.map((node) => [node.repeated, node.state])).toEqual([
      [false, 'done'],
      [true, 'solution'],
    ])
  })

  it('stops a run that makes too many calls', () => {
    const calls = createCallTracker()
    for (let made = 0; made < MAX_CALLS; made += 1) calls.call('f', { made })
    expect(() => calls.call('f', { made: MAX_CALLS })).toThrow(TooManyCallsError)
  })

  it('writes a call the way it is written in code', () => {
    expect(callLabel('power', { base: 2, exponent: 5 })).toBe('power(2, 5)')
    expect(callLabel('sum', { list: [1, 2] })).toBe('sum([1, 2])')
  })
})

describe('every trace of a function that calls itself', () => {
  it.each(traces)('%s %j: calls start and finish one at a time, last started first finished', (id, input, trace) => {
    const seen = new Set()
    let previous = []
    for (const step of trace.steps.filter((candidate) => candidate.calls)) {
      const now = ids(step)
      // What is left of the earlier calls is the bottom of the pile, in the same order...
      const kept = now.filter((callId) => previous.includes(callId))
      expect(previous.slice(0, kept.length)).toEqual(kept)
      expect(now.slice(0, kept.length)).toEqual(kept)
      // ...and anything new on top is a call never seen before.
      for (const callId of now.slice(kept.length)) {
        expect(seen.has(callId)).toBe(false)
        seen.add(callId)
      }
      // At most one call finishes, and at most one starts, between two steps.
      expect(previous.length - kept.length).toBeLessThanOrEqual(1)
      expect(now.length - kept.length).toBeLessThanOrEqual(1)
      previous = now
    }
  })

  it.each(traces)('%s %j: only the newest call runs, every other call waits for it', (id, input, trace) => {
    for (const step of trace.steps.filter((candidate) => candidate.calls?.length)) {
      const states = step.calls.map((frame) => frame.state)
      expect(states.slice(0, -1).every((state) => state === 'waiting')).toBe(true)
      expect(['active', 'returning']).toContain(states.at(-1))
    }
  })

  it.each(traces)('%s %j: the running call is the active call in the tree', (id, input, trace) => {
    for (const step of trace.steps.filter((candidate) => candidate.calls?.length && candidate.tree)) {
      const top = step.calls.at(-1)
      const node = step.tree.nodes.find((candidate) => candidate.id === top.id)
      expect(node.state).toBe('active')
      expect(step.tree.nodes.filter((candidate) => candidate.state === 'active')).toHaveLength(1)
      for (const frame of step.calls) expect(step.tree.nodes.some((candidate) => candidate.id === frame.id)).toBe(true)
    }
  })

  it.each(traces)('%s %j: every call finishes by the end, except the one shown never ending', (id, input, trace) => {
    const last = trace.steps.at(-1)
    if (id === 'missing-base-case' && input.version === 'without') {
      expect(last.calls).toHaveLength(10)
      return
    }
    expect(last.calls).toEqual([])
    expect(last.tree.nodes.every((node) => node.state !== 'active' && node.state !== 'waiting')).toBe(true)
  })

  it.each(traces)('%s %j: every call in the tree hangs under a call made before it', (id, input, trace) => {
    const { nodes } = trace.steps.at(-1).tree
    nodes.forEach((node, position) => {
      if (node.parent === null) expect(position).toBe(0)
      else expect(nodes.slice(0, position).some((earlier) => earlier.id === node.parent)).toBe(true)
    })
  })
})

describe('the depth and the number of calls are the real ones', () => {
  const deepest = (trace) => Math.max(...trace.steps.map((step) => step.calls?.length ?? 0))
  const made = (trace) => trace.steps.at(-1).tree.nodes.length

  it('opens one call per doll, per item, per number', () => {
    for (const size of [1, 4, 7]) expect(deepest(definition('open-dolls').trace({ size }))).toBe(size)
    for (const numbers of [[], [1, 2, 3]]) expect(deepest(definition('sum-list').trace({ numbers }))).toBe(numbers.length + 1)
    for (const n of [0, 1, 4, 7]) expect(deepest(definition('factorial').trace({ n }))).toBe(Math.max(n, 1))
    for (const start of [1, 5]) expect(deepest(definition('missing-base-case').trace({ start, version: 'with' }))).toBe(start + 1)
  })

  it('makes the calls the rule of each function says', () => {
    const fibCalls = (n) => (n <= 1 ? 1 : 1 + fibCalls(n - 1) + fibCalls(n - 2))
    for (let n = 0; n <= 6; n += 1) {
      const trace = definition('fibonacci').trace({ n })
      expect(made(trace)).toBe(fibCalls(n))
      expect(deepest(trace)).toBe(Math.max(n, 1))
      // Only fib(0) to fib(n) are different calls; every other call repeats one of them.
      expect(trace.steps.at(-1).tree.nodes.filter((node) => node.repeated)).toHaveLength(fibCalls(n) - Math.min(n + 1, fibCalls(n)))
    }
    for (const exponent of [0, 1, 5, 12]) {
      expect(made(definition('power').trace({ base: 2, exponent, method: 'recursive' }))).toBe(exponent + 1)
      expect(made(definition('power').trace({ base: 2, exponent, method: 'loop' }))).toBe(1)
      expect(made(definition('power').trace({ base: 2, exponent, method: 'halving' }))).toBe(exponent === 0 ? 1 : Math.floor(Math.log2(exponent)) + 2)
    }
  })

  it('finds 2 to the n subsets and n factorial arrangements, each a complete answer in the tree', () => {
    for (const items of [[], [1], [1, 2, 3], [1, 2, 3, 4]]) {
      const { nodes } = definition('subsets').trace({ items }).steps.at(-1).tree
      expect(nodes.filter((node) => node.state === 'solution')).toHaveLength(2 ** items.length)
      expect(nodes).toHaveLength(2 ** (items.length + 1) - 1)
    }
    for (const [items, count] of [[[1], 1], [[1, 2], 2], [[1, 2, 3], 6]]) {
      const { nodes } = definition('permutations').trace({ items }).steps.at(-1).tree
      expect(nodes.filter((node) => node.state === 'solution')).toHaveLength(count)
    }
  })

  it('places queens in the known number of ways, and shows dead ends', () => {
    const known = { 1: 1, 2: 0, 3: 0, 4: 2 }
    for (const n of [1, 2, 3, 4]) {
      const trace = definition('n-queens').trace({ n, mode: 'all' })
      const { nodes } = trace.steps.at(-1).tree
      expect(nodes.filter((node) => node.state === 'solution' && node.label.split(',').length === n)).toHaveLength(known[n])
      if (n > 1) expect(nodes.some((node) => node.state === 'dead')).toBe(true)
    }
    expect(made(definition('n-queens').trace({ n: 4, mode: 'all' }))).toBe(17)
    expect(made(definition('n-queens').trace({ n: 4, mode: 'first' }))).toBe(9)
  })

  it('shows no two queens attacking each other on any board, at any step', () => {
    for (const n of [1, 2, 3, 4]) {
      for (const step of definition('n-queens').trace({ n, mode: 'all' }).steps) {
        const queens = step.board.cells.flatMap((row, r) => row.flatMap((cell, c) => (cell.mark === 'queen' ? [[r, c]] : [])))
        for (const [r, c] of queens) {
          for (const [r2, c2] of queens) {
            if (r === r2 && c === c2) continue
            expect(r !== r2 && c !== c2 && Math.abs(r - r2) !== Math.abs(c - c2)).toBe(true)
          }
        }
      }
    }
  })

  it('walks a maze along open squares only, never entering a square twice', () => {
    for (const input of RECURSIVE.maze) {
      const trace = definition('maze').trace(input)
      const entered = trace.steps.filter((step) => step.operation === 'move').map((step) => step.calls.at(-1).label)
      expect(new Set(entered).size).toBe(entered.length)
      for (const step of trace.steps) {
        step.board.cells.forEach((row, r) =>
          row.forEach((cell, c) => {
            if (cell.state === 'path' || cell.state === 'current') expect(input.maze[r][c]).toBe(0)
          }),
        )
      }
    }
  })
})

describe('layoutTree', () => {
  it('puts each last-level call in its own column, and every call above its own calls', () => {
    const nodes = [
      { id: 1, parent: null },
      { id: 2, parent: 1 },
      { id: 3, parent: 2 },
      { id: 4, parent: 2 },
      { id: 5, parent: 1 },
    ]
    const { places, columns, rows } = layoutTree(nodes)

    expect(columns).toBe(3)
    expect(rows).toBe(3)
    expect(places.get(3)).toEqual({ column: 0, row: 2 })
    expect(places.get(4)).toEqual({ column: 1, row: 2 })
    expect(places.get(2)).toEqual({ column: 0.5, row: 1 })
    expect(places.get(5)).toEqual({ column: 2, row: 1 })
    expect(places.get(1)).toEqual({ column: 1.25, row: 0 })
  })

  it('never puts two calls in the same place, for every tree the visualizers draw', () => {
    for (const [, , trace] of traces) {
      const { nodes } = trace.steps.at(-1).tree
      const { places } = layoutTree(nodes)
      const spots = nodes.map((node) => `${places.get(node.id).column}:${places.get(node.id).row}`)
      expect(new Set(spots).size).toBe(spots.length)
    }
  })

  it('copes with a tree deeper than any a learner can make', () => {
    const nodes = Array.from({ length: 5000 }, (unused, index) => ({ id: index, parent: index === 0 ? null : index - 1 }))
    expect(layoutTree(nodes).rows).toBe(5000)
  })
})

describe('the views', () => {
  const factorial = definition('factorial').trace({ n: 3 })
  const middle = factorial.steps.find((step) => step.calls.length === 3)

  it('CallStackView draws the newest call on top and says what each one is doing', () => {
    const wrapper = mount(CallStackView, { props: { calls: middle.calls } })

    expect(wrapper.findAll('.frame-label').map((label) => label.text())).toEqual(['factorial(1)', 'factorial(2)', 'factorial(3)'])
    expect(wrapper.findAll('.frame').map((frame) => frame.classes().find((name) => name.startsWith('is-')))).toEqual(['is-active', 'is-waiting', 'is-waiting'])
    expect(wrapper.find('.frame.is-waiting .frame-note').text()).toBe('waiting for factorial(1)')
    expect(wrapper.find('[role="img"]').attributes('aria-label')).toBe(
      '3 calls are in progress, the newest first: factorial(1), running now; factorial(2), waiting for factorial(1); factorial(3), waiting for factorial(2).',
    )
    expect(wrapper.find('.calls-count').text()).toBe('3 calls open')
  })

  it('CallStackView says plainly when nothing is running', () => {
    const wrapper = mount(CallStackView, { props: { calls: [] } })

    expect(wrapper.find('[role="img"]').attributes('aria-label')).toBe('No calls are in progress.')
    expect(wrapper.find('.calls-empty').exists()).toBe(true)
  })

  it('RecursionTreeView draws the calls made so far, in the places of the whole tree, with repeats marked', () => {
    const trace = definition('fibonacci').trace({ n: 4 })
    const whole = trace.steps.at(-1).tree
    const early = mount(RecursionTreeView, { props: { tree: trace.steps[2].tree, whole } })
    const late = mount(RecursionTreeView, { props: { tree: whole, whole } })

    expect(early.findAll('.node')).toHaveLength(trace.steps[2].tree.nodes.length)
    expect(late.findAll('.node')).toHaveLength(9)
    expect(late.findAll('.node-again')).toHaveLength(4)
    expect(late.findAll('.edge')).toHaveLength(8)
    // A node is in the same place early and late: nothing moves as the tree grows.
    expect(early.find('.node-box').attributes('x')).toBe(late.find('.node-box').attributes('x'))
    expect(late.find('svg').attributes('aria-label')).toContain('9 calls so far. 4 of them repeat a call made before.')
    expect(late.find('svg').attributes('width')).toMatch(/^\d+$/)
  })

  it('BacktrackingTreeView labels each choice and marks dead ends and answers', () => {
    const trace = definition('n-queens').trace({ n: 4, mode: 'all' })
    const whole = trace.steps.at(-1).tree
    const wrapper = mount(BacktrackingTreeView, { props: { tree: whole, whole } })

    expect(wrapper.find('.tree-name').text()).toBe('Every choice tried so far')
    expect(wrapper.findAll('.node-choice').map((label) => label.text())).toContain('column 1')
    expect(wrapper.findAll('.node.is-dead .node-cross').length).toBeGreaterThan(0)
    expect(wrapper.findAll('.node.is-solution')).toHaveLength(2)
    expect(wrapper.findAll('.node-again')).toHaveLength(0)
    expect(wrapper.find('svg').attributes('aria-label')).toContain('dead end')
  })

  it('BoardView draws walls, queens and the state of every square, in words as well', () => {
    const maze = definition('maze').trace({ maze: definition('maze').presets[0].input.maze, order: 'right' })
    const middle = maze.steps.find((step) => step.board.cells.flat().some((cell) => cell.state === 'dead'))
    const board = mount(BoardView, { props: { board: middle.board } })

    expect(board.findAll('.square')).toHaveLength(16)
    expect(board.findAll('.square.mark-wall')).toHaveLength(5)
    expect(board.findAll('.square-letter').map((letter) => letter.text())).toEqual(['S', 'E'])
    expect(board.find('[role="img"]').attributes('aria-label')).toMatch(/ruled out/)

    const queens = definition('n-queens').trace({ n: 4, mode: 'first' })
    const solved = mount(BoardView, { props: { board: queens.steps.at(-1).board } })
    expect(solved.findAll('.square-queen')).toHaveLength(4)
    expect(solved.find('[role="img"]').attributes('aria-label')).toContain('row 0 column 1: queen')
  })

  it('the shell fetches these views when a visualizer needs them, and draws them', async () => {
    const trace = definition('fibonacci').trace({ n: 3 })
    const wrapper = mount(VisualizerShell, {
      props: { title: 'Fibonacci', trace, views: ['tree', 'calls'], complexity: definition('fibonacci').complexity },
    })
    await vi.dynamicImportSettled()
    await flushPromises()

    expect(wrapper.find('.tree svg').exists()).toBe(true)
    expect(wrapper.find('.calls').exists()).toBe(true)
    expect(wrapper.find('.viz-facts').text()).toContain(trace.counted)
  })
})
