// The Z-algorithm, from its lesson. The pattern and the text are joined
// with a bar between them, s = pattern + '|' + text, and for every position
// i of s the Z value is how many letters from i match the start of s. The
// box [left, right) is the stretch furthest to the right known to match the
// start of s: a position inside it reuses an earlier Z value instead of
// comparing again. A Z value equal to the pattern's length, after the bar,
// is a place the pattern starts in the text.
import { count, listInWords } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { foundText, PATTERN, printCode, printedFor, placesInWords, printedSentence, printLine, quoted, randomTextAndPattern, shown, TEXT } from '../stringsOps'
import { createRecorder } from '../trace'

function trace({ text, pattern }) {
  const code = `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

function search(text, pattern) {
  const s = pattern + '|' + text
  const z = zValues(s)
  const found = []
  for (let i = pattern.length + 1; i < s.length; i++) {
    if (z[i] === pattern.length) {
      found.push(i - pattern.length - 1)
    }
  }
  return found
}

${printCode(`search('${text}', '${pattern}')`)}`
  const at = lineFinder(code)
  const LINE = {
    start: at('const found = search('),
    joined: at("const s = pattern + '|' + text"),
    first: at('const z = [0]'),
    reuse: at('length = Math.min(right - i, z[i - left])'),
    compare: at('while (i + length < s.length'),
    push: at('z.push(length)'),
    box: at('right = i + length'),
    check: at('if (z[i] === pattern.length)'),
    found: at('found.push(i - pattern.length - 1)'),
  }
  const recorder = createRecorder({ code })
  const s = `${pattern}|${text}`
  const m = pattern.length
  const z = [0]
  const found = []
  let left = 0
  let right = 0
  const padded = () => Array.from({ length: s.length }, (unused, index) => (index < z.length ? z[index] : null))
  const step = (line, operation, note, { i = null, length = null, compare = null, state = null, variables = null, printed = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: variables ?? (i === null ? { left, right } : { i, length, left, right }),
      match: {
        text: s,
        pattern: s,
        shift: i,
        compare,
        matched: length ?? 0,
        state,
        table: { name: 'z', values: padded(), under: 'text', active: i },
        window: right > left ? [left, right - 1] : null,
        textName: 's',
        patternName: 's, slid',
        // The places found so far, where they sit in s, each as long as the pattern.
        found: found.map((place) => place + pattern.length + 1),
        foundLength: pattern.length,
      },
      printed,
    })

  step(LINE.start, 'start', `Look for ${quoted(pattern)} in ${quoted(text)}.`, { variables: {} })
  step(LINE.joined, 'join', `Join them as s = ${quoted(s)}. The bar is in neither, so no match of the start of s can run past it into the text.`, { variables: { s } })
  step(LINE.first, 'start z', `z[0] is left at 0: all of s matches itself, which says nothing. For every other i, z[i] will be how many letters from i match the start of s, shown by sliding s along itself.`, { variables: { z: [0] } })

  let comparisons = 0
  let reused = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
      reused += length
      step(
        LINE.reuse,
        'reuse',
        `i = ${i} is inside the box, positions ${left} to ${right - 1}, which matches s from 0 to ${right - left - 1}. So s from ${i} starts like s from ${i - left}, and z[${i - left}] is ${z[i - left]}: length starts at the smaller of ${right - i} and ${z[i - left]}, which is ${length}, without comparing a letter.`,
        { i, length },
      )
    }
    while (i + length < s.length) {
      comparisons += 1
      const placed = length === 0 && !(i < right) ? `i = ${i}: slide s to start under position ${i}. ` : ''
      const what = `Compare s[${length}], ${shown(s[length])}, with s[${i + length}], ${shown(s[i + length])}`
      if (s[length] !== s[i + length]) {
        step(LINE.compare, 'mismatch', `${placed}${what}: they differ, so the match from ${i} is ${count(length, 'letter')} long.`, { i, length, compare: length, state: 'mismatch' })
        break
      }
      step(LINE.compare, 'match', `${placed}${what}: they match.`, { i, length, compare: length, state: 'match' })
      length++
    }
    const ended = i + length === s.length ? `s ends here, so z[${i}] is ${length}.` : `z[${i}] is ${length}.`
    z.push(length)
    const meaning = i > m && length === m ? ` That is the pattern's length: the pattern starts at text position ${i} − ${m + 1} = ${i - m - 1}.` : ''
    if (i + length > right) {
      const before = right
      left = i
      right = i + length
      const moved =
        length === 0
          ? `i + length, ${i}, is past right, ${before}, so left and right both become ${i}: the box is empty for now.`
          : `The match reaches past the box's end, so the box moves: positions ${left} to ${right - 1} match the start of s.`
      step(LINE.box, 'move box', `${ended}${meaning} ${moved}`, { i, length })
    } else {
      step(LINE.push, 'record', `${ended}${meaning}`, { i, length })
    }
  }

  for (let i = m + 1; i < s.length; i++) if (z[i] === m) found.push(i - m - 1)
  const where = found.map((position) => String(position + m + 1))
  step(
    found.length ? LINE.found : LINE.check,
    'read z',
    found.length
      ? `After the bar, z equals ${m}, the pattern's length, at i = ${listInWords(where)}. Taking away ${m + 1}, the letters before the text, gives the places found: ${placesInWords(found)}.`
      : `After the bar, no Z value equals ${m}, the pattern's length: the pattern does not appear in the text.`,
    { variables: { found: [...found] } },
  )
  step(printLine(at, found), 'print', printedSentence(found), { variables: { found: [...found] }, printed: [printedFor(found)] })

  return recorder.finish(
    { answer: found, text: foundText(pattern, found) },
    { counted: `${count(comparisons, 'comparison')} of two letters to work out ${count(s.length - 1, 'Z value')}; ${count(reused, 'letter')} reused from the box without comparing.` },
  )
}

export default {
  id: 'z-algorithm',
  title: 'The Z-algorithm: how far each place matches the start',
  views: ['match', 'variables'],
  inputs: [TEXT, PATTERN],
  presets: [
    { label: 'The example', input: { text: 'abababa', pattern: 'aba' } },
    { label: 'Repeated letters', input: { text: 'aaaaaa', pattern: 'aa' } },
    { label: 'A long box', input: { text: 'abcabcabc', pattern: 'abcab' } },
    { label: 'Not there at all', input: { text: 'hello world', pattern: 'xyz' } },
    { label: 'Pattern longer than the text', input: { text: 'abab', pattern: 'ababa' } },
  ],
  random: randomTextAndPattern,
  complexity: {
    time: 'Every comparison that matches pushes the end of the box further right, and it never moves back, so all the Z values of s take at most about 2 × (n + m) comparisons.',
    space: 'One Z value for every letter of s, the pattern and the text joined: n + m + 1 numbers.',
  },
  trace,
}
