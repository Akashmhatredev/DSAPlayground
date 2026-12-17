// What can be learned about a learner's code by reading it, before or after
// it runs: whether it tries to load other files, and on which line a syntax
// error is. Uses the same JavaScript grammar as the editor (Lezer), which
// tells code apart from text and comments, so `'import'` in a string is fine.
import { parser } from '@lezer/javascript'

/** The line (from 1) that holds a position in the text. */
export function lineAt(code, position) {
  let line = 1
  for (let index = 0; index < position && index < code.length; index += 1) if (code[index] === '\n') line += 1
  return line
}

/** How many lines the code has. */
export function lineCount(code) {
  return code.split('\n').length
}

/**
 * Looks for ways of loading other files: an `import` statement, `import(...)`
 * or `import.meta`. The playground runs one piece of code on its own, so
 * these are refused before anything runs. Returns { line, kind } or null.
 */
export function findImport(code) {
  let found = null
  parser.parse(code).iterate({
    enter(node) {
      if (found) return false
      const kind = { ImportDeclaration: 'statement', DynamicImport: 'call', ImportMeta: 'meta' }[node.name]
      if (kind) {
        found = { line: lineAt(code, node.from), kind }
        return false
      }
      return undefined
    },
  })
  return found
}

/**
 * The line of the first thing the grammar cannot read, or null when it reads
 * everything. JavaScript itself does not say where a syntax error is when
 * code is built with `new Function`, so this is how the line is found.
 */
export function findSyntaxErrorLine(code, message = '', { given = [] } = {}) {
  let position = null
  parser.parse(code).iterate({
    enter(node) {
      if (position !== null) return false
      if (node.type.isError) {
        position = node.from
        return false
      }
      return undefined
    },
  })
  if (position !== null) return lineAt(code, position)

  // Some mistakes read fine to the grammar and are caught by JavaScript's own
  // rules. The commonest is declaring the same name twice: point at the
  // second. A value that was set for the learner counts as declared already.
  const declared = message.match(/Identifier '([\w$]+)' has already been declared/)
  if (declared) {
    const pattern = new RegExp(`\\b(?:let|const|var|function|class)\\s+${declared[1].replace(/\$/g, '\\$')}\\b`, 'g')
    const matches = [...code.matchAll(pattern)]
    const second = given.includes(declared[1]) ? matches[0] : matches[1]
    if (second) return lineAt(code, second.index)
  }
  return null
}
