// Every visualizer that records a run, checked against the truth. (The
// adjustable explorers are checked in visualizer-explorers.test.js.)
//
// Every tracer, checked against the truth. For many inputs, the answer a
// trace reports must equal the answer worked out directly, and for tracers
// that show JavaScript, the code in the panel is really run and must print
// what the trace says it prints.
import { describe, expect, it } from 'vitest'
import { linksText, randomGraph } from '@/visualizers/graphOps'
import { inputProblem } from '@/visualizers/inputs'
import { extraCells, memoryOverTime } from '@/visualizers/memory'
import { isExplorer, loadVisualizer, visualizerIds } from '@/visualizers/registry'
import { MAX_STEPS } from '@/visualizers/trace'
import bitsNumbersCases from './cases/bits-numbers'
import dpCases from './cases/dp'
import greedyMonotonicCases from './cases/greedy-monotonic'
import patternsCases from './cases/patterns'
import stringsCases from './cases/strings'
import { runProgram } from './content/runner'

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definitions = Object.fromEntries(Object.entries(files).map(([path, definition]) => [path.match(/([^/]+)\.js$/)[1], definition]))

// The visualizers that record a run and play it back.
const tracerIds = visualizerIds.filter((id) => !isExplorer(definitions[id]))

// A small generator of repeatable "random" numbers, so every run tests the same inputs.
function sequence(seed) {
  let state = seed
  return (min, max) => {
    state = (state * 1103515245 + 12345) % 2147483648
    return min + (state % (max - min + 1))
  }
}

/** Lists of every length the field allows, including the awkward ones. */
function lists({ min, max, minItems, maxItems }, seed) {
  const pick = sequence(seed)
  const made = []
  for (let length = minItems; length <= maxItems; length += 1) {
    for (let round = 0; round < 6; round += 1) made.push(Array.from({ length }, () => pick(min, max)))
    if (length > 0) {
      made.push(Array(length).fill(min), Array(length).fill(max), Array(length).fill(0))
      made.push(Array.from({ length }, (unused, index) => index - 3), Array.from({ length }, (unused, index) => 3 - index))
    }
  }
  return made.filter((list) => list.every((number) => number >= min && number <= max))
}

/** Sorted lists of different numbers, of every length from 1 to `most`, for binary search. */
function sortedLists(most, seed) {
  const pick = sequence(seed)
  const made = []
  for (let length = 1; length <= most; length += 1) {
    for (let round = 0; round < 3; round += 1) {
      const chosen = new Set()
      while (chosen.size < length) chosen.add(pick(0, 99))
      made.push([...chosen].sort((a, b) => a - b))
    }
    made.push(Array.from({ length }, (unused, index) => index * 6 + 1))
  }
  return made
}

const ascending = (numbers) => [...numbers].sort((a, b) => a - b)

// ---------------------------------------------------------- recursion helpers
// Each answer below is worked out a different way from the tracer's own code.

/** Every input a visualizer allows, for those few with a small number of them. */
function everyInput(definition) {
  return definition.inputs.reduce(
    (inputs, field) => {
      const values =
        field.kind === 'choice' ? field.options.map((option) => option.value) : Array.from({ length: field.max - field.min + 1 }, (unused, index) => field.min + index)
      return inputs.flatMap((input) => values.map((value) => ({ ...input, [field.name]: value })))
    },
    [{}],
  )
}

/** How many inputs a visualizer allows, counted from its fields. */
const inputCount = (definition) =>
  definition.inputs.reduce((total, field) => total * (field.kind === 'choice' ? field.options.length : field.max - field.min + 1), 1)

/** How many calls fib(n) makes, by its rule. */
const fibCalls = (n) => (n <= 1 ? 1 : 1 + fibCalls(n - 1) + fibCalls(n - 2))

const bracketed = (list) => `[${list.join(', ')}]`

/** Every subset in the order "take it, then leave it" finds them: counting down in binary. */
function subsetsInOrder(items) {
  const total = 2 ** items.length
  return Array.from({ length: total }, (unused, count) => {
    const pattern = total - 1 - count
    return items.filter((item, index) => (pattern >> (items.length - 1 - index)) & 1)
  })
}

/** Every order of the positions 0 to n − 1, smallest first, by repeatedly finding the next one. */
function indexOrders(n) {
  const order = Array.from({ length: n }, (unused, index) => index)
  const found = [[...order]]
  for (;;) {
    let pivot = n - 2
    while (pivot >= 0 && order[pivot] > order[pivot + 1]) pivot -= 1
    if (pivot < 0) return found
    let swap = n - 1
    while (order[swap] < order[pivot]) swap -= 1
    ;[order[pivot], order[swap]] = [order[swap], order[pivot]]
    order.splice(pivot + 1, n, ...order.slice(pivot + 1).reverse())
    found.push([...order])
  }
}

/** Every way of placing n queens, found by trying all n to the power n boards, in order. */
function queenSolutions(n) {
  const solutions = []
  for (let board = 0; board < n ** n; board += 1) {
    const columns = Array.from({ length: n }, (unused, row) => Math.floor(board / n ** (n - 1 - row)) % n)
    const safe = columns.every((column, row) => columns.every((other, otherRow) => otherRow === row || (other !== column && Math.abs(other - column) !== Math.abs(otherRow - row))))
    if (safe) solutions.push(columns)
  }
  return solutions
}

/** Mazes of every size the field allows, with walls placed by a repeatable generator. */
function mazes(seed) {
  const pick = sequence(seed)
  const made = [[[0]], [[1]], [[0, 1], [1, 0]]]
  for (let rows = 1; rows <= 5; rows += 1) {
    for (let columns = 1; columns <= 5; columns += 1) {
      for (let round = 0; round < 3; round += 1) made.push(Array.from({ length: rows }, () => Array.from({ length: columns }, () => (pick(1, 10) <= 3 ? 1 : 0))))
    }
  }
  return made
}

/**
 * The way through a maze that a search trying moves in the given order finds,
 * worked out with a list of squares to come back to instead of calls.
 */
function solveMaze(maze, order) {
  const rows = maze.length
  const columns = maze[0].length
  const moves = order === 'down' ? [[1, 0], [0, 1], [-1, 0], [0, -1]] : [[0, 1], [1, 0], [0, -1], [-1, 0]]
  if (maze[0][0] === 1) return ['No way out']
  const visited = new Set(['0,0'])
  const path = [{ row: 0, column: 0, next: 0 }]
  while (path.length > 0) {
    const here = path.at(-1)
    if (here.row === rows - 1 && here.column === columns - 1) {
      return [`Way out: ${path.length} squares`, path.map(({ row, column }) => `${row},${column}`).join(' -> ')]
    }
    if (here.next === moves.length) {
      path.pop()
      continue
    }
    const [down, across] = moves[here.next]
    here.next += 1
    const row = here.row + down
    const column = here.column + across
    if (row >= 0 && row < rows && column >= 0 && column < columns && maze[row][column] === 0 && !visited.has(`${row},${column}`)) {
      visited.add(`${row},${column}`)
      path.push({ row, column, next: 0 })
    }
  }
  return ['No way out']
}

// ------------------------------------------- lists, stacks, queues, hashing
// Each answer below is worked out with JavaScript's own arrays, Maps and Sets,
// not with the nodes, buckets or pointers the tracers use.

/** Repeatable lists of commands, from the names and argument makers given. */
function commandLists(makers, seed, count = 48, longest = 10) {
  const pick = sequence(seed)
  return Array.from({ length: count }, (unused, round) =>
    Array.from({ length: 1 + (round % longest) }, () => {
      const [command, make] = makers[pick(0, makers.length - 1)]
      return { command, args: make(pick) }
    }),
  )
}

const number = (pick) => [pick(0, 99)]
const nothing = () => []

/** What a list of stack commands prints, run on a plain array. */
function stackPrints(commands) {
  const stack = []
  const printed = []
  for (const { command, args } of commands) {
    if (command === 'push') stack.push(args[0])
    else if (stack.length === 0) printed.push('empty')
    else printed.push(String(command === 'pop' ? stack.pop() : stack.at(-1)))
  }
  return printed
}

/** What a list of queue commands prints, run on a plain array with shift. */
function queuePrints(commands, capacity = Infinity) {
  const queue = []
  const printed = []
  for (const { command, args } of commands) {
    if (command === 'enqueue') {
      if (queue.length === capacity) printed.push(`full: ${args[0]} cannot join`)
      else queue.push(args[0])
    } else if (queue.length === 0) printed.push('empty')
    else printed.push(String(command === 'dequeue' ? queue.shift() : queue[0]))
  }
  return printed
}

/** What a list of deque commands prints, run on a plain array with unshift, push, shift and pop. */
function dequePrints(commands, capacity) {
  const deque = []
  const printed = []
  for (const { command, args } of commands) {
    if (command.startsWith('add')) {
      if (deque.length === capacity) printed.push(`full: ${args[0]} cannot join`)
      else if (command === 'addFront') deque.unshift(args[0])
      else deque.push(args[0])
    } else if (deque.length === 0) printed.push('empty')
    else printed.push(String(command === 'removeFront' ? deque.shift() : deque.pop()))
  }
  return printed
}

/** Balanced brackets, worked out by wiping out matched pairs until none are left. */
function balanced(text) {
  let rest = text
  for (;;) {
    const shorter = rest.replace(/\(\)|\[\]|\{\}/g, '')
    if (shorter === rest) return rest === ''
    rest = shorter
  }
}

const bracketTexts = (seed) => {
  const pick = sequence(seed)
  const made = ['', '()', '([]{})', '([)]', '(()', '())(', '{[(())]}', ')(', '((((((', '[]{}()[]{}()', '{', '}']
  for (let round = 0; round < 40; round += 1) made.push(Array.from({ length: pick(1, 12) }, () => '()[]{}'[pick(0, 5)]).join(''))
  return made
}

/** What a list of hash table commands prints, and what the table ends holding, worked out with a Map. */
function tableAnswer({ method, size, commands }) {
  const map = new Map()
  const printed = []
  for (const { command, args } of commands) {
    const [key, value] = args
    if (command === 'set') {
      if (!map.has(key) && method === 'probing' && map.size === size) printed.push('The table is full')
      else map.set(key, value)
    } else if (command === 'get') printed.push(map.has(key) ? String(map.get(key)) : 'not found')
    else map.delete(key)
  }
  const contents = [...map].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => `${key}: ${value}`)
  return [...printed, ...contents]
}

const KEYS = ['cat', 'dog', 'ant', 'tea', 'eat', 'ate', 'owl', 'bee', 'a', 'zebra', 'cod', 'cow']
const word = (pick) => KEYS[pick(0, KEYS.length - 1)]

function tableInputs(seed) {
  const pick = sequence(seed)
  const made = []
  for (const method of ['chaining', 'probing']) {
    for (const hashing of ['letters', 'weighted', 'first', 'length']) {
      for (const size of [1, 2, 3, 7, 11]) {
        const commands = commandLists([['set', (p) => [word(p), p(0, 99)]], ['set', (p) => [word(p), p(0, 99)]], ['get', (p) => [word(p)]], ['remove', (p) => [word(p)]]], pick(1, 1000), 1, 8)[0]
        made.push({ method, hashing, size, commands })
      }
    }
    // The worst case: eight different keys of the same length, all hashed to one place.
    made.push({ method, hashing: 'length', size: 11, commands: ['cat', 'dog', 'ant', 'tea', 'eat', 'ate', 'owl', 'bee'].map((key, index) => ({ command: 'set', args: [key, index] })) })
  }
  return made
}

/** The table that grows: the number of keys, the final buckets and the keys moved, by counting alone. */
function growAnswer({ start, commands }) {
  const keys = new Set()
  let size = start
  let moved = 0
  for (const { args } of commands) {
    if (keys.has(args[0])) continue
    keys.add(args[0])
    if (keys.size / size > 0.75) {
      size *= 2
      moved += keys.size
    }
  }
  return [keys.size, size, moved]
}

/** Every pair, smallest positions first: the values of the first pair that adds up to the target. */
function pairValues(numbers, target) {
  for (let i = 0; i < numbers.length; i++) for (let j = i + 1; j < numbers.length; j++) if (numbers[i] + numbers[j] === target) return [numbers[i], numbers[j]]
  return 'no pair'
}

