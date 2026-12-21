// A spanning tree, from the first lesson on minimum spanning trees: a
// breadth-first search keeps the link that first reaches each node, which
// joins every node with no cycle, n − 1 links. It is a spanning tree, but
// rarely the cheapest; the result says how it compares, by trying every set
// of n − 1 links (brute force, counted when the run is made).
import { lineFinder } from '../codeLines'
import { buildLine, everySpanningTree, graphField, graphPicture, makeGraphCode, makeValue, neighbours, plural, randomGraph } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: false, weighted: true, min: 1, max: 20, maxNodes: 6, maxLinks: 9 })

function trace({ graph }) {
  const start = graph.nodes[0]
  const code = `function anySpanningTree(graph, start) {
  const reached = new Set([start])
  const queue = [start]
  let front = 0
  const tree = []
  let total = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const [next, weight] of graph.get(node)) {
      if (!reached.has(next)) {
        reached.add(next)
        queue.push(next)
        tree.push(node + '-' + next)
        total += weight
      }
    }
  }
  return [tree, total, reached.size]
}

${buildLine(graph)}
const [tree, total, size] = anySpanningTree(graph, '${start}')
if (size < graph.size) {
  console.log('Not every node was reached: no spanning tree')
} else {
  console.log(tree.join(', '))
  console.log('total ' + total)
}

${makeGraphCode({ directed: false, weighted: true })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const reached = [start]
  const queue = [start]
  let front = 0
  const tree = []
  const treeLinks = []
  let total = 0
  const printed = []
  const step = (line, operation, note, { node = null, link = null, next = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { total },
      graph: picture({ active: node ? [node] : [], found: next ? [next] : [], waiting: queue.slice(front), done: reached.filter((id) => !queue.slice(front).includes(id) && id !== node), linkStates: { active: link === null ? [] : [link], chosen: [...treeLinks] }, pointers: node ? { node } : {} }),
      queue: { name: 'queue', items: queue.slice(front) },
      printed: [...printed],
    })

  step(at(`const [tree, total, size] = anySpanningTree(graph, '${start}')`), 'build', `A graph of ${plural(graph.nodes.length, 'node')} and ${plural(graph.links.length, 'link')}, each with a weight. A spanning tree keeps ${plural(graph.nodes.length - 1, 'link')}: enough to join every node, with no cycle.`)
  step(at('const queue = [start]'), 'start', `Start a breadth-first search at ${start}. Each node will be joined by the first link that reaches it.`, { next: start })
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const { node: next, weight, link } of lists.get(node)) {
      if (reached.includes(next)) {
        step(
          at('if (!reached.has(next))'),
          'reached',
          treeLinks.includes(link) ? `${node} to ${next} is the link that joined them: it is in the tree already.` : `${node} to ${next} costs ${weight}, but ${next} is reached already: with this link too, there would be a cycle. Leave it out.`,
          { node, link },
        )
        continue
      }
      reached.push(next)
      queue.push(next)
      tree.push(`${node}-${next}`)
      treeLinks.push(link)
      total += weight
      step(at('total += weight'), 'keep', `${node} to ${next} is the first link to reach ${next}: keep it, whatever it costs. The tree weighs ${total} so far.`, { node, link, next })
    }
  }
  if (reached.length < graph.nodes.length) {
    printed.push('Not every node was reached: no spanning tree')
    const missed = graph.nodes.filter((id) => !reached.includes(id))
    step(at("console.log('Not every node was reached: no spanning tree')"), 'not joined', `The queue is empty, and ${missed.join(', ')} ${missed.length === 1 ? 'was' : 'were'} never reached: the graph is in pieces, so no tree can join every node.`)
    return recorder.finish({ answer: ['no spanning tree'], text: `There is no spanning tree: ${missed.join(', ')} cannot be reached from ${start}.` }, { counted: `${plural(reached.length, 'node')} reached of ${graph.nodes.length}.` })
  }
  printed.push(tree.join(', '), `total ${total}`)
  const { count, cheapest } = everySpanningTree(graph)
  step(at("console.log('total ' + total)"), 'print', `Every node is reached, by ${plural(tree.length, 'link')}: a spanning tree weighing ${total}. ${total === cheapest ? 'It happens to be one of the cheapest.' : `A cheaper one exists: the cheapest weighs ${cheapest}.`}`)
  return recorder.finish(
    { answer: [total, cheapest], text: `This spanning tree weighs ${total}. ${count === 1 ? 'It is the only spanning tree, so it is the cheapest.' : `Trying all ${count} spanning trees of this graph, the cheapest weighs ${cheapest}${total === cheapest ? ', the same' : ''}.`}` },
    { counted: `${plural(tree.length, 'link')} kept; then ${plural(count, 'spanning tree')} found by trying every set of ${plural(graph.nodes.length - 1, 'link')}.` },
  )
}

export default {
  id: 'spanning-tree',
  title: 'A spanning tree: join every node, no cycle',
  views: ['graph', 'queue', 'variables'],
  inputs: [GRAPH],
  presets: [
    { label: 'The village', input: { graph: makeValue(false, [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]) } },
    { label: 'Already a tree', input: { graph: makeValue(false, [['A', 'B', 5], ['B', 'C', 2], ['B', 'D', 6]]) } },
    { label: 'Every link the same', input: { graph: makeValue(false, [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'A', 1], ['A', 'C', 1]]) } },
    { label: 'In two pieces', input: { graph: makeValue(false, [['A', 'B', 3], ['C', 'D', 4]]) } },
  ],
  random: () => ({ graph: randomGraph({ weighted: true, min: 1, max: 20, maxNodes: 6, maxLinks: 9, connected: Math.random() < 0.85 }) }),
  complexity: {
    time: 'The search follows every link at most once from each end: the work grows in step with the nodes plus the links. Trying every set of n − 1 links instead grows far faster.',
    space: 'The Set, the queue and the tree hold each node at most once: in step with the number of nodes.',
  },
  trace,
}
