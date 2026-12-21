// Kruskal's algorithm, from its lesson: take the links cheapest first, and
// keep a link unless its two ends are joined already, which a union-find
// answers. Joining two groups that were apart can never make a cycle, so the
// links kept always form a tree, and the cheapest choice at each step is safe.
import { lineFinder } from '../codeLines'
import { graphField, graphPicture, linkName, linksText, makeValue, nodesText, plural, randomGraph } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: false, weighted: true, min: 1, max: 20, maxNodes: 7, maxLinks: 10 })

function trace({ graph }) {
  const code = `function kruskal(nodes, links) {
  const sorted = links.slice().sort((x, y) => x[2] - y[2])
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  const tree = []
  let total = 0
  for (const [a, b, weight] of sorted) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      continue
    }
    parent.set(topB, topA)
    tree.push(a + '-' + b)
    total += weight
  }
  return [tree, total]
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

const nodes = ${nodesText(graph)}
const [tree, total] = kruskal(nodes, ${linksText(graph)})
if (tree.length < nodes.length - 1) {
  console.log('The graph is in pieces: no spanning tree')
} else {
  console.log(tree.join(', '))
  console.log('total ' + total)
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  // A stable sort, as JavaScript's is: links of equal weight keep the order they were typed in.
  const sorted = graph.links.map((link, index) => index).sort((x, y) => graph.links[x][2] - graph.links[y][2])
  const parent = new Map()
  const chosen = []
  const rejected = []
  const tree = []
  let total = 0
  const printed = []
  const find = (x) => {
    const path = [x]
    while (parent.get(x) !== x) {
      x = parent.get(x)
      path.push(x)
    }
    return path
  }
  const step = (line, operation, note, { link = null, ordered = false, ends = [], changed = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { total },
      graph: picture({
        active: ends,
        linkStates: { active: link === null ? [] : [link], chosen: [...chosen], rejected: [...rejected] },
        order: ordered ? { label: 'cheapest first', links: sorted } : { label: 'as typed', links: graph.links.map((unused, index) => index) },
      }),
      maps: [{ name: 'parent', kind: 'map', entries: [...parent].map(([key, value]) => ({ key, value, state: key === changed ? 'changed' : 'idle' })) }],
      printed: [...printed],
    })

  step(at('const [tree, total] = kruskal('), 'build', `${plural(graph.nodes.length, 'node')} and ${plural(graph.links.length, 'link')}, each with a weight. A spanning tree needs ${plural(Math.max(graph.nodes.length - 1, 0), 'link')}.`)
  step(at('const sorted = '), 'sort', `Sort the links, cheapest first: ${sorted.map((index) => linkName(graph, index)).join(', ')}.`, { ordered: true })
  for (const id of graph.nodes) parent.set(id, id)
  step(at('parent.set(node, node)'), 'groups', 'Every node starts as a group of its own: its own parent.', { ordered: true })
  for (const index of sorted) {
    const [a, b, weight] = graph.links[index]
    const pathA = find(a)
    const pathB = find(b)
    const [topA, topB] = [pathA.at(-1), pathB.at(-1)]
    const climb = (path) => (path.length === 1 ? `${path[0]} is a top itself` : `${path.join(' → ')} gives ${path.at(-1)}`)
    if (topA === topB) {
      rejected.push(index)
      step(at('continue', at('if (topA === topB)')), 'reject', `${linkName(graph, index)}: ${climb(pathA)}; ${climb(pathB)}. Same group: ${a} and ${b} are joined already, so this link would make a cycle. Leave it out.`, { link: index, ordered: true, ends: [a, b] })
      continue
    }
    parent.set(topB, topA)
    chosen.push(index)
    tree.push(`${a}-${b}`)
    total += weight
    step(at('parent.set(topB, topA)'), 'keep', `${linkName(graph, index)}: ${climb(pathA)}; ${climb(pathB)}. Different groups, so this is the cheapest link left that joins two of them: keep it, and merge the groups. The tree weighs ${total}.`, { link: index, ordered: true, ends: [a, b], changed: topB })
  }
  if (tree.length < graph.nodes.length - 1) {
    printed.push('The graph is in pieces: no spanning tree')
    step(at("console.log('The graph is in pieces: no spanning tree')"), 'pieces', `Every link has been tried, but only ${plural(tree.length, 'link')} could be kept, not ${graph.nodes.length - 1}: the graph is in pieces, and no tree joins every node.`, { ordered: true })
    return recorder.finish({ answer: ['no spanning tree'], text: `There is no spanning tree: the graph is in pieces, so ${plural(tree.length, 'link')} is all that can be kept.` }, { counted: `${plural(graph.links.length, 'link')} tried, cheapest first.` })
  }
  printed.push(tree.join(', '), `total ${total}`)
  step(at("console.log('total ' + total)"), 'print', `${plural(tree.length, 'link')} kept, and every node is joined: the minimum spanning tree weighs ${total}.`, { ordered: true })
  return recorder.finish(
    { answer: [total, ...tree], text: `The minimum spanning tree weighs ${total}: ${tree.join(', ')}.` },
    { counted: `${plural(graph.links.length, 'link')} tried, cheapest first; ${plural(chosen.length, 'link')} kept and ${plural(rejected.length, 'link')} left out.` },
  )
}

export default {
  id: 'kruskal',
  title: 'Kruskal’s algorithm: the cheapest link that makes no cycle',
  views: ['graph', 'map', 'variables'],
  inputs: [GRAPH],
  presets: [
    { label: 'The village', input: { graph: makeValue(false, [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]) } },
    { label: 'Equal weights', input: { graph: makeValue(false, [['A', 'B', 2], ['B', 'C', 2], ['C', 'A', 2], ['C', 'D', 1]]) } },
    { label: 'In two pieces', input: { graph: makeValue(false, [['A', 'B', 3], ['B', 'C', 1], ['D', 'E', 2]]) } },
    { label: 'A heavy shortcut', input: { graph: makeValue(false, [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['A', 'D', 20]]) } },
  ],
  random: () => ({ graph: randomGraph({ weighted: true, min: 1, max: 20, maxNodes: 7, maxLinks: 10, connected: Math.random() < 0.85 }) }),
  complexity: {
    time: 'Sorting the m links takes O(m log m); then each link costs two finds, short when the groups are kept short. Sorting is most of the work.',
    space: 'The sorted copy of the links and one parent for each node: in step with the nodes plus the links.',
  },
  trace,
}
