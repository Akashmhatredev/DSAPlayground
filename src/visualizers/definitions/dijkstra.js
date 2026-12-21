// Dijkstra's algorithm, from its lesson: always settle the unsettled node
// with the smallest distance so far, taken from a min-heap, then try every
// link out of it. Once settled, a node's distance never changes. That is
// what makes it fast, and what goes wrong with a negative weight: a cheaper
// way found later cannot change a settled node. When the graph has a
// negative weight, the run is judged against the true distances.
import { lineFinder } from '../codeLines'
import { HEAP_CODE, buildLine, comeOutOrder, graphField, graphPicture, heapAdd, heapTake, makeGraphCode, makeValue, neighbours, nodeField, plural, randomGraph, randomNode, sumText, trueDistances } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: 'either', weighted: true, min: -5, max: 20, maxNodes: 6, maxLinks: 9 })
const START = nodeField()

const shown = (distance) => (distance === Infinity ? 'Infinity' : String(distance))

function trace({ graph, start }) {
  const code = `function dijkstra(graph, start) {
  const dist = new Map()
  for (const node of graph.keys()) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  const from = new Map()
  const settled = new Set()
  const heap = [[0, start]]
  while (heap.length > 0) {
    const [d, node] = takeSmallest(heap)
    if (settled.has(node)) {
      continue
    }
    settled.add(node)
    for (const [next, weight] of graph.get(node)) {
      if (!settled.has(next) && d + weight < dist.get(next)) {
        dist.set(next, d + weight)
        from.set(next, node)
        add(heap, [d + weight, next])
      }
    }
  }
  return [dist, from]
}

${buildLine(graph)}
if (graph.has('${start}')) {
  const [dist, from] = dijkstra(graph, '${start}')
  for (const [node, d] of dist) {
    if (from.has(node)) {
      console.log(node + ': ' + d + ' from ' + from.get(node))
    } else {
      console.log(node + ': ' + d)
    }
  }
} else {
  console.log('${start} is not in the graph')
}

${HEAP_CODE}
${makeGraphCode({ directed: graph.directed, weighted: true })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const dist = new Map()
  const from = new Map()
  const fromLink = new Map()
  const settled = []
  const heap = []
  const printed = []
  const step = (line, operation, note, { node = null, link = null, rejected = null, changed = null, added = null, taken = null } = {}) => {
    const entries = comeOutOrder(heap)
    recorder.step({
      line,
      operation,
      note,
      graph: picture({
        active: node ? [node] : [],
        found: changed ? [changed] : [],
        done: [...settled],
        linkStates: { active: link === null ? [] : [link], chosen: [...fromLink.values()], rejected: rejected === null ? [] : [rejected] },
        notes: Object.fromEntries([...dist].map(([id, d]) => [id, d === Infinity ? '∞' : `${d}`])),
        pointers: node ? { node } : {},
      }),
      distances: { name: 'dist and from', rows: graph.nodes.filter((id) => dist.has(id)).map((id) => ({ node: id, distance: dist.get(id), via: from.get(id) ?? null })), changed: changed ? [changed] : [], done: [...settled] },
      pq: { name: 'heap', entries: entries.map(([priority, item]) => ({ priority, item })), changed: added ? [entries.findIndex(([priority, item]) => priority === added[0] && item === added[1])] : [], taken: taken ? { priority: taken[0], item: taken[1] } : null },
      printed: [...printed],
    })
  }

  const negative = graph.links.some((link) => link[2] < 0)
  step(at(`if (graph.has('${start}'))`), 'build', `Build the graph: ${plural(graph.nodes.length, 'node')}, ${plural(graph.links.length, 'link')}, each with a weight${negative ? ', some of them negative' : ''}.`)
  if (!lists.has(start)) {
    printed.push(`${start} is not in the graph`)
    step(at(`console.log('${start} is not in the graph')`), 'missing', `There is no node ${start} in this graph, so there is nowhere to start. Say so and stop.`)
    return recorder.finish({ answer: ['not in the graph'], text: `Nothing was worked out: ${start} is not in the graph.` }, { counted: 'Nothing was settled.' })
  }
  for (const id of graph.nodes) dist.set(id, Infinity)
  dist.set(start, 0)
  heapAdd(heap, [0, start])
  step(at('const heap = [[0, start]]'), 'start', `Every distance starts at Infinity: no way found yet. ${start} is 0 from itself, and goes into the heap with priority 0.`, { changed: start, added: [0, start] })
  let pops = 0
  while (heap.length > 0) {
    const taken = heapTake(heap)
    pops += 1
    const [d, node] = taken
    if (settled.includes(node)) {
      step(at('continue', at('if (settled.has(node))')), 'old entry', `Take ${node} with ${d} from the heap. ${node} is settled already, by a shorter way: this entry is out of date. Skip it.`, { taken })
      continue
    }
    settled.push(node)
    step(at('settled.add(node)'), 'settle', `Take ${node}, the smallest in the heap, at ${d}. Settle it: ${d} is ${node}'s final distance. Now try every link out of ${node}.`, { node, taken })
    for (const { node: next, weight, link } of lists.get(node)) {
      if (settled.includes(next)) {
        const better = d + weight < dist.get(next)
        step(at('if (!settled.has(next) && d + weight < dist.get(next))'), 'settled', better ? `${node} to ${next} costs ${weight}: ${sumText(d, weight)}, less than ${next}'s ${dist.get(next)}. But ${next} is settled, so its distance cannot change. Here a negative weight breaks the rule Dijkstra relies on.` : `${node} leads to ${next}, which is settled: its distance is final. Skip it.`, { node, link, rejected: link })
        continue
      }
      const before = dist.get(next)
      if (d + weight < before) {
        dist.set(next, d + weight)
        from.set(next, node)
        fromLink.set(next, link)
        heapAdd(heap, [d + weight, next])
        step(at('dist.set(next, d + weight)'), 'shorter', `${node} to ${next} costs ${weight}: ${sumText(d, weight)}, less than ${shown(before)}. ${next}'s distance becomes ${d + weight}, reached from ${node}, and it goes into the heap.`, { node, link, changed: next, added: [d + weight, next] })
      } else {
        step(at('if (!settled.has(next) && d + weight < dist.get(next))'), 'no better', `${node} to ${next} costs ${weight}: ${sumText(d, weight)}, not less than ${next}'s ${before}. Keep ${before}.`, { node, link })
      }
    }
  }
  for (const [id, d] of dist) printed.push(from.has(id) ? `${id}: ${shown(d)} from ${from.get(id)}` : `${id}: ${shown(d)}`)
  step(at('for (const [node, d] of dist)'), 'print', `The heap is empty: every node that can be reached is settled. Print each distance, and the node it was reached from.`)

  const answer = graph.nodes.map((id) => `${id} ${shown(dist.get(id))}`)
  const text = `Dijkstra's distances from ${start}: ${answer.join(', ')}.`
  if (!negative) return recorder.finish({ answer, text }, { counted: `${plural(settled.length, 'node')} settled, ${plural(pops, 'entry', 'entries')} taken from the heap.` })
  const truth = trueDistances(graph, start)
  if (truth.cycle) {
    return recorder.finish({ answer, text: `${text} No answer is right here: a negative cycle can be gone round again and again, so no shortest distances exist.`, correct: false }, { counted: `${plural(settled.length, 'node')} settled, ${plural(pops, 'entry', 'entries')} taken from the heap.` })
  }
  const wrong = graph.nodes.filter((id) => truth.dist.get(id) !== dist.get(id))
  return recorder.finish(
    wrong.length
      ? { answer, text: `${text} Wrong for ${wrong.join(', ')}: the true ${wrong.length === 1 ? 'distance is' : 'distances are'} ${wrong.map((id) => `${id} ${shown(truth.dist.get(id))}`).join(', ')}, through a negative weight found too late.`, correct: false }
      : { answer, text: `${text} Right this time, although the graph has a negative weight: no settled node had a cheaper way left to find.`, correct: true },
    { counted: `${plural(settled.length, 'node')} settled, ${plural(pops, 'entry', 'entries')} taken from the heap.` },
  )
}

