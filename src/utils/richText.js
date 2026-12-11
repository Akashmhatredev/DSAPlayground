// Lesson text is written as plain strings with two kinds of marking:
//
//   **word**   a word being introduced, or stressed
//   `code`     a piece of code inside a sentence
//
// Nothing else is special, and no HTML is ever read out of lesson text. The
// text is split into pieces here and each piece is rendered as its own
// element, so a lesson cannot inject markup into the page.

const MARKED = /\*\*([^*]+)\*\*|`([^`]+)`/g

/** Splits a string into pieces: { type: 'text' | 'strong' | 'code', text }. */
export function parseInline(text) {
  const pieces = []
  let end = 0

  for (const match of text.matchAll(MARKED)) {
    if (match.index > end) pieces.push({ type: 'text', text: text.slice(end, match.index) })
    pieces.push(match[1] === undefined ? { type: 'code', text: match[2] } : { type: 'strong', text: match[1] })
    end = match.index + match[0].length
  }

  if (end < text.length) pieces.push({ type: 'text', text: text.slice(end) })
  return pieces
}

/** The same string with its markings removed: what a reader actually reads. */
export function plainText(text) {
  return parseInline(text)
    .map((piece) => piece.text)
    .join('')
}

/**
 * Markings left over after splitting: a `**` or a backtick with no partner.
 * Returns a description of the first problem, or null when the text is clean.
 */
export function inlineProblem(text) {
  const unmarked = parseInline(text)
    .filter((piece) => piece.type === 'text')
    .map((piece) => piece.text)
    .join(' ')

  if (unmarked.includes('**')) return 'has ** without a matching **'
  if (unmarked.includes('`')) return 'has a backtick without a matching backtick'
  return null
}

/** How many words a string has once its markings are removed. */
export function countWords(text) {
  return plainText(text).split(/\s+/).filter(Boolean).length
}