/** Sorted lists that may repeat numbers, of every length from 0 to `most`. */
function sortedWithRepeats(most, seed, top = 12) {
  const pick = sequence(seed)
  const made = []
  for (let length = 0; length <= most; length += 1) {
    for (let round = 0; round < 4; round += 1) made.push(Array.from({ length }, () => pick(0, top)).sort((a, b) => a - b))
  }
  return made
}

const windowsOf = (numbers, k) => Array.from({ length: numbers.length - k + 1 }, (unused, start) => sum(numbers.slice(start, start + k)))

/** The longest stretch with no repeat, by trying every start and every end. */
function longestPlain(text) {
  let best = 0
  for (let start = 0; start < text.length; start++) {
    for (let end = start; end < text.length; end++) {
      if (new Set(text.slice(start, end + 1)).size === end - start + 1) best = Math.max(best, end - start + 1)
    }
  }
  return best
}

// ------------------------------------------- trees, heaps and prefix trees
// Trees typed in level order are worked out from the array itself: the
// children of place i are places 2i + 1 and 2i + 2.

/** Trees in level order with empty places, of every size up to 15 places, none with a number under an empty place. */
function levelTrees(seed, count = 50) {
  const pick = sequence(seed)
  const made = [[], [7], [5, 3], [5, null, 8], [8, 3, 10, 1, 6, null, 14], [1, 2, null, 3, null, null, null, 4], [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]]
  while (made.length < count) {
    const length = pick(1, 15)
    const tree = []
    for (let index = 0; index < length; index += 1) tree.push(index > 0 && (tree[Math.floor((index - 1) / 2)] === null || pick(1, 10) <= 3) ? null : pick(0, 30))
    while (tree.length && tree.at(-1) === null) tree.pop()
    made.push(tree)
  }
  return made
}

const has = (tree, index) => index < tree.length && tree[index] !== null && tree[index] !== undefined
function orderOf(tree, kind, index = 0) {
  if (!has(tree, index)) return []
  const left = orderOf(tree, kind, 2 * index + 1)
  const right = orderOf(tree, kind, 2 * index + 2)
  if (kind === 'pre') return [tree[index], ...left, ...right]
  if (kind === 'in') return [...left, tree[index], ...right]
  return [...left, ...right, tree[index]]
}
const levelHeight = (tree) => Math.max(-1, ...tree.map((value, index) => (value === null ? -1 : Math.floor(Math.log2(index + 1)))))

/** A binary search tree built by the test's own code, as nested objects, for the questions only a real tree answers. */
function testBST(values) {
  let root = null
  const add = (node, value) => (node === null ? { value, left: null, right: null } : (value < node.value ? (node.left = add(node.left, value)) : value > node.value ? (node.right = add(node.right, value)) : null, node))
  for (const value of values) root = add(root, value)
  return root
}
const testHeight = (node) => (node === null ? -1 : 1 + Math.max(testHeight(node.left), testHeight(node.right)))
function pathTo(node, value) {
  const path = []
  while (node) {
    path.push(node)
    if (node.value === value) return path
    node = value < node.value ? node.left : node.right
  }
  return null
}

/** The heap that sifting up after each insert gives, written recursively. */
function siftUpHeap(values, kind) {
  const heap = []
  const above = (a, b) => (kind === 'min' ? a < b : a > b)
  const up = (i) => {
    const parent = Math.floor((i - 1) / 2)
    if (i > 0 && above(heap[i], heap[parent])) {
      ;[heap[i], heap[parent]] = [heap[parent], heap[i]]
      up(parent)
    }
  }
  for (const value of values) {
    heap.push(value)
    up(heap.length - 1)
  }
  return heap
}

/** The heap that sifting down from the last parent gives, written recursively. */
function bottomUpHeap(values, kind) {
  const heap = [...values]
  const above = (a, b) => (kind === 'min' ? a < b : a > b)
  const down = (i) => {
    const best = [2 * i + 1, 2 * i + 2].filter((child) => child < heap.length).reduce((winner, child) => (above(heap[child], heap[winner]) ? child : winner), i)
    if (best !== i) {
      ;[heap[i], heap[best]] = [heap[best], heap[i]]
      down(best)
    }
  }
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i -= 1) down(i)
  return heap
}

/** What a list of prefix tree commands prints, and the words left, worked out with a Set of words. */
function trieAnswer(commands) {
  const words = new Set()
  const printed = []
  for (const { command, args } of commands) {
    const [word] = args
    if (command === 'insert') words.add(word)
    if (command === 'remove') words.delete(word)
    if (command === 'search') printed.push(String(words.has(word)))
    if (command === 'prefix') printed.push(String([...words].some((stored) => stored.startsWith(word))))
  }
  return [...printed, ...[...words].sort()]
}
const TRIE_WORDS = ['car', 'cat', 'card', 'care', 'c', 'ca', 'dog', 'do', 'dot', 'a', 'an', 'ant', 'cart']

const sortCase = (id, seed, mostSteps) => ({
  inputs: lists(definitions[id].inputs[0], seed).map((numbers) => ({ numbers })),
  answer: ({ numbers }) => ascending(numbers),
  mostSteps,
})

const largest = (numbers) => Math.max(...numbers)
const sum = (numbers) => numbers.reduce((total, number) => total + number, 0)
const grade = (score) => (score >= 90 ? 'A' : score >= 70 ? 'B' : 'C')

// For each visualizer: the inputs to try, and the right answer worked out directly.

// ------------------------------------------------------------ graphs
// Every answer here is worked out by code written separately from the
// tracers, by a different method where there is one: union-find for cycles
// in an undirected graph, Kahn's counts for cycles in a directed one, the
// Bellman–Ford rounds for Dijkstra's distances, and so on.

/**
 * Repeatable "random" numbers that are spread well enough for many choices in
 * a row. The plain generator above repeats its low digits in short cycles, so
 * a graph built from a fixed number of its picks came out the same each time.
 */
function wellSpread(seed) {
  let state = seed >>> 0
  return (min, max) => {
    // mulberry32
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    const unit = ((t ^ (t >>> 14)) >>> 0) / 4294967296
    return min + Math.floor(unit * (max - min + 1))
  }
}

/** Graphs that follow a field's rules, from the shared generator with a repeatable pick. */
function graphsFor(field, seed, count = 60, options = {}) {
  const pick = wellSpread(seed)
  // The smallest graph once, by hand; then random ones of 2 nodes or more.
  const made = [{ directed: field.directed === true, nodes: ['A'], links: [] }]
  for (let round = 1; round < count; round += 1) {
    const directed = field.directed === 'either' ? pick(0, 2) === 0 : field.directed
    const graph = randomGraph({ directed, weighted: field.weighted, min: field.min, max: field.max, maxNodes: field.maxNodes, maxLinks: pick(0, 1) ? field.maxLinks : Math.ceil(field.maxLinks / 2), minNodes: 2, ...options }, pick)
    if (field.directed === 'either' && graph.links.length === 0) graph.directed = false
    made.push(graph)
  }
  return made
}

/** A start (or goal) for each graph: mostly one of its nodes, now and then a letter that is not in it. */
const nodesFor = (graphs, seed) => {
  const pick = wellSpread(seed)
  return graphs.map((graph) => (pick(0, 9) === 0 ? 'ABCDEFGH'[pick(0, 7)] : graph.nodes[pick(0, graph.nodes.length - 1)]))
}

/** Each node's neighbours as plain lists of [node, weight], both ways for an undirected graph, in the order the links were typed. */
function adjacency({ directed, nodes, links }) {
  const lists = Object.fromEntries(nodes.map((node) => [node, []]))
  for (const [a, b, weight] of links) {
    lists[a].push([b, weight])
    if (!directed) lists[b].push([a, weight])
  }
  return lists
}

function bfsOrder(graph, start) {
  if (!graph.nodes.includes(start)) return []
  const lists = adjacency(graph)
  const order = [start]
  for (let at = 0; at < order.length; at += 1) for (const [next] of lists[order[at]]) if (!order.includes(next)) order.push(next)
  return order
}

function dfsOrder(graph, start) {
  if (!graph.nodes.includes(start)) return []
  const lists = adjacency(graph)
  const order = []
  const go = (node) => {
    order.push(node)
    for (const [next] of lists[node]) if (!order.includes(next)) go(next)
  }
  go(start)
  return order
}

function componentsOf(graph) {
  const lists = adjacency(graph)
  const group = {}
  let count = 0
  for (const node of graph.nodes) {
    if (group[node]) continue
    count += 1
    const stack = [node]
    while (stack.length) {
      const at = stack.pop()
      if (group[at]) continue
      group[at] = count
      for (const [next] of lists[at]) stack.push(next)
    }
  }
  return [count, ...Array.from({ length: count }, (unused, index) => graph.nodes.filter((node) => group[node] === index + 1).join(' '))]
}

/** Undirected: a link between two nodes already joined closes a cycle. Directed: Kahn's counts leave some node waiting. */
function hasCycleOf(graph) {
  if (!graph.directed) {
    const parent = Object.fromEntries(graph.nodes.map((node) => [node, node]))
    const top = (x) => (parent[x] === x ? x : top(parent[x]))
    for (const [a, b] of graph.links) {
      if (top(a) === top(b)) return true
      parent[top(a)] = top(b)
    }
    return false
  }
  return kahnOrder(graph) === null
}

function kahnOrder(graph) {
  const coming = Object.fromEntries(graph.nodes.map((node) => [node, 0]))
  for (const [, b] of graph.links) coming[b] += 1
  const lists = adjacency(graph)
  const order = graph.nodes.filter((node) => coming[node] === 0)
  for (let at = 0; at < order.length; at += 1) {
    for (const [next] of lists[order[at]]) {
      coming[next] -= 1
      if (coming[next] === 0) order.push(next)
    }
  }
  return order.length === graph.nodes.length ? order : null
}

function finishOrder(graph) {
  const lists = adjacency(graph)
  const state = {}
  const finished = []
  const visit = (node) => {
    state[node] = 'open'
    for (const [next] of lists[node]) {
      if (state[next] === 'open') return false
      if (!state[next] && !visit(next)) return false
    }
    state[node] = 'done'
    finished.push(node)
    return true
  }
  for (const node of graph.nodes) if (!state[node] && !visit(node)) return null
  return finished.reverse()
}

function pathOf(graph, start, goal) {
  if (!graph.nodes.includes(start) || !graph.nodes.includes(goal)) return ['no way']
  const lists = adjacency(graph)
  const from = { [start]: null }
  const queue = [start]
  // The whole search: the goal's way back is fixed when it is first reached.
  for (let at = 0; at < queue.length; at += 1) {
    for (const [next] of lists[queue[at]]) {
      if (!(next in from)) {
        from[next] = queue[at]
        queue.push(next)
      }
    }
  }
  if (!(goal in from)) return ['no way']
  const path = []
  for (let at = goal; at !== null; at = from[at]) path.unshift(at)
  return [path.length - 1, path.join(' ')]
}

/** Shortest distances by rounds over every link; null when a negative cycle can be reached. */
function roundsDistances(graph, start) {
  const dist = Object.fromEntries(graph.nodes.map((node) => [node, Infinity]))
  dist[start] = 0
  const pairs = graph.links.flatMap(([a, b, w]) => (graph.directed ? [[a, b, w]] : [[a, b, w], [b, a, w]]))
  for (let round = 0; round < graph.nodes.length; round += 1) for (const [a, b, w] of pairs) if (dist[a] + w < dist[b]) dist[b] = dist[a] + w
  if (pairs.some(([a, b, w]) => dist[a] + w < dist[b])) return null
  return dist
}

const distanceAnswer = (graph, dist) => graph.nodes.map((node) => `${node} ${dist[node] === Infinity ? 'Infinity' : dist[node]}`)

function allPairsOf(graph) {
  // A negative cycle anywhere: rounds from a start joined to every node at 0.
  const withSource = { directed: true, nodes: [...graph.nodes, 'Z'], links: [...graph.links.flatMap(([a, b, w]) => (graph.directed ? [[a, b, w]] : [[a, b, w], [b, a, w]])), ...graph.nodes.map((node) => ['Z', node, 0])] }
  if (roundsDistances(withSource, 'Z') === null) return ['negative cycle']
  return graph.nodes.map((node) => {
    const dist = roundsDistances(graph, node)
    return `${node}: ${graph.nodes.map((other) => (dist[other] === Infinity ? '∞' : dist[other])).join(' ')}`
  })
}

