// Breadth-first search, from its lesson: a queue of nodes found but not yet
// visited, and a Set of every node found, so none joins the queue twice. The
// nodes are visited in order of how many links they are from the start, and
// the picture notes that number under each node as it is found.
import { lineFinder } from '../codeLines'
import { buildLine, graphField, graphPicture, makeGraphCode, makeValue, neighbours, nodeField, plural, randomGraph, randomNode } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: 'either', maxNodes: 7, maxLinks: 10 })
const START = nodeField()

function trace({ graph, start }) {
  const code = `function bfs(graph, start) {
  if (!graph.has(start)) {
    console.log(start + ' is not in the graph')
    return
  }
  const found = new Set([start])
  const queue = [start]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    console.log(node)
    for (const next of graph.get(node)) {
      if (!found.has(next)) {
        found.add(next)
        queue.push(next)
      }
    }
  }
}

${buildLine(graph)}
bfs(graph, '${start}')

${makeGraphCode({ directed: graph.directed, weighted: false })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const found = []
  const queue = []
  let front = 0
  const visited = []
  const away = new Map()
  const printed = []
  const step = (line, operation, note, { node = null, next = null, link = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { front },
      graph: picture({
        active: node ? [node] : [],
        found: next ? [next] : [],
        waiting: queue.slice(front),
        done: [...visited],
        linkStates: { active: link === null ? [] : [link] },
        notes: Object.fromEntries([...away].map(([id, links]) => [id, links === 0 ? 'start' : `${links} away`])),
        pointers: { ...(node ? { node } : {}), ...(next ? { next } : {}) },
        visit: [...visited],
      }),
      queue: { name: 'queue', items: queue.slice(front), changed: next && queue.at(-1) === next ? [queue.length - 1 - front] : [] },
      maps: [{ name: 'found', kind: 'set', entries: found.map((id) => ({ key: id, state: id === next ? 'changed' : 'idle' })) }],
      printed: [...printed],
    })

  step(at('const graph = makeGraph('), 'build', `Build the graph: ${plural(graph.nodes.length, 'node')}, ${plural(graph.links.length, 'link')}${graph.directed ? ', each going one way' : ''}.`)
  if (!lists.has(start)) {
    printed.push(`${start} is not in the graph`)
    step(at("console.log(start + ' is not in the graph')"), 'missing', `There is no node ${start} in this graph, so there is nowhere to start. Say so and stop.`)
    return recorder.finish({ answer: [], text: `${start} is not a node of this graph, so nothing was visited.` }, { counted: 'No node visited: the start is not in the graph.' })
  }
  found.push(start)
  queue.push(start)
  away.set(start, 0)
  step(at('const queue = [start]'), 'start', `Start at ${start}: it is found, so it goes into the Set, and it joins the queue to wait for its visit.`, { next: start })
  let looked = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    visited.push(node)
    printed.push(node)
    step(at('console.log(node)'), 'visit', `Take ${node} from the front of the queue and visit it: print it. It is ${away.get(node) === 0 ? 'the start' : `${plural(away.get(node), 'link')} from ${start}`}.`, { node })
    for (const { node: next, link } of lists.get(node)) {
      looked += 1
      if (found.includes(next)) {
        step(at('if (!found.has(next))'), 'seen', `${node} leads to ${next}, but ${next} was found already, so it is not queued again.`, { node, link })
        continue
      }
      found.push(next)
      queue.push(next)
      away.set(next, away.get(node) + 1)
      step(at('queue.push(next)'), 'enqueue', `${node} leads to ${next}, which is new: add it to the Set and to the back of the queue. It is ${plural(away.get(next), 'link')} from ${start}.`, { node, next, link })
    }
  }
  step(at('while (front < queue.length)'), 'done', `The queue is empty: every node that can be reached from ${start} has been visited.`)
  const missed = graph.nodes.filter((id) => !found.includes(id))
  return recorder.finish(
    {
      answer: [...visited],
      text: `Visited from ${start}, nearest first: ${visited.join(', ')}.${missed.length ? ` ${missed.join(', ')} cannot be reached from ${start}.` : ''}`,
    },
    { counted: `${plural(visited.length, 'node')} visited; a link was followed ${plural(looked, 'time')}${graph.directed ? '' : ', each link at most once from each end'}.` },
  )
}

export default {
  id: 'bfs',
  title: 'Breadth-first search: nearest first, with a queue',
  views: ['graph', 'queue', 'map'],
  inputs: [GRAPH, START],
  presets: [
    { label: 'The example', input: { graph: makeValue(false, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']]), start: 'A' } },
    { label: 'Two groups', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C'], ['D', 'E']]), start: 'B' } },
    { label: 'One-way links', input: { graph: makeValue(true, [['A', 'B'], ['B', 'C'], ['C', 'A'], ['D', 'A']]), start: 'A' } },
    { label: 'A start not in the graph', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C']]), start: 'F' } },
  ],
  random: () => {
    const graph = randomGraph({ directed: Math.random() < 0.3, maxNodes: 7, maxLinks: 10 })
    return { graph, start: randomNode(graph) }
  },
  complexity: {
    time: 'Every node joins the queue at most once, and every link is followed at most once from each end: the work grows in step with the nodes plus the links.',
    space: 'The Set and the queue hold each node at most once: memory grows in step with the number of nodes.',
  },
  trace,
}
