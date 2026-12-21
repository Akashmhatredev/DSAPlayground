// Graphs, written once for every graph visualizer: the input field, the code
// that builds a graph from its links (shown in each visualizer, and run by the
// tests), each node's neighbours in the same order that code gives them, the
// picture, a min-heap for the priority queues of Dijkstra and Prim, and
// random graphs.
//
// A graph is { directed, nodes, links }: nodes are capital letters in
// alphabetical order, links are [from, to] or [from, to, weight] in the order
// they were typed. See the 'graph' field in inputs.js.

import { count } from '@/utils/words'
import { randomInteger } from './inputs'

export const plural = count

/** The names nodes may have: capital letters, eight at most. */
const LETTERS = 'ABCDEFGH'

// ------------------------------------------------------------ the input

/**
 * The graph field. `directed` is true, false or 'either' (the arrows typed decide).
 * Weighted graphs take a weight from `min` to `max` after each link.
 */
export function graphField({ name = 'graph', label = 'The graph', directed = false, weighted = false, min = 1, max = 20, maxNodes = 7, maxLinks = 10 } = {}) {
  const arrows =
    directed === true
      ? 'A>B for a link from A to B'
      : directed === false
        ? 'A-B for a link between A and B'
        : 'A-B for a link both ways, or A>B for a link from A to B only (all links the same kind)'
  const weights = weighted ? `, each followed by its weight from ${min} to ${max}, such as ${directed === true ? 'A>B' : 'A-B'} 4` : ''
  return {
    name,
    label,
    kind: 'graph',
    directed,
    weighted,
    min: weighted ? min : 1,
    max: weighted ? max : maxNodes,
    maxNodes,
    maxLinks,
    hint: `Links separated by commas: ${arrows}${weights}. Nodes are capital letters; up to ${maxNodes} nodes and ${maxLinks} links. A node with no links is written alone, such as E.`,
  }
}

/** A field for one node of the graph, such as where to start. The code shown checks that the graph has it. */
export const nodeField = ({ name = 'start', label = 'Start from', hint = 'A single capital letter (1 of A to H), naming a node of the graph.' } = {}) => ({
  name,
  label,
  kind: 'text',
  minLength: 1,
  maxLength: 1,
  characters: LETTERS,
  hint,
})

/** A random node of the graph, or now and then a letter that is not in it. */
export const randomNode = (graph, pick = randomInteger) => (pick(0, 9) === 0 ? LETTERS[pick(0, LETTERS.length - 1)] : graph.nodes[pick(0, graph.nodes.length - 1)])

/** The graph written as typing it would give it: what a preset must look like. */
export function makeValue(directed, links, alone = []) {
  const nodes = [...new Set([...links.flatMap(([a, b]) => [a, b]), ...alone])].sort()
  return { directed, nodes, links: links.map((link) => [...link]) }
}

// ------------------------------------------------------------ the code

const quote = (node) => `'${node}'`

/** The nodes as JavaScript: ['A', 'B', 'C']. */
export const nodesText = (graph) => `[${graph.nodes.map(quote).join(', ')}]`

/** The links as JavaScript: [['A', 'B'], ['B', 'C']], with a weight last when there is one. */
export const linksText = (graph) => `[${graph.links.map((link) => `[${link.map((part) => (typeof part === 'string' ? quote(part) : part)).join(', ')}]`).join(', ')}]`

/** One link as it is typed: A-B, A>B, A-B 4. */
export const linkName = (graph, index) => {
  const [a, b, weight] = graph.links[index]
  return `${a}${graph.directed ? '>' : '-'}${b}${weight === undefined ? '' : ` ${weight}`}`
}

/** The helper every graph visualizer shows: each node's list of neighbours, from the links. */
export function makeGraphCode({ directed, weighted }) {
  const link = weighted ? '[a, b, weight]' : '[a, b]'
  const there = weighted ? '[b, weight]' : 'b'
  const back = weighted ? '[a, weight]' : 'a'
  return `// Helper: give every node a list of its neighbours, from the links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const ${link} of links) {
    graph.get(a).push(${there})${directed ? '' : `\n    graph.get(b).push(${back})`}
  }
  return graph
}
`
}