/** The weight of a minimum spanning tree, Prim's way with no heap, or null for a graph in pieces. */
function cheapestTree(graph) {
  const lists = adjacency(graph)
  const inside = new Set([graph.nodes[0]])
  let total = 0
  while (inside.size < graph.nodes.length) {
    let best = null
    for (const node of inside) for (const [next, w] of lists[node]) if (!inside.has(next) && (best === null || w < best[1])) best = [next, w]
    if (best === null) return null
    inside.add(best[0])
    total += best[1]
  }
  return total
}

function bfsTreeWeight(graph) {
  const lists = adjacency(graph)
  const reached = [graph.nodes[0]]
  let total = 0
  for (let at = 0; at < reached.length; at += 1) {
    for (const [next, w] of lists[reached[at]]) {
      if (!reached.includes(next)) {
        reached.push(next)
        total += w
      }
    }
  }
  return reached.length === graph.nodes.length ? total : null
}

function kruskalPicks(graph) {
  const order = graph.links.map((link, index) => ({ link, index })).sort((x, y) => x.link[2] - y.link[2] || x.index - y.index)
  const group = Object.fromEntries(graph.nodes.map((node) => [node, node]))
  const top = (x) => (group[x] === x ? x : top(group[x]))
  const picks = []
  let total = 0
  for (const { link: [a, b, w] } of order) {
    if (top(a) === top(b)) continue
    group[top(b)] = top(a)
    picks.push(`${a}-${b}`)
    total += w
  }
  return picks.length === graph.nodes.length - 1 ? [total, ...picks] : ['no spanning tree']
}

function unionFindOf(commands, method) {
  const parent = Array.from({ length: 8 }, (unused, index) => index)
  const size = Array(8).fill(1)
  const top = (x) => {
    let at = x
    while (parent[at] !== at) at = parent[at]
    if (method === 'both') {
      let walk = x
      while (parent[walk] !== at) [walk, parent[walk]] = [parent[walk], at]
    }
    return at
  }
  const printed = []
  for (const { command, args } of commands) {
    if (command === 'find') {
      printed.push(String(top(args[0])))
      continue
    }
    let a = top(args[0])
    let b = top(args[1])
    if (a === b) continue
    if (method !== 'plain' && size[a] < size[b]) [a, b] = [b, a]
    parent[b] = a
    size[a] += size[b]
  }
  return [...printed, parent.join(' ')]
}

function floodOf(grid, row, column, colour) {
  if (row >= grid.length || column >= grid[0].length) return ['off the grid']
  const from = grid[row][column]
  if (from === colour) return ['already that colour']
  const result = grid.map((line) => [...line])
  const queue = [[row, column]]
  result[row][column] = colour
  while (queue.length) {
    const [r, c] = queue.shift()
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (result[nr]?.[nc] === from) {
        result[nr][nc] = colour
        queue.push([nr, nc])
      }
    }
  }
  return result.map((line) => line.join(' '))
}

function islandsOf(grid) {
  const seen = grid.map((line) => line.map(() => false))
  const sizes = []
  grid.forEach((line, r) =>
    line.forEach((value, c) => {
      if (value !== 1 || seen[r][c]) return
      let size = 0
      const stack = [[r, c]]
      seen[r][c] = true
      while (stack.length) {
        const [sr, sc] = stack.pop()
        size += 1
        for (const [nr, nc] of [[sr - 1, sc], [sr + 1, sc], [sr, sc - 1], [sr, sc + 1]]) {
          if (grid[nr]?.[nc] === 1 && !seen[nr][nc]) {
            seen[nr][nc] = true
            stack.push([nr, nc])
          }
        }
      }
      sizes.push(size)
    }),
  )
  return [sizes.length, ...sizes]
}

function gridsOf(seed, { rows, columns, colours, count = 50 }) {
  const pick = wellSpread(seed)
  const made = [[[1]], Array.from({ length: rows }, () => Array(columns).fill(1)), Array.from({ length: rows }, (unused, r) => Array.from({ length: columns }, (unused2, c) => (r + c) % 2))]
  while (made.length < count) {
    const height = pick(1, rows)
    const width = pick(1, columns)
    made.push(Array.from({ length: height }, () => Array.from({ length: width }, () => pick(0, colours - 1))))
  }
  return made
}

const gridShown = (grid) => grid.map((row) => `[${row.join(', ')}]`)
const unionCommands = (seed) => {
  const pick = wellSpread(seed)
  return Array.from({ length: 60 }, () => Array.from({ length: pick(1, 8) }, () => (pick(0, 9) < 7 ? { command: 'union', args: [pick(0, 7), pick(0, 7)] } : { command: 'find', args: [pick(0, 7)] })))
}

