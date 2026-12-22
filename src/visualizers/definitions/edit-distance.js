// Edit distance, from its lesson: table[i][j] is the fewest edits (change,
// insert or delete one letter) that turn the first i letters of one word into
// the first j letters of the other. Row 0 is all inserts and column 0 all
// deletes. Matching letters cost nothing; otherwise the place is 1 + the
// smallest of the three places an edit comes from. Walking back from the
// bottom right lists the edits.
import { lineFinder } from '../codeLines'
import { emptyTable, inWords, letterNames, plural, randomWord, saidLetter, saidWord } from '../dpOps'
import { createRecorder } from '../trace'

const FROM = { name: 'from', label: 'The word to change', kind: 'text', minLength: 0, maxLength: 6, hint: 'From 0 to 6 letters, such as HORSE. Leave it empty to start from nothing.' }
const TO = { name: 'to', label: 'The word to make', kind: 'text', minLength: 0, maxLength: 6, hint: 'From 0 to 6 letters, such as ROS.' }

function trace({ from, to }) {
  const code = `function editDistance(from, to) {
  const table = []
  for (let i = 0; i <= from.length; i++) {
    table.push([])
    for (let j = 0; j <= to.length; j++) {
      if (i === 0) {
        table[i].push(j)
      } else if (j === 0) {
        table[i].push(i)
      } else if (from[i - 1] === to[j - 1]) {
        table[i].push(table[i - 1][j - 1])
      } else {
        table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  return table
}

const from = '${from}'
const to = '${to}'
const table = editDistance(from, to)
console.log('Distance: ' + table[from.length][to.length])
const edits = []
let i = from.length
let j = to.length
while (i > 0 || j > 0) {
  if (i > 0 && j > 0 && from[i - 1] === to[j - 1]) {
    edits.push('keep ' + from[i - 1])
    i = i - 1
    j = j - 1
  } else if (i > 0 && j > 0 && table[i][j] === table[i - 1][j - 1] + 1) {
    edits.push('change ' + from[i - 1] + ' to ' + to[j - 1])
    i = i - 1
    j = j - 1
  } else if (i > 0 && table[i][j] === table[i - 1][j] + 1) {
    edits.push('delete ' + from[i - 1])
    i = i - 1
  } else {
    edits.push('insert ' + to[j - 1])
    j = j - 1
  }
}
for (const edit of edits.reverse()) {
  console.log(edit)
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const m = from.length
  const n = to.length
  const table = emptyTable(m + 1, n + 1)
  const printed = []
  const step = (line, operation, note, variables, extra = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      dp: { name: 'table: rows for the word to change, columns for the word to make', rows: table, rowNames: letterNames(from), columnNames: letterNames(to), ...extra },
      printed: [...printed],
    })

  for (let j = 0; j <= n; j += 1) table[0][j] = j
  step(
    at('table[i].push(j)'),
    'first row',
    n === 0 ? 'Row 0, column 0: nothing turns into nothing with 0 edits.' : `Row 0 starts from nothing: making the first j letters of ${saidWord(to)} from nothing takes j inserts, so the row is 0 to ${n}.`,
    { from, to, i: 0 },
    { done: table[0].map((unused, j) => [0, j]) },
  )
  for (let i = 1; i <= m; i += 1) {
    table[i][0] = i
    step(at('table[i].push(i)'), 'first column', `Row ${i} adds the letter ${saidLetter(from[i - 1])}. Column 0 makes nothing, so ${i === 1 ? 'that 1 letter must be deleted' : `all ${i} letters so far must be deleted`}: ${i}.`, { from, to, i, j: 0 }, { active: [i, 0] })
    for (let j = 1; j <= n; j += 1) {
      const x = from[i - 1]
      const y = to[j - 1]
      if (x === y) {
        table[i][j] = table[i - 1][j - 1]
        step(at('table[i].push(table[i - 1][j - 1])'), 'same', `Row ${i}, column ${j}: both letters are ${saidLetter(x)}, so keep it for free. The cost is the place up and to the left: ${table[i][j]}.`, { from, to, i, j }, { active: [i, j], reads: [[i - 1, j - 1]] })
      } else {
        const change = table[i - 1][j - 1]
        const remove = table[i - 1][j]
        const add = table[i][j - 1]
        table[i][j] = 1 + Math.min(change, remove, add)
        step(
          at('table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))'),
          'differ',
          `Row ${i}, column ${j}: ${saidLetter(x)} and ${saidLetter(y)} differ. Change ${saidLetter(x)} to ${saidLetter(y)} (up and left, ${change}), delete ${saidLetter(x)} (above, ${remove}) or insert ${saidLetter(y)} (left, ${add}): 1 + the smallest, ${Math.min(change, remove, add)}, is ${table[i][j]}.`,
          { from, to, i, j },
          { active: [i, j], reads: [[i - 1, j - 1], [i - 1, j], [i, j - 1]] },
        )
      }
    }
  }

  const distance = table[m][n]
  printed.push(`Distance: ${distance}`)
  step(
    at("console.log('Distance: ' + table[from.length][to.length])"),
    'print',
    `The table is full. The bottom right place is the fewest edits from ${saidWord(from)} to ${saidWord(to)}: ${distance}. Print it, then walk back to list the edits.`,
    { from, to, distance },
    { path: [[m, n]] },
  )

  const edits = []
  const path = [[m, n]]
  let i = m
  let j = n
  while (i > 0 || j > 0) {
    const here = [i, j]
    let note
    let line
    let operation
    if (i > 0 && j > 0 && from[i - 1] === to[j - 1]) {
      edits.push(`keep ${from[i - 1]}`)
      i -= 1
      j -= 1
      operation = 'keep'
      line = at("edits.push('keep ' + from[i - 1])")
      note = `Row ${here[0]}, column ${here[1]}: both letters are ${saidLetter(from[i])}. Keep it, at no cost, and go up and to the left.`
    } else if (i > 0 && j > 0 && table[i][j] === table[i - 1][j - 1] + 1) {
      edits.push(`change ${from[i - 1]} to ${to[j - 1]}`)
      i -= 1
      j -= 1
      operation = 'change'
      line = at("edits.push('change ' + from[i - 1] + ' to ' + to[j - 1])")
      note = `Row ${here[0]}, column ${here[1]}: ${table[here[0]][here[1]]} is 1 more than the place up and to the left, so change ${saidLetter(from[i])} to ${saidLetter(to[j])} and go there.`
    } else if (i > 0 && table[i][j] === table[i - 1][j] + 1) {
      edits.push(`delete ${from[i - 1]}`)
      i -= 1
      operation = 'delete'
      line = at("edits.push('delete ' + from[i - 1])")
      note = `Row ${here[0]}, column ${here[1]}: ${table[here[0]][here[1]]} is 1 more than the place above, so delete ${saidLetter(from[i])} and go up.`
    } else {
      edits.push(`insert ${to[j - 1]}`)
      j -= 1
      operation = 'insert'
      line = at("edits.push('insert ' + to[j - 1])")
      note = `Row ${here[0]}, column ${here[1]}: ${table[here[0]][here[1]]} is 1 more than the place to the left, so insert ${saidLetter(to[j])} and go left.`
    }
    path.push([i, j])
    step(line, operation, note, { i, j, edits: [...edits] }, { active: here, reads: [[i, j]], path: [...path] })
  }

  const forward = [...edits].reverse()
  printed.push(...forward)
  const real = forward.filter((edit) => !edit.startsWith('keep'))
  step(
    at('console.log(edit)'),
    'print',
    forward.length === 0
      ? 'Both words are empty: there is nothing to do and nothing to print.'
      : `The walk found the edits from the end back, so turn them round and print them in order. ${real.length === 0 ? 'Every letter is kept: the words are the same.' : `${plural(real.length, 'edit')} that cost${real.length === 1 ? 's' : ''} 1 each, as the table said.`}`,
    { edits: forward },
    { path },
  )

  return recorder.finish(
    {
      answer: [distance, ...forward],
      text: `The edit distance from ${saidWord(from)} to ${saidWord(to)} is ${distance}${real.length ? `: ${inWords(real)}` : ''}.`,
    },
    { counted: `${plural((m + 1) * (n + 1), 'place')} filled, ${plural(m * n, 'pair')} of letters compared, then ${plural(edits.length, 'step')} on the walk back.` },
  )
}

export default {
  id: 'edit-distance',
  title: 'Edit distance: the fewest changes from one word to another',
  views: ['dp', 'variables'],
  inputs: [FROM, TO],
  presets: [
    { label: 'The example', input: { from: 'HORSE', to: 'ROS' } },
    { label: 'One letter changed', input: { from: 'CAT', to: 'CUT' } },
    { label: 'From nothing', input: { from: '', to: 'ABC' } },
    { label: 'The same word', input: { from: 'DOG', to: 'DOG' } },
    { label: 'Nothing alike', input: { from: 'ABC', to: 'XYZW' } },
  ],
  random: () => ({ from: randomWord(1, 6), to: randomWord(1, 6) }),
  complexity: {
    time: 'Every place of the table, one for each pair of letters, is filled once from three others: the work grows with the product of the two lengths.',
    space: 'The table keeps one number for each pair of letters, plus a first row and column: memory grows with the product of the two lengths.',
  },
  trace,
}
