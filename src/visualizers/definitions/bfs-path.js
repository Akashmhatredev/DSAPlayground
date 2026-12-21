// The shortest path when every link costs the same, from the first lesson on
// shortest paths: a breadth-first search reaches each node by the fewest
// links, and a Map remembers which node each was reached from. Walking that
// Map back from the goal gives the path, backwards.
import { lineFinder } from '../codeLines'
import { buildLine, graphField, graphPicture, makeGraphCode, makeValue, neighbours, nodeField, plural, randomGraph, randomNode } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: 'either', maxNodes: 7, maxLinks: 10 })
const START = nodeField()
const GOAL = nodeField({ name: 'goal', label: 'Go to' })

function trace({ graph, start, goal }) {
  const code = `function shortestPath(graph, start, goal) {
  if (!graph.has(start) || !graph.has(goal)) {
    return null
  }
  const from = new Map([[start, null]])
  const queue = [start]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    if (node === goal) {
      break
    }
    for (const next of graph.get(node)) {
      if (!from.has(next)) {
        from.set(next, node)
        queue.push(next)
      }
    }
  }
  if (!from.has(goal)) {
    return null
  }
  const path = []
  for (let at = goal; at !== null; at = from.get(at)) {
    path.push(at)
  }
  return path.reverse()
}

${buildLine(graph)}
const path = shortestPath(graph, '${start}', '${goal}')
if (path === null) {
  console.log('No way from ${start} to ${goal}')
} else {
  console.log(path.join(' > ') + ', ' + (path.length - 1) + ' links')
}

${makeGraphCode({ directed: graph.directed, weighted: false })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const from = new Map()
  const via = new Map()
  const queue = []
  let front = 0
  const visited = []
  const path = []
  const pathLinks = []
  const printed = []
  const step = (line, operation, note, { node = null, next = null, link = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      graph: picture({
        active: node ? [node] : [],
        path: [...path],
        found: next ? [next] : [],
        waiting: queue.slice(front),
        done: [...visited],
        linkStates: { active: link === null ? [] : [link], chosen: path.length ? [...pathLinks] : [...via.values()] },
        notes: { ...(from.has(start) ? { [start]: 'start' } : {}), ...(lists.has(goal) ? { [goal]: start === goal ? 'start, goal' : 'goal' } : {}) },
        pointers: { ...(node ? { node } : {}), ...(next ? { next } : {}) },
      }),
      queue: { name: 'queue', items: queue.slice(front) },
      maps: [{ name: 'from', kind: 'map', entries: [...from].map(([id, previous]) => ({ key: id, value: previous, state: id === next ? 'changed' : path.includes(id) ? 'found' : 'idle' })) }],
      printed: [...printed],
    })

  step(at('const path = shortestPath('), 'build', `Build the graph: ${plural(graph.nodes.length, 'node')}, ${plural(graph.links.length, 'link')}. Find the way from ${start} to ${goal} with the fewest links.`)
  if (!lists.has(start) || !lists.has(goal)) {
    const missing = [start, goal].filter((id) => !lists.has(id))
    printed.push(`No way from ${start} to ${goal}`)
    step(at(`console.log('No way from ${start} to ${goal}')`), 'missing', `${[...new Set(missing)].join(' and ')} ${new Set(missing).size === 1 ? 'is' : 'are'} not in the graph, so there is no way. shortestPath gives back null.`)
    return recorder.finish({ answer: ['no way'], text: `There is no way: ${[...new Set(missing)].join(' and ')} ${new Set(missing).size === 1 ? 'is' : 'are'} not in the graph.` }, { counted: 'Nothing was searched.' })
  }
  from.set(start, null)
  queue.push(start)
  step(at('const from = new Map([[start, null]])'), 'start', `${start} is reached from nowhere: it is the start. It joins the queue.`, { next: start })
  let reached = false
  while (front < queue.length) {
    const node = queue[front]
    front++
    visited.push(node)
    if (node === goal) {
      reached = true
      step(at('break'), 'goal', `Take ${node} from the queue: it is the goal. Stop searching: nodes leave the queue nearest first, so no shorter way can turn up.`, { node })
      break
    }
    step(at('const node = queue[front]'), 'visit', `Take ${node} from the queue and look at its neighbours.`, { node })
    for (const { node: next, link } of lists.get(node)) {
      if (from.has(next)) {
        step(at('if (!from.has(next))'), 'seen', `${node} leads to ${next}, which was reached already, by a way at least as short.`, { node, link })
        continue
      }
      from.set(next, node)
      via.set(next, link)
      queue.push(next)
      step(at('from.set(next, node)'), 'reach', `${node} leads to ${next}, reached for the first time: remember it came from ${node}, and queue it.`, { node, next, link })
    }
  }
  if (!reached) {
    printed.push(`No way from ${start} to ${goal}`)
    step(at('return null', at('if (!from.has(goal))')), 'no way', `The queue is empty and ${goal} was never reached: no way leads there from ${start}.`)
    return recorder.finish({ answer: ['no way'], text: `There is no way from ${start} to ${goal}: no way leads there.` }, { counted: `${plural(visited.length, 'node')} taken from the queue.` })
  }
  for (let here = goal; here !== null; here = from.get(here)) {
    path.push(here)
    if (from.get(here) !== null) pathLinks.push(via.get(here))
    step(at('path.push(at)'), 'walk back', from.get(here) === null ? `${here} came from nowhere: it is the start. The walk back is done.` : `${here} was reached from ${from.get(here)}: step back to it.`, { node: here })
  }
  const forwards = [...path].reverse()
  printed.push(`${forwards.join(' > ')}, ${forwards.length - 1} links`)
  step(at('console.log(path.join('), 'print', `Reverse the walk back to get the way forward: ${forwards.join(' > ')}, ${plural(forwards.length - 1, 'link')}. No way has fewer.`)
  return recorder.finish(
    { answer: [forwards.length - 1, forwards.join(' ')], text: `The shortest way from ${start} to ${goal} takes ${plural(forwards.length - 1, 'link')}: ${forwards.join(' > ')}.` },
    { counted: `${plural(visited.length, 'node')} taken from the queue, the goal last.` },
  )
}

export default {
  id: 'bfs-path',
  title: 'The fewest links: breadth-first search, then walk back',
  views: ['graph', 'queue', 'map'],
  inputs: [GRAPH, START, GOAL],
  presets: [
    { label: 'The example', input: { graph: makeValue(false, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'E']]), start: 'A', goal: 'E' } },
    { label: 'No way there', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C'], ['D', 'E']]), start: 'A', goal: 'E' } },
    { label: 'One-way streets', input: { graph: makeValue(true, [['A', 'B'], ['B', 'C'], ['C', 'D'], ['A', 'D'], ['D', 'B']]), start: 'C', goal: 'A' } },
    { label: 'Start and goal the same', input: { graph: makeValue(false, [['A', 'B']]), start: 'A', goal: 'A' } },
  ],
  random: () => {
    const graph = randomGraph({ directed: Math.random() < 0.3, maxNodes: 7, maxLinks: 10 })
    return { graph, start: randomNode(graph), goal: randomNode(graph) }
  },
  complexity: {
    time: 'At worst every node is queued once and every link followed once from each end, then the walk back is as long as the path: in step with the nodes plus the links.',
    space: 'The Map of where each node came from and the queue hold each node at most once: in step with the nodes.',
  },
  trace,
}