const cases = {
  'largest-steps': {
    inputs: lists(definitions['largest-steps'].inputs[0], 11).map((numbers) => ({ numbers })),
    answer: ({ numbers }) => largest(numbers),
    mostSteps: ({ numbers }) => 2 + 3 * numbers.length,
  },
  'basket-total': {
    inputs: [
      ...[0, 1, 40, 999].flatMap((price) => [0, 1, 2, 99].flatMap((quantity) => [0, 3, 99].map((newQuantity) => ({ price, quantity, newQuantity })))),
    ],
    answer: ({ price, quantity, newQuantity }) => [String(price * quantity), String(price * newQuantity)],
    mostSteps: () => 7,
  },
  'grade-branch': {
    inputs: Array.from({ length: 101 }, (unused, score) => ({ score })),
    answer: ({ score }) => grade(score),
    mostSteps: () => 7,
  },
  'sum-loop': {
    inputs: lists(definitions['sum-loop'].inputs[0], 23).map((prices) => ({ prices })),
    answer: ({ prices }) => sum(prices),
    mostSteps: ({ prices }) => 4 + 2 * prices.length,
  },
  'function-call': {
    inputs: lists(definitions['function-call'].inputs[0], 37).map((numbers) => ({ numbers })),
    answer: ({ numbers }) => largest(numbers),
    mostSteps: ({ numbers }) => 6 + 2 * numbers.length,
  },
  'largest-bug': {
    inputs: lists(definitions['largest-bug'].inputs[0], 41).map((numbers) => ({ numbers })),
    // What the code as written really answers: it starts from 0, bug and all.
    answer: ({ numbers }) => Math.max(0, ...numbers),
    mostSteps: ({ numbers }) => 3 + 2 * numbers.length,
  },
  'reverse-memory': {
    inputs: lists(definitions['reverse-memory'].inputs[0], 53).flatMap((numbers) => ['in-place', 'copy'].map((method) => ({ numbers, method }))),
    answer: ({ numbers }) => [...numbers].reverse(),
    mostSteps: ({ numbers, method }) => (method === 'copy' ? 4 + 2 * numbers.length : 5 + 5 * Math.floor(numbers.length / 2)),
    // Swapping in place rearranges the list on purpose.
    changesList: true,
  },
  'array-access': {
    inputs: lists(definitions['array-access'].inputs[0], 71).flatMap((numbers) => [-3, -1, 0, numbers.length - 1, numbers.length, 10].map((index) => ({ numbers, index }))),
    answer: ({ numbers, index }) => numbers[index],
    mostSteps: () => 4,
  },
  'array-update': {
    inputs: lists(definitions['array-update'].inputs[0], 73).flatMap((numbers) => [-2, 0, numbers.length - 1, numbers.length, 9].map((index) => ({ numbers, index, value: 42 }))),
    answer: ({ numbers, index, value }) => {
      const copy = [...numbers]
      if (index >= 0 && index < numbers.length) copy[index] = value
      return copy
    },
    mostSteps: () => 5,
    changesList: true,
  },
  'array-insert': {
    inputs: lists(definitions['array-insert'].inputs[0], 79).flatMap((numbers) =>
      [-1, 0, Math.floor(numbers.length / 2), numbers.length, numbers.length + 1].filter((index) => index <= 9).map((index) => ({ numbers, index, value: 42 })),
    ),
    answer: ({ numbers, index, value }) => {
      const copy = [...numbers]
      if (index >= 0 && index <= numbers.length) copy.splice(index, 0, value)
      return copy
    },
    mostSteps: ({ numbers }) => 6 + numbers.length,
    changesList: true,
  },
  'array-traverse': {
    inputs: lists(definitions['array-traverse'].inputs[0], 83).flatMap((numbers) => ['sum', 'largest', 'count'].map((job) => ({ numbers, job, target: numbers[0] ?? 0 }))),
    answer: ({ numbers, job, target }) => (job === 'sum' ? sum(numbers) : job === 'largest' ? largest(numbers) : numbers.filter((number) => number === target).length),
    mostSteps: ({ numbers }) => 4 + numbers.length,
  },
  'dynamic-push': {
    inputs: lists(definitions['dynamic-push'].inputs[0], 89).flatMap((values) => [1, 2, 3, 4].map((capacity) => ({ values, capacity }))),
    answer: ({ values, capacity }) => {
      // Worked out the short way: the capacity doubles whenever a push finds it full, and growing copies every value so far.
      let places = capacity
      let copies = 0
      values.forEach((unused, length) => {
        if (length === places) {
          copies += length
          places *= 2
        }
      })
      return [values.length, places, copies]
    },
    mostSteps: ({ values }) => 6 + 3 * values.length + 2 * 2 * values.length + 8,
    changesList: true,
    codeShows: ({ values, capacity }) => [`let capacity = ${capacity}`, ...values.map((value) => `push(${value})`)],
  },
  'grid-walk': {
    inputs: [
      ...[[[0]], [[1, 2, 3], [4, 5, 6]], [[99, 99, 99, 99, 99], [0, 0, 0, 0, 0], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1]], [[7], [8], [9], [1]], [[2, 4, 6, 8, 10]]],
      // Twenty more of every shape allowed, with repeatable "random" values.
      ...Array.from({ length: 20 }, (unused, seed) => {
        const pick = sequence(seed + 101)
        const rows = pick(1, 4)
        const columns = pick(1, 5)
        return Array.from({ length: rows }, () => Array.from({ length: columns }, () => pick(0, 99)))
      }),
    ].flatMap((grid) => ['rows', 'columns'].map((job) => ({ grid, job }))),
    answer: ({ grid, job }) => (job === 'rows' ? grid.map(sum) : grid[0].map((unused, column) => sum(grid.map((row) => row[column])))),
    mostSteps: ({ grid }) => 2 + 2 * Math.max(grid.length, grid[0].length) + grid.length * grid[0].length,
    codeShows: ({ grid }) => grid.map((row) => `[${row.join(', ')}],`),
  },
  'string-edit': {
    inputs: ['a', 'cat', 'Lockers', 'abcdefghij', 'hello world'.slice(0, 10), 'Mississipi'].flatMap((word) => [0, 1, word.length - 1, word.length, 9].filter((index) => index >= 0 && index <= 9).flatMap((index) => ['x', 'Q'].map((letter) => ({ word, index, letter })))),
    answer: ({ word, index, letter }) => [...word].map((char, position) => (position === index ? letter : char)).join(''),
    mostSteps: ({ word }) => 8 + word.length,
  },
  'string-ops': {
    inputs: ['a', 'aa', 'ab', 'level', 'lever', 'Anna', 'noon', 'rotor', 'banana', 'stressed', 'never odd or even', 'abcdefghijkl'].map((text) => text.slice(0, 12)).flatMap((text) => ['reverse', 'palindrome', 'count'].flatMap((job) => ['a', text[0]].map((letter) => ({ text, job, letter: letter === ' ' ? 'z' : letter })))),
    answer: ({ text, job, letter }) => (job === 'reverse' ? [...text].reverse().join('') : job === 'palindrome' ? text === [...text].reverse().join('') : [...text].filter((char) => char === letter).length),
    mostSteps: ({ text }) => 6 + 2 * text.length,
  },
  'string-building': {
    inputs: ['a', 'ab', 'xyz'].flatMap((piece) => [1, 2, 3, 5, 8].flatMap((count) => ['join-each', 'collect'].map((method) => ({ piece, count, method })))).concat(
      ['no', 'abc'].flatMap((piece) => [4, 6, 7].flatMap((count) => ['join-each', 'collect'].map((method) => ({ piece, count, method })))),
    ),
    // In the simple picture of strings, joining copies every character of the new string.
    answer: ({ piece, count, method }) => (method === 'collect' ? piece.length * count : (piece.length * count * (count + 1)) / 2),
    mostSteps: ({ count }) => 10 + count,
  },
  'linear-search': {
    inputs: lists(definitions['linear-search'].inputs[0], 103).flatMap((numbers) =>
      [numbers[0], numbers.at(-1), numbers[Math.floor(numbers.length / 2)], 98].map((target) => ({ numbers, target })),
    ),
    answer: ({ numbers, target }) => numbers.indexOf(target),
    mostSteps: ({ numbers }) => 6 + numbers.length,
  },
  'binary-search': {
    inputs: sortedLists(15, 107).flatMap((numbers) =>
      [numbers[0], numbers.at(-1), numbers[Math.floor(numbers.length / 2)], numbers[0] - 1, numbers.at(-1) + 1, numbers[0] + 1]
        .filter((target) => target >= 0 && target <= 99)
        .map((target) => ({ numbers, target })),
    ),
    answer: ({ numbers, target }) => numbers.indexOf(target),
    // Two steps for each look, at most ⌊log₂ n⌋ + 1 looks, and a few steps around them.
    mostSteps: ({ numbers }) => 6 + 2 * (Math.floor(Math.log2(numbers.length)) + 1),
  },
  'bubble-sort': sortCase('bubble-sort', 109, ({ numbers }) => 2 + numbers.length * numbers.length),
  'selection-sort': sortCase('selection-sort', 113, ({ numbers }) => 2 + numbers.length * numbers.length),
  'insertion-sort': sortCase('insertion-sort', 127, ({ numbers }) => 2 + 3 * numbers.length + numbers.length * numbers.length),
  'merge-sort': sortCase('merge-sort', 131, ({ numbers }) => 3 + 4 * numbers.length + numbers.length * Math.ceil(Math.log2(numbers.length + 1))),
  'quick-sort': sortCase('quick-sort', 137, ({ numbers }) => 3 + 2 * numbers.length + numbers.length * numbers.length),
  'counting-sort': sortCase('counting-sort', 139, ({ numbers }) => 16 + 2 * numbers.length),
  'builtin-sort': {
    inputs: lists(definitions['builtin-sort'].inputs[0], 149).flatMap((numbers) => ['none', 'ascending', 'descending'].map((comparator) => ({ numbers, comparator }))),
    answer: ({ numbers, comparator }) =>
      comparator === 'none' ? [...numbers].sort() : comparator === 'ascending' ? ascending(numbers) : [...numbers].sort((a, b) => b - a),
    // One step for each question the engine asks. An engine may ask about the same pair twice, but never many more times than n².
    mostSteps: ({ numbers }) => 2 + numbers.length * numbers.length,
  },
  'search-cases': {
    inputs: lists(definitions['search-cases'].inputs[0], 61).flatMap((numbers) => [
      { numbers, first: numbers[0], second: 98 },
      { numbers, first: numbers.at(-1), second: numbers[Math.floor(numbers.length / 2)] },
    ]),
    // One step for each number looked at: up to and including the one that matches, or all of them.
    answer: ({ numbers, first, second }) => [first, second].map((target) => (numbers.includes(target) ? numbers.indexOf(target) + 1 : numbers.length)),
    mostSteps: ({ numbers }) => 7 + 4 * numbers.length,
  },
  'open-dolls': {
    inputs: everyInput(definitions['open-dolls']),
    exhaustive: true,
    answer: ({ size }) => [
      ...Array.from({ length: size - 1 }, (unused, index) => `Opening doll ${size - index}`),
      'Doll 1 is solid. Nothing inside.',
      ...Array.from({ length: size - 1 }, (unused, index) => `Closing doll ${index + 2}`),
    ],
    mostSteps: ({ size }) => 6 * size,
  },
  'sum-list': {
    inputs: lists(definitions['sum-list'].inputs[0], 157).map((numbers) => ({ numbers })),
    answer: ({ numbers }) => sum(numbers),
    mostSteps: ({ numbers }) => 3 * (numbers.length + 1) + 1,
  },
  'missing-base-case': {
    inputs: everyInput(definitions['missing-base-case']),
    exhaustive: true,
    answer: ({ start, version }) =>
      version === 'with'
        ? [...Array.from({ length: start }, (unused, index) => String(start - index)), 'Done!']
        : Array.from({ length: 10 }, (unused, index) => String(start - index)),
    mostSteps: ({ start, version }) => (version === 'with' ? 4 * (start + 1) + 1 : 21),
    // Without a base case the code really fails: the trace shows how its output starts.
    stopsEarly: ({ version }) => version === 'without',
  },
  factorial: {
    inputs: everyInput(definitions.factorial),
    exhaustive: true,
    answer: ({ n }) => Array.from({ length: n }, (unused, index) => index + 1).reduce((total, factor) => total * factor, 1),
    mostSteps: ({ n }) => 5 * Math.max(n, 1) + 3,
  },
  fibonacci: {
    inputs: everyInput(definitions.fibonacci),
    exhaustive: true,
    answer: ({ n }) => {
      let [a, b] = [0, 1]
      for (let step = 0; step < n; step += 1) [a, b] = [b, a + b]
      return a
    },
    mostSteps: ({ n }) => 2 * fibCalls(n) + 1,
  },
  power: {
    inputs: everyInput(definitions.power),
    exhaustive: true,
    answer: ({ base, exponent }) => base ** exponent,
    mostSteps: ({ exponent }) => 2 * exponent + 5,
  },
  maze: {
    // The example comes last: its two orders give different runs, which one test needs.
    inputs: [...mazes(163), definitions.maze.presets[0].input.maze].flatMap((maze) => ['right', 'down'].map((order) => ({ maze, order }))),
    answer: ({ maze, order }) => solveMaze(maze, order),
    mostSteps: ({ maze }) => 3 * maze.length * maze[0].length + 3,
    codeShows: ({ maze }) => maze.map((row) => `[${row.join(', ')}]`),
  },
  subsets: {
    inputs: [...lists(definitions.subsets.inputs[0], 167), ...lists(definitions.subsets.inputs[0], 181)].map((items) => ({ items })),
    answer: ({ items }) => subsetsInOrder(items).map(bracketed),
    mostSteps: ({ items }) => 3 * 2 ** (items.length + 1),
  },
  permutations: {
    inputs: [...lists(definitions.permutations.inputs[0], 173), ...lists(definitions.permutations.inputs[0], 179)].map((items) => ({ items })),
    answer: ({ items }) => indexOrders(items.length).map((order) => bracketed(order.map((index) => items[index]))),
    mostSteps: ({ items }) => 3 * [1, 2, 5, 16][items.length],
  },
  'linked-list-walk': {
    inputs: lists(definitions['linked-list-walk'].inputs[0], 191).map((values) => ({ values })),
    answer: ({ values }) => [...values],
    mostSteps: ({ values }) => 4 + 3 * values.length,
  },
  'linked-list-ops': {
    inputs: lists(definitions['linked-list-ops'].inputs[0], 193).flatMap((values, round) =>
      definitions['linked-list-ops'].inputs[1].options.map((option, place) => ({ values, operation: option.value, index: (round + place) % 8, value: (round * 7 + place) % 100 })),
    ),
    answer: ({ values, operation, index, value }) => {
      const copy = [...values]
      if (operation === 'insert-head') return [value, ...copy]
      if (operation === 'insert-tail') return [...copy, value]
      if (operation === 'insert-at') return index <= copy.length ? [...copy.slice(0, index), value, ...copy.slice(index)] : copy
      if (operation === 'delete-head') return copy.slice(1)
      if (operation === 'delete-tail') return copy.slice(0, -1)
      if (operation === 'delete-at') return index < copy.length ? copy.filter((unused, position) => position !== index) : copy
      if (operation === 'find') return copy.indexOf(value)
      return index < copy.length ? String(copy[index]) : `There is no position ${index}`
    },
    mostSteps: ({ values }) => 9 + 3 * values.length,
  },
  'doubly-linked-ops': {
    inputs: lists(definitions['doubly-linked-ops'].inputs[0], 197).flatMap((values, round) =>
      definitions['doubly-linked-ops'].inputs[1].options.map((option, place) => ({ values, operation: option.value, index: (round + place) % 8, value: (round * 3 + place) % 100 })),
    ),
    answer: ({ values, operation, index, value }) => {
      if (operation === 'insert-head') return [value, ...values]
      if (operation === 'insert-tail') return [...values, value]
      if (operation === 'delete-head') return values.slice(1)
      if (operation === 'delete-tail') return values.slice(0, -1)
      return values.filter((unused, position) => position !== index)
    },
    mostSteps: ({ values }) => 12 + values.length,
    codeShows: ({ values, operation, value }) => [`makeList([${values.join(', ')}])`, ...(operation.startsWith('insert') ? [`, ${value})`] : [])],
  },
  'reverse-list': {
    inputs: lists(definitions['reverse-list'].inputs[0], 199).map((values) => ({ values })),
    answer: ({ values }) => [...values].reverse(),
    mostSteps: ({ values }) => 8 + 5 * values.length,
  },
  'middle-node': {
    inputs: lists(definitions['middle-node'].inputs[0], 211).map((values) => ({ values })),
    answer: ({ values }) => (values.length ? values[Math.floor(values.length / 2)] : null),
    mostSteps: ({ values }) => 8 + 3 * Math.floor(values.length / 2),
  },
  'cycle-detection': {
    inputs: lists(definitions['cycle-detection'].inputs[0], 223).flatMap((values) => [-1, 0, values.length - 1, Math.floor(values.length / 2), 6].map((loopTo) => ({ values, loopTo }))),
    answer: ({ values, loopTo }) => loopTo >= 0 && loopTo < values.length,
    // Without a loop fast reaches the end in n ÷ 2 rounds; with one it catches slow within 2n rounds.
    mostSteps: ({ values }) => 8 + 4 * 2 * values.length,
  },
  'stack-ops': {
    inputs: commandLists([['push', number], ['push', number], ['pop', nothing], ['peek', nothing]], 227).map((commands) => ({ commands })),
    answer: ({ commands }) => stackPrints(commands),
    mostSteps: ({ commands }) => 1 + 3 * commands.length,
    codeShows: ({ commands }) => commands.map(({ command, args }) => (command === 'push' ? `stack.push(${args[0]})` : `console.log(${command}(stack))`)),
  },
  'bracket-matching': {
    inputs: bracketTexts(229).map((text) => ({ text })),
    answer: ({ text }) => balanced(text),
    mostSteps: ({ text }) => 3 + 3 * text.length,
  },
  'queue-ops': {
    inputs: commandLists([['enqueue', number], ['enqueue', number], ['dequeue', nothing], ['peek', nothing]], 233).map((commands) => ({ commands })),
    answer: ({ commands }) => queuePrints(commands),
    mostSteps: ({ commands }) => 1 + 3 * commands.length,
    codeShows: ({ commands }) => commands.map(({ command, args }) => (command === 'enqueue' ? `enqueue(queue, ${args[0]})` : `console.log(${command}(queue))`)),
  },
  'circular-queue': {
    inputs: commandLists([['enqueue', number], ['enqueue', number], ['dequeue', nothing]], 239).map((commands, round) => ({ capacity: 2 + (round % 5), commands })),
    answer: ({ capacity, commands }) => queuePrints(commands, capacity),
    mostSteps: ({ commands }) => 1 + 4 * commands.length,
    codeShows: ({ capacity, commands }) => [`new Array(${capacity})`, ...commands.map(({ command, args }) => (command === 'enqueue' ? `enqueue(queue, ${args[0]})` : 'console.log(dequeue(queue))'))],
  },
  'deque-ops': {
    inputs: commandLists([['addFront', number], ['addBack', number], ['removeFront', nothing], ['removeBack', nothing]], 241).map((commands, round) => ({ capacity: 2 + (round % 5), commands })),
    answer: ({ capacity, commands }) => dequePrints(commands, capacity),
    mostSteps: ({ commands }) => 1 + 3 * commands.length,
    codeShows: ({ capacity, commands }) => [`new Array(${capacity})`, ...commands.map(({ command, args }) => (args.length ? `${command}(deque, ${args[0]})` : `console.log(${command}(deque))`))],
  },
  'hash-table': {
    inputs: tableInputs(251),
    answer: tableAnswer,
    mostSteps: ({ size, commands }) => 1 + commands.length * (6 + 2 * Math.min(size, commands.length)),
    codeShows: ({ size, commands }) => [`const size = ${size}`, ...commands.map(({ command, args }) => `'${args[0]}'`)],
  },
  'hash-resize': {
    inputs: commandLists([['add', (pick) => [word(pick)]]], 257, 48, 8).map((commands, round) => ({ start: 1 + (round % 4), commands })),
    answer: growAnswer,
    mostSteps: ({ commands }) => 2 + 4 * commands.length + 2 * 3 + 16,
    codeShows: ({ start, commands }) => [`let size = ${start}`, ...commands.map(({ args }) => `add('${args[0]}')`)],
  },
  'map-counting': {
    inputs: ['', 'a', 'banana', 'Anna', 'a b', 'stack', 'mississippi', 'aaaaaaaaaaaa', 'abcdefghijkl', 'hello world', 'queue', 'abba', 'tooth', 'xyzzy']
      .flatMap((word_) => ['count', 'distinct'].map((job) => ({ word: word_, job })))
      .concat(bracketTexts(263).slice(12, 32).map((text, round) => ({ word: text.replace(/[(]/g, 'a').replace(/[)]/g, 'b').replace(/[[]/g, 'c').replace(/[\]]/g, 'd').replace(/[{]/g, 'e').replace(/[}]/g, 'f'), job: round % 2 ? 'count' : 'distinct' }))),
    answer: ({ word: text, job }) => {
      const letters = [...text].filter((char) => char !== ' ')
      if (job === 'distinct') {
        const different = letters.filter((char, index) => letters.indexOf(char) === index)
        return [different.length, ...different]
      }
      return letters.filter((char, index) => letters.indexOf(char) === index).map((char) => `${char} ${letters.filter((other) => other === char).length}`)
    },
    mostSteps: ({ word: text }) => 4 + 3 * text.length,
  },
  'two-sum': {
    inputs: lists(definitions['two-sum'].inputs[0], 269).flatMap((numbers) =>
      [numbers.length > 1 ? numbers[0] + numbers.at(-1) : 0, 40, -40, 7].flatMap((target) => ['map', 'pairs'].map((method) => ({ numbers, target, method }))),
    ),
    answer: ({ numbers, target, method }) => {
      if (method === 'pairs') {
        for (let i = 0; i < numbers.length; i++) for (let j = i + 1; j < numbers.length; j++) if (numbers[i] + numbers[j] === target) return [i, j]
        return 'no pair'
      }
      // The first second number to find a partner, with the latest earlier partner it has.
      for (let j = 1; j < numbers.length; j++) {
        const i = numbers.slice(0, j).lastIndexOf(target - numbers[j])
        if (i !== -1) return [i, j]
      }
      return 'no pair'
    },
    mostSteps: ({ numbers, method }) => (method === 'map' ? 4 + 2 * numbers.length : 3 + (numbers.length * (numbers.length - 1)) / 2),
  },
  'pair-sum': {
    inputs: sortedWithRepeats(10, 271, 40).flatMap((numbers) =>
      [numbers.length ? numbers[0] + numbers.at(-1) : 0, 50, 0, 198].flatMap((target) => ['pointers', 'pairs'].map((method) => ({ numbers, target, method }))),
    ),
    answer: ({ numbers, target }) => pairValues(numbers, target),
    mostSteps: ({ numbers, method }) => (method === 'pointers' ? 4 + numbers.length : 3 + (numbers.length * (numbers.length - 1)) / 2),
  },
  'remove-duplicates': {
    inputs: sortedWithRepeats(10, 277, 5).flatMap((numbers) => ['pointers', 'shift'].map((method) => ({ numbers, method }))),
    answer: ({ numbers }) => [...new Set(numbers)],
    mostSteps: ({ numbers, method }) => (method === 'pointers' ? 4 + 2 * numbers.length : 3 + numbers.length + (numbers.length * (numbers.length + 1)) / 2),
    // Both ways change the array where it is, on purpose.
    changesList: true,
  },
  'window-sum': {
    inputs: lists(definitions['window-sum'].inputs[0], 281).flatMap((numbers) => [1, 2, 3, numbers.length, numbers.length + 1].filter((k) => k >= 1 && k <= 8).flatMap((k) => ['slide', 'every'].map((method) => ({ numbers, k, method })))),
    answer: ({ numbers, k }) => (k > numbers.length ? 'too short' : Math.max(...windowsOf(numbers, k))),
    mostSteps: ({ numbers, k }) => 4 + numbers.length * Math.max(k, 2) + 2 * numbers.length,
  },
  'longest-unique': {
    inputs: ['', 'a', 'abcabcbb', 'bbbbb', 'pwwkew', 'planet', 'abba', 'dvdf', 'a b a', 'aab', 'abcdefghijkl', 'aaaaaaaaaaaa', 'tmmzuxt', 'abcadcbefg'].concat(
      bracketTexts(283).slice(12, 50).map((text) => text.replace(/[()]/g, 'a').replace(/[[\]]/g, 'b').replace(/[{}]/g, 'c')),
    ).map((text) => ({ text })),
    answer: ({ text }) => longestPlain(text),
    mostSteps: ({ text }) => 2 + 4 * text.length + text.length,
  },
  'prefix-sums': {
    inputs: lists(definitions['prefix-sums'].inputs[0], 293).flatMap((numbers, round) =>
      ['prefix', 'add'].map((method) => ({
        numbers,
        queries: [
          { command: 'sum', args: [0, numbers.length - 1] },
          { command: 'sum', args: [round % numbers.length, numbers.length - 1] },
          { command: 'sum', args: [numbers.length - 1, 0] },
          { command: 'sum', args: [0, 7] },
        ].slice(0, 1 + (round % 4)),
        method,
      })),
    ),
    answer: ({ numbers, queries }) => queries.map(({ args: [from, to] }) => (from <= to && to < numbers.length ? String(sum(numbers.slice(from, to + 1))) : 'no such stretch')),
    mostSteps: ({ numbers, queries }) => 2 + numbers.length + queries.length * (3 + numbers.length),
    codeShows: ({ numbers, queries }) => [`const numbers = [${numbers.join(', ')}]`, ...queries.map(({ args }) => `rangeSum(${args[0]}, ${args[1]})`)],
  },
  'binary-search-variants': {
    inputs: sortedWithRepeats(15, 307).flatMap((numbers) => [0, 3, 6, 13, numbers[0] ?? 1].flatMap((target) => ['first', 'last', 'insert'].map((variant) => ({ numbers, target, variant })))),
    answer: ({ numbers, target, variant }) => {
      if (variant === 'first') return numbers.indexOf(target)
      if (variant === 'last') return numbers.lastIndexOf(target)
      const place = numbers.findIndex((value) => value >= target)
      return place === -1 ? numbers.length : place
    },
    mostSteps: ({ numbers }) => 5 + 2 * (Math.floor(Math.log2(numbers.length + 1)) + 1),
  },
  'rotated-search': {
    inputs: sortedLists(15, 311).flatMap((numbers) => [0, 1, Math.floor(numbers.length / 2), numbers.length - 1, 14].map((turn) => ({ numbers, turn, target: numbers[(turn * 7) % numbers.length] }))).concat(
      sortedLists(8, 313).map((numbers) => ({ numbers, turn: 3, target: 100 - 1 - numbers[0] })),
    ),
    answer: ({ numbers, turn, target }) => {
      const by = turn % numbers.length
      return [...numbers.slice(by), ...numbers.slice(0, by)].indexOf(target)
    },
    mostSteps: ({ numbers }) => 5 + 3 * (Math.floor(Math.log2(numbers.length)) + 1),
    // The array searched is the sorted one turned round, so it is drawn and written in its turned order.
    changesList: true,
    codeShows: ({ numbers, turn }) => {
      const by = turn % numbers.length
      return [`[${[...numbers.slice(by), ...numbers.slice(0, by)].join(', ')}]`]
    },
  },
  'search-on-answer': {
    inputs: [0, 1, 2, 3, 4, 8, 9, 15, 16, 24, 25, 40, 48, 49, 50, 99, 100, 101, 143, 144, 255, 256, 399, 400, 500, 624, 625, 700, 899, 900, 960, 961, 999, 1000]
      .concat(Array.from({ length: 12 }, (unused, index) => index * 83 + 5))
      .map((n) => ({ n })),
    answer: ({ n }) => Math.floor(Math.sqrt(n)),
    mostSteps: ({ n }) => 4 + 2 * (Math.floor(Math.log2(n + 1)) + 1),
  },
  'tree-count': {
    inputs: levelTrees(331).flatMap((tree) => ['nodes', 'leaves'].map((job) => ({ tree, job }))),
    answer: ({ tree, job }) =>
      job === 'nodes' ? tree.filter((value) => value !== null).length : tree.filter((value, index) => value !== null && !has(tree, 2 * index + 1) && !has(tree, 2 * index + 2)).length,
    mostSteps: ({ tree }) => 3 + 3 * tree.length + 2,
  },
  'tree-traversal': {
    inputs: levelTrees(337).flatMap((tree) => ['pre', 'in', 'post'].map((order) => ({ tree, order }))),
    answer: ({ tree, order }) => orderOf(tree, order),
    mostSteps: ({ tree }) => 2 + 4 * tree.length + 2,
  },
  'level-order': {
    inputs: levelTrees(347).map((tree) => ({ tree })),
    answer: ({ tree }) => tree.filter((value) => value !== null),
    mostSteps: ({ tree }) => 4 + 3 * tree.length,
  },
  'tree-height': {
    inputs: levelTrees(349).map((tree) => ({ tree })),
    answer: ({ tree }) => levelHeight(tree),
    mostSteps: ({ tree }) => 3 + 3 * tree.length + 2,
  },
  'bst-validate': {
    inputs: [...levelTrees(353), ...levelTrees(359).map((tree) => orderOf(tree, 'in').length && tree)].filter(Array.isArray).map((tree) => ({ tree })).concat(
      [[8, 3, 10, 1, 6, null, 14], [8, 3, 10, 1, 9], [5, 5], [2, 1, 3], [10, 5, 15, null, null, 6, 20]].map((tree) => ({ tree })),
    ),
    answer: ({ tree }) => {
      const values = orderOf(tree, 'in')
      return values.every((value, index) => index === 0 || values[index - 1] < value)
    },
    mostSteps: ({ tree }) => 3 + 3 * tree.length + 2,
  },
  'bst-search': {
    inputs: lists(definitions['bst-search'].inputs[0], 367).flatMap((values) => [values[0] ?? 1, values.at(-1) ?? 2, 50, 0].map((target) => ({ values, target }))),
    answer: ({ values, target }) => values.includes(target),
    mostSteps: ({ values }) => 5 + 2 * values.length,
  },
  'bst-insert': {
    inputs: lists(definitions['bst-insert'].inputs[0], 373).flatMap((values) => [values[0] ?? 1, 0, 99, 50].map((value) => ({ values, value }))),
    answer: ({ values, value }) => [...new Set([...values, value])].sort((a, b) => a - b),
    mostSteps: ({ values }) => 6 + values.length,
  },
  'bst-delete': {
    inputs: lists(definitions['bst-delete'].inputs[0], 379).flatMap((values) => [values[0] ?? 1, values.at(-1) ?? 2, values[Math.floor(values.length / 2)] ?? 3, 77].map((value) => ({ values, value }))),
    answer: ({ values, value }) => [...new Set(values)].filter((kept) => kept !== value).sort((a, b) => a - b),
    mostSteps: ({ values }) => 6 + 4 * values.length,
  },
  'bst-lca': {
    inputs: lists(definitions['bst-lca'].inputs[0], 383).flatMap((values) => [
      { values, a: values[0] ?? 1, b: values.at(-1) ?? 2 },
      { values, a: values.at(-1) ?? 3, b: values[Math.floor(values.length / 2)] ?? 3 },
      { values, a: values[0] ?? 1, b: 98 },
    ]),
    answer: ({ values, a, b }) => {
      const root = testBST(values)
      const pathA = pathTo(root, a)
      const pathB = pathTo(root, b)
      if (!pathA || !pathB) return 'not both in the tree'
      let shared = null
      for (let index = 0; index < Math.min(pathA.length, pathB.length) && pathA[index] === pathB[index]; index += 1) shared = pathA[index]
      return shared.value
    },
    mostSteps: ({ values }) => 4 + values.length,
  },
  'tree-rotation': {
    inputs: lists(definitions['tree-rotation'].inputs[0], 389).flatMap((values) => ['right', 'left'].map((direction) => ({ values, direction }))),
    answer: ({ values, direction }) => {
      let root = testBST(values)
      const up = direction === 'right' ? 'left' : 'right'
      const down = direction === 'right' ? 'right' : 'left'
      if (root && root[up]) {
        const top = root[up]
        root[up] = top[down]
        top[down] = root
        root = top
      }
      return [testHeight(root), ...[...new Set(values)].sort((a, b) => a - b)]
    },
    mostSteps: () => 8,
    codeShows: ({ values }) => [`makeBST([${values.join(', ')}])`],
  },
  'heap-insert': {
    inputs: lists(definitions['heap-insert'].inputs[0], 397).flatMap((values) => ['min', 'max'].map((kind) => ({ values, kind }))),
    answer: ({ values, kind }) => siftUpHeap(values, kind),
    mostSteps: ({ values }) => 2 + values.length * (2 + 2 * Math.ceil(Math.log2(values.length + 1))),
    codeShows: ({ values }) => values.map((value) => `insert(heap, ${value})`),
  },
  'heap-check': {
    inputs: lists(definitions['heap-check'].inputs[0], 401).flatMap((items) => ['min', 'max'].flatMap((kind) => [{ items, kind }, { items: siftUpHeap(items, kind), kind }])),
    answer: ({ items, kind }) => items.every((value, index) => index === 0 || (kind === 'min' ? items[Math.floor((index - 1) / 2)] <= value : items[Math.floor((index - 1) / 2)] >= value)),
    mostSteps: ({ items }) => 3 + 2 * items.length,
  },
  'heap-extract': {
    inputs: lists(definitions['heap-extract'].inputs[0], 409).flatMap((values) => ['min', 'max'].flatMap((kind) => [1, Math.max(1, values.length), Math.min(8, values.length + 2)].map((times) => ({ values, kind, times })))),
    answer: ({ values, kind, times }) => {
      const order = [...values].sort((a, b) => (kind === 'min' ? a - b : b - a)).map(String)
      return Array.from({ length: times }, (unused, index) => order[index] ?? 'empty')
    },
    mostSteps: ({ times, values }) => 1 + times * (4 + 2 * Math.ceil(Math.log2(values.length + 1))),
    codeShows: ({ values }) => [`makeHeap([${values.join(', ')}])`],
  },
  'build-heap': {
    inputs: lists(definitions['build-heap'].inputs[0], 419).flatMap((items) => ['min', 'max'].map((kind) => ({ items, kind }))),
    answer: ({ items, kind }) => bottomUpHeap(items, kind),
    mostSteps: ({ items }) => 2 + items.length * 3 + 4,
  },
  'heap-sort': sortCase('heap-sort', 421, ({ numbers }) => 3 + numbers.length * (2 + 2 * Math.ceil(Math.log2(numbers.length + 1)))),
  'top-k': {
    inputs: lists(definitions['top-k'].inputs[0], 431).flatMap((numbers) => [1, 2, 3, numbers.length, 8].map((k) => ({ numbers, k: Math.max(1, Math.min(8, k)) }))),
    answer: ({ numbers, k }) => [...numbers].sort((a, b) => b - a).slice(0, k),
    mostSteps: ({ numbers }) => 4 + numbers.length,
  },
  'trie-ops': {
    inputs: commandLists(
      [
        ['insert', (pick) => [TRIE_WORDS[pick(0, TRIE_WORDS.length - 1)]]],
        ['insert', (pick) => [TRIE_WORDS[pick(0, TRIE_WORDS.length - 1)]]],
        ['search', (pick) => [TRIE_WORDS[pick(0, TRIE_WORDS.length - 1)]]],
        ['prefix', (pick) => [TRIE_WORDS[pick(0, TRIE_WORDS.length - 1)]]],
        ['remove', (pick) => [TRIE_WORDS[pick(0, TRIE_WORDS.length - 1)]]],
      ],
      433,
      60,
      6,
    ).map((commands) => ({ commands })),
    answer: ({ commands }) => trieAnswer(commands),
    mostSteps: ({ commands }) => 1 + commands.length * 12,
    codeShows: ({ commands }) => commands.map(({ command, args }) => `${command}('${args[0]}')`),
  },
  'n-queens': {
    inputs: everyInput(definitions['n-queens']),
    exhaustive: true,
    answer: ({ n, mode }) => {
      const solutions = queenSolutions(n)
      if (mode === 'first') return [solutions.length > 0 ? `Queens in columns ${solutions[0].join(' ')}` : 'No way to place them']
      return [...solutions.map((columns) => `Queens in columns ${columns.join(' ')}`), `${solutions.length} ${solutions.length === 1 ? 'way' : 'ways'}`]
    },
    mostSteps: () => 60,
  },
  'graph-build': {
    inputs: graphsFor(definitions['graph-build'].inputs[0], 501).flatMap((graph, round) => [{ graph, way: round % 2 ? 'table' : 'lists' }]),
    answer: ({ graph, way }) => {
      const lists = adjacency(graph)
      if (way === 'lists') return graph.nodes.map((node) => `${node}: [${lists[node].map(([next]) => next).join(', ')}]`)
      return graph.nodes.map((node) => `${node}: ${graph.nodes.map((other) => (lists[node].some(([next]) => next === other) ? 1 : 0)).join(' ')}`)
    },
    mostSteps: ({ graph }) => 3 + graph.links.length + graph.nodes.length,
    codeShows: ({ graph }) => [linksText(graph)],
  },
  bfs: (() => {
    const graphs = graphsFor(definitions.bfs.inputs[0], 503)
    const starts = nodesFor(graphs, 504)
    return {
      inputs: graphs.map((graph, index) => ({ graph, start: starts[index] })),
      answer: ({ graph, start }) => bfsOrder(graph, start),
      mostSteps: ({ graph }) => 4 + graph.nodes.length + 2 * graph.links.length,
      codeShows: ({ graph, start }) => [linksText(graph), `bfs(graph, '${start}')`],
    }
  })(),
  dfs: (() => {
    const graphs = graphsFor(definitions.dfs.inputs[0], 505)
    const starts = nodesFor(graphs, 506)
    return {
      inputs: graphs.map((graph, index) => ({ graph, start: starts[index], method: index % 2 ? 'stack' : 'calls' })),
      answer: ({ graph, start }) => dfsOrder(graph, start),
      mostSteps: ({ graph }) => 4 + 2 * graph.nodes.length + 4 * graph.links.length,
      codeShows: ({ graph, start }) => [linksText(graph), `'${start}'`],
    }
  })(),
  components: {
    inputs: graphsFor(definitions.components.inputs[0], 507).map((graph) => ({ graph })),
    answer: ({ graph }) => componentsOf(graph),
    mostSteps: ({ graph }) => 3 + 4 * graph.nodes.length + 2 * graph.links.length,
    codeShows: ({ graph }) => [linksText(graph)],
  },
  'graph-cycle': {
    inputs: [...graphsFor(definitions['graph-cycle'].inputs[0], 509), ...graphsFor(definitions['graph-cycle'].inputs[0], 510, 30, { acyclic: true })].map((graph) => ({ graph })),
    answer: ({ graph }) => [hasCycleOf(graph)],
    mostSteps: ({ graph }) => 3 + 4 * graph.nodes.length + 3 * graph.links.length,
    codeShows: ({ graph }) => [linksText(graph)],
  },
  'flood-fill': (() => {
    const pick = wellSpread(511)
    const grids = gridsOf(512, { rows: 4, columns: 4, colours: 3, count: 60 })
    return {
      inputs: grids.map((grid) => ({ grid, row: pick(0, 3), column: pick(0, 3), colour: pick(0, 3) })),
      answer: ({ grid, row, column, colour }) => floodOf(grid, row, column, colour),
      mostSteps: ({ grid }) => 3 + 5 * grid.length * grid[0].length,
      codeShows: ({ grid, row, column, colour }) => [...gridShown(grid), `const row = ${row}`, `const column = ${column}`, `const colour = ${colour}`],
    }
  })(),
  islands: {
    inputs: gridsOf(513, { rows: 4, columns: 5, colours: 2, count: 60 }).map((grid) => ({ grid })),
    answer: ({ grid }) => islandsOf(grid),
    mostSteps: ({ grid }) => 3 + 3 * grid.length * grid[0].length,
    codeShows: ({ grid }) => gridShown(grid),
  },
  'topo-sort': {
    inputs: [...graphsFor(definitions['topo-sort'].inputs[0], 515, 40), ...graphsFor(definitions['topo-sort'].inputs[0], 516, 40, { acyclic: true })].map((graph, index) => ({ graph, method: index % 2 ? 'dfs' : 'kahn' })),
    answer: ({ graph, method }) => (method === 'kahn' ? kahnOrder(graph) : finishOrder(graph)) ?? ['cycle'],
    mostSteps: ({ graph }) => 6 + 3 * graph.nodes.length + 3 * graph.links.length,
    codeShows: ({ graph }) => [linksText(graph)],
  },
  'bfs-path': (() => {
    const graphs = graphsFor(definitions['bfs-path'].inputs[0], 517)
    const starts = nodesFor(graphs, 518)
    const goals = nodesFor(graphs, 519)
    return {
      inputs: graphs.map((graph, index) => ({ graph, start: starts[index], goal: goals[index] })),
      answer: ({ graph, start, goal }) => pathOf(graph, start, goal),
      mostSteps: ({ graph }) => 5 + 2 * graph.nodes.length + 2 * graph.links.length,
      codeShows: ({ graph, start, goal }) => [linksText(graph), `shortestPath(graph, '${start}', '${goal}')`],
    }
  })(),
  dijkstra: (() => {
    // No negative weights here: with one, Dijkstra's answer depends on the order of ties. The negative cases are checked in graphs.test.js.
    const graphs = graphsFor(definitions.dijkstra.inputs[0], 521, 60, { min: 0 })
    const starts = nodesFor(graphs, 522)
    return {
      inputs: graphs.map((graph, index) => ({ graph, start: starts[index] })),
      answer: ({ graph, start }) => (graph.nodes.includes(start) ? distanceAnswer(graph, roundsDistances(graph, start)) : ['not in the graph']),
      mostSteps: ({ graph }) => 4 + graph.nodes.length + 3 * graph.links.length,
      codeShows: ({ graph, start }) => [linksText(graph), `dijkstra(graph, '${start}')`],
    }
  })(),
  'bellman-ford': (() => {
    const graphs = graphsFor(definitions['bellman-ford'].inputs[0], 523)
    const starts = nodesFor(graphs, 524)
    return {
      inputs: graphs.map((graph, index) => ({ graph, start: starts[index] })),
      answer: ({ graph, start }) => {
        if (!graph.nodes.includes(start)) return ['not in the graph']
        const dist = roundsDistances(graph, start)
        return dist === null ? ['negative cycle'] : distanceAnswer(graph, dist)
      },
      mostSteps: ({ graph }) => 5 + graph.nodes.length * (graph.links.length + 1) + graph.links.length,
      codeShows: ({ graph, start }) => [linksText(graph), `bellmanFord(nodes, links, '${start}')`],
    }
  })(),
  'floyd-warshall': {
    inputs: graphsFor(definitions['floyd-warshall'].inputs[0], 525).map((graph) => ({ graph })),
    answer: ({ graph }) => allPairsOf(graph),
    mostSteps: ({ graph }) => 3 + graph.links.length + graph.nodes.length * (graph.nodes.length + 1),
    codeShows: ({ graph }) => [linksText(graph)],
  },
  'union-find': {
    inputs: unionCommands(527).map((commands, index) => ({ commands, method: ['plain', 'size', 'both'][index % 3] })),
    answer: ({ commands, method }) => unionFindOf(commands, method),
    mostSteps: ({ commands }) => 2 + 4 * commands.length,
    codeShows: ({ commands }) => commands.map(({ command, args }) => (command === 'find' ? `find(parent, ${args[0]})` : `${args[0]}, ${args[1]})`)),
  },
  'spanning-tree': {
    inputs: [...graphsFor(definitions['spanning-tree'].inputs[0], 529, 50, { connected: true }), ...graphsFor(definitions['spanning-tree'].inputs[0], 530, 10)].map((graph) => ({ graph })),
    answer: ({ graph }) => {
      const total = bfsTreeWeight(graph)
      return total === null ? ['no spanning tree'] : [total, cheapestTree(graph)]
    },
    mostSteps: ({ graph }) => 4 + 2 * graph.links.length + graph.nodes.length,
    codeShows: ({ graph }) => [linksText(graph)],
  },
  kruskal: {
    inputs: [...graphsFor(definitions.kruskal.inputs[0], 531, 50, { connected: true }), ...graphsFor(definitions.kruskal.inputs[0], 532, 10)].map((graph) => ({ graph })),
    answer: ({ graph }) => kruskalPicks(graph),
    mostSteps: ({ graph }) => 4 + graph.links.length,
    codeShows: ({ graph }) => [linksText(graph)],
  },
  prim: (() => {
    const graphs = [...graphsFor(definitions.prim.inputs[0], 533, 50, { connected: true }), ...graphsFor(definitions.prim.inputs[0], 534, 10)]
    const starts = nodesFor(graphs, 535)
    return {
      inputs: graphs.map((graph, index) => ({ graph, start: starts[index] })),
      answer: ({ graph, start }) => {
        if (!graph.nodes.includes(start)) return ['not in the graph']
        const total = cheapestTree(graph)
        return total === null ? ['no spanning tree'] : [total]
      },
      mostSteps: ({ graph }) => 4 + 2 * graph.links.length,
      codeShows: ({ graph, start }) => [linksText(graph), `prim(graph, '${start}')`],
    }
  })(),
  // Step 14's groups, each in a file of its own in ./cases.
  ...greedyMonotonicCases,
  ...bitsNumbersCases,
  ...dpCases,
  ...stringsCases,
  ...patternsCases,
}

