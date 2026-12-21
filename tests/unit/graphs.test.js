// Graphs: the graph input, where nodes are drawn, the graph visualizers checked
// against each other and against plain references over many random graphs,
// the views that draw graphs, distances, priority queues and union-find, and
// the graph lab.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import GraphLab from '@/visualizers/explorers/GraphLab.vue'
import { graphLab, tableWork } from '@/visualizers/explorers/structureLabs'
import { layoutGraph } from '@/visualizers/graphLayout'
import { everySpanningTree, graphField, makeValue, randomGraph, trueDistances } from '@/visualizers/graphOps'
import { formatField, inputProblem, parseField } from '@/visualizers/inputs'
import { createRecorder } from '@/visualizers/trace'
import DistanceView from '@/visualizers/views/DistanceView.vue'
import ForestView from '@/visualizers/views/ForestView.vue'
import GraphView from '@/visualizers/views/GraphView.vue'
import GridView from '@/visualizers/views/GridView.vue'
import PriorityQueueView from '@/visualizers/views/PriorityQueueView.vue'

enableAutoUnmount(afterEach)

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definition = (id) => files[`/src/visualizers/definitions/${id}.js`]

/** Repeatable, well-spread "random" numbers (mulberry32). */
function wellSpread(seed) {
  let state = seed >>> 0
  return (min, max) => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return min + Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min + 1))
  }
}

/** The recorder's picture of a graph, as a step would hold it. */
function snapshot(field, value) {
  const recorder = createRecorder({ code: '' })
  recorder.step({ operation: 'show', note: 'The structure as it is.', [field]: value })
  return recorder.finish({}).steps[0][field]
}

const described = (wrapper) => wrapper.find('[role="img"]').attributes('aria-label')

describe('the graph input', () => {
  const both = graphField({ directed: false, weighted: true, min: 1, max: 20 })
  const either = graphField({ directed: 'either' })

  it('reads links in the order typed, the nodes in alphabetical order, and writes them back the same way', () => {
    const { value } = parseField(both, 'C-A 4, A-B 2, E')
    expect(value).toEqual({ directed: false, nodes: ['A', 'B', 'C', 'E'], links: [['C', 'A', 4], ['A', 'B', 2]] })
    expect(formatField(both, value)).toBe('C-A 4, A-B 2, E')
  })

  it('lets the arrows decide when the field allows either, and takes small letters as capitals', () => {
    expect(parseField(either, 'a>b, b>c').value).toEqual({ directed: true, nodes: ['A', 'B', 'C'], links: [['A', 'B'], ['B', 'C']] })
    expect(parseField(either, 'A-B').value.directed).toBe(false)
  })

  it.each([
    [both, 'A-A 3', 'A-A joins A to itself. A link must join two different nodes.'],
    [both, 'A-B', 'Give every link a weight from 1 to 20, such as A-B 4.'],
    [both, 'A-B 30', 'Every weight must be from 1 to 20.'],
    [both, 'A-B 3, B-A 4', 'The link between B and A appears twice. B-A and A-B are the same link.'],
    [both, 'A>B 3', 'Links here go both ways: write A-B.'],
    [either, 'A-B, B>C', 'Use - for every link (both ways) or > for every link (one way), not a mix of the two.'],
    [either, 'A-B 3', 'Links here have no weights: write A-B.'],
    [either, 'A to B', '"A to B" is not a node or a link. Write each link like A-B, with commas between them.'],
    [either, '', 'Enter at least one link, such as A-B.'],
    [either, 'A-B, C-D, E-F, G-H', 'Use at most 7 nodes, so that every step stays easy to follow.'],
  ])('refuses what breaks the rules, and says why', (field, text, error) => {
    expect(parseField(field, text).error).toBe(error)
  })

  it('refuses a ready-made graph that typing would not give', () => {
    expect(inputProblem([either], { graph: { directed: false, nodes: ['B', 'A'], links: [['A', 'B']] } })).toMatch(/not written as typing it would give it/)
    expect(inputProblem([either], { graph: makeValue(false, [['A', 'B']]) })).toBeNull()
  })
})

