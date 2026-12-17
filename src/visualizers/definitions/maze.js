// Finding a way through a maze by backtracking, from the first backtracking
// lesson. From each square the function tries the moves in a fixed order. It
// goes into the first square it can enter and carries on from there; when a
// square has no way on, it steps back to the square before and tries that
// square's next move.
import { randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const MAZE = {
  name: 'maze',
  label: 'The maze',
  kind: 'number-grid',
  min: 0,
  max: 1,
  maxRows: 5,
  maxColumns: 5,
  hint: '0 is an open square and 1 is a wall. Up to 5 rows of up to 5, with a slash between rows. You start at the top left; the way out is at the bottom right.',
}

const ORDER = {
  name: 'order',
  label: 'Moves tried first',
  kind: 'choice',
  options: [
    { value: 'right', label: 'Right, down, left, up' },
    { value: 'down', label: 'Down, right, up, left' },
  ],
}

const MOVES = {
  right: [
    [0, 1, 'right'],
    [1, 0, 'down'],
    [0, -1, 'left'],
    [-1, 0, 'up'],
  ],
  down: [
    [1, 0, 'down'],
    [0, 1, 'right'],
    [-1, 0, 'up'],
    [0, -1, 'left'],
  ],
}

const square = ([row, column]) => `${row},${column}`

function trace({ maze, order }) {
  const moves = MOVES[order] ?? MOVES.right
  const rows = maze.length
  const columns = maze[0].length
  const mazeCode = maze.map((row) => `  [${row.join(', ')}],`).join('\n')
  const movesCode = moves.map(([down, across]) => `[${down}, ${across}]`).join(', ')
  const code = `const maze = [
${mazeCode}
]
const rows = maze.length
const columns = maze[0].length
const visited = maze.map((row) => row.map(() => false))
const moves = [${movesCode}]
const path = []

function canEnter(row, column) {
  return row >= 0 && row < rows && column >= 0 && column < columns && maze[row][column] === 0 && !visited[row][column]
}

function explore(row, column) {
  visited[row][column] = true
  path.push([row, column])
  if (row === rows - 1 && column === columns - 1) {
    return true
  }
  for (const [down, across] of moves) {
    if (canEnter(row + down, column + across) && explore(row + down, column + across)) {
      return true
    }
  }
  path.pop()
  return false
}

if (canEnter(0, 0) && explore(0, 0)) {
  console.log(\`Way out: \${path.length} squares\`)
  console.log(path.map(([row, column]) => \`\${row},\${column}\`).join(' -> '))
} else {
  console.log('No way out')
}
`
  const first = rows + 9
  const LINE = { enter: first + 6, exit: first + 8, tryMove: first + 11, found: first + 12, back: first + 15, start: first + 19, printLength: first + 20, printPath: first + 21, none: first + 23 }

  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const visited = maze.map((row) => row.map(() => false))
  const path = []
  const dead = []
  const marks = maze.map((row, r) =>
    row.map((cell, c) => (cell === 1 ? 'wall' : r === 0 && c === 0 ? 'start' : r === rows - 1 && c === columns - 1 ? 'exit' : '')),
  )

  const board = () => ({
    name: 'The maze',
    marks,
    current: path.length > 0 ? [path.at(-1)] : [],
    path: path.slice(0, -1),
    dead: [...dead],
  })
  const step = (line, operation, note, printed = []) => recorder.step({ line, operation, note, ...calls.snapshot(), board: board(), printed })

  const canEnter = (row, column) => row >= 0 && row < rows && column >= 0 && column < columns && maze[row][column] === 0 && !visited[row][column]

  function explore(row, column, how) {
    const id = calls.call('explore', { row, column })
    visited[row][column] = true
    path.push([row, column])
    step(LINE.enter, 'move', `${how} Square ${row},${column} is marked as visited and added to the path, which is ${path.length} ${path.length === 1 ? 'square' : 'squares'} long.`)

    if (row === rows - 1 && column === columns - 1) {
      calls.returning(id, true)
      step(LINE.exit, 'found', `Square ${row},${column} is the way out. explore returns true.`)
      calls.leave(id, true, { state: 'solution' })
      return true
    }

    for (const [down, across, name] of moves) {
      const nextRow = row + down
      const nextColumn = column + across
      if (canEnter(nextRow, nextColumn) && explore(nextRow, nextColumn, `From ${row},${column}, moving ${name} is possible: call explore(${nextRow}, ${nextColumn}).`)) {
        calls.returning(id, true)
        step(LINE.found, 'return', `explore(${nextRow}, ${nextColumn}) found the way out, so explore(${row}, ${column}) returns true straight away, without trying its other moves.`)
        calls.leave(id, true, { state: 'solution' })
        return true
      }
    }

    path.pop()
    dead.push([row, column])
    calls.returning(id, false)
    step(LINE.back, 'back', `No move from ${row},${column} leads anywhere new: a dead end. Take it off the path and return false, so the square before tries its next move.`)
    calls.leave(id, false, { state: 'dead' })
    return false
  }

  step(LINE.start, 'start', `The search starts at the top left, square 0,0. The way out is the bottom right, square ${rows - 1},${columns - 1}.`)

  let printed
  if (canEnter(0, 0) && explore(0, 0, 'The start square is open: call explore(0, 0).')) {
    const lines = [`Way out: ${path.length} squares`, path.map(square).join(' -> ')]
    step(LINE.printLength, 'print', `Every call has returned true. Print how long the path is: ${path.length} squares.`, [lines[0]])
    step(LINE.printPath, 'print', 'Print the path, square by square.', lines)
    printed = lines
  } else {
    step(
      LINE.none,
      'print',
      maze[0][0] === 1 ? 'The start square is a wall, so there is nowhere to go. Print "No way out".' : 'Every square that could be reached was tried, and every one was a dead end. Print "No way out".',
      ['No way out'],
    )
    printed = ['No way out']
  }

  return recorder.finish(
    {
      answer: printed,
      text: printed[0] === 'No way out' ? `No way out: ${calls.made} ${calls.made === 1 ? 'square was' : 'squares were'} tried, and none led to the bottom right.` : `${printed[0]}, found after ${calls.made} calls of explore and ${dead.length} ${dead.length === 1 ? 'dead end' : 'dead ends'}.`,
    },
    { counted: `${calls.made} calls of explore, one for each square entered, and ${dead.length} ${dead.length === 1 ? 'dead end' : 'dead ends'} stepped back from.` },
  )
}

// Trying right first runs into a dead end along the top, so the search has
// to come back and go down the left side instead.
const EXAMPLE = [
  [0, 0, 0, 0],
  [0, 1, 1, 0],
  [0, 0, 1, 1],
  [1, 0, 0, 0],
]

export default {
  id: 'maze',
  title: 'Backtracking through a maze',
  views: ['board', 'calls'],
  inputs: [MAZE, ORDER],
  presets: [
    { label: 'The example', input: { maze: EXAMPLE, order: 'right' } },
    { label: 'The example, down first', input: { maze: EXAMPLE, order: 'down' } },
    {
      label: 'A long dead end',
      input: {
        maze: [
          [0, 0, 0, 1, 0],
          [1, 1, 0, 1, 0],
          [0, 0, 0, 0, 0],
          [0, 1, 1, 1, 1],
          [0, 0, 0, 0, 0],
        ],
        order: 'right',
      },
    },
    {
      label: 'No way out',
      input: {
        maze: [
          [0, 0, 1],
          [0, 1, 0],
          [1, 0, 0],
        ],
        order: 'right',
      },
    },
    { label: 'Wide open', input: { maze: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], order: 'right' } },
  ],
  random: () => {
    const size = randomInteger(3, 5)
    const maze = Array.from({ length: size }, () => Array.from({ length: size }, () => (randomInteger(1, 10) <= 3 ? 1 : 0)))
    maze[0][0] = 0
    maze[size - 1][size - 1] = 0
    return { maze, order: randomInteger(0, 1) === 0 ? 'right' : 'down' }
  },
  complexity: {
    time: 'Each open square is entered at most once, because it is marked as visited, and from each one at most 4 moves are tried: the work grows in step with the number of squares.',
    space: 'The calls in progress are the squares on the current path, so at most one for each square: the memory grows in step with the number of squares.',
  },
  trace,
}
