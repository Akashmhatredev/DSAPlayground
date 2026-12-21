// The Floyd–Warshall algorithm, from its lesson: a table of the shortest
// distance from every node to every other. It starts with the links alone,
// then lets each node in turn be a stop on the way: going from i to j through
// k is better when dist[i][k] + dist[k][j] is less than dist[i][j]. A step
// here covers one row for one stop k, all of its columns, and names every
// place that got better.
import { lineFinder } from '../codeLines'
import { graphField, graphPicture, linksText, makeValue, nodesText, plural, randomGraph } from '../graphOps'
import { createRecorder } from '../trace'

const GRAPH = graphField({ directed: 'either', weighted: true, min: -9, max: 20, maxNodes: 4, maxLinks: 8 })

const shown = (distance) => (distance === Infinity ? 'Infinity' : String(distance))
const said = (distance) => (distance === Infinity ? '∞' : String(distance))

function trace({ graph }) {
  const code = `function allPairs(nodes, links) {
  const n = nodes.length
  const index = new Map()
  for (let i = 0; i < n; i++) {
    index.set(nodes[i], i)
  }
  const dist = []
  for (let i = 0; i < n; i++) {
    const row = []
    for (let j = 0; j < n; j++) {
      if (i === j) {
        row.push(0)
      } else {
        row.push(Infinity)
      }
    }
    dist.push(row)
  }
  for (const [a, b, weight] of links) {
    dist[index.get(a)][index.get(b)] = weight${graph.directed ? '' : '\n    dist[index.get(b)][index.get(a)] = weight'}
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j]
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (dist[i][i] < 0) {
      return null
    }
  }
  return dist
}

const nodes = ${nodesText(graph)}
const dist = allPairs(nodes, ${linksText(graph)})
if (dist === null) {
  console.log('A negative cycle: no shortest distances')
} else {
  for (let i = 0; i < nodes.length; i++) {
    console.log(nodes[i] + ': ' + dist[i].join(' '))
  }
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = graphPicture(graph)
  const names = graph.nodes
  const n = names.length
  const index = new Map(names.map((id, i) => [id, i]))
  const dist = names.map((unused, i) => names.map((other, j) => (i === j ? 0 : Infinity)))
  const printed = []
  const step = (line, operation, note, { k = null, i = null, changed = [], active = [], compared = [], links = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { ...(k === null ? {} : { k }), ...(i === null ? {} : { i }) },
      graph: picture({ active: k === null ? [] : [names[k]], found: i === null ? [] : [names[i]], linkStates: { active: links } }),
      grid: { name: 'dist', rows: dist, rowNames: names, columnNames: names, changed, active, compared, pointers: { ...(k === null ? {} : { k: { column: k } }), ...(i === null ? {} : { i: { row: i } }) } },
      printed: [...printed],
    })

  step(at('dist.push(row)'), 'start', `A table for ${plural(n, 'node')}: 0 from each node to itself, Infinity everywhere else, before any link is used.`)
  graph.links.forEach(([a, b, weight], link) => {
    const [r, c] = [index.get(a), index.get(b)]
    dist[r][c] = weight
    if (!graph.directed) dist[c][r] = weight
    step(at(graph.directed ? 'dist[index.get(a)][index.get(b)] = weight' : 'dist[index.get(b)][index.get(a)] = weight'), 'link', graph.directed ? `The link ${a}>${b} costs ${weight}: put ${weight} in row ${a}, column ${b}.` : `The link ${a}-${b} costs ${weight} either way: put ${weight} in row ${a}, column ${b}, and in row ${b}, column ${a}.`, { changed: graph.directed ? [[r, c]] : [[r, c], [c, r]], links: [link] })
  })
  let tries = 0
  let improved = 0
  for (let k = 0; k < n; k++) {
    step(at('for (let k = 0; k < n; k++)'), 'new stop', `Now let ${names[k]} be a stop on the way. For every row i and column j: is going from i to ${names[k]}, then from ${names[k]} to j, shorter than what the table says?`, { k, compared: names.map((unused, j) => [k, j]) })
    for (let i = 0; i < n; i++) {
      const changes = []
      // On a negative cycle, dist[i][k] itself can drop while this row is worked: keep its value at the start.
      const viaStart = dist[i][k]
      for (let j = 0; j < n; j++) {
        tries += 1
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          changes.push([j, dist[i][j], dist[i][k] + dist[k][j]])
          dist[i][j] = dist[i][k] + dist[k][j]
        }
      }
      improved += changes.length
      const row = names.map((unused, j) => [i, j])
      if (dist[i][k] === Infinity && changes.length === 0) {
        step(at('if (dist[i][k] + dist[k][j] < dist[i][j])'), 'no way', `Row ${names[i]}: no way from ${names[i]} to ${names[k]} is known yet, so going through ${names[k]} cannot help any place in the row.`, { k, i, active: row, compared: [[i, k]] })
      } else if (changes.length === 0) {
        step(at('if (dist[i][k] + dist[k][j] < dist[i][j])'), 'no better', `Row ${names[i]}: ${names[i]} to ${names[k]} is ${said(dist[i][k])}. Adding ${names[k]}'s row to it beats nothing in row ${names[i]}.`, { k, i, active: row, compared: [[i, k], ...names.map((unused, j) => [k, j])] })
      } else {
        const dropped = dist[i][k] !== viaStart ? ` ${names[i]} to ${names[k]} itself dropped to ${said(dist[i][k])} on the way: only a negative cycle can do that.` : ''
        step(
          at('dist[i][j] = dist[i][k] + dist[k][j]'),
          'shorter',
          `Row ${names[i]}: ${names[i]} to ${names[k]} is ${said(viaStart)}. Through ${names[k]} is shorter to ${changes.map(([j, before, after]) => `${names[j]} (${said(before)} becomes ${after})`).join(', ')}.${dropped}`,
          { k, i, active: row, changed: changes.map(([j]) => [i, j]), compared: [[i, k]] },
        )
      }
    }
  }
  const loop = names.findIndex((unused, i) => dist[i][i] < 0)
  if (loop !== -1) {
    printed.push('A negative cycle: no shortest distances')
    step(at('return null'), 'cycle', `${names[loop]} to itself is now ${dist[loop][loop]}, less than 0: a way round from ${names[loop]} back to itself costs less than nothing. That is a negative cycle, so no shortest distances exist.`, { active: [[loop, loop]] })
    return recorder.finish({ answer: ['negative cycle'], text: `There are no shortest distances: a negative cycle passes through ${names[loop]}.` }, { counted: `${plural(tries, 'place')} tried through a stop; ${improved} got better.` })
  }
  for (let i = 0; i < n; i++) printed.push(`${names[i]}: ${dist[i].map(shown).join(' ')}`)
  step(at("console.log(nodes[i] + ': ' + dist[i].join(' '))"), 'print', `Every node has been a stop. The table holds the shortest distance from every node to every other: print it, row by row.`)
  return recorder.finish(
    { answer: names.map((id, i) => `${id}: ${dist[i].map(said).join(' ')}`), text: `The shortest distances, row by row: ${names.map((id, i) => `${id}: ${dist[i].map(said).join(' ')}`).join('; ')}.` },
    { counted: `${n} × ${n} × ${n} = ${plural(tries, 'place')} tried through a stop; ${improved} got better.` },
  )
}