describe('where the nodes are drawn', () => {
  it('is the same every time for the same graph, inside the box, with no two nodes on top of each other', () => {
    const pick = wellSpread(7)
    for (let round = 0; round < 300; round += 1) {
      const graph = randomGraph({ directed: pick(0, 1) === 1, maxNodes: 8, maxLinks: 12, minNodes: 1 }, pick)
      const links = graph.links.map(([a, b]) => [a, b])
      const places = layoutGraph(graph.nodes, links)
      expect([...layoutGraph(graph.nodes, links)]).toEqual([...places])
      const points = [...places.values()]
      for (const { x, y } of points) {
        expect(x).toBeGreaterThanOrEqual(30 - 0.5)
        expect(x).toBeLessThanOrEqual(340 - 30 + 0.5)
        expect(y).toBeGreaterThanOrEqual(30 - 0.5)
        expect(y).toBeLessThanOrEqual(240 - 30 + 0.5)
      }
      for (let a = 0; a < points.length; a += 1) {
        for (let b = a + 1; b < points.length; b += 1) expect(Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y), JSON.stringify(graph)).toBeGreaterThan(36)
      }
      // The narrowest layout, for a phone 320 pixels wide: still no circle on another (they are 34 across).
      const narrow = [...layoutGraph(graph.nodes, links, { width: 190 }).values()]
      for (const { x } of narrow) expect(x).toBeLessThanOrEqual(190 - 30 + 0.5)
      for (let a = 0; a < narrow.length; a += 1) {
        for (let b = a + 1; b < narrow.length; b += 1) expect(Math.hypot(narrow[a].x - narrow[b].x, narrow[a].y - narrow[b].y), JSON.stringify(graph)).toBeGreaterThan(36)
      }
    }
  })
})

