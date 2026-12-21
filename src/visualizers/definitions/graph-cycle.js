// Finding a cycle, from the lesson on cycles in graphs, with a depth-first
// search. With links both ways, a visited neighbour that is not the node we
// came from closes a cycle. With links one way, that is not enough (two ways
// into the same node make no cycle), so the search keeps the nodes on its
// current path: a link back to one of them closes a cycle.
import { lineFinder } from '../codeLines'
import { buildLine, graphField, graphPicture, makeGraphCode, makeValue, neighbours, plural, randomGraph } from '../graphOps'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: 'either', maxNodes: 7, maxLinks: 9 })

const UNDIRECTED = `function hasCycle(graph) {
  const visited = new Set()
  for (const start of graph.keys()) {
    if (!visited.has(start) && visit(graph, start, null, visited)) {
      return true
    }
  }
  return false
}

function visit(graph, node, from, visited) {
  visited.add(node)
  for (const next of graph.get(node)) {
    if (next === from) {
      continue
    }
    if (visited.has(next)) {
      return true
    }
    if (visit(graph, next, node, visited)) {
      return true
    }
  }
  return false
}`

const DIRECTED = `function hasCycle(graph) {
  const onPath = new Set()
  const done = new Set()
  for (const start of graph.keys()) {
    if (!done.has(start) && visit(graph, start, onPath, done)) {
      return true
    }
  }
  return false
}

function visit(graph, node, onPath, done) {
  onPath.add(node)
  for (const next of graph.get(node)) {
    if (onPath.has(next)) {
      return true
    }
    if (!done.has(next) && visit(graph, next, onPath, done)) {
      return true
    }
  }
  onPath.delete(node)
  done.add(node)
  return false
}`