/** Freezes an input all the way down, so a tracer that changed it would throw. */
const deepFreeze = (value) => {
  if (Array.isArray(value)) return Object.freeze(value.map(deepFreeze))
  if (typeof value === 'object' && value !== null) return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, deepFreeze(inner)])))
  return value
}
const frozen = (input) => Object.freeze(Object.fromEntries(Object.entries(input).map(([name, value]) => [name, deepFreeze(value)])))

describe('the graph cases', () => {
  const graphCases = Object.entries(cases).filter(([, check]) => check.inputs[0]?.graph)

  it.each(graphCases.map(([id]) => [id]))('try many different graphs, of many sizes, for "%s"', (id) => {
    const graphs = cases[id].inputs.map((input) => input.graph)
    const field = definitions[id].inputs.find((candidate) => candidate.kind === 'graph')
    expect(new Set(graphs.map((graph) => JSON.stringify(graph))).size).toBeGreaterThanOrEqual(graphs.length * 0.75)
    expect(new Set(graphs.map((graph) => graph.nodes.length)).size).toBeGreaterThanOrEqual(3)
    expect(Math.max(...graphs.map((graph) => graph.links.length))).toBeGreaterThanOrEqual(Math.min(6, field.maxLinks - 2))
  })
})

describe('the visualizer registry', () => {
  it('finds every visualizer the lessons use', () => {
    expect(visualizerIds).toEqual([
      'array-access',
      'array-insert',
      'array-lab',
      'array-traverse',
      'array-update',
      'basket-total',
      'bellman-ford',
      'bfs',
      'bfs-path',
      'binary-convert',
      'binary-search',
      'binary-search-variants',
      'bit-tricks',
      'bitwise-ops',
      'bounds',
      'bracket-matching',
      'bst-delete',
      'bst-insert',
      'bst-lab',
      'bst-lca',
      'bst-search',
      'bst-validate',
      'bubble-sort',
      'build-heap',
      'builtin-sort',
      'circular-queue',
      'climbing-stairs',
      'coin-change-dp',
      'components',
      'counting-sort',
      'cycle-detection',
      'deque-ops',
      'dfs',
      'dijkstra',
      'doubly-linked-ops',
      'dynamic-push',
      'edit-distance',
      'factorial',
      'fenwick',
      'fib-dp',
      'fibonacci',
      'flood-fill',
      'floyd-warshall',
      'function-call',
      'gcd',
      'grade-branch',
      'graph-build',
      'graph-cycle',
      'graph-lab',
      'greedy-coins',
      'greedy-vs-best',
      'grid-paths',
      'grid-walk',
      'growth-rates',
      'hash-lab',
      'hash-resize',
      'hash-table',
      'heap-check',
      'heap-extract',
      'heap-insert',
      'heap-lab',
      'heap-sort',
      'histogram',
      'house-robber',
      'insertion-sort',
      'interval-scheduling',
      'inversions',
      'islands',
      'jump-game',
      'kmp',
      'knapsack',
      'kruskal',
      'largest-bug',
      'largest-steps',
      'lcs',
      'level-order',
      'line-sweep',
      'linear-search',
      'linked-list-lab',
      'linked-list-ops',
      'linked-list-walk',
      'lis',
      'longest-unique',
      'map-counting',
      'matrix-walk',
      'maze',
      'merge-intervals',
      'merge-sort',
      'middle-node',
      'missing-base-case',
      'mod-power',
      'n-queens',
      'naive-match',
      'next-greater',
      'open-dolls',
      'pair-sum',
      'permutations',
      'power',
      'prefix-sums',
      'prim',
      'queue-lab',
      'queue-ops',
      'quick-sort',
      'rabin-karp',
      'remove-duplicates',
      'reverse-list',
      'reverse-memory',
      'rotated-search',
      'search-cases',
      'search-on-answer',
      'segment-tree',
      'selection-sort',
      'sieve',
      'single-number',
      'sort-compare',
      'spanning-tree',
      'stack-lab',
      'stack-ops',
      'step-counter',
      'stress-test',
      'string-building',
      'string-edit',
      'string-ops',
      'subset-masks',
      'subsets',
      'sum-list',
      'sum-loop',
      'top-k',
      'topo-sort',
      'tree-count',
      'tree-height',
      'tree-rotation',
      'tree-traversal',
      'trie-ops',
      'two-sum',
      'union-find',
      'window-max',
      'window-sum',
      'z-algorithm',
    ])
  })

  it('has a test case for every visualizer that records a run, so a new one cannot go unchecked', () => {
    expect(Object.keys(cases).sort()).toEqual([...tracerIds])
  })

  it.each(visualizerIds.map((id) => [id]))('loads "%s" on demand', async (id) => {
    const definition = await loadVisualizer(id)

    expect(definition).toBe(definitions[id])
    expect(definition.id).toBe(id)
  })

  it.each(['no-such-visualizer', '', undefined, 'constructor', '../trace'])('has nothing for %j', async (id) => {
    await expect(loadVisualizer(id)).resolves.toBeNull()
  })
})

