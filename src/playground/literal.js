// Reading values that a learner types for a test of their own: `[3, 1, 2]`,
// `'hello'`, `{ name: 'Ada' }`.
//
// This is a small reader for JavaScript values written out in full, not a way
// of running code: nothing typed here is ever run. It accepts numbers
// (negative, with decimals or an exponent, NaN, Infinity), text in single,
// double or back quotes, true, false, null, undefined, lists and objects whose
// keys are names, text or numbers. A comma after the last item is allowed.

class ReadError extends Error {
  constructor(message, at) {
    super(message)
    this.at = at
  }
}

const WORDS = { true: true, false: false, null: null, undefined, NaN: Number.NaN, Infinity: Number.POSITIVE_INFINITY }
const ESCAPES = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' }
const NUMBER = /[+-]?(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?/y
const NAME = /[A-Za-z_$][\w$]*/y

function reader(text) {
  let at = 0

  const fail = (message) => {
    throw new ReadError(message, at)
  }

  function skip() {
    while (at < text.length) {
      if (/\s/.test(text[at])) at += 1
      else if (text.startsWith('//', at)) {
        while (at < text.length && text[at] !== '\n') at += 1
      } else if (text.startsWith('/*', at)) {
        const end = text.indexOf('*/', at + 2)
        if (end < 0) fail('A comment is opened with /* but never closed.')
        at = end + 2
      } else break
    }
  }

  function readString() {
    const mark = text[at]
    const start = at
    at += 1
    let out = ''
    while (at < text.length && text[at] !== mark) {
      const char = text[at]
      if (mark === '`' && char === '$' && text[at + 1] === '{') fail('Text in back quotes may not hold ${...} here: write the value itself.')
      if (char === '\n' && mark !== '`') fail('Text in quotation marks must close on the same line.')
      if (char === '\\') {
        const next = text[at + 1]
        if (next === undefined) break
        if (next === 'u') {
          const hex = text.slice(at + 2, at + 6)
          if (!/^[\da-fA-F]{4}$/.test(hex)) fail('After \\u come four hexadecimal digits, such as \\u00e9.')
          out += String.fromCharCode(Number.parseInt(hex, 16))
          at += 6
          continue
        }
        out += ESCAPES[next] ?? next
        at += 2
        continue
      }
      out += char
      at += 1
    }
    if (at >= text.length) {
      at = start
      fail(`This text is opened with ${mark} but never closed.`)
    }
    at += 1
    return out
  }

  function readList() {
    at += 1
    const items = []
    skip()
    while (text[at] !== ']') {
      if (at >= text.length) fail('This list is opened with [ but never closed with ].')
      items.push(readValue())
      skip()
      if (at >= text.length) fail('This list is opened with [ but never closed with ].')
      if (text[at] === ',') {
        at += 1
        skip()
      } else if (text[at] !== ']') fail('Expected a comma or ] after this item.')
    }
    at += 1
    return items
  }

  function readKey() {
    const char = text[at]
    if (char === "'" || char === '"' || char === '`') return readString()
    NAME.lastIndex = at
    const name = NAME.exec(text)?.[0]
    if (name) {
      at += name.length
      return name
    }
    NUMBER.lastIndex = at
    const number = NUMBER.exec(text)?.[0]
    if (number) {
      at += number.length
      return String(Number(number.replaceAll('_', '')))
    }
    return fail('Expected a key: a name, or text in quotation marks.')
  }

  function readObject() {
    at += 1
    const object = {}
    skip()
    while (text[at] !== '}') {
      if (at >= text.length) fail('This object is opened with { but never closed with }.')
      const key = readKey()
      skip()
      if (text[at] !== ':') fail(`Expected a colon after the key ${key}.`)
      at += 1
      skip()
      object[key] = readValue()
      skip()
      if (at >= text.length) fail('This object is opened with { but never closed with }.')
      if (text[at] === ',') {
        at += 1
        skip()
      } else if (text[at] !== '}') fail('Expected a comma or } after this value.')
    }
    at += 1
    return object
  }

  function readValue() {
    skip()
    if (at >= text.length) fail('A value is missing.')
    const char = text[at]
    if (char === '[') return readList()
    if (char === '{') return readObject()
    if (char === "'" || char === '"' || char === '`') return readString()

    NUMBER.lastIndex = at
    const number = NUMBER.exec(text)?.[0]
    if (number && /\d/.test(number)) {
      at += number.length
      return Number(number.replaceAll('_', ''))
    }

    const sign = char === '-' || char === '+' ? char : ''
    NAME.lastIndex = at + sign.length
    const word = NAME.exec(text)?.[0]
    if (word && Object.hasOwn(WORDS, word) && (!sign || word === 'Infinity' || word === 'NaN')) {
      at += sign.length + word.length
      const value = WORDS[word]
      return sign === '-' ? -value : value
    }
    if (word) fail(`${sign}${word} is not a value that can be written here. Text needs quotation marks: '${word}'.`)
    return fail(`Unexpected ${JSON.stringify(char)}.`)
  }

  return {
    readValue,
    skip,
    get at() {
      return at
    },
    set at(value) {
      at = value
    },
    get done() {
      return at >= text.length
    },
    fail,
  }
}

/** Where a reading error happened, in words: "at the very start", "after `[3, 1`". */
function describePosition(text, at) {
  if (at <= 0) return ''
  const before = text.slice(0, at).trimEnd()
  const shown = before.length > 24 ? `...${before.slice(-24)}` : before
  return ` (after ${shown})`
}

function attempt(text, read) {
  try {
    return { ok: true, value: read() }
  } catch (error) {
    if (!(error instanceof ReadError)) throw error
    return { ok: false, error: `${error.message}${describePosition(text, error.at)}` }
  }
}

/** Reads one value. Returns { ok: true, value } or { ok: false, error }. */
export function parseValue(text) {
  const source = String(text)
  const read = reader(source)
  return attempt(source, () => {
    const value = read.readValue()
    read.skip()
    if (!read.done) read.fail('There is something after the value. Write one value only.')
    return value
  })
}

/**
 * Reads the arguments of a function call: values separated by commas, as
 * they would be written between the brackets. `3, [1, 2]` is two arguments.
 * Nothing at all means no arguments. Returns { ok: true, value: [...] } or { ok: false, error }.
 */
export function parseArguments(text) {
  const source = String(text)
  const read = reader(source)
  return attempt(source, () => {
    const values = []
    read.skip()
    while (!read.done) {
      values.push(read.readValue())
      read.skip()
      if (read.done) break
      if (source[read.at] !== ',') read.fail('Expected a comma between two arguments.')
      read.at += 1
      read.skip()
      if (read.done) read.fail('An argument is missing after the last comma.')
    }
    return values
  })
}
