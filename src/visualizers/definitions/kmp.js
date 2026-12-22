// The KMP algorithm, from its lesson. First a fall-back table is built from
// the pattern alone: for each length of the pattern's start, the length of
// its longest proper prefix that is also an ending of it (the failure
// function). Then the text is read once, never moving back: when two letters
// differ, the table says how many letters still match, so the pattern jumps
// ahead instead of sliding one place and starting again.
import { count } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { foundText, naiveSearch, PATTERN, printCode, printedFor, printedSentence, printLine, quoted, randomTextAndPattern, shown, TEXT } from '../stringsOps'
import { createRecorder } from '../trace'

const TABLE = 'fall back'

function trace({ text, pattern }) {
  const code = `function buildTable(pattern) {
  const table = [0]
  let k = 0
  let i = 1
  while (i < pattern.length) {
    if (pattern[i] === pattern[k]) {
      k++
      table.push(k)
      i++
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      table.push(0)
      i++
    }
  }
  return table
}

function search(text, pattern) {
  const table = buildTable(pattern)
  const found = []
  let i = 0
  let k = 0
  while (i < text.length) {
    if (text[i] === pattern[k]) {
      i++
      k++
      if (k === pattern.length) {
        found.push(i - k)
        k = table[k - 1]
      }
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      i++
    }
  }
  return found
}

${printCode(`search('${text}', '${pattern}')`)}`
  const at = lineFinder(code)
  const searchStart = at('function search(')
  const LINE = {
    first: at('const table = [0]'),
    grow: at('      table.push(k)'),
    back: at('      k = table[k - 1]'),
    zero: at('      table.push(0)'),
    ready: at('const table = buildTable(pattern)'),
    step: at('      k++', searchStart),
    found: at('found.push(i - k)'),
    fall: at('} else if (k > 0) {', searchStart) + 1,
    skip: at('    } else {', searchStart) + 1,
    start: at('const found = search('),
  }
  const recorder = createRecorder({ code })
  const m = pattern.length
  const found = []
  const table = [0]
  const padded = () => Array.from({ length: m }, (unused, index) => (index < table.length ? table[index] : null))

  // Building: the pattern (the top row) with a copy of itself slid along under it.
  // i and k are what the code holds after the step; shift and compare show the comparison just made.
  const buildStep = (line, operation, note, { i, k, shift, compare = null, state = null, active = null }) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { i, k, table: [...table] },
      match: { text: pattern, pattern, textName: 'pattern', patternName: 'its start', shift, compare, matched: compare ?? 0, state, table: { name: TABLE, values: padded(), under: 'text', active } },
    })
  // Searching: the text with the pattern under it, the table moving with the pattern.
  const searchStep = (line, operation, note, { i = null, k = 0, shift = null, compare = null, state = null, active = null, printed = [], variables = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: variables ?? (i === null ? { found: [...found] } : { i, k, found: [...found] }),
      match: { text, pattern, shift, compare, matched: state === 'found' ? m : (compare ?? 0), state, found: [...found], table: { name: TABLE, values: [...table], under: 'pattern', active } },
      printed,
    })

  recorder.step({
    line: LINE.start,
    operation: 'start',
    note: `Look for ${quoted(pattern)} in ${quoted(text)}. First build a fall-back table from the pattern alone; then read the text once, never moving back.`,
    variables: {},
    match: { text, pattern, shift: null, found: [] },
  })

  // The table, built the way the code builds it: one comparison each time round.
  let buildComparisons = 0
  {
    let k = 0
    let i = 1
    buildStep(
      LINE.first,
      'build',
      `table[0] is 0: a single letter has no shorter start that is also an ending of it. ${m === 1 ? 'The pattern has one letter, so the table is done.' : 'Now slide the pattern along a copy of itself, shown in the top row.'}`,
      { i, k, shift: m === 1 ? null : 1, active: 0 },
    )
    while (i < m) {
      buildComparisons += 1
      const what = `pattern[${i}], ${shown(pattern[i])}, and pattern[${k}], ${shown(pattern[k])}`
      const pair = { shift: i - k, compare: k }
      if (pattern[i] === pattern[k]) {
        k++
        table.push(k)
        i++
        const piece = quoted(pattern.slice(0, k))
        const shared = k === 1 ? `The first letter, ${piece}, is also the last letter` : `The first ${k} letters, ${piece}, are also the last ${k}`
        buildStep(LINE.grow, 'match', `Compare ${what}: they match. ${shared} of ${quoted(pattern.slice(0, i))}, so table[${i - 1}] is ${k}.`, { i, k, ...pair, state: 'match', active: i - 1 })
      } else if (k > 0) {
        const before = k
        k = table[k - 1]
        buildStep(LINE.back, 'fall back', `Compare ${what}: they differ. Fall back to a shorter start: k becomes table[${before - 1}], which is ${k}. i stays at ${i}.`, { i, k, ...pair, state: 'mismatch', active: before - 1 })
      } else {
        table.push(0)
        i++
        buildStep(LINE.zero, 'no match', `Compare ${what}: they differ, and there is no shorter start to try. No start of the pattern ends here, so table[${i - 1}] is 0.`, { i, k, ...pair, state: 'mismatch', active: i - 1 })
      }
    }
  }

  // The search: one comparison each time round, and i never goes back.
  let searchComparisons = 0
  let i = 0
  let k = 0
  searchStep(LINE.ready, 'table ready', `The table is ready: ${table.join(', ')}. Under each letter of the pattern it says how many letters still match if a mismatch comes just after that letter. Now search.`, { i, k, shift: 0, variables: { table: [...table] } })
  while (i < text.length) {
    searchComparisons += 1
    const what = `text[${i}], ${shown(text[i])}, and pattern[${k}], ${shown(pattern[k])}`
    const pair = { shift: i - k, compare: k }
    if (text[i] === pattern[k]) {
      i++
      k++
      searchStep(LINE.step, 'match', `Compare ${what}: they match. ${count(k, 'letter')} ${k === 1 ? 'matches' : 'match'} now; move i on to ${i}.`, { i, k, ...pair, state: 'match' })
      if (k === m) {
        found.push(i - k)
        k = table[m - 1]
        searchStep(LINE.found, 'found', `All ${count(m, 'letter')} match: found at position ${i - m}. To catch a match that overlaps it, k becomes table[${m - 1}], which is ${k}.`, { i, k, shift: i - m, state: 'found', active: m - 1 })
      }
    } else if (k > 0) {
      const before = k
      k = table[k - 1]
      const piece = quoted(pattern.slice(0, k))
      const kept = k === 0 ? 'none of the letters matched can be kept' : k === 1 ? `the last letter matched, ${piece}, is also the pattern's first letter` : `the last ${k} letters matched, ${piece}, are also the pattern's first ${k}`
      searchStep(LINE.fall, 'fall back', `Compare ${what}: they differ. table[${before - 1}] is ${k}: ${kept}, so the pattern jumps ahead to shift ${i - k}. i stays at ${i}.`, { i, k, ...pair, state: 'mismatch', active: before - 1 })
    } else {
      i++
      searchStep(LINE.skip, 'move on', `Compare ${what}: they differ, and nothing is matched, so move i on to ${i}.`, { i, k, ...pair, state: 'mismatch' })
    }
  }

  const naive = naiveSearch(text, pattern)
  const total = buildComparisons + searchComparisons
  searchStep(printLine(at, found), 'print', `The text has been read once, with ${count(total, 'comparison')} in all. ${printedSentence(found)}`, { printed: [printedFor(found)] })

  return recorder.finish(
    { answer: found, text: foundText(pattern, found) },
    {
      counted: `KMP compared two letters ${count(total, 'time')}: ${buildComparisons} to build the table and ${searchComparisons} to search. The naive way, run on the same text, compared ${count(naive.comparisons, 'time')}.`,
    },
  )
}

export default {
  id: 'kmp',
  title: 'KMP: a fall-back table, then a search that never goes back',
  views: ['match', 'variables'],
  inputs: [TEXT, PATTERN],
  presets: [
    { label: 'The example', input: { text: 'abababcab', pattern: 'ababc' } },
    { label: 'Matches that overlap', input: { text: 'aaaaaa', pattern: 'aaa' } },
    { label: 'The slow case for the naive way', input: { text: 'aaaaaaaaaaab', pattern: 'aaaab' } },
    { label: 'A table of zeros', input: { text: 'the cat sat', pattern: 'cat' } },
    { label: 'Pattern longer than the text', input: { text: 'abab', pattern: 'ababa' } },
  ],
  random: randomTextAndPattern,
  complexity: {
    time: 'Building the table takes at most about 2m comparisons and the search at most about 2n, because i never moves back in the text: about 2(n + m) in all, against up to n × m for the naive way.',
    space: 'The fall-back table holds one number for each letter of the pattern: m numbers.',
  },
  trace,
}
