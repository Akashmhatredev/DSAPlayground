// Visiting every place of a two-dimensional array, row by row or column by
// column, adding up each row or each column.
import { formatField, randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const GRID = {
  name: 'grid',
  label: 'The grid',
  kind: 'number-grid',
  min: 0,
  max: 99,
  maxRows: 4,
  maxColumns: 5,
  hint: 'Up to 4 rows of up to 5 whole numbers from 0 to 99, with a slash between the rows: 1 2 3 / 4 5 6.',
}

const JOBS = [
  { value: 'rows', label: 'Add up each row' },
  { value: 'columns', label: 'Add up each column' },
]
const JOB = { name: 'job', label: 'The job', kind: 'choice', options: JOBS, hint: 'The outer loop picks a row or a column; the inner loop goes along it.' }

const literal = (grid) => `const grid = [\n${grid.map((row) => `  [${formatField({ kind: 'number-list' }, row)}],`).join('\n')}\n]`

const PROGRAMS = {
  rows: (grid) => `${literal(grid)}

for (let row = 0; row < grid.length; row++) {
  let total = 0
  for (let column = 0; column < grid[row].length; column++) {
    total = total + grid[row][column]
  }
  console.log(total)
}
`,
  columns: (grid) => `${literal(grid)}

for (let column = 0; column < grid[0].length; column++) {
  let total = 0
  for (let row = 0; row < grid.length; row++) {
    total = total + grid[row][column]
  }
  console.log(total)
}
`,
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function trace({ grid, job }) {
  const recorder = createRecorder({ code: PROGRAMS[job](grid) })
  const rows = grid.length
  const columns = grid[0].length
  // The first line after the grid's closing bracket, and the loop below it.
  const outer = rows + 4
  const name = 'grid'
  const byRows = job === 'rows'
  const lines = byRows ? rows : columns
  const along = byRows ? columns : rows
  const printed = []
  const done = []

  recorder.step({
    line: 1,
    operation: 'declare',
    note: `A grid of ${plural(rows, 'row')} with ${plural(columns, 'number')} in each: an array whose items are arrays.`,
    variables: {},
    grid: { name, rows: grid },
  })

  for (let outerIndex = 0; outerIndex < lines; outerIndex++) {
    let total = 0
    const label = byRows ? 'row' : 'column'
    recorder.step({
      line: outer + 1,
      operation: byRows ? 'next row' : 'next column',
      note: `Start ${label} ${outerIndex}. Its total starts at 0.`,
      variables: { [label]: outerIndex, total },
      grid: { name, rows: grid, done: [...done], pointers: { [label]: byRows ? { row: outerIndex } : { column: outerIndex } } },
      printed: [...printed],
    })
    for (let innerIndex = 0; innerIndex < along; innerIndex++) {
      const r = byRows ? outerIndex : innerIndex
      const c = byRows ? innerIndex : outerIndex
      const was = total
      total = total + grid[r][c]
      recorder.step({
        line: outer + 3,
        operation: 'visit',
        note: `grid[${r}][${c}] is ${grid[r][c]}: row ${r}, column ${c}. ${was} + ${grid[r][c]} is ${total}.`,
        variables: { row: r, column: c, total },
        active: [byRows ? 'column' : 'row'],
        grid: { name, rows: grid, active: [[r, c]], done: [...done], pointers: { [label]: byRows ? { row: outerIndex } : { column: outerIndex } } },
        printed: [...printed],
      })
      done.push([r, c])
    }
    printed.push(String(total))
    recorder.step({
      line: outer + 5,
      operation: 'print',
      note: `${byRows ? 'Row' : 'Column'} ${outerIndex} adds up to ${total}. Print it.`,
      variables: { [label]: outerIndex, total },
      active: ['total'],
      grid: { name, rows: grid, done: [...done] },
      printed: [...printed],
    })
  }

  const totals = printed.map(Number)
  const words = totals.length === 1 ? String(totals[0]) : `${totals.slice(0, -1).join(', ')} and ${totals.at(-1)}`
  return recorder.finish({
    answer: totals,
    text: `${totals.length === 1 ? `The ${byRows ? 'row' : 'column'} total is` : `The ${byRows ? 'row' : 'column'} totals are`} ${words}.`,
  })
}

export default {
  id: 'grid-walk',
  title: 'Walking through a grid',
  views: ['grid', 'variables'],
  inputs: [GRID, JOB],
  presets: [
    { label: 'The example', input: { grid: [[1, 2, 3], [4, 5, 6]], job: 'rows' } },
    { label: 'The same, by column', input: { grid: [[1, 2, 3], [4, 5, 6]], job: 'columns' } },
    { label: 'A square', input: { grid: [[2, 0, 1], [3, 5, 4], [7, 6, 8]], job: 'rows' } },
    { label: 'One row', input: { grid: [[4, 9, 2, 7]], job: 'columns' } },
    { label: 'Four by five', input: { grid: [[1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3], [4, 4, 4, 4, 4]], job: 'rows' } },
  ],
  random: () => {
    const rows = randomInteger(1, 4)
    const columns = randomInteger(1, 5)
    return { grid: Array.from({ length: rows }, () => Array.from({ length: columns }, () => randomInteger(0, 9))), job: JOBS[randomInteger(0, 1)].value }
  },
  complexity: {
    time: 'One visit for every place: rows × columns visits, whichever way round the loops go.',
    space: 'Three variables: the row, the column and the total.',
  },
  trace,
}