describe.each(tracerIds.map((id) => [id, definitions[id], cases[id]]))('visualizer "%s"', (id, definition, check) => {
  const inputs = check.inputs

  describe('its definition', () => {
    it('says what it shows and which pictures to draw', () => {
      expect(definition.title.length).toBeGreaterThan(10)
      expect(definition.views.length).toBeGreaterThan(0)
      for (const view of definition.views) {
        expect(['array', 'bars', 'grid', 'string', 'variables', 'memory', 'calls', 'tree', 'choices', 'board', 'list', 'stack', 'queue', 'table', 'map', 'bintree', 'heap', 'trie', 'graph', 'distances', 'pq', 'forest', 'dp', 'bits', 'match', 'intervals']).toContain(view)
      }
    })

    it('describes every input with a label, limits and a hint that states them', () => {
      expect(definition.inputs.length).toBeGreaterThan(0)
      for (const field of definition.inputs) {
        expect(field.label, field.name).toBeTruthy()
        expect(['number', 'number-list', 'choice', 'number-grid', 'text', 'commands', 'tree', 'graph', 'intervals']).toContain(field.kind)
        if (field.kind === 'choice') {
          expect(field.options.length, field.name).toBeGreaterThanOrEqual(2)
          for (const option of field.options) expect(option.label, field.name).toBeTruthy()
          continue
        }
        if (field.kind === 'commands') {
          expect(field.commands.length, field.name).toBeGreaterThanOrEqual(1)
          expect(field.min).toBeLessThanOrEqual(field.max)
          expect(field.maxItems, field.name).toBeLessThanOrEqual(10)
          expect(field.hint, field.name).toMatch(/\d/)
          continue
        }
        if (field.kind === 'graph') {
          expect([true, false, 'either']).toContain(field.directed)
          expect(field.maxNodes, field.name).toBeLessThanOrEqual(8)
          expect(field.maxLinks, field.name).toBeLessThanOrEqual(12)
          expect(field.min).toBeLessThanOrEqual(field.max)
          expect(field.hint, field.name).toMatch(/\d/)
          continue
        }
        if (field.kind === 'intervals') {
          expect(field.min).toBeLessThanOrEqual(field.max)
          expect(field.maxItems, field.name).toBeLessThanOrEqual(8)
          expect(field.hint, field.name).toMatch(/\d/)
          continue
        }
        if (field.kind === 'text') {
          expect(field.minLength).toBeLessThanOrEqual(field.maxLength)
          expect(field.maxLength, field.name).toBeLessThanOrEqual(12)
          expect(field.hint, field.name).toMatch(/\d/)
          continue
        }
        expect(field.min).toBeLessThanOrEqual(field.max)
        expect(field.hint, field.name).toMatch(/\d/)
        // Long lists are for searches, where length is the point; anything stepped through item by item stays at 8.
        if (field.kind === 'number-list') expect(field.maxItems).toBeLessThanOrEqual(field.increasing ? 15 : 8)
      }
    })

    it('offers presets that all follow its own rules, the worked example first', () => {
      expect(definition.presets.length).toBeGreaterThanOrEqual(3)
      expect(new Set(definition.presets.map((preset) => preset.label)).size).toBe(definition.presets.length)
      for (const preset of definition.presets) expect(inputProblem(definition.inputs, preset.input), preset.label).toBeNull()
    })

    it('only ever makes random inputs that follow its own rules', () => {
      for (let draw = 0; draw < 300; draw += 1) {
        const input = definition.random()
        expect(inputProblem(definition.inputs, input), JSON.stringify(input)).toBeNull()
      }
    })

    it('explains how the work and the memory grow, in sentences', () => {
      expect(definition.complexity.time).toMatch(/^[A-Z].{30,}\.$/)
      expect(definition.complexity.space).toMatch(/^[A-Z].{20,}\.$/)
    })
  })

  describe(`its traces, over ${inputs.length} inputs`, () => {
    it('is being tested on plenty of inputs, including the smallest and the largest allowed', () => {
      // A visualizer that allows only a few inputs is tested on every one of them.
      if (check.exhaustive) expect(inputs.length).toBe(inputCount(definition))
      else expect(inputs.length).toBeGreaterThan(40)
      for (const input of inputs) expect(inputProblem(definition.inputs, input), JSON.stringify(input)).toBeNull()
    })

    it('reports the answer that is worked out directly, every time', () => {
      for (const input of inputs) {
        expect(definition.trace(input).result.answer, JSON.stringify(input)).toEqual(check.answer(input))
      }
    })

    it('says the answer in a sentence', () => {
      for (const input of inputs) {
        const { result } = definition.trace(input)
        expect(result.text, JSON.stringify(input)).toMatch(/^[A-Za-z].{10,}\.$/)
        const first = [result.answer].flat()[0]
        // An answer that is an empty array has no first item to look for.
        if (!(Array.isArray(result.answer) && result.answer.length === 0)) expect(result.text, JSON.stringify(input)).toContain(String(first))
      }
    })

    it('gives every step a note, an operation and a line that exists and is not blank', () => {
      for (const input of inputs) {
        const trace = definition.trace(input)
        const lines = trace.code.replace(/\n$/, '').split('\n')

        for (const [position, step] of trace.steps.entries()) {
          const where = `${JSON.stringify(input)} step ${position + 1}`
          expect(step.note, where).toMatch(/^.{8,}[.?!]$/)
          expect(step.operation, where).toMatch(/^[a-z][a-z ]*$/)
          expect(Number.isInteger(step.line), where).toBe(true)
          expect(lines[step.line - 1]?.trim(), where).toBeTruthy()
        }
      }
    })

    it('takes a number of steps that is bounded by the size of the input', () => {
      for (const input of inputs) {
        const steps = definition.trace(input).steps.length
        expect(steps, JSON.stringify(input)).toBeGreaterThanOrEqual(2)
        expect(steps, JSON.stringify(input)).toBeLessThanOrEqual(check.mostSteps(input))
        expect(steps).toBeLessThan(MAX_STEPS / 4)
      }
    })

    it('only ever adds to what has been printed', () => {
      for (const input of inputs) {
        const { steps } = definition.trace(input)
        steps.forEach((step, position) => {
          if (position > 0) expect(step.printed.slice(0, steps[position - 1].printed.length)).toEqual(steps[position - 1].printed)
        })
      }
    })

    it('draws the list exactly as it was given, in every step', () => {
      const [field] = definition.inputs.filter((candidate) => candidate.kind === 'number-list')
      if (!field || check.changesList) return

      for (const input of inputs) {
        for (const step of definition.trace(input).steps) {
          if (step.array) expect(step.array.cells.map((cell) => cell.value)).toEqual(input[field.name])
        }
      }
    })

    it('points only at cells that exist', () => {
      for (const input of inputs) {
        for (const step of definition.trace(input).steps) {
          for (const pointer of step.array?.pointers ?? []) {
            // A pointer may also point at a position that was asked for and does not exist, drawn as a ghost.
            if (pointer.index === step.array.outside) continue
            expect(pointer.index).toBeGreaterThanOrEqual(0)
            expect(pointer.index).toBeLessThan(step.array.cells.length)
          }
        }
      }
    })

    it('is a pure function: the same input gives the same trace, and the input is left untouched', () => {
      for (const input of inputs.slice(0, 40)) {
        const first = definition.trace(frozen(input))
        const second = definition.trace(frozen(input))
        expect(second).toEqual(first)
      }
    })

    it('changes the steps when the input changes', () => {
      // The last input, and the last one before it that is not the same input.
      const a = inputs.at(-1)
      const b = [...inputs].reverse().find((input) => JSON.stringify(input) !== JSON.stringify(a))

      expect(JSON.stringify(definition.trace(a).steps)).not.toBe(JSON.stringify(definition.trace(b).steps))
    })
  })

  if (id !== 'largest-steps') {
    describe('the code it shows', () => {
      it('is real JavaScript that prints exactly what the last step says was printed', () => {
        for (const input of inputs) {
          const trace = definition.trace(input)
          const { printed, error } = runProgram(trace.code)

          expect(trace.language).toBe('javascript')
          if (check.stopsEarly?.(input)) {
            // Code shown failing on purpose: it really fails, and the trace shows how its output begins.
            expect(error?.name, JSON.stringify(input)).toBe('RangeError')
            expect(printed.slice(0, trace.steps.at(-1).printed.length), JSON.stringify(input)).toEqual(trace.steps.at(-1).printed)
            continue
          }
          expect(error, JSON.stringify(input)).toBeNull()
          expect(trace.steps.at(-1).printed, JSON.stringify(input)).toEqual(printed)
        }
      })

      it("contains the learner's own input, so the code and the picture always agree", () => {
        const input = definition.presets[1].input
        const { code } = definition.trace(input)

        if (check.codeShows) {
          for (const part of check.codeShows(input)) expect(code).toContain(part)
          return
        }
        // A choice between ways of doing the job picks the code. It is not a value in it.
        const typed = definition.inputs.filter((field) => field.kind !== 'choice')
        for (const field of typed) {
          const value = input[field.name]
          expect(code).toContain(Array.isArray(value) ? `[${value.join(', ')}]` : String(value))
        }
      })
    })
  }
})

