// Topological sort, from its lesson: an order of the nodes in which every
// link points forward, so that each task comes after everything it needs.
// Kahn's way counts the links coming into each node, starts with the nodes
// that have none, and lowers the counts as nodes are taken. The depth-first
// way adds a node to a list when everything after it is done, then reverses
// the list. Both find out when a cycle makes any order impossible.
import { lineFinder } from '../codeLines'
import { buildLine, graphField, graphPicture, makeGraphCode, makeValue, neighbours, plural, randomGraph } from '../graphOps'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const GRAPH = graphField({ label: 'The tasks: A>B means A must come before B', directed: true, maxNodes: 7, maxLinks: 9 })
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'kahn', label: 'Kahn’s way: count the links coming in' },
    { value: 'dfs', label: 'Depth first: finish, then reverse' },
  ],
  hint: 'Both give an order in which every link points forward, though not always the same one.',
}

function kahn(graph) {
  const code = `function topoOrder(graph) {
  const inDegree = new Map()
  for (const node of graph.keys()) {
    inDegree.set(node, 0)
  }
  for (const list of graph.values()) {
    for (const next of list) {
      inDegree.set(next, inDegree.get(next) + 1)
    }
  }
  const queue = []
  for (const [node, count] of inDegree) {
    if (count === 0) {
      queue.push(node)
    }
  }
  const order = []
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    order.push(node)
    for (const next of graph.get(node)) {
      inDegree.set(next, inDegree.get(next) - 1)
      if (inDegree.get(next) === 0) {
        queue.push(next)
      }
    }
  }
  if (order.length < graph.size) {
    return null
  }
  return order
}

${buildLine(graph)}
const order = topoOrder(graph)
if (order === null) {
  console.log('A cycle: no order works')
} else {
  console.log(order.join(' '))
}

${makeGraphCode({ directed: true, weighted: false })}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const inDegree = new Map()
  const queue = []
  let front = 0
  const order = []
  const printed = []
  const used = []
  const step = (line, operation, note, { node = null, link = null, changed = null, cycle = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { front },
      graph: picture({
        active: node ? [node] : [],
        found: cycle,
        waiting: queue.slice(front),
        done: [...order],
        linkStates: { active: link === null ? [] : [link], done: [...used] },
        notes: Object.fromEntries([...inDegree].map(([id, count]) => [id, `in ${count}`])),
        pointers: node ? { node } : {},
        visit: [...order],
      }),
      maps: [{ name: 'inDegree', kind: 'map', entries: [...inDegree].map(([id, count]) => ({ key: id, value: count, state: id === changed ? 'changed' : 'idle' })) }],
      queue: { name: 'queue', items: queue.slice(front) },
      printed: [...printed],
    })

  step(at('const order = topoOrder(graph)'), 'build', `Build the graph: ${plural(graph.nodes.length, 'task')}, and ${plural(graph.links.length, 'link')} saying which must come first.`)
  for (const id of graph.nodes) inDegree.set(id, 0)
  step(at('inDegree.set(node, 0)'), 'zero', 'Start every count of links coming in at 0.')
  graph.links.forEach(([, b], link) => {
    inDegree.set(b, inDegree.get(b) + 1)
    step(at('inDegree.set(next, inDegree.get(next) + 1)'), 'count', `The link ${graph.links[link][0]}>${b} comes into ${b}: its count goes up to ${inDegree.get(b)}.`, { link, changed: b })
  })
  for (const [id, count] of inDegree) if (count === 0) queue.push(id)
  step(at('queue.push(node)', at('for (const [node, count] of inDegree)')), 'ready', queue.length ? `Nothing has to come before ${queue.join(', ')}: their counts are 0, so they are ready and join the queue.` : 'Every task has a link coming in: none is ready to start. That can only happen when there is a cycle.')
  while (front < queue.length) {
    const node = queue[front]
    front++
    order.push(node)
    step(at('order.push(node)'), 'take', `Take ${node} from the queue and put it next in the order: ${order.join(', ')}.`, { node })
    for (const { node: next, link } of lists.get(node)) {
      inDegree.set(next, inDegree.get(next) - 1)
      used.push(link)
      if (inDegree.get(next) === 0) {
        queue.push(next)
        step(at('queue.push(next)'), 'ready', `${node} is placed, so ${next} has one fewer task to wait for: its count is now 0. ${next} is ready: it joins the queue.`, { node, link, changed: next })
      } else {
        step(at('inDegree.set(next, inDegree.get(next) - 1)'), 'lower', `${node} is placed, so ${next} has one fewer task to wait for: its count goes down to ${inDegree.get(next)}.`, { node, link, changed: next })
      }
    }
  }
  if (order.length < graph.nodes.length) {
    const stuck = graph.nodes.filter((id) => !order.includes(id))
    printed.push('A cycle: no order works')
    step(at('return null'), 'cycle', `The queue is empty, but ${stuck.join(', ')} never became ready. There is a cycle among them, and no task on a cycle can go first. No order works.`, { cycle: stuck })
    return recorder.finish({ answer: ['cycle'], text: `No order works: ${stuck.join(', ')} never became ready, because of a cycle among them.` }, { counted: `${plural(order.length, 'task')} placed before the cycle stopped the rest.` })
  }
  printed.push(order.join(' '))
  step(at("console.log(order.join(' '))"), 'print', `Every task is in the order, and every link points forward: ${order.join(', ')}.`)
  return recorder.finish({ answer: [...order], text: `A working order: ${order.join(', ')}. Each task comes after every task it needs.` }, { counted: `${plural(graph.links.length, 'link')} counted once and crossed off once; ${plural(order.length, 'task')} placed.` })
}

function depthFirst(graph) {
  const code = `function topoOrder(graph) {
  const state = new Map()
  const order = []
  for (const node of graph.keys()) {
    if (!state.has(node) && !visit(graph, node, state, order)) {
      return null
    }
  }
  return order.reverse()
}

function visit(graph, node, state, order) {
  state.set(node, 'open')
  for (const next of graph.get(node)) {
    if (state.get(next) === 'open') {
      return false
    }
    if (!state.has(next) && !visit(graph, next, state, order)) {
      return false
    }
  }
  state.set(node, 'done')
  order.push(node)
  return true
}

${buildLine(graph)}
const order = topoOrder(graph)
if (order === null) {
  console.log('A cycle: no order works')
} else {
  console.log(order.join(' '))
}

${makeGraphCode({ directed: true, weighted: false })}`
  const at = lineFinder(code)
  const visitLine = at('function visit(')
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = neighbours(graph)
  const calls = createCallTracker()
  const state = new Map()
  const order = []
  const printed = []
  const step = (line, operation, note, { node = null, link = null, cycle = [], reversed = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      ...calls.snapshot(),
      graph: picture({
        active: node ? [node] : [],
        found: cycle,
        path: [...state].filter(([id, value]) => value === 'open' && id !== node).map(([id]) => id),
        done: [...order],
        linkStates: { active: link === null ? [] : [link] },
        pointers: node ? { node } : {},
      }),
      maps: [{ name: 'state', kind: 'map', entries: [...state].map(([id, value]) => ({ key: id, value, state: id === node ? 'changed' : 'idle' })) }],
      array: { name: 'order', items: reversed ?? [...order], changed: reversed ? reversed.map((unused, index) => index) : order.length && node === order.at(-1) ? [order.length - 1] : [] },
      printed: [...printed],
    })

  step(at('const order = topoOrder(graph)'), 'build', `Build the graph: ${plural(graph.nodes.length, 'task')}, and ${plural(graph.links.length, 'link')} saying which must come first.`)
  let cycle = null
  function visit(node) {
    const id = calls.call('visit', { node }, { label: `visit(${node})` })
    state.set(node, 'open')
    step(at("state.set(node, 'open')"), 'open', `Open ${node}: everything that must come after it is searched before ${node} is finished.`, { node })
    for (const { node: next, link } of lists.get(node)) {
      if (state.get(next) === 'open') {
        const path = [...state].filter(([, value]) => value === 'open').map(([key]) => key)
        cycle = path.slice(path.indexOf(next))
        calls.returning(id, false)
        step(at('return false', visitLine), 'cycle', `${node} leads to ${next}, which is still open: ${cycle.join(' → ')} → ${next} is a cycle. No order works.`, { node, link, cycle })
        calls.leave(id, false)
        return false
      }
      if (state.get(next) === 'done') {
        step(at('if (!state.has(next) && !visit(graph, next, state, order))'), 'done before', `${node} leads to ${next}, which is finished already: it is in the list.`, { node, link })
        continue
      }
      step(at('if (!state.has(next) && !visit(graph, next, state, order))'), 'go deeper', `${node} leads to ${next}, not searched yet: visit it first.`, { node, link })
      if (!visit(next)) {
        calls.returning(id, false)
        step(at('return false', at('if (!state.has(next) && !visit(graph, next, state, order))')), 'pass back', `A cycle was found further on, so ${node}'s call gives back false as well.`, { node, cycle })
        calls.leave(id, false)
        return false
      }
    }
    state.set(node, 'done')
    order.push(node)
    calls.returning(id, true)
    step(at('order.push(node)'), 'finish', `Everything after ${node} is finished, so ${node} is finished: add it to the end of the list. The list holds the tasks in the opposite of the order they can be done in.`, { node })
    calls.leave(id, true)
    return true
  }
  for (const node of graph.nodes) {
    if (state.has(node)) {
      step(at('if (!state.has(node) && !visit(graph, node, state, order))'), 'skip', `${node} is finished already: skip it.`)
      continue
    }
    step(at('if (!state.has(node) && !visit(graph, node, state, order))'), 'start', `${node} has not been searched yet: visit it.`)
    if (!visit(node)) {
      printed.push('A cycle: no order works')
      step(at("console.log('A cycle: no order works')"), 'print', 'topoOrder gives back null: print that no order works.', { cycle })
      return recorder.finish({ answer: ['cycle'], text: `No order works: there is a cycle, ${cycle.join(' → ')} → ${cycle[0]}, so each of those waits for another.` }, { counted: `${plural(calls.made, 'call')} of visit before the cycle was found.` })
    }
  }
  const reversed = [...order].reverse()
  step(at('return order.reverse()'), 'reverse', `Every task is finished. The list, ${order.join(', ')}, has the last tasks first: reverse it.`, { reversed })
  printed.push(reversed.join(' '))
  step(at("console.log(order.join(' '))"), 'print', `Print the order: ${reversed.join(', ')}. Every link points forward in it.`, { reversed })
  return recorder.finish({ answer: reversed, text: `A working order: ${reversed.join(', ')}. Each task comes after every task it needs.` }, { counted: `${plural(calls.made, 'call')} of visit, one for each task.` })
}

