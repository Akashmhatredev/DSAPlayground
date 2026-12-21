// Building a graph from its links, from the first two graph lessons: either a
// list of neighbours for each node (kept in a Map), or a table with a row and
// a column for each node and a 1 where a link joins them. The first lesson
// opens it before the names of the two ways are taught, so its words describe
// them instead of naming them.
import { lineFinder } from '../codeLines'
import { buildLine, graphField, graphPicture, linkName, linksText, listsPicture, makeGraphCode, makeValue, nodesText, plural, randomGraph } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: 'either', maxNodes: 6, maxLinks: 9 })
const WAY = {
  name: 'way',
  label: 'Keep it as',
  kind: 'choice',
  options: [
    { value: 'lists', label: 'A list of neighbours for each node' },
    { value: 'table', label: 'A table of 0s and 1s, a row and a column for each node' },
  ],
  hint: 'The same graph, written down two ways.',
}

function listsTrace(graph) {
  const code = `${makeGraphCode({ directed: graph.directed, weighted: false })}
${buildLine(graph)}
for (const [node, list] of graph) {
  console.log(node + ': [' + list.join(', ') + ']')
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const lists = new Map()
  const printed = []
  const done = []
  const step = (line, operation, note, extra = {}, states = {}) =>
    recorder.step({ line, operation, note, graph: picture({ done: [...done], ...extra }), maps: [listsPicture(lists, 'graph', states)], printed: [...printed] })

  step(at('const graph = makeGraph('), 'call', `Build the graph from ${plural(graph.nodes.length, 'node')} and ${plural(graph.links.length, 'link')}. Nothing is kept yet.`)
  for (const node of graph.nodes) lists.set(node, [])
  step(at('graph.set(node, [])'), 'empty lists', `Give each node an empty list: ${graph.nodes.join(', ')}. A node's list will hold the nodes its links lead to.`, {}, Object.fromEntries(graph.nodes.map((node) => [node, 'changed'])))
  graph.links.forEach(([a, b], index) => {
    lists.get(a).push({ node: b, weight: null })
    if (!graph.directed) lists.get(b).push({ node: a, weight: null })
    const note = graph.directed ? `The link ${linkName(graph, index)} goes one way, so only ${a}'s list gets ${b}.` : `The link ${linkName(graph, index)} goes both ways: ${a}'s list gets ${b}, and ${b}'s list gets ${a}.`
    step(at(graph.directed ? 'graph.get(a).push(b)' : 'graph.get(b).push(a)'), 'add link', note, { linkStates: { active: [index], done: graph.links.slice(0, index).map((unused, earlier) => earlier) }, active: [a, b] }, graph.directed ? { [a]: 'changed' } : { [a]: 'changed', [b]: 'changed' })
  })
  const linksDone = graph.links.map((unused, index) => index)
  for (const node of graph.nodes) {
    const list = lists.get(node).map(({ node: next }) => next)
    printed.push(`${node}: [${list.join(', ')}]`)
    done.push(node)
    step(at("console.log(node + ': ['"), 'print', list.length ? `${node}'s neighbours: ${list.join(', ')}. To find them, read one list: no other link is looked at.` : `${node} has no neighbours: its list is empty.`, { linkStates: { done: linksDone }, active: [node] }, { [node]: 'active' })
  }
  const kept = graph.nodes.reduce((total, node) => total + lists.get(node).length, 0)
  return recorder.finish(
    { answer: [...printed], text: `Each node's neighbours, one list a node: ${printed.join('; ')}.` },
    { counted: `${plural(kept, 'entry', 'entries')} in the lists, for ${plural(graph.links.length, 'link')}.` },
  )
}

