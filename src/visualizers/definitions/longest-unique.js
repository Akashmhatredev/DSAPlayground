// The longest stretch of a word with no letter repeated, from the lesson on
// variable-size sliding windows. The window grows at its end one letter at a
// time and, when a letter would repeat, shrinks from its start until it no
// longer does. A Set holds the letters inside the window.
import { lineFinder } from '../codeLines'
import { createRecorder } from '../trace'

const TEXT = { name: 'text', label: 'The text', kind: 'text', minLength: 0, maxLength: 12, hint: 'Up to 12 letters. A space counts as a character too.' }

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

/** Brute force: from every start, read on until a letter repeats. Counts the letters it reads. */
export function everyStart(text) {
  let best = 0
  let reads = 0
  for (let start = 0; start < text.length; start++) {
    const seen = new Set()
    for (let end = start; end < text.length; end++) {
      reads += 1
      if (seen.has(text[end])) break
      seen.add(text[end])
      best = Math.max(best, end - start + 1)
    }
  }
  return { best, reads }
}

function trace({ text }) {
  const code = `function longest(text) {
  const inWindow = new Set()
  let start = 0
  let best = 0
  for (let end = 0; end < text.length; end++) {
    while (inWindow.has(text[end])) {
      inWindow.delete(text[start])
      start++
    }
    inWindow.add(text[end])
    best = Math.max(best, end - start + 1)
  }
  return best
}

console.log(longest('${text}'))
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const inWindow = new Set()
  let start = 0
  let best = 0
  let bestAt = 0
  let moves = 0
  const step = (line, operation, note, { end = null, state = {}, from = start, to = end ?? start - 1, variables = {} } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      strings: [{ name: 'text', text, window: [from, to], ...state, pointers: end === null ? {} : { start, end } }],
      maps: [{ name: 'inWindow', kind: 'set', entries: [...inWindow].map((key) => ({ key })) }],
    })

  step(at("console.log(longest('"), 'call', text.length === 0 ? 'The text is empty: there is nothing to look at.' : `Find the longest stretch of the ${plural(text.length, 'character')} with no character twice.`)
  for (let end = 0; end < text.length; end++) {
    moves += 1
    const char = text[end]
    step(at('while (inWindow.has(text[end]))'), 'check', inWindow.has(char) ? `The window reaches out to ${char} at position ${end}, but ${char} is already inside it.` : `The window reaches out to ${char} at position ${end}. It is not inside the window yet.`, { end, to: end - 1, state: { active: [end] }, variables: { start, end, best } })
    while (inWindow.has(char)) {
      const leaving = text[start]
      inWindow.delete(leaving)
      start++
      moves += 1
      step(at('start++'), 'shrink', `Shrink from the start: ${leaving} leaves the window and start moves to ${start}. ${inWindow.has(char) ? `${char} is still inside.` : `Now ${char} can come in.`}`, { end, to: end - 1, state: { compared: [start - 1] }, variables: { start, end, best } })
    }
    inWindow.add(char)
    step(at('inWindow.add(text[end])'), 'grow', `${char} joins the window: positions ${start} to ${end}, ${plural(end - start + 1, 'character')}.`, { end, state: { changed: [end] }, variables: { start, end, best } })
    if (end - start + 1 > best) {
      best = end - start + 1
      bestAt = start
    }
    step(at('best = Math.max(best, end - start + 1)'), 'best', `The longest so far is ${best}: '${text.slice(bestAt, bestAt + best)}'.`, { end, variables: { start, end, best } })
  }
  const printed = [String(best)]
  recorder.step({ line: at("console.log(longest('"), operation: 'print', note: `Print the answer, ${best}.`, strings: [{ name: 'text', text, window: best ? [bestAt, bestAt + best - 1] : null, done: Array.from({ length: best }, (unused, offset) => bestAt + offset) }], maps: [{ name: 'inWindow', kind: 'set', entries: [...inWindow].map((key) => ({ key })) }], printed })

  const brute = everyStart(text)
  return recorder.finish(
    { answer: best, text: `The longest stretch with no repeat is ${best} long${best ? `: '${text.slice(bestAt, bestAt + best)}'` : ''}. The window's ends moved ${plural(moves, 'time')} in all; brute force, starting again at every position, reads ${plural(brute.reads, 'character')}.` },
    { counted: `The window's ends moved ${plural(moves, 'time')}, never back. Brute force reads ${plural(brute.reads, 'character')} on the same text.` },
  )
}

export default {
  id: 'longest-unique',
  title: 'The longest stretch with no repeat: a window that grows and shrinks',
  views: ['string', 'map', 'variables'],
  inputs: [TEXT],
  presets: [
    { label: 'The example', input: { text: 'abcabcbb' } },
    { label: 'Nothing at all', input: { text: '' } },
    { label: 'One letter again and again', input: { text: 'aaaa' } },
    { label: 'No repeats', input: { text: 'planet' } },
    { label: 'Twelve letters', input: { text: 'pwwkewabcdea' } },
  ],
  random: () => {
    const pool = 'abcdef'
    return { text: Array.from({ length: 3 + Math.floor(Math.random() * 10) }, () => pool[Math.floor(Math.random() * pool.length)]).join('') }
  },
  complexity: {
    time: 'The end moves forward n times and the start at most n times, never back: about 2n moves. Brute force can read about n × n ÷ 2 characters.',
    space: 'The Set holds the letters inside the window: at most one of each different character.',
  },
  trace,
}
