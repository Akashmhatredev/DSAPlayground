// Comparing what a learner's code produced with what a test expects, and
// saying how the two differ in words a beginner can act on.
//
// Two values are the same when they look the same to a person reading them:
//   - numbers by value, with NaN equal to NaN and 0 equal to -0;
//   - lists item by item, in order;
//   - objects key by key, in any order; a key holding undefined counts as missing;
//   - Maps and Sets by their contents;
//   - text, true, false, null and undefined only to themselves.
//
// Like format.js, this runs inside the sandbox after the learner's code, so
// it takes the functions it needs before any learner code runs.
import { formatValue } from './format'

const { keys: ownKeys, getPrototypeOf, prototype: OBJECT_PROTOTYPE } = Object
const { isArray } = Array
const MapClass = Map
const SetClass = Set
const DateClass = Date
const mapEntries = Map.prototype.entries
const mapHas = Map.prototype.has
const mapGet = Map.prototype.get
const setValues = Set.prototype.values
const dateTime = Date.prototype.getTime
const call = (method, target, ...args) => Reflect.apply(method, target, args)

/** The own keys of an object that hold something other than undefined. */
function definedKeys(object) {
  const found = []
  for (const key of ownKeys(object)) if (object[key] !== undefined) found[found.length] = key
  return found
}

function isPlainObject(value) {
  if (typeof value !== 'object' || value === null) return false
  const prototype = getPrototypeOf(value)
  return prototype === null || prototype === OBJECT_PROTOTYPE
}

/** What sort of value this is, in words: "a number", "a list", "text". */
export function kindOf(value) {
  if (value === undefined) return 'undefined'
  if (value === null) return 'null'
  if (typeof value === 'number') return 'a number'
  if (typeof value === 'string') return 'text'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'bigint') return 'a BigInt'
  if (typeof value === 'function') return 'a function'
  if (isArray(value)) return 'a list'
  if (value instanceof MapClass) return 'a Map'
  if (value instanceof SetClass) return 'a Set'
  return 'an object'
}

/**
 * The first place where two values differ, or null when they are the same.
 * `path` is how to reach that place: [2] for the third item of a list,
 * [1, 'name'] for the name in the second item.
 */
export function firstDifference(expected, actual, path = [], seen = []) {
  if (typeof expected === 'number' && typeof actual === 'number') {
    if (expected === actual || (Number.isNaN(expected) && Number.isNaN(actual))) return null
    return { path, expected, actual, reason: 'value' }
  }

  if (typeof expected !== 'object' || expected === null || typeof actual !== 'object' || actual === null) {
    if (expected === actual) return null
    const reason = kindOf(expected) === kindOf(actual) || typeof expected === typeof actual ? 'value' : 'kind'
    return { path, expected, actual, reason }
  }

  // A value that contains itself has been compared already on this path.
  if (seen.includes(expected)) return null
  const inner = [...seen, expected]

  if (isArray(expected) !== isArray(actual)) return { path, expected, actual, reason: 'kind' }

  if (isArray(expected)) {
    const length = Math.min(expected.length, actual.length)
    for (let index = 0; index < length; index += 1) {
      const found = firstDifference(expected[index], actual[index], [...path, index], inner)
      if (found) return found
    }
    if (expected.length !== actual.length) return { path, expected, actual, reason: 'length' }
    return null
  }

  if (expected instanceof DateClass || actual instanceof DateClass) {
    const same = expected instanceof DateClass && actual instanceof DateClass && Object.is(call(dateTime, expected), call(dateTime, actual))
    return same ? null : { path, expected, actual, reason: 'value' }
  }

  if (expected instanceof MapClass || actual instanceof MapClass) {
    if (!(expected instanceof MapClass && actual instanceof MapClass)) return { path, expected, actual, reason: 'kind' }
    if (expected.size !== actual.size) return { path, expected, actual, reason: 'size' }
    for (const [key, item] of call(mapEntries, expected)) {
      if (!call(mapHas, actual, key)) return { path, expected, actual, reason: 'value' }
      const found = firstDifference(item, call(mapGet, actual, key), [...path, key], inner)
      if (found) return found
    }
    return null
  }

  if (expected instanceof SetClass || actual instanceof SetClass) {
    if (!(expected instanceof SetClass && actual instanceof SetClass)) return { path, expected, actual, reason: 'kind' }
    if (expected.size !== actual.size) return { path, expected, actual, reason: 'size' }
    const others = [...call(setValues, actual)]
    for (const item of call(setValues, expected)) {
      if (!others.some((other) => firstDifference(item, other, [], inner) === null)) return { path, expected, actual, reason: 'value' }
    }
    return null
  }

  if (isPlainObject(expected) !== isPlainObject(actual)) return { path, expected, actual, reason: 'kind' }

  const expectedKeys = definedKeys(expected)
  const actualKeys = definedKeys(actual)
  for (const key of expectedKeys) {
    if (!actualKeys.includes(key)) return { path: [...path, key], expected: expected[key], actual: undefined, reason: 'missing' }
    const found = firstDifference(expected[key], actual[key], [...path, key], inner)
    if (found) return found
  }
  for (const key of actualKeys) {
    if (!expectedKeys.includes(key)) return { path: [...path, key], expected: undefined, actual: actual[key], reason: 'extra' }
  }
  return null
}