function trace({ graph }) {
  const directed = graph.directed
  const code = `${directed ? DIRECTED : UNDIRECTED}

${buildLine(graph)}
console.log(hasCycle(graph))

${makeGraphCode({ directed, weighted: false })}`
  const at = lineFinder(code)
  const visitLine = at('function visit(')
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const calls = createCallTracker()
  const path = []
  const pathLinks = []
  const finished = []
  const seen = []
  const printed = []
  let cycle = null
  const step = (line, operation, note, { node = null, link = null, extra = {} } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      ...calls.snapshot(),
      graph: picture({
        active: node ? [node] : [],
        path: path.filter((id) => id !== node),
        done: directed ? [...finished] : seen.filter((id) => !path.includes(id)),
        linkStates: { active: link === null ? [] : [link], chosen: [...pathLinks] },
        pointers: node ? { node } : {},
        ...extra,
      }),
      maps: directed
        ? [
            { name: 'onPath', kind: 'set', entries: path.map((id) => ({ key: id })) },
            { name: 'done', kind: 'set', entries: finished.map((id) => ({ key: id })) },
          ]
        : [{ name: 'visited', kind: 'set', entries: seen.map((id) => ({ key: id })) }],
      printed: [...printed],
    })

  step(at('console.log(hasCycle(graph))'), 'build', `Build the graph: ${plural(graph.nodes.length, 'node')}, ${plural(graph.links.length, 'link')}, ${directed ? 'each going one way' : 'each going both ways'}. Is there a cycle?`)

  function visit(node, from, viaLink) {
    const id = calls.call('visit', { node }, { label: `visit(${node})` })
    path.push(node)
    if (viaLink !== null) pathLinks.push(viaLink)
    if (!seen.includes(node)) seen.push(node)
    step(at(directed ? 'onPath.add(node)' : 'visited.add(node)', visitLine), 'visit', directed ? `Visit ${node}: it is on the path now, ${path.join(' → ')}.` : `Visit ${node}${from === null ? '' : `, coming from ${from}`}: mark it visited.`, { node })
    for (const { node: next, link } of lists.get(node)) {
      if (!directed && next === from) {
        step(at('continue', visitLine), 'way back', `${node} leads back to ${from}, the node we came from. That is the same link, not a cycle: skip it.`, { node, link })
        continue
      }
      if (directed ? path.includes(next) : seen.includes(next)) {
        const loop = path.slice(path.indexOf(next))
        cycle = loop
        calls.returning(id, true)
        step(at('return true', visitLine), 'cycle', directed ? `${node} leads to ${next}, which is on the current path: ${loop.join(' → ')} → ${next} is a cycle.` : `${node} leads to ${next}, which is visited and is not where we came from: ${loop.join(' → ')} → ${next} is a cycle.`, { node, link, extra: { found: loop, linkStates: { chosen: pathLinks.slice(pathLinks.length - (loop.length - 1)), active: [link] } } })
        calls.leave(id, true)
        return true
      }
      if (directed && finished.includes(next)) {
        step(at('if (!done.has(next) && visit(graph, next, onPath, done))'), 'done before', `${node} leads to ${next}, which is done: everything after it was searched already and no cycle came back. Skip it.`, { node, link })
        continue
      }
      step(at(directed ? 'if (!done.has(next) && visit(graph, next, onPath, done))' : 'if (visit(graph, next, node, visited))'), 'go deeper', `${node} leads to ${next}, which is new: visit it.`, { node, link })
      if (visit(next, node, link)) {
        calls.returning(id, true)
        step(at('return true', at(directed ? 'if (!done.has(next) && visit(graph, next, onPath, done))' : 'if (visit(graph, next, node, visited))')), 'pass back', `A cycle was found deeper down, so ${node}'s call gives back true as well.`, { node, extra: { found: cycle, linkStates: { chosen: [...pathLinks] } } })
        calls.leave(id, true)
        return true
      }
    }
    calls.returning(id, false)
    path.pop()
    if (viaLink !== null) pathLinks.pop()
    if (directed) finished.push(node)
    step(at('return false', visitLine), 'no cycle here', directed ? `Nothing after ${node} leads back onto the path. Take it off the path and mark it done.` : `${node}'s neighbours lead to no cycle. Its call gives back false.`, { node })
    calls.leave(id, false)
    return false
  }

  let found = false
  for (const start of graph.nodes) {
    if (directed ? finished.includes(start) : seen.includes(start)) {
      step(at(directed ? 'if (!done.has(start) && visit(graph, start, onPath, done))' : 'if (!visited.has(start) && visit(graph, start, null, visited))'), 'skip', `${start} was ${directed ? 'done' : 'visited'} by an earlier search: skip it.`)
      continue
    }
    step(at(directed ? 'if (!done.has(start) && visit(graph, start, onPath, done))' : 'if (!visited.has(start) && visit(graph, start, null, visited))'), 'start', `${start} has not been searched yet: start a search from it.`)
    if (visit(start, null, null)) {
      found = true
      break
    }
  }
  printed.push(String(found))
  step(at('console.log(hasCycle(graph))'), 'print', found ? `hasCycle gives back true: print it.` : `Every node was searched and no cycle turned up: hasCycle gives back false.`, { extra: found ? { found: cycle } : {} })
  return recorder.finish(
    found
      ? { answer: [true], text: `hasCycle gives true: the cycle ${cycle.join(' → ')} → ${cycle[0]} was found.` }
      : { answer: [false], text: `hasCycle gives false: the graph has no cycle${directed ? ', so its nodes can be put in an order where every link points forward' : ''}.` },
    { counted: `${plural(calls.made, 'call')} of visit.` },
  )
}

export default {
  id: 'graph-cycle',
  title: 'Is there a cycle? A depth-first search finds one',
  views: ['graph', 'calls', 'map'],
  inputs: [GRAPH],
  presets: [
    { label: 'The example', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B'], ['A', 'E']]) } },
    { label: 'No cycle: a tree', input: { graph: makeValue(false, [['A', 'B'], ['A', 'C'], ['C', 'D'], ['C', 'E']]) } },
    { label: 'One-way: a cycle', input: { graph: makeValue(true, [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B']]) } },
    { label: 'One-way: two ways in, no cycle', input: { graph: makeValue(true, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']]) } },
  ],
  random: () => ({ graph: randomGraph({ directed: Math.random() < 0.5, maxNodes: 7, maxLinks: Math.random() < 0.5 ? 6 : 9, acyclic: Math.random() < 0.3 }) }),
  complexity: {
    time: 'Each node is visited at most once and each link followed at most once from each end: the work grows in step with the nodes plus the links.',
    space: 'The Sets hold each node once, and the calls waiting can be as many as the nodes on the longest path: in step with the nodes.',
  },
  trace,
}