/** The line that builds the graph in the code shown. */
export const buildLine = (graph) => `const graph = makeGraph(${nodesText(graph)}, ${linksText(graph)})`

/**
 * Each node's neighbours, in the order makeGraph puts them in its lists:
 * Map(node -> [{ node, weight, link }]), `link` being the link's position.
 */
export function neighbours(graph) {
  const lists = new Map(graph.nodes.map((node) => [node, []]))
  graph.links.forEach(([a, b, weight], link) => {
    lists.get(a).push({ node: b, weight: weight ?? null, link })
    if (!graph.directed) lists.get(b).push({ node: a, weight: weight ?? null, link })
  })
  return lists
}

/** makeGraph's lists as a Map's entries for the picture: 'A' → ['B', 'C'], or with weights 'A' → [['B', 4]]. */
export const listsPicture = (lists, name = 'graph', states = {}) => ({
  name,
  kind: 'map',
  entries: [...lists.keys()].map((node) => ({ key: node, value: lists.get(node).map(({ node: next, weight }) => (weight === null ? next : [next, weight])), state: states[node] ?? 'idle' })),
})

// ------------------------------------------------------------ the picture

/** A function that makes this graph's picture for a step: pass the states, notes and pointers. */
export const graphPicture =
  (graph, name = 'the graph') =>
  (extra = {}) => ({ name, directed: graph.directed, nodes: graph.nodes, links: graph.links, ...extra })

// ------------------------------------------------------------ a min-heap

/**
 * A min-heap of lists whose first item is the priority, as the code shown
 * keeps it: add and takeSmallest. Ties go wherever the heap puts them, as in
 * the code, so the picture always agrees with a run of it.
 */
export const HEAP_CODE = `// Helpers: a min-heap of lists, the smallest first item on top.
function add(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent][0] <= heap[i][0]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}

function takeSmallest(heap) {
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    let i = 0
    while (true) {
      const left = 2 * i + 1
      const right = 2 * i + 2
      let best = i
      if (left < heap.length && heap[left][0] < heap[best][0]) {
        best = left
      }
      if (right < heap.length && heap[right][0] < heap[best][0]) {
        best = right
      }
      if (best === i) {
        break
      }
      const held = heap[i]
      heap[i] = heap[best]
      heap[best] = held
      i = best
    }
  }
  return top
}
`

export function heapAdd(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent][0] <= heap[i][0]) return
    ;[heap[i], heap[parent]] = [heap[parent], heap[i]]
    i = parent
  }
}

export function heapTake(heap) {
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    let i = 0
    while (true) {
      const left = 2 * i + 1
      const right = 2 * i + 2
      let best = i
      if (left < heap.length && heap[left][0] < heap[best][0]) best = left
      if (right < heap.length && heap[right][0] < heap[best][0]) best = right
      if (best === i) break
      ;[heap[i], heap[best]] = [heap[best], heap[i]]
      i = best
    }
  }
  return top
}

/** The entries of a heap in the order they would come out, worked out on a copy. */
export function comeOutOrder(heap) {
  const copy = heap.map((entry) => [...entry])
  const order = []
  while (copy.length > 0) order.push(heapTake(copy))
  return order
}

/** A sum written for a note: 4 + 3 = 7, or 4 + (-4) = 0 with a negative weight, minus signs as the code writes them. */
export const sumText = (d, weight) => `${d} + ${weight < 0 ? `(${weight})` : weight} = ${d + weight}`

// ------------------------------------------------------------ true distances

/**
 * The true shortest distances from `start`, worked out the Bellman–Ford way
 * (every link, n − 1 times over), so that negative weights are handled:
 * { dist: Map(node -> number | Infinity), cycle }. `cycle` is true when a
 * negative cycle can be reached from the start, and then no shortest
 * distances exist. Visualizers use it to judge Dijkstra's answer.
 */
