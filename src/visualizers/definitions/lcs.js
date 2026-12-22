// The longest common subsequence, from its lesson: table[i][j] is the length
// of the longest common subsequence of the first i letters of one word and
// the first j letters of the other. Row 0 and column 0 are for no letters at
// all. Two letters that match extend the answer up and to the left by one;
// otherwise the larger of the place above and the place to the left is kept.
// Walking back from the bottom right spells one longest common subsequence.
import { lineFinder } from '../codeLines'
import { emptyTable, letterNames, plural, randomWord, saidLetter, saidWord } from '../dpOps'
import { createRecorder } from '../trace'

const FIRST = { name: 'first', label: 'The first word', kind: 'text', minLength: 1, maxLength: 6, hint: 'From 1 to 6 letters, such as ABCBDA.' }
const SECOND = { name: 'second', label: 'The second word', kind: 'text', minLength: 1, maxLength: 6, hint: 'From 1 to 6 letters, such as BDCABA.' }

function trace({ first, second }) {
  const code = `function lcs(a, b) {
  const table = []
  for (let i = 0; i <= a.length; i++) {
    table.push([])
    for (let j = 0; j <= b.length; j++) {
      if (i === 0 || j === 0) {
        table[i].push(0)
      } else if (a[i - 1] === b[j - 1]) {
        table[i].push(table[i - 1][j - 1] + 1)
      } else {
        table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  let letters = ''
  let i = a.length
  let j = b.length
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      letters = a[i - 1] + letters
      i = i - 1
      j = j - 1
    } else if (table[i - 1][j] >= table[i][j - 1]) {
      i = i - 1
    } else {
      j = j - 1
    }
  }
  return letters
}

const letters = lcs('${first}', '${second}')
console.log('Length: ' + letters.length)
console.log('Letters: ' + letters)`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const m = first.length
  const n = second.length
  const table = emptyTable(m + 1, n + 1)
  const printed = []
  const step = (line, operation, note, variables, extra = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      dp: { name: 'table: rows for the first word, columns for the second', rows: table, rowNames: letterNames(first), columnNames: letterNames(second), ...extra },
      printed: [...printed],
    })

  for (let j = 0; j <= n; j += 1) table[0][j] = 0
  step(at('table[i].push(0)'), 'empty row', `Row 0 is for none of the letters of ${saidWord(first)}. With no letters on one side, nothing can be in common: every place is 0.`, { a: first, b: second, i: 0 }, { done: table[0].map((unused, j) => [0, j]) })
  for (let i = 1; i <= m; i += 1) {
    table[i][0] = 0
    step(at('table[i].push(0)'), 'empty column', `Row ${i} adds the letter ${saidLetter(first[i - 1])}. Column 0 is for none of the letters of ${saidWord(second)}, so it is 0 again.`, { a: first, b: second, i, j: 0 }, { active: [i, 0] })
    for (let j = 1; j <= n; j += 1) {
      const x = first[i - 1]
      const y = second[j - 1]
      if (x === y) {
        table[i][j] = table[i - 1][j - 1] + 1
        step(
          at('table[i].push(table[i - 1][j - 1] + 1)'),
          'match',
          `Row ${i}, column ${j}: both letters are ${saidLetter(x)}. Take the place up and to the left, the best before both of them, and add this letter: ${table[i - 1][j - 1]} + 1 is ${table[i][j]}.`,
          { a: first, b: second, i, j },
          { active: [i, j], reads: [[i - 1, j - 1]] },
        )
      } else {
        const up = table[i - 1][j]
        const left = table[i][j - 1]
        table[i][j] = Math.max(up, left)
        step(
          at('table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))'),
          'differ',
          `Row ${i}, column ${j}: ${saidLetter(x)} and ${saidLetter(y)} differ, so one of them is left out. Keep the larger of the place above (${up}) and the place to the left (${left}): ${table[i][j]}.`,
          { a: first, b: second, i, j },
          { active: [i, j], reads: [[i - 1, j], [i, j - 1]] },
        )
      }
    }
  }

  let letters = ''
  let i = m
  let j = n
  const path = [[i, j]]
  let moves = 0
  while (i > 0 && j > 0) {
    moves += 1
    const x = first[i - 1]
    const y = second[j - 1]
    const here = [i, j]
    if (x === y) {
      letters = x + letters
      i -= 1
      j -= 1
      path.push([i, j])
      step(at('letters = a[i - 1] + letters'), 'take letter', `Row ${here[0]}, column ${here[1]}: both letters are ${saidLetter(x)}, so ${saidLetter(x)} is part of the answer, which is now "${letters}". Go up and to the left.`, { i, j, letters }, { active: here, reads: [[i, j]], path: [...path] })
    } else if (table[i - 1][j] >= table[i][j - 1]) {
      i -= 1
      path.push([i, j])
      step(at('i = i - 1', at('} else if (table[i - 1][j] >= table[i][j - 1])')), 'go up', `Row ${here[0]}, column ${here[1]}: ${saidLetter(x)} and ${saidLetter(y)} differ. The place above (${table[i][j]}) is at least the place to the left (${table[here[0]][j - 1]}), so the same answer is there: go up, leaving out ${saidLetter(x)}.`, { i, j, letters }, { active: here, reads: [[i, j]], path: [...path] })
    } else {
      j -= 1
      path.push([i, j])
      step(at('j = j - 1', at('} else {', at('} else if (table[i - 1][j] >= table[i][j - 1])'))), 'go left', `Row ${here[0]}, column ${here[1]}: ${saidLetter(x)} and ${saidLetter(y)} differ, and the place to the left (${table[i][j]}) is larger than the place above (${table[here[0] - 1][here[1]]}): go left, leaving out ${saidLetter(y)}.`, { i, j, letters }, { active: here, reads: [[i, j]], path: [...path] })
    }
  }
  printed.push(`Length: ${letters.length}`, `Letters: ${letters}`)
  step(
    at("console.log('Letters: ' + letters)"),
    'print',
    letters.length ? `The walk reached ${i === 0 ? 'row 0' : 'column 0'}: nothing more can be in common. The letters taken, in order, are "${letters}". Print the length and the letters.` : `The walk reached ${i === 0 ? 'row 0' : 'column 0'} without a single match: the words share no letter. Print the length, 0, and no letters.`,
    { letters },
    { path },
  )

  return recorder.finish(
    {
      answer: [letters.length, letters],
      text: letters.length
        ? `The longest common subsequence of ${saidWord(first)} and ${saidWord(second)} has ${plural(letters.length, 'letter')}: ${letters}.`
        : `The words ${saidWord(first)} and ${saidWord(second)} share no letter, so their longest common subsequence has 0 letters.`,
    },
    { counted: `${plural((m + 1) * (n + 1), 'place')} filled, ${plural(m * n, 'pair')} of letters compared, then ${plural(moves, 'move')} on the walk back.` },
  )
}

export default {
  id: 'lcs',
  title: 'The longest common subsequence of two words',
  views: ['dp', 'variables'],
  inputs: [FIRST, SECOND],
  presets: [
    { label: 'The example', input: { first: 'ABCBDA', second: 'BDCABA' } },
    { label: 'Nothing in common', input: { first: 'ABC', second: 'XYZ' } },
    { label: 'The same word twice', input: { first: 'CAT', second: 'CAT' } },
    { label: 'One inside the other', input: { first: 'DOG', second: 'DXOXG' } },
    { label: 'A single letter', input: { first: 'A', second: 'BAB' } },
  ],
  random: () => ({ first: randomWord(1, 6), second: randomWord(1, 6) }),
  complexity: {
    time: 'Every place of the table, one for each pair of letters, is filled once from at most two others: the work grows with the product of the two lengths.',
    space: 'The table keeps one number for each pair of letters, plus an empty row and column: memory grows with the product of the two lengths.',
  },
  trace,
}
