// Two ways of walking a grid, from the lesson on matrix patterns. Spiral
// order reads the outside ring clockwise, then the ring inside it, with four
// edges (top, bottom, left, right) that move in as each side is read.
// Turning a quarter clockwise builds a new grid whose rows are the old
// columns, each read from the bottom up.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { listInWords, plural } from '../patternsOps'
import { createRecorder } from '../trace'

const GRID = {
  name: 'grid',
  label: 'The grid',
  kind: 'number-grid',
  min: 0,
  max: 99,
  maxRows: 4,
  maxColumns: 4,
  hint: 'Up to 4 rows of up to 4 whole numbers from 0 to 99, with a slash between the rows: 1 2 3 / 4 5 6.',
}
const WAY = {
  name: 'way',
  label: 'The walk',
  kind: 'choice',
  options: [
    { value: 'spiral', label: 'Spiral order' },
    { value: 'turn', label: 'Turn a quarter clockwise' },
  ],
  hint: 'Spiral order reads the grid ring by ring; a quarter turn builds a new grid.',
}

const gridText = (grid) => `[${grid.map((row) => `[${row.join(', ')}]`).join(', ')}]`

const SPIRAL = `function spiral(grid) {
  const out = []
  let top = 0
  let bottom = grid.length - 1
  let left = 0
  let right = grid[0].length - 1
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) {
      out.push(grid[top][c])
    }
    top++
    for (let r = top; r <= bottom; r++) {
      out.push(grid[r][right])
    }
    right--
    if (top <= bottom) {
      for (let c = right; c >= left; c--) {
        out.push(grid[bottom][c])
      }
      bottom--
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) {
        out.push(grid[r][left])
      }
      left++
    }
  }
  return out
}`

const TURN = `function turn(grid) {
  const turned = []
  for (let c = 0; c < grid[0].length; c++) {
    const row = []
    for (let r = grid.length - 1; r >= 0; r--) {
      row.push(grid[r][c])
    }
    turned.push(row)
  }
  return turned
}`

