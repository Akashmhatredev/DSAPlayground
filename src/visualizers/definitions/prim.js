// Prim's algorithm, from its lesson: grow one tree from a start node. A
// min-heap holds every link from the tree to a node outside it; take the
// cheapest, and if it reaches a new node, add the node and its links. A link
// whose far end has joined the tree meanwhile is out of date and skipped.
import { lineFinder } from '../codeLines'
import { HEAP_CODE, buildLine, comeOutOrder, graphField, graphPicture, heapAdd, heapTake, makeGraphCode, makeValue, neighbours, nodeField, plural, randomGraph, randomNode } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: false, weighted: true, min: 1, max: 20, maxNodes: 7, maxLinks: 10 })
const START = nodeField()

function trace({ graph, start }) {
  const code = `function prim(graph, start) {
  const inTree = new Set([start])
  const heap = []
  for (const [next, weight] of graph.get(start)) {
    add(heap, [weight, start, next])
  }
  const tree = []
  let total = 0
  while (heap.length > 0) {
    const [weight, from, to] = takeSmallest(heap)
    if (inTree.has(to)) {
      continue
    }
    inTree.add(to)
    tree.push(from + '-' + to)
    total += weight
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        add(heap, [w, to, next])
      }
    }
  }
  return [tree, total, inTree.size]
}

${buildLine(graph)}
if (!graph.has('${start}')) {
  console.log('${start} is not in the graph')
} else {
  const [tree, total, size] = prim(graph, '${start}')
  if (size < graph.size) {
    console.log('The graph is in pieces: no spanning tree')
  } else {
    console.log(tree.join(', '))
    console.log('total ' + total)
  }
}

${HEAP_CODE}
${makeGraphCode({ directed: false, weighted: true })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const inTree = []
  const heap = []
  const linkOf = new Map()
  const chosen = []
  const tree = []
  let total = 0
  const printed = []
  const step = (line, operation, note, { node = null, link = null, added = [], taken = null, rejected = null } = {}) => {
    const entries = comeOutOrder(heap)
    const addedKeys = added.map(([w, from, to]) => `${w} ${from} ${to}`)
    recorder.step({
      line,
      operation,
      note,
      variables: { total },
      graph: picture({
        active: node ? [node] : [],
        done: inTree.filter((id) => id !== node),
        linkStates: { active: link === null ? [] : [link], chosen: [...chosen], rejected: rejected === null ? [] : [rejected] },
        pointers: node ? { node } : {},
      }),
      pq: {
        name: 'heap',
        entries: entries.map(([weight, from, to]) => ({ priority: weight, item: `${from}-${to}` })),
        changed: entries.map(([w, from, to], index) => (addedKeys.includes(`${w} ${from} ${to}`) ? index : -1)).filter((index) => index >= 0),
        taken: taken ? { priority: taken[0], item: `${taken[1]}-${taken[2]}` } : null,
      },
      maps: [{ name: 'inTree', kind: 'set', entries: inTree.map((id) => ({ key: id, state: id === node ? 'changed' : 'idle' })) }],
      printed: [...printed],
    })
  }

  step(at(`if (!graph.has('${start}'))`), 'build', `${plural(graph.nodes.length, 'node')} and ${plural(graph.links.length, 'link')}, each with a weight. Grow a tree from ${start}, one cheapest link at a time.`)
  if (!lists.has(start)) {
    printed.push(`${start} is not in the graph`)
    step(at(`console.log('${start} is not in the graph')`), 'missing', `There is no node ${start} in this graph, so there is nowhere to start. Say so and stop.`)
    return recorder.finish({ answer: ['not in the graph'], text: `Nothing was built: ${start} is not in the graph.` }, { counted: 'No link was taken.' })
  }
  inTree.push(start)
  const first = lists.get(start).map(({ node, weight, link }) => {
    const entry = [weight, start, node]
    heapAdd(heap, entry)
    linkOf.set(`${start} ${node}`, link)
    return entry
  })
  step(at('add(heap, [weight, start, next])'), 'start', first.length ? `The tree starts as ${start} alone. Every link out of it goes into the heap: ${first.map(([w, , to]) => `${start}-${to} ${w}`).join(', ')}.` : `The tree starts as ${start} alone, and ${start} has no links: the heap stays empty.`, { node: start, added: first })
  let pops = 0
  while (heap.length > 0) {
    const taken = heapTake(heap)
    pops += 1
    const [weight, from, to] = taken
    const link = linkOf.get(`${from} ${to}`)
    if (inTree.includes(to)) {
      step(at('continue', at('if (inTree.has(to))')), 'out of date', `Take ${from}-${to} with ${weight}, the cheapest in the heap. But ${to} joined the tree meanwhile, by a link taken earlier: this one would make a cycle. Skip it.`, { link, taken, rejected: link })
      continue
    }
    inTree.push(to)
    chosen.push(link)
    tree.push(`${from}-${to}`)
    total += weight
    const added = []
    for (const { node: next, weight: w, link: out } of lists.get(to)) {
      if (inTree.includes(next)) continue
      const entry = [w, to, next]
      heapAdd(heap, entry)
      linkOf.set(`${to} ${next}`, out)
      added.push(entry)
    }
    step(
      at('add(heap, [w, to, next])'),
      'grow',
      `Take ${from}-${to} with ${weight}: the cheapest link from the tree to a node outside it. Add ${to}; the tree weighs ${total}. ${added.length ? `${to}'s links to nodes outside go into the heap: ${added.map(([w, , next]) => `${to}-${next} ${w}`).join(', ')}.` : `${to} has no links to nodes outside the tree.`}`,
      { node: to, link, taken, added },
    )
  }
  if (inTree.length < graph.nodes.length) {
    printed.push('The graph is in pieces: no spanning tree')
    const missed = graph.nodes.filter((id) => !inTree.includes(id))
    step(at("console.log('The graph is in pieces: no spanning tree')"), 'pieces', `The heap is empty, but ${missed.join(', ')} never joined: no link reaches ${missed.length === 1 ? 'it' : 'them'} from the tree. The graph is in pieces.`)
    return recorder.finish({ answer: ['no spanning tree'], text: `There is no spanning tree: ${missed.join(', ')} cannot be reached from ${start}.` }, { counted: `${plural(pops, 'link')} taken from the heap.` })
  }
  printed.push(tree.join(', '), `total ${total}`)
  step(at("console.log('total ' + total)"), 'print', `The heap is empty and every node is in the tree: the minimum spanning tree weighs ${total}.`)
  return recorder.finish(
    { answer: [total], text: `The minimum spanning tree weighs ${total}: ${tree.join(', ')}, grown from ${start}.` },
    { counted: `${plural(pops, 'link')} taken from the heap, ${plural(chosen.length, 'link')} kept.` },
  )
}

export default {
  id: 'prim',
  title: 'Prim’s algorithm: grow one tree, cheapest link first',
  views: ['graph', 'pq', 'map'],
  inputs: [GRAPH, START],
  presets: [
    { label: 'The village', input: { graph: makeValue(false, [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]), start: 'A' } },
    { label: 'The village, from E', input: { graph: makeValue(false, [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]), start: 'E' } },
    { label: 'In two pieces', input: { graph: makeValue(false, [['A', 'B', 3], ['B', 'C', 1], ['D', 'E', 2]]), start: 'A' } },
    { label: 'A start not in the graph', input: { graph: makeValue(false, [['A', 'B', 3]]), start: 'C' } },
  ],
  random: () => {
    const graph = randomGraph({ weighted: true, min: 1, max: 20, maxNodes: 7, maxLinks: 10, connected: Math.random() < 0.85 })
    return { graph, start: randomNode(graph) }
  },
  complexity: {
    time: 'Each link can go into the heap once from each end, and each costs about log₂ of the heap’s size to add and to take: O(m log m) for m links.',
    space: 'The heap can hold up to one entry a link, and the Set one entry a node: in step with the nodes plus the links.',
  },
  trace,
}
