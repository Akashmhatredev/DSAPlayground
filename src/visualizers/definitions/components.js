// Connected components, from their lesson: go through the nodes in order; a
// node that has no group yet starts a new one, and a breadth-first search
// from it gives the same group number to everything it can reach.
import { lineFinder } from '../codeLines'
import { buildLine, graphField, graphPicture, makeGraphCode, makeValue, neighbours, plural, randomGraph } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: false, maxNodes: 8, maxLinks: 10 })

function trace({ graph }) {
  const code = `function findGroups(graph) {
  const group = new Map()
  let count = 0
  for (const start of graph.keys()) {
    if (group.has(start)) {
      continue
    }
    count++
    group.set(start, count)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!group.has(next)) {
          group.set(next, count)
          queue.push(next)
        }
      }
    }
  }
  return group
}

${buildLine(graph)}
const group = findGroups(graph)
for (const [node, number] of group) {
  console.log(node + ': group ' + number)
}

${makeGraphCode({ directed: false, weighted: false })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const group = new Map()
  let count = 0
  let queue = []
  let front = 0
  const printed = []
  const step = (line, operation, note, { node = null, start = null, link = null, next = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { count },
      graph: picture({
        active: node ? [node] : [],
        found: next ? [next] : [],
        waiting: queue.slice(front),
        done: [...group.keys()],
        linkStates: { active: link === null ? [] : [link] },
        notes: Object.fromEntries([...group].map(([id, number]) => [id, `group ${number}`])),
        pointers: { ...(start ? { start } : {}), ...(node ? { node } : {}) },
      }),
      queue: { name: 'queue', items: queue.slice(front), changed: next ? [queue.length - 1 - front] : [] },
      printed: [...printed],
    })

  step(at('const group = findGroups(graph)'), 'build', `Build the graph: ${plural(graph.nodes.length, 'node')} and ${plural(graph.links.length, 'link')}. No node has a group yet.`)
  for (const start of graph.nodes) {
    if (group.has(start)) {
      step(at('continue'), 'skip', `${start} is already in group ${group.get(start)}: a search found it. Move on to the next node.`, { start })
      continue
    }
    count++
    group.set(start, count)
    queue = [start]
    front = 0
    step(at('group.set(start, count)'), 'new group', `${start} has no group yet, so it starts group ${count}. Search from ${start} to find everything joined to it.`, { start, next: start })
    while (front < queue.length) {
      const node = queue[front]
      front++
      step(at('const node = queue[front]'), 'visit', `Take ${node} from the queue and look at its neighbours.`, { start, node })
      for (const { node: next, link } of lists.get(node)) {
        if (group.has(next)) {
          step(at('if (!group.has(next))'), 'seen', `${node} leads to ${next}, which is in group ${group.get(next)} already.`, { start, node, link })
          continue
        }
        group.set(next, count)
        queue.push(next)
        step(at('queue.push(next)'), 'join', `${node} leads to ${next}: it joins group ${count} and the queue.`, { start, node, link, next })
      }
    }
    queue = []
    front = 0
    const members = graph.nodes.filter((id) => group.get(id) === count)
    step(at('while (front < queue.length)'), 'group done', `The queue is empty: group ${count} is ${members.join(', ')}. Nothing else can be reached from ${start}.`, { start })
  }
  for (const [node, number] of group) printed.push(`${node}: group ${number}`)
  step(at("console.log(node + ': group ' + number)"), 'print', `Every node has a group. There ${count === 1 ? 'is 1 group' : `are ${count} groups`}: print each node's.`)
  const groups = Array.from({ length: count }, (unused, index) => graph.nodes.filter((id) => group.get(id) === index + 1).join(' '))
  return recorder.finish(
    { answer: [count, ...groups], text: count === 1 ? `There is 1 connected component: every node, ${groups[0]}, can reach every other.` : `There are ${count} connected components: ${groups.join('; ')}.` },
    { counted: `${plural(graph.nodes.length, 'node')}, each given a group once; ${plural(count, 'search', 'searches')}, one for each group.` },
  )
}

export default {
  id: 'components',
  title: 'Connected components: counting the separate groups',
  views: ['graph', 'queue', 'variables'],
  inputs: [GRAPH],
  presets: [
    { label: 'The example', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']]) } },
    { label: 'All joined up', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']]) } },
    { label: 'Nodes on their own', input: { graph: makeValue(false, [['A', 'B']], ['C', 'D', 'E']) } },
    { label: 'Two triangles', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C'], ['C', 'A'], ['D', 'E'], ['E', 'F'], ['F', 'D']]) } },
  ],
  random: () => ({ graph: randomGraph({ maxNodes: 8, maxLinks: Math.random() < 0.5 ? 5 : 10 }) }),
  complexity: {
    time: 'Every node is given a group once and taken from a queue once, and every link is looked at from both ends: the work grows in step with the nodes plus the links.',
    space: 'The Map of groups holds every node, and the queue at most all of them: memory grows in step with the number of nodes.',
  },
  trace,
}
