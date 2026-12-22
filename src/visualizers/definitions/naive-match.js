// Pattern matching the slow way, from the lesson that introduces pattern
// matching: put the pattern at every shift along the text in turn, and
// compare letter by letter until two letters differ or the whole pattern
// matches. Every place it starts is found, overlapping ones included.
import { count } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { foundText, PATTERN, printCode, printedFor, printedSentence, printLine, quoted, randomTextAndPattern, shown, TEXT } from '../stringsOps'
import { createRecorder } from '../trace'

function trace({ text, pattern }) {
  const code = `function search(text, pattern) {
  const found = []
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    let j = 0
    while (j < pattern.length && text[shift + j] === pattern[j]) {
      j++
    }
    if (j === pattern.length) {
      found.push(shift)
    }
  }
  return found
}

${printCode(`search('${text}', '${pattern}')`)}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const m = pattern.length
  const last = text.length - m
  const found = []
  let comparisons = 0
  const step = (line, operation, note, { shift = null, j = null, state = null, printed = [], before = false } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: before ? {} : shift === null ? { found: [...found] } : { shift, j, found: [...found] },
      match: { text, pattern, shift, compare: state === 'match' || state === 'mismatch' ? j : null, matched: state === 'found' ? m : (j ?? 0), state, found: [...found] },
      printed,
    })

  step(
    at('const found = search('),
    'start',
    last < 0
      ? `Look for ${quoted(pattern)} in ${quoted(text)}. The pattern has ${count(m, 'letter')} and the text only ${text.length}: there is no shift to try.`
      : `Look for ${quoted(pattern)} in ${quoted(text)}: put the pattern at every shift from 0 to ${last} and compare letter by letter.`,
    { before: true },
  )
  for (let shift = 0; shift <= last; shift++) {
    let j = 0
    while (j < m) {
      comparisons += 1
      const placed = j === 0 ? `Shift ${shift}: the pattern starts under text letter ${shift}. ` : ''
      const what = `Compare pattern letter ${j}, ${shown(pattern[j])}, with text letter ${shift + j}, ${shown(text[shift + j])}`
      if (text[shift + j] !== pattern[j]) {
        const next = shift < last ? 'Slide the pattern one place to the right.' : 'That was the last shift.'
        step(at('while (j < pattern.length'), 'mismatch', `${placed}${what}: they differ. ${next}`, { shift, j, state: 'mismatch' })
        break
      }
      const then = j < m - 1 ? 'so move on to the next letter' : 'and that was the last letter of the pattern'
      step(at('while (j < pattern.length'), 'match', `${placed}${what}: they match, ${then}.`, { shift, j, state: 'match' })
      j++
    }
    if (j === m) {
      found.push(shift)
      const next = shift < last ? ' Slide on one place: another match may overlap this one.' : ''
      step(at('found.push(shift)'), 'found', `All ${count(m, 'letter')} match: the pattern is found at position ${shift}.${next}`, { shift, j, state: 'found' })
    }
  }
  const printed = [printedFor(found)]
  step(printLine(at, found), 'print', last < 0 ? `There was no shift to try. ${printedSentence(found)}` : `Every shift has been tried, with ${count(comparisons, 'comparison')} of two letters. ${printedSentence(found)}`, { printed })

  return recorder.finish(
    { answer: found, text: foundText(pattern, found) },
    { counted: `${count(comparisons, 'comparison')} of two letters, over ${count(Math.max(last + 1, 0), 'shift')} of the pattern.` },
  )
}

export default {
  id: 'naive-match',
  title: 'Pattern matching the slow way: try every shift',
  views: ['match', 'variables'],
  inputs: [TEXT, PATTERN],
  presets: [
    { label: 'The example', input: { text: 'abracadabra', pattern: 'abra' } },
    { label: 'Matches that overlap', input: { text: 'abababa', pattern: 'aba' } },
    { label: 'The slow case', input: { text: 'aaaaaaaaaaab', pattern: 'aaaab' } },
    { label: 'Not there at all', input: { text: 'hello world', pattern: 'xyz' } },
    { label: 'Pattern longer than the text', input: { text: 'cat', pattern: 'catch' } },
  ],
  random: randomTextAndPattern,
  complexity: {
    time: 'Every shift from 0 to n − m is tried, and each can compare up to m letters: up to (n − m + 1) × m comparisons, about n × m when the pattern is long.',
    space: 'Only the shift, the count of letters matched and the list of places found are kept.',
  },
  trace,
}