describe('the graph visualizers, checked against each other', () => {
  const pick = wellSpread(41)
  const weighted = (options) => Array.from({ length: 150 }, () => randomGraph({ weighted: true, min: 0, max: 20, maxNodes: 6, maxLinks: 9, ...options }, pick))

  it('visit nodes in breadth-first search nearest first: no node is further from the start than one visited after it', () => {
    for (let round = 0; round < 200; round += 1) {
      const graph = randomGraph({ directed: pick(0, 1) === 1, maxNodes: 7, maxLinks: 10 }, pick)
      const start = graph.nodes[0]
      const order = definition('bfs').trace({ graph, start }).result.answer
      const away = trueDistances({ ...graph, links: graph.links.map(([a, b]) => [a, b, 1]) }, start).dist
      expect(order.map((node) => away.get(node))).toEqual([...order.map((node) => away.get(node))].sort((a, b) => a - b))
      // Depth first reaches exactly the same nodes, in another order.
      expect([...definition('dfs').trace({ graph, start, method: 'calls' }).result.answer].sort()).toEqual([...order].sort())
      expect(graph.nodes.filter((node) => away.get(node) < Infinity).sort()).toEqual([...order].sort())
    }
  })

  it('give a topological order in which every link points forward, or refuse a graph with a cycle', () => {
    const seen = { cyclic: 0, ordered: 0 }
    for (let round = 0; round < 300; round += 1) {
      const graph = randomGraph({ directed: true, maxNodes: 7, maxLinks: 9, acyclic: pick(0, 2) > 0 }, pick)
      const cyclic = definition('graph-cycle').trace({ graph }).result.answer[0]
      seen[cyclic ? 'cyclic' : 'ordered'] += 1
      for (const method of ['kahn', 'dfs']) {
        const answer = definition('topo-sort').trace({ graph, method }).result.answer
        if (cyclic) {
          expect(answer).toEqual(['cycle'])
          continue
        }
        expect([...answer].sort()).toEqual(graph.nodes)
        for (const [a, b] of graph.links) expect(answer.indexOf(a), `${a}>${b} in ${answer}`).toBeLessThan(answer.indexOf(b))
      }
    }
    expect(seen.cyclic).toBeGreaterThan(30)
    expect(seen.ordered).toBeGreaterThan(30)
  })

  it('name a real cycle when they find one', () => {
    let named = 0
    for (let round = 0; round < 300; round += 1) {
      const graph = randomGraph({ directed: pick(0, 1) === 1, maxNodes: 7, maxLinks: 9 }, pick)
      const { text, answer } = definition('graph-cycle').trace({ graph }).result
      if (!answer[0]) continue
      named += 1
      const nodes = text.match(/the cycle (.+) was found/)[1].split(' → ')
      expect(nodes[0]).toBe(nodes.at(-1))
      expect(new Set(nodes.slice(0, -1)).size).toBe(nodes.length - 1)
      expect(nodes.length - 1).toBeGreaterThanOrEqual(graph.directed ? 2 : 3)
      for (let at = 0; at + 1 < nodes.length; at += 1) {
        const [a, b] = [nodes[at], nodes[at + 1]]
        expect(graph.links.some(([x, y]) => (x === a && y === b) || (!graph.directed && x === b && y === a)), `${a} to ${b}`).toBe(true)
      }
    }
    expect(named).toBeGreaterThan(50)
  })

  it('agree on every shortest distance: Dijkstra, Bellman–Ford and Floyd–Warshall, with no negative weights', () => {
    for (const graph of weighted({ directed: true, maxNodes: 4, maxLinks: 8 })) {
      const table = definition('floyd-warshall').trace({ graph }).result.answer
      for (const [row, start] of graph.nodes.entries()) {
        const dijkstra = definition('dijkstra').trace({ graph, start }).result.answer
        const bellman = definition('bellman-ford').trace({ graph, start }).result.answer
        expect(dijkstra).toEqual(bellman)
        expect(table[row]).toBe(`${start}: ${dijkstra.map((entry) => entry.split(' ')[1].replace('Infinity', '∞')).join(' ')}`)
      }
    }
  })

  it('show Dijkstra going wrong with a negative weight, and say so against the true distances', () => {
    const negative = definition('dijkstra').presets.find((preset) => preset.label === 'A negative weight').input
    const { result } = definition('dijkstra').trace(negative)
    expect(result.correct).toBe(false)
    expect(result.answer).toEqual(['A 0', 'B 1', 'C 4', 'D 2'])
    expect(result.text).toContain('the true distances are B 0, D 1')
    expect(definition('bellman-ford').trace(negative).result.answer).toEqual(['A 0', 'B 0', 'C 4', 'D 1'])
  })

  it('judge every Dijkstra run with a negative weight against the true distances', () => {
    const seen = { right: 0, wrong: 0 }
    for (let round = 0; round < 200; round += 1) {
      const graph = randomGraph({ directed: true, weighted: true, min: -5, max: 20, maxNodes: 6, maxLinks: 9 }, pick)
      if (!graph.links.some((link) => link[2] < 0)) continue
      const start = graph.nodes[0]
      const { answer, correct } = definition('dijkstra').trace({ graph, start }).result
      const truth = trueDistances(graph, start)
      const right = !truth.cycle && graph.nodes.every((node, index) => answer[index] === `${node} ${truth.dist.get(node)}`)
      expect(correct).toBe(right)
      seen[right ? 'right' : 'wrong'] += 1
    }
    expect(seen.right).toBeGreaterThan(10)
    expect(seen.wrong).toBeGreaterThan(10)
  })

  it('build minimum spanning trees of the same weight, Kruskal’s way, Prim’s way and by trying every tree', () => {
    for (const graph of weighted({ directed: false, connected: true, maxNodes: 6, maxLinks: 9 })) {
      const kruskal = definition('kruskal').trace({ graph }).result.answer[0]
      const brute = everySpanningTree(graph).cheapest
      expect(kruskal).toBe(brute)
      for (const start of graph.nodes) expect(definition('prim').trace({ graph, start }).result.answer[0]).toBe(brute)
      expect(definition('spanning-tree').trace({ graph }).result.answer).toEqual([expect.any(Number), brute])
    }
  })

  it('keep with Prim a real spanning tree, of the weight it states', () => {
    for (const graph of weighted({ directed: false, connected: true, maxNodes: 7, maxLinks: 10 })) {
      const { text, answer } = definition('prim').trace({ graph, start: graph.nodes.at(-1) }).result
      const tree = text.match(/weighs \d+: (.*), grown from/)[1].split(', ').filter(Boolean)
      expect(tree).toHaveLength(graph.nodes.length - 1)
      const joined = new Set([graph.nodes.at(-1)])
      let total = 0
      for (const name of tree) {
        const [a, b] = name.split('-')
        const link = graph.links.find(([x, y]) => (x === a && y === b) || (x === b && y === a))
        expect(joined.has(a) && !joined.has(b), name).toBe(true)
        joined.add(b)
        total += link[2]
      }
      expect(total).toBe(answer[0])
    }
  })

  it('make the same groups with union-find, whichever way, as joining them up by hand does', () => {
    for (let round = 0; round < 300; round += 1) {
      const commands = Array.from({ length: pick(1, 8) }, () => ({ command: 'union', args: [pick(0, 7), pick(0, 7)] }))
      const naive = Array.from({ length: 8 }, (unused, index) => new Set([index]))
      for (const { args } of commands) {
        const [a, b] = args.map((person) => naive.find((group) => group.has(person)))
        if (a !== b) {
          for (const person of b) a.add(person)
          naive.splice(naive.indexOf(b), 1)
        }
      }
      const groupsOf = (parent) => {
        const top = (x) => (parent[x] === x ? x : top(parent[x]))
        return JSON.stringify(Array.from({ length: 8 }, (unused, x) => Array.from({ length: 8 }, (unused2, y) => y).filter((y) => top(y) === top(x))))
      }
      const expected = JSON.stringify(Array.from({ length: 8 }, (unused, x) => [...naive.find((group) => group.has(x))].sort((a, b) => a - b)))
      for (const method of ['plain', 'size', 'both']) {
        const parent = definition('union-find').trace({ commands, method }).result.answer.at(-1).split(' ').map(Number)
        expect(groupsOf(parent), method).toBe(expected)
      }
    }
  })

  it('keep union by size short: no item is more than log₂ n steps from its top', () => {
    for (let round = 0; round < 200; round += 1) {
      const commands = Array.from({ length: 8 }, () => ({ command: 'union', args: [pick(0, 7), pick(0, 7)] }))
      const parent = definition('union-find').trace({ commands, method: 'size' }).result.answer.at(-1).split(' ').map(Number)
      for (let x = 0; x < 8; x += 1) {
        let steps = 0
        for (let at = x; parent[at] !== at; at = parent[at]) steps += 1
        expect(steps).toBeLessThanOrEqual(3)
      }
    }
  })

  it('fill and count islands on fixed grids as a person would', () => {
    expect(definition('flood-fill').trace(definition('flood-fill').presets[1].input).result.answer).toEqual(['2 2 1 0', '2 2 1 0', '1 1 1 0'])
    expect(definition('islands').trace(definition('islands').presets[0].input).result.answer).toEqual([4, 3, 3, 3, 1])
    expect(definition('islands').trace(definition('islands').presets[2].input).result.answer).toEqual([5, 1, 1, 1, 1, 1])
  })
})

