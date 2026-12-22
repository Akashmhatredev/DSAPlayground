// Paths through a grid, from its lesson: moving only right or down, the ways
// to reach a place are the ways to reach the place above it plus the ways to
// reach the place to its left. A blocked place has no ways at all. The table
// is filled row by row from the top left, and its last place is the answer.
import { lineFinder } from '../codeLines'
import { gridText, plural } from '../dpOps'
import { createRecorder } from '../trace'

const GRID = { name: 'grid', label: 'The map', kind: 'number-grid', min: 0, max: 1, maxRows: 4, maxColumns: 5, hint: 'Up to 4 rows of up to 5 places, 0 for open and 1 for blocked, with a slash between the rows: 0 0 0 / 0 1 0.' }

function trace({ grid }) {
  const code = `function countPaths(grid) {
  const ways = []
  for (let r = 0; r < grid.length; r++) {
    ways.push([])
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        ways[r].push(0)
      } else if (r === 0 && c === 0) {
        ways[r].push(1)
      } else {
        let total = 0
        if (r > 0) {
          total = total + ways[r - 1][c]
        }
        if (c > 0) {
          total = total + ways[r][c - 1]
        }
        ways[r].push(total)
      }
    }
  }
  return ways[grid.length - 1][grid[0].length - 1]
}

const grid = ${gridText(grid)}
console.log(countPaths(grid))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const rows = grid.length
  const columns = grid[0].length
  const ways = []
  const printed = []
  const blocked = grid.flatMap((row, r) => row.flatMap((value, c) => (value === 1 ? [[r, c]] : [])))
  let additions = 0
  const table = () => Array.from({ length: rows }, (unused, r) => Array.from({ length: columns }, (alsoUnused, c) => ways[r]?.[c] ?? null))
  const step = (line, operation, note, variables, { active = null, reads = [], path = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      dp: { name: 'ways: the ways to reach each place', rows: table(), active, reads, path, blocked },
      grid: { name: 'grid', rows: grid, active: active ? [active] : [], pointers: active ? { r: { row: active[0] }, c: { column: active[1] } } : {} },
      printed: [...printed],
    })

  step(
    at('const ways = []'),
    'start',
    `A map of ${plural(rows, 'row')} and ${plural(columns, 'column')}${blocked.length ? `, ${plural(blocked.length, 'place')} blocked` : ''}. Moving only right or down, count the ways from the top left to the bottom right, one place at a time.`,
    {},
  )
  for (let r = 0; r < rows; r += 1) {
    ways.push([])
    for (let c = 0; c < columns; c += 1) {
      if (grid[r][c] === 1) {
        ways[r].push(0)
        step(at('ways[r].push(0)'), 'blocked', `Row ${r}, column ${c} is blocked: no way can go through it, so it has 0 ways.`, { r, c }, { active: [r, c] })
      } else if (r === 0 && c === 0) {
        ways[r].push(1)
        step(at('ways[r].push(1)'), 'start place', 'Row 0, column 0 is where you start: there is 1 way to be there, by not moving at all.', { r, c }, { active: [r, c] })
      } else {
        const above = r > 0 ? ways[r - 1][c] : null
        const left = c > 0 ? ways[r][c - 1] : null
        const total = (above ?? 0) + (left ?? 0)
        if (above !== null && left !== null) additions += 1
        ways[r].push(total)
        const reads = [...(above !== null ? [[r - 1, c]] : []), ...(left !== null ? [[r, c - 1]] : [])]
        const how =
          above !== null && left !== null
            ? `you arrive from above (${above}) or from the left (${left}): ${above} + ${left} is ${total}.`
            : above !== null
              ? `in the first column you can only arrive from above: ${total}.`
              : `on the top row you can only arrive from the left: ${total}.`
        step(at('ways[r].push(total)'), 'fill', `Row ${r}, column ${c}: ${how}`, { r, c, total }, { active: [r, c], reads })
      }
    }
  }

  const answer = ways[rows - 1][columns - 1]
  printed.push(String(answer))
  const corner = rows === 1 && columns === 1 ? 'The map is a single place, start and end at once' : `The bottom right place holds ${answer}`
  step(at('console.log(countPaths(grid))'), 'print', `${corner}: ${plural(answer, 'way')} in all. Print ${answer}.`, {}, { path: [[rows - 1, columns - 1]] })

  return recorder.finish(
    { answer, text: `There ${answer === 1 ? 'is 1 way' : `are ${answer} ways`} from the top left to the bottom right, moving only right or down.` },
    { counted: `${plural(rows * columns, 'place')} filled, each once, with ${plural(additions, 'addition')} of two ways.` },
  )
}

export default {
  id: 'grid-paths',
  title: 'Paths through a grid, moving right or down',
  views: ['dp', 'grid', 'variables'],
  inputs: [GRID],
  presets: [
    {
      label: 'The example',
      input: {
        grid: [
          [0, 0, 0],
          [0, 1, 0],
          [0, 0, 0],
        ],
      },
    },
    {
      label: 'No blocked place',
      input: {
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
      },
    },
    { label: 'A single row', input: { grid: [[0, 0, 0, 0, 0]] } },
    {
      label: 'No way through',
      input: {
        grid: [
          [0, 0, 1],
          [0, 1, 0],
          [1, 0, 0],
        ],
      },
    },
    {
      label: 'The largest map',
      input: {
        grid: [
          [0, 0, 0, 0, 0],
          [0, 1, 0, 1, 0],
          [0, 0, 0, 0, 0],
          [1, 0, 1, 0, 0],
        ],
      },
    },
  ],
  random: () => {
    const rows = 1 + Math.floor(Math.random() * 4)
    const columns = 1 + Math.floor(Math.random() * 5)
    return { grid: Array.from({ length: rows }, () => Array.from({ length: columns }, () => (Math.random() < 0.2 ? 1 : 0))) }
  },
  complexity: {
    time: 'Every place is filled once, from at most two others: the work grows in step with the number of places.',
    space: 'The table keeps one count for every place of the map: memory in step with the number of places.',
  },
  trace,
}
