// A small JavaScript tokenizer for colouring code samples.
//
// It does not parse JavaScript; it only splits source text into coloured
// pieces. The one hard guarantee, covered by tests, is that joining the pieces
// gives back the exact input, so highlighting can never change what the
// learner reads.

const KEYWORDS = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default',
  'delete', 'do', 'else', 'export', 'extends', 'finally', 'for', 'from', 'function', 'if', 'import',
  'in', 'instanceof', 'let', 'new', 'of', 'return', 'static', 'super', 'switch', 'this', 'throw',
  'try', 'typeof', 'var', 'void', 'while', 'yield',
])

const LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity'])

// After one of these words a "/" starts a regular expression, not a division.
const EXPRESSION_KEYWORDS = new Set([
  'await', 'case', 'delete', 'do', 'else', 'in', 'instanceof', 'new', 'of', 'return', 'throw',
  'typeof', 'void', 'yield',
])

const WHITESPACE = /\s+/y
const IDENTIFIER = /[A-Za-z_$][\w$]*/y
const NUMBER =
  /0[xX][\da-fA-F_]+n?|0[bB][01_]+n?|0[oO][0-7_]+n?|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?/y
const OPERATOR = /[+\-*%=&|^!<>?:~.]+/y
const REGEX_FLAGS = /[a-z]*/y

function match(pattern, source, index) {
  pattern.lastIndex = index
  return pattern.exec(source)?.[0] ?? ''
}

/** Reads a quoted string starting at `index`. An unclosed string ends at the line break. */
function readString(source, index) {
  const quote = source[index]
  let end = index + 1
  while (end < source.length && source[end] !== quote && source[end] !== '\n') {
    end += source[end] === '\\' ? 2 : 1
  }
  const closed = source[end] === quote
  return source.slice(index, Math.min(closed ? end + 1 : end, source.length))
}

/** Reads a regular expression literal, or returns '' when the "/" is not one. */
function readRegex(source, index) {
  let end = index + 1
  let inClass = false
  while (end < source.length) {
    const char = source[end]
    if (char === '\n') return ''
    if (char === '\\') end += 1
    else if (char === '[') inClass = true
    else if (char === ']') inClass = false
    else if (char === '/' && !inClass) {
      return source.slice(index, end + 1) + match(REGEX_FLAGS, source, end + 1)
    }
    end += 1
  }
  return ''
}

/**
 * Splits JavaScript source into tokens.
 * @param {string} source
 * @returns {{ type: string, text: string }[]} Types: keyword, literal, string,
 *   number, comment, regex, function, punctuation, plain.
 */
export function tokenizeJs(source) {
  const tokens = []
  let index = 0
  let previous = null // the last token that was not whitespace or a comment

  const push = (type, text) => {
    if (!text) return
    tokens.push({ type, text })
    index += text.length
    if (type !== 'comment' && !(type === 'plain' && !text.trim())) previous = { type, text }
  }

  const regexMayStart = () => {
    if (!previous) return true
    if (previous.type === 'keyword') return EXPRESSION_KEYWORDS.has(previous.text)
    return previous.type === 'punctuation' && ![')', ']', '}'].includes(previous.text)
  }

  // Reads a template literal. The text parts are strings; each ${ ... } part is
  // tokenized as code, so expressions inside a template are coloured too.
  const readTemplate = () => {
    let end = index + 1
    while (end < source.length) {
      if (source[end] === '\\') {
        end += 2
      } else if (source[end] === '`') {
        push('string', source.slice(index, end + 1))
        return
      } else if (source[end] === '$' && source[end + 1] === '{') {
        push('string', source.slice(index, end))
        push('punctuation', '${')
        scan(true)
        if (source[index] === '}') push('punctuation', '}')
        end = index
      } else {
        end += 1
      }
    }
    push('string', source.slice(index))
  }

  // Tokenizes code from `index`. Inside a template expression it stops at the
  // closing brace that ends the expression, leaving that brace unread.
  function scan(insideTemplate) {
    let depth = 0

    while (index < source.length) {
      const char = source[index]
      const next = source[index + 1]

      const space = match(WHITESPACE, source, index)
      if (space) {
        push('plain', space)
      } else if (char === '/' && next === '/') {
        const lineEnd = source.indexOf('\n', index)
        push('comment', source.slice(index, lineEnd === -1 ? source.length : lineEnd))
      } else if (char === '/' && next === '*') {
        const close = source.indexOf('*/', index + 2)
        push('comment', source.slice(index, close === -1 ? source.length : close + 2))
      } else if (char === '"' || char === "'") {
        push('string', readString(source, index))
      } else if (char === '`') {
        readTemplate()
      } else if (/\d/.test(char) || (char === '.' && /\d/.test(next ?? ''))) {
        push('number', match(NUMBER, source, index))
      } else if (match(IDENTIFIER, source, index)) {
        const word = match(IDENTIFIER, source, index)
        // A word after a dot is a property name, even if it spells a keyword.
        const afterDot =
          previous?.type === 'punctuation' && previous.text.endsWith('.') && previous.text !== '...'
        const rest = source.slice(index + word.length)
        if (!afterDot && KEYWORDS.has(word)) push('keyword', word)
        else if (!afterDot && LITERALS.has(word)) push('literal', word)
        else if (/^\s*\(/.test(rest)) push('function', word)
        else push('plain', word)
      } else if (char === '/') {
        const regex = regexMayStart() ? readRegex(source, index) : ''
        if (regex) push('regex', regex)
        else push('punctuation', source[index + 1] === '=' ? '/=' : '/')
      } else if (insideTemplate && char === '}' && depth === 0) {
        return
      } else if (match(OPERATOR, source, index)) {
        push('punctuation', match(OPERATOR, source, index))
      } else {
        if (char === '{') depth += 1
        if (char === '}') depth -= 1
        push('punctuation', char)
      }
    }
  }

  scan(false)
  return tokens
}

const tokenizers = {
  javascript: tokenizeJs,
  js: tokenizeJs,
}

/** True when code in this language can be coloured. */
export function canHighlight(language) {
  return Object.hasOwn(tokenizers, language)
}

/**
 * Tokenizes source and groups the tokens by line, splitting any token that
 * spans a line break (a block comment, a template literal). A language with no
 * tokenizer comes back as plain lines.
 * @returns {{ type: string, text: string }[][]} One array of tokens per line.
 */
export function tokenizeLines(source, language = 'javascript') {
  const tokens = canHighlight(language) ? tokenizers[language](source) : [{ type: 'plain', text: source }]
  const lines = [[]]

  for (const { type, text } of tokens) {
    text.split('\n').forEach((piece, position) => {
      if (position > 0) lines.push([])
      if (piece) lines.at(-1).push({ type, text: piece })
    })
  }

  return lines
}