export default {
  id: 'floyd-warshall',
  title: 'Floyd–Warshall: every pair, one stop at a time',
  views: ['grid', 'graph', 'variables'],
  inputs: [GRAPH],
  presets: [
    { label: 'The example', input: { graph: makeValue(true, [['A', 'B', 3], ['B', 'C', 1], ['A', 'C', 7], ['C', 'D', 2], ['D', 'A', 2]]) } },
    { label: 'Roads both ways', input: { graph: makeValue(false, [['A', 'B', 4], ['B', 'C', 1], ['C', 'D', 5], ['A', 'D', 2]]) } },
    { label: 'A negative weight, no cycle', input: { graph: makeValue(true, [['A', 'B', 5], ['A', 'C', 2], ['C', 'B', -2], ['B', 'D', 1]]) } },
    { label: 'A negative cycle', input: { graph: makeValue(true, [['A', 'B', 1], ['B', 'C', -3], ['C', 'A', 1]]) } },
  ],
  random: () => ({ graph: randomGraph({ directed: Math.random() < 0.6, weighted: true, min: Math.random() < 0.3 ? -9 : 1, max: 20, maxNodes: 4, maxLinks: 8 }) }),
  complexity: {
    time: 'Every node is a stop once, and each time every one of the n × n places is tried: n × n × n tries, O(n³), however many links there are.',
    space: 'The table has n × n places: memory grows with the square of the number of nodes.',
  },
  trace,
}