describe('the views', () => {
  it('draw a graph: a circle for each node, a line for each link, arrows when links go one way, and the weights', () => {
    const trace = definition('dijkstra').trace(definition('dijkstra').presets[2].input)
    const graph = trace.steps[4].graph
    const wrapper = mount(GraphView, { props: { graph } })
    expect(wrapper.findAll('.node')).toHaveLength(4)
    expect(wrapper.findAll('path.link')).toHaveLength(5)
    expect(wrapper.findAll('path.link').every((link) => link.attributes('marker-end'))).toBe(true)
    expect(wrapper.findAll('.weight text').map((text) => text.text())).toEqual(['2', '2', '5', '1', '1'])
    expect(described(wrapper)).toMatch(/^the graph: 4 nodes and 5 links, each going one way\./)
  })

  it('say every node’s state and note, and every link’s, in words', () => {
    const trace = definition('bfs').trace(definition('bfs').presets[0].input)
    const step = trace.steps.find((one) => one.operation === 'enqueue' && one.graph.visit.length === 2)
    const text = described(mount(GraphView, { props: { graph: step.graph } }))
    expect(text).toContain('B (being looked at, 1 away)')
    expect(text).toContain('D (found, 2 away)')
    expect(text).toContain('C (waiting, 1 away)')
    expect(text).toContain('A (visited, start)')
    expect(text).toContain('B–D, being looked at')
    expect(text).toContain('Visited so far, in order: A, B.')
  })

  it('bend two one-way links between the same nodes apart, so that both can be seen', () => {
    const graph = snapshot('graph', { name: 'g', directed: true, nodes: ['A', 'B'], links: [['A', 'B'], ['B', 'A']] })
    const paths = mount(GraphView, { props: { graph } }).findAll('path.link').map((link) => link.attributes('d'))
    expect(paths.every((d) => d.includes('Q'))).toBe(true)
  })

  it('offer to put dragged nodes back only once one has moved', async () => {
    const graph = snapshot('graph', { name: 'g', directed: false, nodes: ['A', 'B'], links: [['A', 'B']] })
    const wrapper = mount(GraphView, { props: { graph } })
    expect(wrapper.find('.graph-reset').exists()).toBe(false)
    expect(wrapper.find('.graph-drag').text()).toContain('Drag a node to move it.')
  })

  it('write a distance not found yet as ∞, and say so in words', () => {
    const distances = snapshot('distances', { name: 'dist', rows: [{ node: 'A', distance: 0, via: null }, { node: 'B', distance: Infinity, via: null }], changed: ['A'] })
    const wrapper = mount(DistanceView, { props: { distances } })
    expect(wrapper.findAll('td.distance').map((cell) => cell.text())).toEqual(['0', '∞'])
    expect(described(wrapper)).toBe('dist. A: distance 0, reached from nowhere yet, just improved; B: distance none yet, reached from nowhere yet.')
  })

  it('show a priority queue in the order its entries come out, the one just taken beside it', () => {
    const trace = definition('prim').trace(definition('prim').presets[0].input)
    const step = trace.steps.find((one) => one.operation === 'grow')
    const wrapper = mount(PriorityQueueView, { props: { pq: step.pq } })
    const priorities = wrapper.findAll('.cards .card-priority').map((cell) => Number(cell.text()))
    expect(priorities).toEqual([...priorities].sort((a, b) => a - b))
    expect(wrapper.find('.card.is-taken').text()).toContain('A-C')
  })

  it('draw union-find’s groups as trees, each item pointing up to its parent', () => {
    const forest = snapshot('forest', { name: 'groups', parent: [0, 0, 1, 3], sizes: [3, 1, 1, 1] })
    const wrapper = mount(ForestView, { props: { forest } })
    expect(wrapper.findAll('.arrow')).toHaveLength(2)
    expect(wrapper.findAll('.node.is-top')).toHaveLength(2)
    expect(described(wrapper)).toBe('groups: 2 groups. the group of 0, size 3: 0, 1 and 2, where 1 points to 0 and 2 points to 1; the group of 3, size 1: 3.')
  })

  it('name a grid’s rows and columns after the nodes, and write Infinity as ∞', () => {
    const step = definition('floyd-warshall').trace(definition('floyd-warshall').presets[0].input).steps[0]
    const wrapper = mount(GridView, { props: { grid: step.grid } })
    expect(wrapper.findAll('.grid-head').map((head) => head.text())).toEqual(['A', 'B', 'C', 'D'])
    expect(wrapper.findAll('.grid-box')[1].text()).toBe('∞')
    expect(described(wrapper)).toContain('row A: A 0, B infinity')
  })
})