function tableTrace(graph) {
  const code = `function makeTable(nodes, links) {
  const position = new Map()
  for (let i = 0; i < nodes.length; i++) {
    position.set(nodes[i], i)
  }
  const table = []
  for (let i = 0; i < nodes.length; i++) {
    const row = []
    for (let j = 0; j < nodes.length; j++) {
      row.push(0)
    }
    table.push(row)
  }
  for (const [a, b] of links) {
    table[position.get(a)][position.get(b)] = 1${graph.directed ? '' : '\n    table[position.get(b)][position.get(a)] = 1'}
  }
  return table
}

const nodes = ${nodesText(graph)}
const table = makeTable(nodes, ${linksText(graph)})
for (let i = 0; i < nodes.length; i++) {
  console.log(nodes[i] + ': ' + table[i].join(' '))
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const n = graph.nodes.length
  const position = new Map(graph.nodes.map((node, i) => [node, i]))
  const table = graph.nodes.map(() => graph.nodes.map(() => 0))
  const printed = []
  const done = []
  const step = (line, operation, note, extra = {}, cells = {}) =>
    recorder.step({ line, operation, note, graph: picture({ done: [...done], ...extra }), grid: { name: 'table', rows: table, rowNames: graph.nodes, columnNames: graph.nodes, ...cells }, printed: [...printed] })

  step(at('const table = makeTable('), 'call', `Build a table for ${plural(n, 'node')}: a row and a column for each, in the order ${graph.nodes.join(', ')}.`)
  step(at('row.push(0)'), 'zeros', `Fill all ${n} × ${n} = ${n * n} places with 0: no links yet. Row A, column B will say whether a link goes from A to B.`)
  graph.links.forEach(([a, b], index) => {
    const [r, c] = [position.get(a), position.get(b)]
    table[r][c] = 1
    if (!graph.directed) table[c][r] = 1
    const changed = graph.directed ? [[r, c]] : [[r, c], [c, r]]
    step(at(graph.directed ? 'table[position.get(a)][position.get(b)] = 1' : 'table[position.get(b)][position.get(a)] = 1'), 'add link', graph.directed ? `${linkName(graph, index)}: put 1 in row ${a}, column ${b}. The link goes one way, so row ${b}, column ${a} stays as it is.` : `${linkName(graph, index)}: put 1 in row ${a}, column ${b}, and in row ${b}, column ${a}, because the link goes both ways.`, { linkStates: { active: [index], done: graph.links.slice(0, index).map((unused, earlier) => earlier) }, active: [a, b] }, { changed })
  })
  const linksDone = graph.links.map((unused, index) => index)
  for (const [i, node] of graph.nodes.entries()) {
    printed.push(`${node}: ${table[i].join(' ')}`)
    done.push(node)
    const ones = graph.nodes.filter((other, j) => table[i][j] === 1)
    step(at("console.log(nodes[i] + ': '"), 'print', ones.length ? `Row ${node}: a 1 under ${ones.join(', ')}. Every place in the row is read, ${n} of them, however few links ${node} has.` : `Row ${node}: all 0s. ${node} has no links out, but all ${n} places were still read.`, { linkStates: { done: linksDone }, active: [node] }, { active: graph.nodes.map((unused, j) => [i, j]) })
  }
  return recorder.finish(
    { answer: [...printed], text: `The table, one row a node: ${printed.join('; ')}.` },
    { counted: `${plural(n * n, 'place')} in the table, for ${plural(graph.links.length, 'link')}.` },
  )
}

function trace({ graph, way }) {
  return way === 'lists' ? listsTrace(graph) : tableTrace(graph)
}

export default {
  id: 'graph-build',
  title: 'Writing a graph down: lists of neighbours, or a table',
  views: ['graph', 'map', 'grid'],
  inputs: [GRAPH, WAY],
  presets: [
    { label: 'Friends', input: { graph: makeValue(false, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']]), way: 'lists' } },
    { label: 'One-way roads', input: { graph: makeValue(true, [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']]), way: 'table' } },
    { label: 'A node on its own', input: { graph: makeValue(false, [['A', 'B'], ['B', 'C']], ['D']), way: 'lists' } },
    { label: 'Everyone linked', input: { graph: makeValue(false, [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['B', 'D'], ['C', 'D']]), way: 'table' } },
  ],
  random: () => ({ graph: randomGraph({ directed: Math.random() < 0.3, maxNodes: 6, maxLinks: 9 }), way: Math.random() < 0.5 ? 'lists' : 'table' }),
  complexity: {
    time: 'Building either takes one step per link, after the table has filled its n × n places. Finding one node’s neighbours reads its list, as long as its links, or its whole row of n places.',
    space: 'The lists hold each link once (twice when it goes both ways). The table always has n × n places, however few links there are.',
  },
  trace,
}