export function trueDistances(graph, start) {
  const dist = new Map(graph.nodes.map((node) => [node, Infinity]))
  dist.set(start, 0)
  const pairs = graph.links.flatMap(([a, b, weight]) => (graph.directed ? [[a, b, weight]] : [[a, b, weight], [b, a, weight]]))
  for (let round = 1; round < graph.nodes.length; round += 1) {
    for (const [a, b, weight] of pairs) if (dist.get(a) + weight < dist.get(b)) dist.set(b, dist.get(a) + weight)
  }
  const cycle = pairs.some(([a, b, weight]) => dist.get(a) + weight < dist.get(b))
  return { dist, cycle }
}

// ------------------------------------------------------------ spanning trees

/** Every spanning tree, by trying every set of n − 1 links: { count, cheapest }. */
export function everySpanningTree(graph) {
  const n = graph.nodes.length
  const m = graph.links.length
  let count = 0
  let cheapest = Infinity
  const chosen = []
  function joinsAll() {
    const parent = new Map(graph.nodes.map((node) => [node, node]))
    const top = (x) => (parent.get(x) === x ? x : top(parent.get(x)))
    for (const index of chosen) {
      const [a, b] = graph.links[index]
      const [ta, tb] = [top(a), top(b)]
      if (ta === tb) return false
      parent.set(tb, ta)
    }
    return true
  }
  function choose(from) {
    if (chosen.length === n - 1) {
      if (joinsAll()) {
        count += 1
        cheapest = Math.min(cheapest, chosen.reduce((total, index) => total + graph.links[index][2], 0))
      }
      return
    }
    for (let index = from; index <= m - (n - 1 - chosen.length); index += 1) {
      chosen.push(index)
      choose(index + 1)
      chosen.pop()
    }
  }
  choose(0)
  return { count, cheapest }
}

// ------------------------------------------------------------ random graphs


/**
 * A random graph that follows a field's rules. With `connected`, every node
 * can reach every other (both ways round for an undirected graph; through
 * links followed either way for a directed one). `pick(min, max)` chooses
 * whole numbers, so that tests can pass a repeatable one.
 */
export function randomGraph({ directed = false, weighted = false, min = 1, max = 20, maxNodes = 7, maxLinks = 10, minNodes = 3, connected = false, acyclic = false } = {}, pick = randomInteger) {
  const size = pick(Math.min(minNodes, maxNodes), maxNodes)
  const nodes = [...LETTERS.slice(0, size)]
  const links = []
  const taken = new Set()
  const weight = () => pick(min, max)
  const add = (a, b) => {
    if (a === b) return false
    // Acyclic: links only go from an earlier letter to a later one, then the order is shuffled below.
    if (acyclic && a > b) [a, b] = [b, a]
    const key = directed ? `${a}>${b}` : [a, b].sort().join('-')
    if (taken.has(key) || (directed && acyclic && taken.has(`${b}>${a}`))) return false
    taken.add(key)
    links.push(weighted ? [a, b, weight()] : [a, b])
    return true
  }
  if (connected) {
    for (let position = 1; position < size; position += 1) {
      const other = nodes[pick(0, position - 1)]
      if (pick(0, 1) === 0) add(other, nodes[position])
      else add(nodes[position], other)
    }
  }
  // At least one link: with none, nothing says which way links go.
  // A one-way graph can have a link each way between two nodes: twice as many as a two-way one.
  const most = directed && !acyclic ? size * (size - 1) : (size * (size - 1)) / 2
  const target = Math.max(1, links.length, pick(Math.min(links.length, maxLinks), Math.min(maxLinks, most)))
  let tries = 0
  while (links.length < target && tries < 200) {
    tries += 1
    add(nodes[pick(0, size - 1)], nodes[pick(0, size - 1)])
  }
  // Typed in no particular order.
  for (let position = links.length - 1; position > 0; position -= 1) {
    const other = pick(0, position)
    ;[links[position], links[other]] = [links[other], links[position]]
  }
  return { directed, nodes, links }
}
