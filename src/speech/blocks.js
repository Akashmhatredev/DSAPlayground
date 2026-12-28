// What is read aloud, worked out from the page itself.
//
// Reading aloud says the text the learner sees, in the order they see it:
// headings, paragraphs, list items, captions and the parts of a definition.
// It leaves out what does not make sense spoken: code, tables, visualizers,
// quizzes and editors (each of which has its own way of being used), text
// hidden from the page, and the labels of buttons. Each element read is one
// block; the reader highlights a block while it says it.

/** The elements that are read, each as one block. */
export const READABLE = 'h1, h2, h3, h4, p, li, dt, dd, figcaption, blockquote'

/** Elements whose insides are never read. */
export const SKIPPED = [
  'pre',
  'table',
  'button',
  'form',
  'nav',
  'dialog',
  '.code-block',
  '.viz',
  '.lesson-viz',
  '.quiz',
  '.workspace',
  '.sr-only',
  '[aria-hidden="true"]',
  '[hidden]',
  '[data-read-skip]',
].join(', ')

/** Parts of a block left out of what is said: button labels, hidden text, drawings. */
const SILENT = 'button, svg, .sr-only, [aria-hidden="true"], [data-read-skip]'

/** True when an element sits inside a closed disclosure (other than its summary), so it is not on screen. */
function isFolded(element) {
  const details = element.closest('details:not([open])')
  return Boolean(details && !element.closest('summary'))
}

/** The words of a block as they are shown, without button labels or hidden text, spaces tidied. */
export function readableText(element) {
  const copy = element.cloneNode(true)
  for (const silent of copy.querySelectorAll(SILENT)) silent.remove()
  return copy.textContent.replace(/\s+/g, ' ').trim()
}

const follows = (anchor, element) => Boolean(anchor.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)

/**
 * The blocks inside `root`, in page order: [{ element, text }].
 *
 *   from   start at this element (it, what it holds, and what follows it)
 *   after  start after this element and what it holds
 *
 * An element that holds another readable element is not read itself; what
 * it holds is (a list item made of paragraphs is read paragraph by paragraph).
 */
export function readableBlocks(root, { from = null, after = null } = {}) {
  if (!root) return []
  const candidates = [...(root.matches?.(READABLE) ? [root] : []), ...root.querySelectorAll(READABLE)].filter(
    (element) => !element.closest(SKIPPED) && !isFolded(element),
  )
  const leaves = candidates.filter((element) => !candidates.some((other) => other !== element && element.contains(other)))

  return leaves
    .filter((element) => !from || from === element || from.contains(element) || follows(from, element))
    .filter((element) => !after || (after !== element && !after.contains(element) && follows(after, element)))
    .map((element) => ({ element, text: readableText(element) }))
    .filter((block) => block.text.length > 0)
}

/**
 * A block's text in pieces of at most about `max` characters, split between
 * sentences where it can be. Some browsers stop speaking part way through a
 * long piece of text, so long paragraphs are said a sentence or two at a time.
 */
export function splitSentences(text, max = 200) {
  const sentences = text.split(/(?<=[.!?:;])\s+(?=\S)/)
  const pieces = []
  let current = ''
  const push = (piece) => {
    if (piece) pieces.push(piece)
  }
  for (const sentence of sentences) {
    if (sentence.length > max) {
      push(current)
      current = ''
      // A very long sentence is cut between words.
      let rest = sentence
      while (rest.length > max) {
        const cut = rest.lastIndexOf(' ', max) > max / 2 ? rest.lastIndexOf(' ', max) : max
        push(rest.slice(0, cut).trim())
        rest = rest.slice(cut).trim()
      }
      current = rest
    } else if (current && current.length + 1 + sentence.length > max) {
      push(current)
      current = sentence
    } else {
      current = current ? `${current} ${sentence}` : sentence
    }
  }
  push(current)
  return pieces
}