/** True when the two values are the same by the rules above. */
export function sameValue(expected, actual) {
  return firstDifference(expected, actual) === null
}

/** A path as it would be written after a variable: [2], [1].name, ['my key']. */
export function formatPath(path) {
  return path
    .map((step) => (typeof step === 'number' ? `[${step}]` : /^[A-Za-z_$][\w$]*$/.test(step) ? `.${step}` : `[${formatValue(step, { quoted: true })}]`))
    .join('')
}

const shown = (value) => formatValue(value, { quoted: true })

/**
 * How a returned value differs from the expected one, as one or two
 * sentences, or '' when they are the same. Written for someone who can see
 * both values already: it points at where to look and why.
 */
export function describeDifference(expected, actual) {
  const difference = firstDifference(expected, actual)
  if (!difference) return ''

  if (actual === undefined && expected !== undefined) {
    return 'The function returned undefined. Did it forget to `return` its answer?'
  }

  const where = difference.path.length > 0 ? `At ${formatPath(difference.path)}: ` : ''
  const { reason } = difference

  if (reason === 'length') {
    return `${where}${count(difference.expected.length, 'item')} were expected, but the list has ${difference.actual.length}.`
  }
  if (reason === 'size') {
    return `${where}${count(difference.expected.size, 'entry', 'entries')} were expected, but there are ${difference.actual.size}.`
  }
  if (reason === 'missing') return capital(`${where}this key is missing. It should hold ${shown(difference.expected)}.`)
  if (reason === 'extra') return capital(`${where}this key should not be there. It holds ${shown(difference.actual)}.`)
  if (reason === 'kind') {
    const hint =
      typeof difference.expected === 'number' && typeof difference.actual === 'string'
        ? ' A number in quotation marks is text, not a number.'
        : typeof difference.expected === 'string' && typeof difference.actual === 'number'
          ? ' Text has to be in quotation marks.'
          : ''
    return `${where}${capital(kindOf(difference.expected))} was expected, but this is ${kindOf(difference.actual)}.${hint}`
  }
  return capital(`${where}expected ${shown(difference.expected)}, but got ${shown(difference.actual)}.`)
}

function capital(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function count(amount, word, plural = `${word}s`) {
  return `${amount} ${amount === 1 ? word : plural}`
}

/**
 * How printed lines differ from the expected ones, as a sentence, or '' when
 * they are the same. Spaces at the ends of lines are forgiven.
 */
export function describeOutputDifference(expected, actual) {
  const tidy = (lines) => lines.map((line) => line.trimEnd())
  const want = tidy(expected)
  const got = tidy(actual)

  for (let index = 0; index < Math.min(want.length, got.length); index += 1) {
    if (want[index] !== got[index]) {
      const sameLetters = want[index].toLowerCase() === got[index].toLowerCase() ? ' Only the capital letters differ.' : ''
      return `Line ${index + 1} should be ${quoteLine(want[index])}, but it is ${quoteLine(got[index])}.${sameLetters}`
    }
  }
  if (got.length === 0 && want.length > 0) return `Nothing was printed. The first line should be ${quoteLine(want[0])}.`
  if (got.length < want.length) {
    return `${count(want.length, 'line')} should be printed, but only ${got.length} ${got.length === 1 ? 'was' : 'were'}. Line ${got.length + 1} should be ${quoteLine(want[got.length])}.`
  }
  if (got.length > want.length) {
    return `${count(want.length, 'line')} should be printed, but ${got.length} were. The first extra one is ${quoteLine(got[want.length])}.`
  }
  return ''
}

/** True when the printed lines match the expected ones, forgiving spaces at the ends of lines. */
export function samePrinted(expected, actual) {
  return describeOutputDifference(expected, actual) === ''
}

function quoteLine(line) {
  return line === '' ? 'an empty line' : `"${line}"`
}
