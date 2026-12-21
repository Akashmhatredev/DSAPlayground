// Depth-first search, from its lesson: always go deeper along the first new
// neighbour, and back up only when a node has none left. Two ways to write
// it: a function that calls itself (JavaScript's call stack remembers the way
// back), or a loop with a stack of its own. The loop pushes each list of
// neighbours backwards, so that it visits the nodes in the same order as the
// function that calls itself.
import { lineFinder } from '../codeLines'
import { buildLine, graphField, graphPicture, makeGraphCode, makeValue, neighbours, nodeField, plural, randomGraph, randomNode } from '../graphOps'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: 'either', maxNodes: 7, maxLinks: 10 })
const START = nodeField()
const METHOD = {
  name: 'method',
  label: 'Written as',
  kind: 'choice',
  options: [
    { value: 'calls', label: 'A function that calls itself' },
    { value: 'stack', label: 'A loop with its own stack' },
  ],
  hint: 'Both visit the nodes in the same order.',
}

function callsTrace(graph, start) {
  const code = `function dfs(graph, node, visited) {
  visited.add(node)
  console.log(node)
  for (const next of graph.get(node)) {
    if (!visited.has(next)) {
      dfs(graph, next, visited)
    }
  }
}

${buildLine(graph)}
if (graph.has('${start}')) {
  dfs(graph, '${start}', new Set())
} else {
  console.log('${start} is not in the graph')
}

${makeGraphCode({ directed: graph.directed, weighted: false })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const calls = createCallTracker()
  const visited = []
  const open = []
  const finished = []
  const printed = []
  let looked = 0
  const step = (line, operation, note, { node = null, link = null, linkChosen = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      ...calls.snapshot(),
      graph: picture({
        active: node ? [node] : [],
        path: open.filter((id) => id !== node),
        done: [...finished],
        linkStates: { active: link === null ? [] : [link], chosen: linkChosen },
        pointers: node ? { node } : {},
        visit: [...visited],
      }),
      maps: [{ name: 'visited', kind: 'set', entries: visited.map((id) => ({ key: id, state: id === node && visited.at(-1) === id ? 'changed' : 'idle' })) }],
      printed: [...printed],
    })

  step(at('const graph = makeGraph('), 'build', `Build the graph: ${plural(graph.nodes.length, 'node')}, ${plural(graph.links.length, 'link')}${graph.directed ? ', each going one way' : ''}.`)
  if (!lists.has(start)) {
    printed.push(`${start} is not in the graph`)
    step(at(`console.log('${start} is not in the graph')`), 'missing', `There is no node ${start} in this graph, so there is nowhere to start. Say so and stop.`)
    return { recorder, visited, looked, calls }
  }
  const tree = []
  function dfs(node, from) {
    const id = calls.call('dfs', { node }, { label: `dfs(${node})` })
    open.push(node)
    visited.push(node)
    printed.push(node)
    step(at('visited.add(node)'), 'visit', from === null ? `Start at ${node}: mark it visited and print it.` : `Go deeper, to ${node}: mark it visited and print it. The call for ${from} waits until this one is done.`, { node, linkChosen: [...tree] })
    for (const { node: next, link } of lists.get(node)) {
      looked += 1
      if (visited.includes(next)) {
        step(at('if (!visited.has(next))'), 'seen', `${node} leads to ${next}, but ${next} is visited already. Try ${node}'s next neighbour.`, { node, link, linkChosen: [...tree] })
        continue
      }
      tree.push(link)
      step(at('dfs(graph, next, visited)'), 'go deeper', `${node} leads to ${next}, which is not visited yet: call dfs for ${next} before looking at ${node}'s other neighbours.`, { node, link, linkChosen: [...tree] })
      dfs(next, node)
    }
    calls.returning(id, undefined)
    open.pop()
    finished.push(node)
    step(at('for (const next of graph.get(node))'), 'back up', open.length ? `${node} has no unvisited neighbours left. Its call is done: back up to ${open.at(-1)}, and go on with its neighbours.` : `${node}, the start, has no unvisited neighbours left. Its call is done, and so is the search.`, { node, linkChosen: [...tree] })
    calls.leave(id, undefined)
  }
  dfs(start, null)
  return { recorder, visited, looked, calls }
}