function traceSpiral(grid) {
  const code = `${SPIRAL}

const grid = ${gridText(grid)}
console.log(spiral(grid).join(' '))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const rows = grid.length
  const columns = grid[0].length
  const total = rows * columns
  const out = []
  const read = []
  const printed = []
  let top = 0
  let bottom = rows - 1
  let left = 0
  let right = columns - 1
  const step = (line, operation, note, here = null) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { top, bottom, left, right },
      grid: { name: 'grid', rows: grid, active: here ? [here] : [], done: read.filter(([r, c]) => !here || r !== here[0] || c !== here[1]), pointers: { top: { row: top }, bottom: { row: bottom }, left: { column: left }, right: { column: right } } },
      dp: { name: 'out', rows: [Array.from({ length: total }, (unused, k) => (k < out.length ? out[k] : null))], active: here ? [0, out.length - 1] : null, done: out.map((unused, k) => [0, k]) },
      printed: [...printed],
    })
  const take = (r, c, line, side) => {
    out.push(grid[r][c])
    read.push([r, c])
    step(line, 'read', `${side}: row ${r}, column ${c} holds ${grid[r][c]}. It goes into out, place ${out.length - 1}.`, [r, c])
  }

  step(at('const grid = '), 'start', `A grid of ${plural(rows, 'row')} and ${plural(columns, 'column')}. Four edges mark the part not read yet: top ${top}, bottom ${bottom}, left ${left}, right ${right}.`)
  let ring = 0
  // The code's loops, one read at a time. An edge that moves with nothing left to read after it is told in the last step.
  while (top <= bottom && left <= right) {
    ring += 1
    for (let c = left; c <= right; c++) take(top, c, at('out.push(grid[top][c])'), c === left ? `${ring > 1 ? `Column ${left - 1} is read, so left moves in to ${left}. ` : ''}Ring ${ring}, the top row, left to right` : 'Along the top row')
    top++
    for (let r = top; r <= bottom; r++) take(r, right, at('out.push(grid[r][right])'), r === top ? `Row ${top - 1} is read, so top moves down to ${top}. Down the right column` : 'Down the right column')
    right--
    if (top <= bottom) {
      for (let c = right; c >= left; c--) take(bottom, c, at('out.push(grid[bottom][c])'), c === right ? `Column ${right + 1} is read, so right moves in to ${right}. The bottom row, right to left` : 'Along the bottom row')
      bottom--
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) take(r, left, at('out.push(grid[r][left])'), r === bottom ? `Row ${bottom + 1} is read, so bottom moves up to ${bottom}. Up the left column` : 'Up the left column')
      left++
    }
  }
  const crossed = top > bottom ? `top (${top}) is below bottom (${bottom})` : `left (${left}) is past right (${right})`
  printed.push(out.join(' '))
  step(at("console.log(spiral(grid).join(' '))"), 'print', `The last edges have moved in, and ${crossed}: the loop stops, every number read once. Print out: ${out.join(' ')}.`)

  return recorder.finish(
    { answer: [...out], text: `In spiral order the grid reads ${listInWords(out.map(String))}.` },
    { counted: `${plural(out.length, 'number')} read, each once, in ${plural(ring, 'ring')}.` },
  )
}

function traceTurn(grid) {
  const code = `${TURN}

const grid = ${gridText(grid)}
for (const row of turn(grid)) {
  console.log(row.join(' '))
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const rows = grid.length
  const columns = grid[0].length
  const turned = []
  const read = []
  const printed = []
  const step = (line, operation, note, { r = null, c = null, here = null, placed = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { r, c },
      grid: { name: 'grid', rows: grid, active: here ? [here] : [], done: read.filter(([dr, dc]) => !here || dr !== here[0] || dc !== here[1]), pointers: { ...(c === null ? {} : { c: { column: c } }), ...(r === null ? {} : { r: { row: r } }) } },
      dp: {
        name: 'turned',
        rows: Array.from({ length: columns }, (unused, nr) => Array.from({ length: rows }, (unused2, nc) => (nr < turned.length && nc < turned[nr].length ? turned[nr][nc] : null))),
        active: placed,
        done: turned.flatMap((row, nr) => row.map((unused, nc) => [nr, nc])),
      },
      printed: [...printed],
    })

  step(at('const grid = '), 'start', `A grid of ${plural(rows, 'row')} and ${plural(columns, 'column')}. Turned a quarter clockwise, it becomes ${plural(columns, 'row')} of ${rows}: each old column, read from the bottom up, is a new row.`)
  for (let c = 0; c < columns; c++) {
    const row = []
    turned.push(row)
    for (let r = rows - 1; r >= 0; r--) {
      row.push(grid[r][c])
      read.push([r, c])
      const where = `turned row ${c}, place ${row.length - 1}`
      step(
        at('row.push(grid[r][c])'),
        'copy',
        r === rows - 1 ? `New row ${c} comes from column ${c}, from the bottom up. Row ${r}, column ${c} holds ${grid[r][c]}: it goes to ${where}.` : `Up column ${c}: row ${r} holds ${grid[r][c]}, which goes to ${where}.`,
        { r, c, here: [r, c], placed: [c, row.length - 1] },
      )
    }
  }
  for (const row of turned) printed.push(row.join(' '))
  step(at("console.log(row.join(' '))"), 'print', `Every number has been copied once. Print the turned grid, a row a line: ${printed.join(' / ')}.`)

  return recorder.finish(
    { answer: [...printed], text: `Turned a quarter clockwise, the grid's rows are ${listInWords(printed)}.` },
    { counted: `${plural(rows * columns, 'number')} copied, each once, into a new grid of ${plural(columns, 'row')} and ${plural(rows, 'column')}.` },
  )
}

const trace = ({ grid, way }) => (way === 'turn' ? traceTurn(grid) : traceSpiral(grid))

export default {
  id: 'matrix-walk',
  title: 'Walking a grid: spiral order and a quarter turn',
  views: ['grid', 'dp', 'variables'],
  inputs: [GRID, WAY],
  presets: [
    { label: 'The example, in spiral order', input: { grid: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], way: 'spiral' } },
    { label: 'Two rows, turned', input: { grid: [[1, 2, 3], [4, 5, 6]], way: 'turn' } },
    { label: 'The example, turned', input: { grid: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], way: 'turn' } },
    { label: 'A wide grid, in spiral order', input: { grid: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], way: 'spiral' } },
    { label: 'A single column, in spiral order', input: { grid: [[4], [8], [15]], way: 'spiral' } },
    { label: 'Four by four, in spiral order', input: { grid: [[1, 2, 3, 4], [12, 13, 14, 5], [11, 16, 15, 6], [10, 9, 8, 7]], way: 'spiral' } },
  ],
  random: () => {
    const rows = randomInteger(1, 4)
    const columns = randomInteger(1, 4)
    return { grid: Array.from({ length: rows }, () => Array.from({ length: columns }, () => randomInteger(0, 99))), way: Math.random() < 0.5 ? 'spiral' : 'turn' }
  },
  complexity: {
    time: 'Both walks read each of the rows × columns numbers exactly once: the work grows in step with the size of the grid.',
    space: 'Each walk builds a new list or grid holding every number once: memory grows in step with the size of the grid.',
  },
  trace,
}
