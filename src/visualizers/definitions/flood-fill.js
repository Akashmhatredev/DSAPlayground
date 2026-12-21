// Flood fill, from the lesson on grids as graphs: each place of a grid is a
// node, joined to the places above, below, left and right. Filling one place
// with a new colour calls the same function on its four neighbours; a call
// that lands off the grid, or on a different colour, returns at once. Every
// call is shown, the ones that stop at once included.
import { lineFinder } from '../codeLines'
import { plural } from '../graphOps'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const GRID = { name: 'grid', label: 'The grid', kind: 'number-grid', min: 0, max: 3, maxRows: 4, maxColumns: 4, hint: 'Up to 4 rows of up to 4 colours, each a number from 0 to 3, with a slash between the rows: 1 1 0 / 1 0 0.' }
const ROW = { name: 'row', label: 'Start row', kind: 'number', min: 0, max: 3, hint: 'A row number from 0 to 3. Rows are counted from 0 at the top.' }
const COLUMN = { name: 'column', label: 'Start column', kind: 'number', min: 0, max: 3, hint: 'A column number from 0 to 3. Columns are counted from 0 at the left.' }
const COLOUR = { name: 'colour', label: 'New colour', kind: 'number', min: 0, max: 3, hint: 'The colour to fill with, a number from 0 to 3.' }

const gridText = (grid) => `[${grid.map((row) => `[${row.join(', ')}]`).join(', ')}]`
const MOVES = [
  [-1, 0, 'above'],
  [1, 0, 'below'],
  [0, -1, 'to the left of'],
  [0, 1, 'to the right of'],
]

function trace({ grid: given, row, column, colour }) {
  const code = `function fill(grid, row, column, from, to) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return
  }
  if (grid[row][column] !== from) {
    return
  }
  grid[row][column] = to
  fill(grid, row - 1, column, from, to)
  fill(grid, row + 1, column, from, to)
  fill(grid, row, column - 1, from, to)
  fill(grid, row, column + 1, from, to)
}

const grid = ${gridText(given)}
const row = ${row}
const column = ${column}
const colour = ${colour}
if (row >= grid.length || column >= grid[0].length) {
  console.log('That place is off the grid')
} else if (grid[row][column] === colour) {
  console.log('It is that colour already')
} else {
  fill(grid, row, column, grid[row][column], colour)
  for (const line of grid) {
    console.log(line.join(' '))
  }
}`
  const at = lineFinder(code)
  const fillLine = at('function fill(')
  const recorder = createRecorder({ code })
  const grid = given.map((line) => [...line])
  const calls = createCallTracker({ maxCalls: 70 })
  const filled = []
  const printed = []
  const step = (line, operation, note, { here = null, changed = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      ...calls.snapshot(),
      grid: { name: 'grid', rows: grid, done: filled.filter(([r, c]) => !changed.some(([cr, cc]) => cr === r && cc === c)), changed, active: here && here[0] >= 0 && here[0] < grid.length && here[1] >= 0 && here[1] < grid[0].length ? [here] : [], pointers: here ? { row: { row: here[0] }, column: { column: here[1] } } : {} },
      printed: [...printed],
    })

  step(at('const grid = '), 'start', `A grid of ${plural(grid.length, 'row')} and ${plural(grid[0].length, 'column')}. Fill from row ${row}, column ${column} with colour ${colour}.`)
  if (row >= grid.length || column >= grid[0].length) {
    printed.push('That place is off the grid')
    step(at("console.log('That place is off the grid')"), 'off the grid', `Row ${row}, column ${column} is not in this grid, so there is nothing to fill.`)
    return recorder.finish({ answer: ['off the grid'], text: `Nothing was filled: row ${row}, column ${column} is off the grid.` }, { counted: 'No call of fill was made.' })
  }
  const from = grid[row][column]
  if (from === colour) {
    printed.push('It is that colour already')
    step(at("console.log('It is that colour already')"), 'same colour', `The place is colour ${colour} already. Without this check, fill would colour it ${colour}, find it still matches, and never stop.`, { here: [row, column] })
    return recorder.finish({ answer: ['already that colour'], text: `Nothing changed: the place is already that colour, ${colour}.` }, { counted: 'No call of fill was made.' })
  }

  function fill(r, c, why) {
    const id = calls.call('fill', { row: r, column: c }, { label: `fill(${r}, ${c})` })
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) {
      calls.returning(id, undefined)
      step(at('return', fillLine), 'off the grid', `${why}: row ${r}, column ${c} is off the grid. Return at once.`)
      calls.leave(id, undefined)
      return
    }
    if (grid[r][c] !== from) {
      calls.returning(id, undefined)
      step(at('return', at('if (grid[row][column] !== from)')), 'stop', `${why}: row ${r}, column ${c} holds ${grid[r][c]}, not ${from}. Return at once.`, { here: [r, c] })
      calls.leave(id, undefined)
      return
    }
    grid[r][c] = colour
    filled.push([r, c])
    step(at('grid[row][column] = to'), 'fill', `${why}: row ${r}, column ${c} holds ${from}. Colour it ${colour}, then try the four places around it.`, { here: [r, c], changed: [[r, c]] })
    for (const [dr, dc, side] of MOVES) fill(r + dr, c + dc, `The place ${side} (${r}, ${c})`)
    calls.returning(id, undefined)
    calls.leave(id, undefined)
  }
  fill(row, column, 'The start')
  for (const line of grid) printed.push(line.join(' '))
  step(at("console.log(line.join(' '))"), 'print', `Every place joined to the start through colour ${from} is now ${colour}: ${plural(filled.length, 'place')}. Print the grid.`)
  return recorder.finish(
    { answer: grid.map((line) => line.join(' ')), text: `The filled grid, row by row: ${grid.map((line) => line.join(' ')).join(' / ')}.` },
    { counted: `${plural(filled.length, 'place')} filled, with ${plural(calls.made, 'call')} of fill in all.` },
  )
}