export default {
  id: 'dijkstra',
  title: 'Dijkstra’s algorithm: settle the nearest node next',
  views: ['graph', 'distances', 'pq'],
  inputs: [GRAPH, START],
  presets: [
    { label: 'The example', input: { graph: makeValue(false, [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 5], ['C', 'D', 8], ['D', 'E', 3]]), start: 'A' } },
    { label: 'A negative weight', input: { graph: makeValue(true, [['A', 'B', 1], ['A', 'C', 4], ['C', 'B', -4], ['B', 'D', 1]]), start: 'A' } },
    { label: 'One-way roads', input: { graph: makeValue(true, [['A', 'B', 2], ['B', 'C', 2], ['A', 'C', 5], ['C', 'D', 1], ['D', 'A', 1]]), start: 'A' } },
    { label: 'A node out of reach', input: { graph: makeValue(false, [['A', 'B', 3], ['B', 'C', 4]], ['D']), start: 'A' } },
  ],
  random: () => {
    const negative = Math.random() < 0.2
    const graph = randomGraph({ directed: negative || Math.random() < 0.3, weighted: true, min: negative ? -5 : 1, max: 20, maxNodes: 6, maxLinks: 9 })
    return { graph, start: randomNode(graph) }
  },
  complexity: {
    time: 'Each link can add one entry to the heap, and each entry costs about log₂ of the heap’s size to add and to take: O((n + m) log n) for n nodes and m links.',
    space: 'The distances and where each came from hold one entry a node; the heap can hold one entry a link: in step with the nodes plus the links.',
  },
  trace,
}