describe('the graph lab', () => {
  it('counts a table of 0s and 1s doing the same job', () => {
    const graph = graphLab.defaults.start
    expect(tableWork(graph, 'check').steps).toBe(1)
    expect(tableWork(graph, 'neighbours').steps).toBe(5)
    expect(tableWork(graph, 'add-node').words).toBe('a new table of 6 × 6 = 36 places, 25 places of them copied')
  })

  it('keeps a valid graph through many random operations, the same graph a set of links would give', () => {
    const pick = wellSpread(97)
    let graph = graphLab.initial(graphLab.defaults)
    const links = new Set(graph.links.map(([a, b]) => [a, b].sort().join('-')))
    const nodes = new Set(graph.nodes)
    for (let round = 0; round < 400; round += 1) {
      const id = ['check', 'neighbours', 'add-link', 'remove-link', 'add-node', 'remove-node'][pick(0, 5)]
      const args = { node: 'ABCDEFGH'[pick(0, 7)], other: 'ABCDEFGH'[pick(0, 7)] }
      const outcome = graphLab.run(graph, id, args)
      if (!outcome.entry.refused) {
        const key = [args.node, args.other].sort().join('-')
        if (id === 'add-link') links.add(key)
        if (id === 'remove-link') links.delete(key)
        if (id === 'add-node') nodes.add(args.node)
        if (id === 'remove-node') {
          nodes.delete(args.node)
          for (const link of [...links]) if (link.split('-').includes(args.node)) links.delete(link)
        }
        if (id === 'check') expect(outcome.trace.result.answer).toEqual([String(links.has(key))])
      }
      graph = outcome.state
      expect(graphLab.problem({ start: graph }), JSON.stringify(graph)).toBeNull()
      expect(graph.nodes).toEqual([...nodes].sort())
      expect(new Set(graph.links.map(([a, b]) => [a, b].sort().join('-')))).toEqual(links)
    }
  })

  it('refuses what cannot be done, and changes nothing', () => {
    const graph = graphLab.defaults.start
    expect(graphLab.run(graph, 'add-link', { node: 'A', other: 'B' }).entry.refused).toBe('A and B are linked already.')
    expect(graphLab.run(graph, 'remove-node', { node: 'H' }).entry.refused).toBe('H is not in your graph.')
    expect(graphLab.run(graph, 'add-link', { node: 'A', other: 'A' }).entry.refused).toBe('A link must join two different nodes.')
    expect(graphLab.run(graph, 'add-node', { node: 'A' }).state).toBe(graph)
  })

  it('runs an operation from its controls and draws the graph', async () => {
    const wrapper = mount(GraphLab, { props: { title: 'The graph lab', settings: graphLab.defaults, editable: true }, attachTo: document.body })
    await flushPromises()
    expect(wrapper.find('.lab-size').text()).toBe('5 nodes')
    await wrapper.find('form.lab-run').trigger('submit')
    await flushPromises()
    expect(wrapper.find('.explorer-verdict').text()).toContain('Lists of neighbours: 1 look in A')
    expect(wrapper.find('.explorer-verdict').text()).toContain('A table of 0s and 1s, for the same job: 1 look.')
    wrapper.unmount()
  })
})
