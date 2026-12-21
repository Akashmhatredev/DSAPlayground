// Counting islands, from the lesson on grids as graphs: go through the grid
// place by place; land (1) not seen before is a new island, and a breadth-
// first search from it turns the whole island to water (0), so that none of
// it is counted again.
import { lineFinder } from '../codeLines'
import { plural } from '../graphOps'
import { createRecorder } from '../trace'

const GRID = { name: 'grid', label: 'The map', kind: 'number-grid', min: 0, max: 1, maxRows: 4, maxColumns: 5, hint: 'Up to 4 rows of up to 5 places, 1 for land and 0 for water, with a slash between the rows: 1 1 0 / 0 0 1.' }

const gridText = (grid) => `[${grid.map((row) => `[${row.join(', ')}]`).join(', ')}]`

function trace({ grid: given }) {
  const code = `function countIslands(grid) {
  let islands = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        islands++
        sink(grid, r, c)
      }
    }
  }
  return islands
}

function sink(grid, row, column) {
  grid[row][column] = 0
  const queue = [[row, column]]
  let front = 0
  while (front < queue.length) {
    const [r, c] = queue[front]
    front++
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length && grid[nr][nc] === 1) {
        grid[nr][nc] = 0
        queue.push([nr, nc])
      }
    }
  }
}

const grid = ${gridText(given)}
console.log(countIslands(grid))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const grid = given.map((line) => [...line])
  let islands = 0
  let queue = []
  let front = 0
  const sunk = []
  const sizes = []
  const printed = []
  const step = (line, operation, note, { here = null, changed = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { islands },
      grid: { name: 'grid', rows: grid, done: sunk.filter(([r, c]) => !changed.some(([cr, cc]) => cr === r && cc === c)), changed, active: here ? [here] : [], pointers: here ? { r: { row: here[0] }, c: { column: here[1] } } : {} },
      queue: { name: 'queue', items: queue.slice(front), changed: changed.length && queue.length > front ? [queue.length - 1 - front] : [] },
      printed: [...printed],
    })

  step(at('console.log(countIslands(grid))'), 'start', `A map of ${plural(grid.length, 'row')} and ${plural(grid[0].length, 'column')}: 1 is land, 0 is water. Land joined above, below, left or right is one island.`)
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] !== 1) {
        const before = sunk.some(([sr, sc]) => sr === r && sc === c)
        step(at('if (grid[r][c] === 1)'), 'water', before ? `Row ${r}, column ${c} is 0: it was land, sunk with an island already counted.` : `Row ${r}, column ${c} is water. Move on.`, { here: [r, c] })
        continue
      }
      islands++
      grid[r][c] = 0
      sunk.push([r, c])
      queue = [[r, c]]
      front = 0
      let size = 1
      step(at('sink(grid, r, c)'), 'new island', `Row ${r}, column ${c} is land no island has reached: island ${islands}. Sink it, and search from it for the rest of the island.`, { here: [r, c], changed: [[r, c]] })
      while (front < queue.length) {
        const [qr, qc] = queue[front]
        front++
        const land = []
        for (const [nr, nc] of [
          [qr - 1, qc],
          [qr + 1, qc],
          [qr, qc - 1],
          [qr, qc + 1],
        ]) {
          if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length && grid[nr][nc] === 1) {
            grid[nr][nc] = 0
            sunk.push([nr, nc])
            queue.push([nr, nc])
            land.push([nr, nc])
            size++
          }
        }
        step(
          at(land.length ? 'queue.push([nr, nc])' : 'for (const [nr, nc] of'),
          'search',
          land.length
            ? `From row ${qr}, column ${qc}, the land around it is ${land.map(([lr, lc]) => `(${lr}, ${lc})`).join(', ')}: sink ${land.length === 1 ? 'it' : 'them'} and add ${land.length === 1 ? 'it' : 'them'} to the queue.`
            : `From row ${qr}, column ${qc}, no land is left around it: water, the edge of the map, or land sunk already.`,
          { here: [qr, qc], changed: land },
        )
      }
      sizes.push(size)
      step(at('while (front < queue.length)'), 'island done', `The queue is empty: island ${islands} is ${plural(size, 'place')} of land, all sunk now. Go on through the map.`)
    }
  }
  printed.push(String(islands))
  step(at('console.log(countIslands(grid))'), 'print', `Every place has been looked at: ${plural(islands, 'island')}. Print ${islands}.`)
  return recorder.finish(
    { answer: [islands, ...sizes], text: islands === 0 ? 'The map has 0 islands: it is all water.' : `The map has ${islands} ${islands === 1 ? 'island' : 'islands'}, of ${listSizes(sizes)}.` },
    { counted: `${plural(grid.length * grid[0].length, 'place')} looked at in the scan, and each piece of land sunk once.` },
  )
}

const listSizes = (sizes) => (sizes.length === 1 ? plural(sizes[0], 'place') : `${sizes.slice(0, -1).join(', ')} and ${sizes.at(-1)} places`)

export default {
  id: 'islands',
  title: 'Counting islands: one search for each piece of land',
  views: ['grid', 'queue', 'variables'],
  inputs: [GRID],
  presets: [
    {
      label: 'The example',
      input: {
        grid: [
          [1, 1, 0, 0, 1],
          [1, 0, 0, 1, 1],
          [0, 0, 1, 0, 0],
          [1, 0, 1, 1, 0],
        ],
      },
    },
    {
      label: 'All water',
      input: {
        grid: [
          [0, 0, 0],
          [0, 0, 0],
        ],
      },
    },
    {
      label: 'Touching corners only',
      input: {
        grid: [
          [1, 0, 1],
          [0, 1, 0],
          [1, 0, 1],
        ],
      },
    },
    {
      label: 'One big island',
      input: {
        grid: [
          [1, 1, 1, 1],
          [1, 0, 0, 1],
          [1, 1, 1, 1],
        ],
      },
    },
  ],
  random: () => {
    const rows = 1 + Math.floor(Math.random() * 4)
    const columns = 1 + Math.floor(Math.random() * 5)
    const land = 0.3 + Math.random() * 0.4
    return { grid: Array.from({ length: rows }, () => Array.from({ length: columns }, () => (Math.random() < land ? 1 : 0))) }
  },
  complexity: {
    time: 'Every place is looked at once in the scan, and each piece of land is sunk once and checks its four neighbours: the work grows in step with the size of the map.',
    space: 'The queue can hold a whole island at once: memory grows in step with the size of the biggest island at worst.',
  },
  trace,
}
