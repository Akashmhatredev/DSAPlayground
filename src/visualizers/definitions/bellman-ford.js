// The Bellman–Ford algorithm, from its lesson: go over every link, again and
// again, lowering a node's distance whenever a link gives a shorter way. A
// shortest path uses at most n − 1 links, so n − 1 rounds are enough; a round
// that changes nothing ends it early. If one more round could still lower a
// distance, a negative cycle can be gone round forever, and no shortest
// distances exist.
import { lineFinder } from '../codeLines'
import { graphField, graphPicture, linksText, makeValue, nodeField, nodesText, plural, randomGraph, randomNode, sumText } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: true, weighted: true, min: -9, max: 20, maxNodes: 5, maxLinks: 8 })
const START = nodeField()

const shown = (distance) => (distance === Infinity ? 'Infinity' : String(distance))

function trace({ graph, start }) {
  const code = `function bellmanFord(nodes, links, start) {
  const dist = new Map()
  for (const node of nodes) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  for (let round = 1; round < nodes.length; round++) {
    let changed = false
    for (const [a, b, weight] of links) {
      if (dist.get(a) + weight < dist.get(b)) {
        dist.set(b, dist.get(a) + weight)
        changed = true
      }
    }
    if (!changed) {
      break
    }
  }
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      return null
    }
  }
  return dist
}

const nodes = ${nodesText(graph)}
const links = ${linksText(graph)}
if (!nodes.includes('${start}')) {
  console.log('${start} is not in the graph')
} else {
  const dist = bellmanFord(nodes, links, '${start}')
  if (dist === null) {
    console.log('A negative cycle: no shortest distances')
  } else {
    for (const [node, d] of dist) {
      console.log(node + ': ' + d)
    }
  }
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const dist = new Map()
  let round = 0
  let changed = false
  const printed = []
  const step = (line, operation, note, { link = null, lowered = null, done = [], cycle = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { round, changed },
      graph: picture({
        active: link === null ? [] : [graph.links[link][0]],
        found: lowered ? [lowered] : cycle,
        linkStates: { active: link === null ? [] : [link], chosen: done },
        notes: Object.fromEntries([...dist].map(([id, d]) => [id, d === Infinity ? '∞' : `${d}`])),
        pointers: link === null ? {} : { a: graph.links[link][0], b: graph.links[link][1] },
        order: { label: 'links, in order', links: graph.links.map((unused, index) => index) },
      }),
      distances: { name: 'dist', rows: graph.nodes.filter((id) => dist.has(id)).map((id) => ({ node: id, distance: dist.get(id) })), changed: lowered ? [lowered] : [] },
      printed: [...printed],
    })

  step(at('const links = '), 'build', `${plural(graph.nodes.length, 'node')} and ${plural(graph.links.length, 'link')}, each going one way, with a weight. The links are kept in a plain list.`)
  if (!graph.nodes.includes(start)) {
    printed.push(`${start} is not in the graph`)
    step(at(`console.log('${start} is not in the graph')`), 'missing', `There is no node ${start} in this graph, so there is nowhere to start. Say so and stop.`)
    return recorder.finish({ answer: ['not in the graph'], text: `Nothing was worked out: ${start} is not in the graph.` }, { counted: 'No link was checked.' })
  }
  for (const id of graph.nodes) dist.set(id, Infinity)
  dist.set(start, 0)
  step(at('dist.set(start, 0)'), 'start', `Every distance starts at Infinity, except ${start}, which is 0 from itself. A shortest path has at most ${graph.nodes.length - 1} links, so ${plural(graph.nodes.length - 1, 'round')} will be enough.`)
  let checks = 0
  for (round = 1; round < graph.nodes.length; round++) {
    changed = false
    step(at('let changed = false'), 'round', `Round ${round}: go over every link, in the order of the list.`)
    for (const [index, [a, b, weight]] of graph.links.entries()) {
      checks += 1
      const through = dist.get(a) + weight
      if (through < dist.get(b)) {
        const before = dist.get(b)
        dist.set(b, through)
        changed = true
        step(at('dist.set(b, dist.get(a) + weight)'), 'lower', `${a}>${b} costs ${weight}: ${sumText(dist.get(a), weight)}, less than ${b}'s ${shown(before)}. Lower ${b} to ${through}.`, { link: index, lowered: b })
      } else {
        step(at('if (dist.get(a) + weight < dist.get(b))'), 'no better', dist.get(a) === Infinity ? `${a}>${b}: ${a} has no way found yet, so this link cannot help ${b} in this round.` : `${a}>${b} costs ${weight}: ${sumText(dist.get(a), weight)}, not less than ${b}'s ${shown(dist.get(b))}.`, { link: index })
      }
    }
    if (!changed) {
      step(at('break'), 'stop early', `Round ${round} changed nothing, so no later round could either: stop early.`)
      break
    }
  }
  const lastRound = Math.min(round, graph.nodes.length - 1)
  round = lastRound
  step(at('for (const [a, b, weight] of links)', at('if (!changed)')), 'check', `Now one more pass, to check: if any link can still lower a distance, a negative cycle is there.`)
  for (const [index, [a, b, weight]] of graph.links.entries()) {
    checks += 1
    if (dist.get(a) + weight < dist.get(b)) {
      const cycle = negativeCycle(graph, dist, index)
      printed.push('A negative cycle: no shortest distances')
      step(at('return null', at('if (!changed)')), 'cycle', `${a}>${b} would still lower ${b}, after ${plural(graph.nodes.length - 1, 'round')}. Only a negative cycle can do that${cycle.length ? `: ${cycle.join(' > ')} > ${cycle[0]} adds up to less than 0` : ''}. Going round it again and again lowers the distances forever.`, { link: index, cycle })
      return recorder.finish({ answer: ['negative cycle'], text: `There are no shortest distances: a negative cycle${cycle.length ? `, ${cycle.join(' > ')} > ${cycle[0]},` : ''} can be gone round forever.` }, { counted: `${plural(checks, 'check')} of a link before the cycle showed itself.` })
    }
  }
  for (const [id, d] of dist) printed.push(`${id}: ${shown(d)}`)
  step(at("console.log(node + ': ' + d)"), 'print', `No link can lower any distance: they are all final. Print them.`)
  const answer = graph.nodes.map((id) => `${id} ${shown(dist.get(id))}`)
  return recorder.finish({ answer, text: `Shortest distances from ${start}: ${answer.join(', ')}.` }, { counted: `${plural(checks, 'check')} of a link, in ${plural(lastRound, 'round')} and the final check.` })
}