function stackTrace(graph, start) {
  const code = `function dfs(graph, start) {
  if (!graph.has(start)) {
    console.log(start + ' is not in the graph')
    return
  }
  const visited = new Set()
  const stack = [start]
  while (stack.length > 0) {
    const node = stack.pop()
    if (visited.has(node)) {
      continue
    }
    visited.add(node)
    console.log(node)
    const list = graph.get(node)
    for (let i = list.length - 1; i >= 0; i--) {
      if (!visited.has(list[i])) {
        stack.push(list[i])
      }
    }
  }
}

${buildLine(graph)}
dfs(graph, '${start}')

${makeGraphCode({ directed: graph.directed, weighted: false })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const visited = []
  const stack = []
  const printed = []
  let looked = 0
  const step = (line, operation, note, { node = null, link = null, pushed = false, removed = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      graph: picture({
        active: node ? [node] : [],
        waiting: stack.filter((id) => !visited.includes(id)),
        done: [...visited],
        linkStates: { active: link === null ? [] : [link] },
        pointers: node ? { node } : {},
        visit: [...visited],
      }),
      stack: { name: 'stack', items: [...stack], changed: pushed ? [stack.length - 1] : [], removed: removed === null ? null : { value: removed, name: 'node' } },
      maps: [{ name: 'visited', kind: 'set', entries: visited.map((id) => ({ key: id, state: id === node && visited.at(-1) === id ? 'changed' : 'idle' })) }],
      printed: [...printed],
    })

  step(at('const graph = makeGraph('), 'build', `Build the graph: ${plural(graph.nodes.length, 'node')}, ${plural(graph.links.length, 'link')}${graph.directed ? ', each going one way' : ''}.`)
  if (!lists.has(start)) {
    printed.push(`${start} is not in the graph`)
    step(at("console.log(start + ' is not in the graph')"), 'missing', `There is no node ${start} in this graph, so there is nowhere to start. Say so and stop.`)
    return { recorder, visited, looked }
  }
  stack.push(start)
  step(at('const stack = [start]'), 'start', `The stack starts with ${start}, the node to visit first.`, { pushed: true })
  while (stack.length > 0) {
    const node = stack.pop()
    if (visited.includes(node)) {
      step(at('continue'), 'skip', `Take ${node} off the top of the stack. It was visited already, after being pushed, so skip it.`, { removed: node })
      continue
    }
    visited.push(node)
    printed.push(node)
    step(at('console.log(node)'), 'visit', `Take ${node} off the top of the stack: it is not visited yet, so visit it and print it.`, { node, removed: node })
    const list = lists.get(node)
    for (let i = list.length - 1; i >= 0; i--) {
      looked += 1
      const { node: next, link } = list[i]
      if (visited.includes(next)) {
        step(at('if (!visited.has(list[i]))'), 'seen', `${node} leads to ${next}, but ${next} is visited already: do not push it.`, { node, link })
        continue
      }
      stack.push(next)
      step(at('stack.push(list[i])'), 'push', i === 0 ? `${node}'s first neighbour, ${next}: push it. Pushed last, it is on top, so it is visited next.` : `${node} leads to ${next}: push it. The list is read from its end, so ${next} waits under ${node}'s earlier neighbours.`, { node, link, pushed: true })
    }
  }
  step(at('while (stack.length > 0)'), 'done', `The stack is empty: every node that can be reached from ${start} has been visited.`)
  return { recorder, visited, looked }
}

function trace({ graph, start, method }) {
  const { recorder, visited, looked } = method === 'calls' ? callsTrace(graph, start) : stackTrace(graph, start)
  if (!graph.nodes.includes(start)) return recorder.finish({ answer: [], text: `${start} is not a node of this graph, so nothing was visited.` }, { counted: 'No node visited: the start is not in the graph.' })
  const missed = graph.nodes.filter((id) => !visited.includes(id))
  return recorder.finish(
    { answer: [...visited], text: `Visited from ${start}, always going deeper first: ${visited.join(', ')}.${missed.length ? ` ${missed.join(', ')} cannot be reached from ${start}.` : ''}` },
    { counted: `${plural(visited.length, 'node')} visited; a link was followed ${plural(looked, 'time')}${graph.directed ? '' : ', each link at most once from each end'}.` },
  )
}

export default {
  id: 'dfs',
  title: 'Depth-first search: as deep as you can, then back up',
  views: ['graph', 'calls', 'stack', 'map'],
  inputs: [GRAPH, START, METHOD],
  presets: [
    { label: 'The example', input: { graph: makeValue(false, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']]), start: 'A', method: 'calls' } },
    { label: 'With its own stack', input: { graph: makeValue(false, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']]), start: 'A', method: 'stack' } },
    { label: 'A maze with a dead end', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E'], ['E', 'F'], ['D', 'G']]), start: 'A', method: 'calls' } },
    { label: 'One-way links', input: { graph: makeValue(true, [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'D']]), start: 'A', method: 'stack' } },
    { label: 'A start not in the graph', input: { graph: makeValue(false, [['A', 'B']]), start: 'C', method: 'calls' } },
  ],
  random: () => {
    const graph = randomGraph({ directed: Math.random() < 0.3, maxNodes: 7, maxLinks: 10 })
    return { graph, start: randomNode(graph), method: Math.random() < 0.5 ? 'calls' : 'stack' }
  },
  complexity: {
    time: 'Every node is visited once, and every link is followed at most once from each end: the work grows in step with the nodes plus the links.',
    space: 'The Set holds each node once. The calls waiting are at most one for each node on the current path. The loop’s own stack can hold a node more than once, up to one entry for each end of each link: in step with the nodes plus the links at worst.',
  },
  trace,
}
