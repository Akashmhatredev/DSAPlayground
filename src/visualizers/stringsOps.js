// What the four pattern-matching visualizers share (naive-match, kmp,
// rabin-karp, z-algorithm): their two fields, the lines that call the search
// and print what it found, the sentences that say where the pattern is, a
// repeatable way of making texts in which the pattern can be found, and the
// naive search itself, run without recording so that a faster way can be
// compared with it on the same text.
import { count, listInWords } from '@/utils/words'
import { randomInteger } from './inputs'

export const TEXT = { name: 'text', label: 'The text', kind: 'text', minLength: 1, maxLength: 12, hint: '1 to 12 letters and spaces: the text to search in.' }
export const PATTERN = { name: 'pattern', label: 'The pattern', kind: 'text', minLength: 1, maxLength: 5, hint: '1 to 5 letters and spaces: what to look for.' }

/** A letter as a note says it: 'a' in quotation marks, or "a space". */
export const shown = (char) => (char === ' ' ? 'a space' : `'${char}'`)

/** A stretch of text as a note says it, in quotation marks. */
export const quoted = (text) => `'${text}'`

/** The lines that call the search and print what it found. `call` is the call, such as search('abc', 'b'). */
export const printCode = (call) => `const found = ${call}
if (found.length === 0) {
  console.log('not found')
} else {
  console.log('found at ' + found.join(', '))
}`

/** What those lines print. */
export const printedFor = (found) => (found.length === 0 ? 'not found' : `found at ${found.join(', ')}`)

/** The line of `code` that prints, for the last step. */
export const printLine = (at, found) => (found.length === 0 ? at("console.log('not found')") : at("console.log('found at '"))

/** Every place the pattern starts, as a sentence: the result of every matcher. */
export function foundText(pattern, found) {
  if (found.length === 0) return `The pattern ${quoted(pattern)} does not appear in the text.`
  return `The pattern ${quoted(pattern)} appears ${count(found.length, 'time')}, at ${found.length === 1 ? 'position' : 'positions'} ${listInWords(found.map(String))}.`
}

/** The places found, as a list in words: "0, 2 and 4". */
export const placesInWords = (found) => listInWords(found.map(String))

/** What the last step prints, as a sentence. */
export function printedSentence(found) {
  if (found.length === 0) return "Print 'not found'."
  return `Print the ${found.length === 1 ? 'place' : 'places'} found: ${placesInWords(found)}.`
}

/**
 * The naive search, run without recording: every shift, letter by letter
 * until a mismatch. Returns the places found and the letter comparisons made.
 */
export function naiveSearch(text, pattern) {
  const found = []
  let comparisons = 0
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    let j = 0
    while (j < pattern.length) {
      comparisons += 1
      if (text[shift + j] !== pattern[j]) break
      j++
    }
    if (j === pattern.length) found.push(shift)
  }
  return { found, comparisons }
}

const POOLS = ['ab', 'abc', 'aab', 'abcd', 'ab ']

/** A random text and pattern over a few letters, so that matches, and matches that overlap, are common. */
export function randomTextAndPattern() {
  const pool = POOLS[randomInteger(0, POOLS.length - 1)]
  const letter = () => pool[randomInteger(0, pool.length - 1)]
  // Spaces are kept inside: a field drops them at either end.
  const tidy = (made) => made.replace(/^ +| +$/g, '') || 'a'
  const text = tidy(Array.from({ length: randomInteger(1, 12) }, letter).join(''))
  const length = randomInteger(1, 5)
  // Half the time the pattern is a piece of the text, so that there is something to find.
  if (randomInteger(0, 1) === 0 && length <= text.length) {
    const start = randomInteger(0, text.length - length)
    return { text, pattern: tidy(text.slice(start, start + length)) }
  }
  return { text, pattern: tidy(Array.from({ length }, letter).join('')) }
}