/** A negative cycle that the link at `index` can still improve, found by walking back through the last lowering of each node. */
function negativeCycle(graph, dist, index) {
  // Bellman–Ford once more, keeping where each distance came from, to name the cycle.
  const from = new Map()
  const best = new Map(dist)
  for (let round = 0; round < graph.nodes.length; round += 1) {
    for (const [a, b, weight] of graph.links) {
      if (best.get(a) + weight < best.get(b)) {
        best.set(b, best.get(a) + weight)
        from.set(b, a)
      }
    }
  }
  let at = graph.links[index][1]
  for (let count = 0; count < graph.nodes.length; count += 1) at = from.get(at) ?? at
  const cycle = [at]
  for (let next = from.get(at); next !== undefined && next !== at && cycle.length <= graph.nodes.length; next = from.get(next)) cycle.push(next)
  return cycle.length > 1 && from.get(cycle.at(-1)) === at ? cycle.reverse() : []
}

export default {
  id: 'bellman-ford',
  title: 'Bellman–Ford: every link, round after round',
  views: ['graph', 'distances', 'variables'],
  inputs: [GRAPH, START],
  presets: [
    { label: 'The example', input: { graph: makeValue(true, [['A', 'B', 4], ['A', 'C', 5], ['C', 'B', -3], ['B', 'D', 2], ['D', 'E', 1]]), start: 'A' } },
    { label: 'A negative cycle', input: { graph: makeValue(true, [['A', 'B', 1], ['B', 'C', 2], ['C', 'B', -4], ['C', 'D', 1]]), start: 'A' } },
    { label: 'Links in a bad order', input: { graph: makeValue(true, [['D', 'E', 1], ['C', 'D', 1], ['B', 'C', 1], ['A', 'B', 1]]), start: 'A' } },
    { label: 'Links in a good order', input: { graph: makeValue(true, [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1]]), start: 'A' } },
  ],
  random: () => {
    const graph = randomGraph({ directed: true, weighted: true, min: Math.random() < 0.5 ? -9 : 1, max: 20, maxNodes: 5, maxLinks: 8 })
    return { graph, start: randomNode(graph) }
  },
  complexity: {
    time: 'Up to n − 1 rounds, each checking every one of the m links, then one more pass: O(n × m), slower than Dijkstra, but right with negative weights.',
    space: 'One distance for each node, and nothing else that grows: in step with the number of nodes.',
  },
  trace,
}