describe('largest-steps', () => {
  const definition = definitions['largest-steps']

  it('shows its steps in plain words, not code', () => {
    const trace = definition.trace({ numbers: [4, 9, 2, 7] })

    expect(trace.language).toBe('text')
    expect(trace.code.split('\n').filter(Boolean)).toHaveLength(5)
    expect(trace.code).not.toMatch(/const|let|for \(/)
  })

  it('uses no word that the first lesson has not taught yet', () => {
    const trace = definition.trace({ numbers: [4, 9, 2, 7] })
    // Everything a learner can read: titles, labels, hints, the steps, the notes and the names drawn.
    const shown = [
      definition.title,
      ...definition.inputs.flatMap((field) => [field.label, field.hint]),
      ...definition.presets.map((preset) => preset.label),
      definition.complexity.time,
      definition.complexity.space,
      trace.code,
      trace.result.text,
      ...trace.steps.flatMap((step) => [
        step.note,
        step.operation,
        step.array.name,
        ...step.array.pointers.map((pointer) => pointer.name),
        ...step.scopes.flatMap((scope) => [scope.title, ...scope.variables.map((variable) => variable.name)]),
      ]),
    ]
      .join(' ')
      .toLowerCase()

    for (const word of ['variable', 'value', 'loop', 'condition', 'function', 'iteration', 'assign']) {
      expect(shown, word).not.toContain(word)
    }
  })

  it('remembers the largest number seen so far at every step', () => {
    const numbers = [4, 9, 2, 7]
    const remembered = definition.trace({ numbers }).steps.map((step) => step.scopes[0].variables[0].value)

    // After looking at 4, then 9, then 2, then 7.
    expect(remembered[0]).toBe(4)
    expect(remembered.at(-1)).toBe(9)
    for (const value of remembered) expect(numbers).toContain(value)
    expect([...remembered].sort((a, b) => a - b)).toEqual(remembered)
  })

  it('handles a single number without looking for a next one', () => {
    const trace = definition.trace({ numbers: [6] })

    expect(trace.steps.map((step) => step.line)).toEqual([1, 5])
    expect(trace.result.answer).toBe(6)
  })
})

describe('grade-branch', () => {
  const lines = (score) => definitions['grade-branch'].trace({ score }).steps.map((step) => step.line)

  it('runs exactly one branch, and never the lines of the others', () => {
    expect(lines(95)).toEqual([1, 2, 4, 5, 12])
    expect(lines(72)).toEqual([1, 2, 4, 6, 7, 12])
    expect(lines(40)).toEqual([1, 2, 4, 6, 8, 9, 12])
  })

  it('gets the edges right: 90 and 70 belong to the higher grade', () => {
    const answer = (score) => definitions['grade-branch'].trace({ score }).result.answer

    expect([answer(90), answer(89), answer(70), answer(69)]).toEqual(['A', 'B', 'B', 'C'])
  })
})

describe('sum-loop', () => {
  const definition = definitions['sum-loop']

  it('never runs the loop body for an empty list', () => {
    const trace = definition.trace({ prices: [] })

    expect(trace.steps.map((step) => step.line)).toEqual([1, 2, 4, 8])
    expect(trace.result.answer).toBe(0)
  })

  it('shows the running total after each addition', () => {
    const totals = definition
      .trace({ prices: [3, 5, 2] })
      .steps.filter((step) => step.operation === 'add')
      .map((step) => step.scopes[0].variables.find((variable) => variable.name === 'total').value)

    expect(totals).toEqual([3, 8, 10])
  })
})

describe('function-call', () => {
  const trace = definitions['function-call'].trace({ numbers: [4, 9, 2, 7] })
  const scopes = trace.steps.map((step) => step.scopes.map((scope) => scope.title))

  it('creates the variables of the function at the call and throws them away at the return', () => {
    expect(scopes[0]).toEqual(['The program'])
    expect(scopes[1]).toEqual(['The program', 'Inside largest'])
    expect(scopes.at(-2)).toEqual(['The program'])
    expect(scopes.at(-1)).toEqual(['The program'])
  })

  it('runs the lines in the order the computer does, which is not top to bottom', () => {
    const lines = trace.steps.map((step) => step.line)

    expect(lines.slice(0, 3)).toEqual([1, 13, 2])
    expect(lines.slice(-3)).toEqual([10, 13, 14])
  })

  it('assigns the return value to result', () => {
    const result = trace.steps.at(-1).scopes[0].variables.find((variable) => variable.name === 'result')

    expect(result.value).toBe(9)
  })
})

describe('largest-bug', () => {
  const run = (numbers) => definitions['largest-bug'].trace({ numbers }).result

  it('says honestly when the buggy code happens to be right', () => {
    expect(run([4, 9, 2])).toMatchObject({ answer: 9, correct: true })
    expect(run([4, 9, 2]).text).toContain('really is the largest')
  })

  it('says honestly when the bug shows, and gives the real answer', () => {
    const result = run([-5, -2, -9])

    expect(result).toMatchObject({ answer: 0, correct: false })
    expect(result.text).toContain('the largest number in the list is -2')
  })

  it('judges every input against the truth, not against the code', () => {
    for (const { numbers } of cases['largest-bug'].inputs) {
      const result = run(numbers)
      const truth = numbers.length > 0 && result.answer === Math.max(...numbers)
      expect(result.correct, JSON.stringify(numbers)).toBe(truth)
    }
  })

  it('does not pretend an empty list has a largest number', () => {
    expect(run([])).toMatchObject({ answer: 0, correct: false })
    expect(run([]).text).toContain('there is no largest number at all')
  })
})

describe('reverse-memory: the memory meter', () => {
  const definition = definitions['reverse-memory']
  const run = (numbers, method) => definition.trace({ numbers, method })

  it('counts the extra cells from the variables a step really holds', () => {
    const steps = run([1, 2, 3, 4], 'copy').steps

    // The second list after two items have been copied, and the counter: three cells.
    const twoCopied = steps.find((step) => step.scopes[0].variables.find((variable) => variable.name === 'reversed')?.value.length === 2)
    expect(twoCopied.scopes[0].variables.map((variable) => [variable.name, variable.value])).toEqual([
      ['reversed', [4, 3]],
      ['i', 2],
    ])
    expect(extraCells(twoCopied)).toBe(3)
  })

  it('does not count the input itself as extra memory', () => {
    expect(extraCells(run([1, 2, 3, 4, 5, 6], 'in-place').steps[0])).toBe(0)
    expect(extraCells(run([1, 2, 3, 4, 5, 6], 'copy').steps[0])).toBe(0)
  })

  it('needs at most three extra cells to swap in place, whatever the size of the list', () => {
    for (let size = 2; size <= 8; size += 1) {
      const numbers = Array.from({ length: size }, (unused, index) => index + 1)
      expect(Math.max(...memoryOverTime(run(numbers, 'in-place'))), `${size} items`).toBe(3)
    }
  })

  it('needs one extra cell for every item, and one for the counter, to build a second list', () => {
    for (let size = 1; size <= 8; size += 1) {
      const numbers = Array.from({ length: size }, (unused, index) => index + 1)
      expect(Math.max(...memoryOverTime(run(numbers, 'copy'))), `${size} items`).toBe(size + 1)
    }
  })

  it('gives back the cell it borrowed for a swap once the swap is done', () => {
    const cells = memoryOverTime(run([1, 2, 3, 4], 'in-place'))

    expect(cells).toContain(3)
    expect(cells.at(-1)).toBe(2)
  })

  it.each([
    ['in-place', 'copy'],
    ['copy', 'in-place'],
  ])('shows the other way beside "%s": the cells "%s" really used on the same list', (method, other) => {
    const numbers = [5, 1, 4, 2, 3]
    const trace = run(numbers, method)

    expect(trace.memory.other.cells).toEqual(memoryOverTime(run(numbers, other)))
    expect(trace.memory.label).not.toBe(trace.memory.other.label)
    expect(trace.memory.label).toBe(definition.inputs[1].options.find((option) => option.value === method).label)
  })

  it('really turns the list round in place: the picture ends as the reverse of how it began', () => {
    const steps = run([1, 2, 3, 4, 5], 'in-place').steps

    expect(steps[0].array.cells.map((cell) => cell.value)).toEqual([1, 2, 3, 4, 5])
    expect(steps.at(-1).array.cells.map((cell) => cell.value)).toEqual([5, 4, 3, 2, 1])
  })

  it('leaves the list alone when it builds a second one', () => {
    for (const step of run([1, 2, 3], 'copy').steps) expect(step.array.cells.map((cell) => cell.value)).toEqual([1, 2, 3])
  })
})

describe('search-cases: one step or one for every item', () => {
  const definition = definitions['search-cases']

  it('takes one step when the number is first, and one for every item when it is not there', () => {
    const { result } = definition.trace({ numbers: [4, 9, 2, 7, 5], first: 4, second: 8 })

    expect(result.answer).toEqual([1, 5])
    expect(result.text).toBe('Finding 4 took 1 step. Looking for 8 took 5 steps, and it is not in the list.')
  })

  it('stops looking as soon as it finds the number', () => {
    const { steps } = definition.trace({ numbers: [4, 9, 2, 7, 5], first: 9, second: 9 })
    const looked = steps.filter((step) => step.operation === 'count')

    // Two looks for each of the two searches, and never a look at position 2 or beyond.
    expect(looked).toHaveLength(4)
    expect(looked.every((step) => step.array.pointers[0].index <= 1)).toBe(true)
  })

  it('takes the same number of steps for the last item as for a number that is missing', () => {
    const { result } = definition.trace({ numbers: [4, 9, 2, 7, 5], first: 5, second: 8 })

    expect(result.answer).toEqual([5, 5])
  })

  it('prints the two counts, one after the other', () => {
    const { steps } = definition.trace({ numbers: [3, 6], first: 6, second: 3 })

    expect(steps.at(-1).printed).toEqual(['2', '1'])
  })
})