export default {
  id: 'flood-fill',
  title: 'Flood fill: a grid is a graph too',
  views: ['grid', 'calls'],
  inputs: [GRID, ROW, COLUMN, COLOUR],
  presets: [
    {
      label: 'The example',
      input: {
        grid: [
          [1, 1, 0],
          [1, 0, 0],
          [1, 1, 2],
        ],
        row: 0,
        column: 0,
        colour: 3,
      },
    },
    {
      label: 'A wall in the way',
      input: {
        grid: [
          [0, 0, 1, 0],
          [0, 0, 1, 0],
          [1, 1, 1, 0],
        ],
        row: 0,
        column: 0,
        colour: 2,
      },
    },
    {
      label: 'Already that colour',
      input: {
        grid: [
          [2, 2],
          [2, 0],
        ],
        row: 0,
        column: 1,
        colour: 2,
      },
    },
    {
      label: 'Off the grid',
      input: {
        grid: [
          [1, 1],
          [1, 1],
        ],
        row: 3,
        column: 0,
        colour: 2,
      },
    },
  ],
  random: () => {
    const rows = 1 + Math.floor(Math.random() * 4)
    const columns = 1 + Math.floor(Math.random() * 4)
    const colours = 2 + Math.floor(Math.random() * 2)
    const grid = Array.from({ length: rows }, () => Array.from({ length: columns }, () => Math.floor(Math.random() * colours)))
    const pick = (size) => (Math.random() < 0.9 ? Math.floor(Math.random() * size) : Math.floor(Math.random() * 4))
    return { grid, row: pick(rows), column: pick(columns), colour: Math.floor(Math.random() * 4) }
  },
  complexity: {
    time: 'Each place is coloured once, and each coloured place makes four calls: the work grows in step with the number of places filled.',
    space: 'The calls waiting can be as many as the places filled, in a long winding shape: memory grows in step with them at worst.',
  },
  trace,
}