function trace({ graph, method }) {
  return method === 'kahn' ? kahn(graph) : depthFirst(graph)
}

const DRESSING = makeValue(true, [
  ['A', 'C'],
  ['B', 'C'],
  ['C', 'E'],
  ['D', 'E'],
  ['B', 'F'],
])

export default {
  id: 'topo-sort',
  title: 'Topological sort: an order where every link points forward',
  views: ['graph', 'map', 'queue', 'calls', 'array'],
  inputs: [GRAPH, METHOD],
  presets: [
    { label: 'Getting dressed', input: { graph: DRESSING, method: 'kahn' } },
    { label: 'Getting dressed, depth first', input: { graph: DRESSING, method: 'dfs' } },
    { label: 'A cycle', input: { graph: makeValue(true, [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']]), method: 'kahn' } },
    { label: 'A cycle, depth first', input: { graph: makeValue(true, [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B']]), method: 'dfs' } },
    { label: 'Tasks with no links', input: { graph: makeValue(true, [['A', 'B']], ['C', 'D']), method: 'kahn' } },
  ],
  random: () => ({ graph: randomGraph({ directed: true, maxNodes: 7, maxLinks: 9, acyclic: Math.random() < 0.7 }), method: Math.random() < 0.5 ? 'kahn' : 'dfs' }),
  complexity: {
    time: 'Every node is placed once and every link is looked at once or twice: the work grows in step with the nodes plus the links.',
    space: 'The counts, or the states, hold one entry for each node, and the queue or the calls waiting at most all of them: in step with the nodes.',
  },
  trace,
}
