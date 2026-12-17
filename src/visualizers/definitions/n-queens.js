// Placing n queens on an n × n board so that no two attack each other, by
// backtracking: one queen per row, trying each safe column in turn, and taking
// a queen back off when nothing works in the rows below it.
import { randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const SIZE = {
  name: 'n',
  label: 'n, the size of the board',
  kind: 'number',
  min: 1,
  max: 4,
  hint: 'From 1 to 4. A 4 × 4 board already takes 17 calls; a 5 × 5 one would take 54.',
}

const MODE = {
  name: 'mode',
  label: 'Find',
  kind: 'choice',
  options: [
    { value: 'all', label: 'Every way of placing them' },
    { value: 'first', label: 'The first way, then stop' },
  ],
}

/** The columns in a row that a queen already placed attacks. */
function attackedColumns(queens, row, n) {
  const attacked = []
  for (let column = 0; column < n; column += 1) {
    const hit = queens.some((placed, placedRow) => placed === column || Math.abs(placed - column) === row - placedRow)
    if (hit) attacked.push(column)
  }
  return attacked
}

function codeFor(n, mode) {
  const shared = `const n = ${n}
const queens = []

function isSafe(row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || Math.abs(c - column) === row - r) {
      return false
    }
  }
  return true
}
`
  if (mode === 'first') {
    return `${shared}
function place(row) {
  if (row === n) {
    return true
  }
  for (let column = 0; column < n; column++) {
    if (isSafe(row, column)) {
      queens.push(column)
      if (place(row + 1)) {
        return true
      }
      queens.pop()
    }
  }
  return false
}

console.log(place(0) ? \`Queens in columns \${queens.join(' ')}\` : 'No way to place them')
`
  }
  return `${shared}
let found = 0

function place(row) {
  if (row === n) {
    found++
    console.log(\`Queens in columns \${queens.join(' ')}\`)
    return
  }
  for (let column = 0; column < n; column++) {
    if (isSafe(row, column)) {
      queens.push(column)
      place(row + 1)
      queens.pop()
    }
  }
}

place(0)
console.log(\`\${found} \${found === 1 ? 'way' : 'ways'}\`)
`
}

// Line numbers in the code above: the shared part is 12 lines, then a blank.
const LINES = {
  first: { start: 15, done: 16, scan: 18, place: 20, child: 21, found: 22, remove: 24, dead: 27, print: 30 },
  all: { start: 17, done: 18, print: 19, scan: 22, place: 24, child: 25, remove: 26, end: 28, call: 31, total: 32 },
}

function trace({ n, mode }) {
  const LINE = LINES[mode] ?? LINES.all
  const recorder = createRecorder({ code: codeFor(n, mode) })
  const calls = createCallTracker()
  const queens = []
  const printed = []
  let found = 0
  let attacked = []
  let trying = null

  const board = () => ({
    name: `The ${n} × ${n} board`,
    checkered: true,
    marks: Array.from({ length: n }, (unused, row) => Array.from({ length: n }, (alsoUnused, column) => (queens[row] === column ? 'queen' : ''))),
    current: trying ? [trying] : [],
    path: queens.map((column, row) => [row, column]).filter(([row]) => !trying || row !== trying[0]),
    attacked: [...attacked],
  })
  const step = (line, operation, note) => recorder.step({ line, operation, note, ...calls.snapshot(), board: board(), printed })
  const label = () => `[${queens.join(', ')}]`

  function place(row, choice, how) {
    const id = calls.call('place', { row }, { label: label(), choice })
    if (row === n) {
      found += 1
      if (mode === 'all') printed.push(`Queens in columns ${queens.join(' ')}`)
      calls.returning(id, mode === 'first' ? true : undefined)
      step(
        mode === 'all' ? LINE.print : LINE.done,
        mode === 'all' ? 'print' : 'found',
        `${how} Row ${row} is past the last row, so every row has a queen and none attacks another: an answer.${mode === 'all' ? ' Print it, and keep looking for more.' : ' Return true.'}`,
      )
      calls.leave(id, mode === 'first' ? true : undefined, { state: 'solution' })
      return true
    }

    attacked = attackedColumns(queens, row, n).map((column) => [row, column])
    const safe = Array.from({ length: n }, (unused, column) => column).filter((column) => !attacked.some(([, hit]) => hit === column))
    step(
      LINE.scan,
      'call',
      `${how} Row ${row}: ${attacked.length === 0 ? 'no square is attacked yet' : `column${attacked.length === 1 ? '' : 's'} ${attacked.map(([, column]) => column).join(', ')} ${attacked.length === 1 ? 'is' : 'are'} attacked by the queens above`}, so the columns to try are ${safe.length === 0 ? 'none' : safe.join(', ')}.`,
    )

    let solvedBelow = false
    for (const column of safe) {
      attacked = []
      queens.push(column)
      trying = [row, column]
      const result = place(row + 1, `column ${column}`, `A queen goes in row ${row}, column ${column}: queens is ${label()}. Call place(${row + 1}).`)
      trying = null
      solvedBelow = solvedBelow || result
      if (result && mode === 'first') {
        calls.returning(id, true)
        step(LINE.found, 'return', `place(${row + 1}) found an answer, so place(${row}) returns true at once and keeps its queen.`)
        calls.leave(id, true, { state: 'solution' })
        return true
      }
      queens.pop()
      trying = [row, column]
      attacked = attackedColumns(queens, row, n).map((r) => [row, r])
      step(LINE.remove, 'undo', `${result ? 'Every answer with' : 'Nothing works with'} a queen in row ${row}, column ${column}${result ? ' has been found' : ' below it'}. Take that queen back off.`)
      trying = null
    }

    attacked = []
    const state = solvedBelow ? 'done' : 'dead'
    calls.returning(id, mode === 'first' ? false : undefined)
    step(
      mode === 'first' ? LINE.dead : LINE.end,
      'return',
      solvedBelow ? `Every safe column in row ${row} has been tried. place(${row}) is finished.` : `No column in row ${row} leads to an answer: a dead end. place(${row}) gives up${mode === 'first' ? ' and returns false' : ''}, and the row above tries its next column.`,
    )
    calls.leave(id, mode === 'first' ? false : undefined, { state })
    return false
  }

  const solved = place(0, '', 'The program calls place(0) on an empty board.')
  if (mode === 'all') {
    printed.push(`${found} ${found === 1 ? 'way' : 'ways'}`)
    step(LINE.total, 'print', `Every possibility has been explored. Print how many ways there are: ${found}.`)
  } else {
    printed.push(solved ? `Queens in columns ${queens.join(' ')}` : 'No way to place them')
    step(LINE.print, 'print', solved ? `place(0) returned true: print the columns of the queens, row by row.` : 'place(0) returned false: there is no way to place them. Print that.')
  }

  return recorder.finish(
    { answer: [...printed], text: `First line printed: ${printed[0]}. ${found} ${found === 1 ? 'answer' : 'answers'} found, with ${calls.made} calls of place.` },
    { counted: `${calls.made} calls of place, each one a queen placed (or the empty board at the start).` },
  )
}

export default {
  id: 'n-queens',
  title: 'N-Queens: one queen per row, and take it back when stuck',
  views: ['board', 'choices'],
  inputs: [SIZE, MODE],
  presets: [
    { label: 'The example: 4 queens, every way', input: { n: 4, mode: 'all' } },
    { label: '4 queens, the first way', input: { n: 4, mode: 'first' } },
    { label: '3 queens: impossible', input: { n: 3, mode: 'all' } },
    { label: 'A single queen', input: { n: 1, mode: 'all' } },
  ],
  random: () => ({ n: randomInteger(1, 4), mode: randomInteger(0, 1) === 0 ? 'all' : 'first' }),
  complexity: {
    time: 'Without taking queens back there would be n to the power n ways to try. Checking each square before placing cuts most of them off early, but the work still grows faster than exponentially as n grows.',
    space: 'One call for each row with a queen in it, plus the list of queens: the memory grows in step with n.',
  },
  trace,
}
