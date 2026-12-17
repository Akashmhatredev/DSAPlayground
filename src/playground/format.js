// How values are written in the playground: in the console, as a function's
// return value, and in test results.
//
// The rules follow what a browser console shows, kept short:
//
//   text printed on its own appears as it is:          hello
//   text inside something else is quoted:              ['a', 'b']
//   lists use square brackets:                         [1, 2, 3]
//   objects use braces:                                {name: 'Ada', age: 36}
//   special numbers as JavaScript writes them:         NaN, Infinity, -0
//
// This file runs inside the sandbox, after the learner's code. The functions
// it relies on are taken at load time, before any learner code runs, so code
// that replaces `Object.keys` or the like cannot change how results look.

const { keys: ownKeys, getPrototypeOf, prototype: OBJECT_PROTOTYPE } = Object
const { isArray } = Array
const { is } = Object
const toText = String
const MapClass = Map
const SetClass = Set
const DateClass = Date
const RegExpClass = RegExp
const ErrorClass = Error
const mapEntries = Map.prototype.entries
const setValues = Set.prototype.values
const dateToISO = Date.prototype.toISOString
const dateTime = Date.prototype.getTime
const regExpToString = RegExp.prototype.toString
const functionToString = Function.prototype.toString
const symbolToString = Symbol.prototype.toString
const call = (method, target, ...args) => Reflect.apply(method, target, args)

/** Items shown from a long list before the rest is summed up. */
export const MAX_ITEMS = 100

/** Lists and objects nested deeper than this are shown as [Array] or [Object]. */
export const MAX_DEPTH = 4

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

/** Text in quotation marks, as it would be typed in code. */
export function quote(text) {
  const mark = text.includes("'") && !text.includes('"') ? '"' : "'"
  let out = ''
  for (const char of text) {
    if (char === '\\') out += '\\\\'
    else if (char === mark) out += `\\${mark}`
    else if (char === '\n') out += '\\n'
    else if (char === '\t') out += '\\t'
    else if (char === '\r') out += '\\r'
    else out += char
  }
  return `${mark}${out}${mark}`
}

function formatNumber(value) {
  return is(value, -0) ? '-0' : toText(value)
}

function functionName(value) {
  try {
    const source = call(functionToString, value)
    if (source.startsWith('class')) return `[class ${value.name || '(anonymous)'}]`
  } catch {
    // A function whose source cannot be read is still a function.
  }
  return value.name ? `[Function: ${value.name}]` : '[Function (anonymous)]'
}

function className(value) {
  const prototype = getPrototypeOf(value)
  if (prototype === null || prototype === OBJECT_PROTOTYPE) return ''
  const name = prototype?.constructor?.name
  return typeof name === 'string' && name !== 'Object' ? `${name} ` : ''
}

function formatKey(key) {
  return IDENTIFIER.test(key) ? key : quote(key)
}

function formatInner(value, depth, seen) {
  if (typeof value === 'string') return quote(value)
  if (typeof value === 'number') return formatNumber(value)
  if (typeof value === 'bigint') return `${toText(value)}n`
  if (typeof value === 'symbol') return call(symbolToString, value)
  if (typeof value === 'function') return functionName(value)
  if (value === null || typeof value !== 'object') return toText(value)

  if (seen.includes(value)) return '[Circular]'
  if (value instanceof DateClass) {
    return Number.isNaN(call(dateTime, value)) ? 'Invalid Date' : call(dateToISO, value)
  }
  if (value instanceof RegExpClass) return call(regExpToString, value)
  if (value instanceof ErrorClass) return `${value.name}: ${value.message}`

  const inner = [...seen, value]
  const nested = (item) => formatInner(item, depth + 1, inner)

  if (isArray(value)) {
    if (depth >= MAX_DEPTH) return '[Array]'
    const shown = []
    const length = value.length
    for (let index = 0; index < length && index < MAX_ITEMS; index += 1) {
      shown[shown.length] = index in value ? nested(value[index]) : 'empty'
    }
    if (length > MAX_ITEMS) shown[shown.length] = `... ${length - MAX_ITEMS} more`
    return `[${shown.join(', ')}]`
  }

  if (value instanceof MapClass) {
    if (depth >= MAX_DEPTH) return '[Map]'
    const shown = []
    for (const [key, item] of call(mapEntries, value)) shown[shown.length] = `${nested(key)} => ${nested(item)}`
    return `Map(${value.size}) {${shown.join(', ')}}`
  }

  if (value instanceof SetClass) {
    if (depth >= MAX_DEPTH) return '[Set]'
    const shown = []
    for (const item of call(setValues, value)) shown[shown.length] = nested(item)
    return `Set(${value.size}) {${shown.join(', ')}}`
  }

  if (depth >= MAX_DEPTH) return '[Object]'
  const names = ownKeys(value)
  const shown = []
  for (let index = 0; index < names.length && index < MAX_ITEMS; index += 1) {
    const name = names[index]
    shown[shown.length] = `${formatKey(name)}: ${nested(value[name])}`
  }
  if (names.length > MAX_ITEMS) shown[shown.length] = `... ${names.length - MAX_ITEMS} more`
  return `${className(value)}{${shown.join(', ')}}`
}

/**
 * A value as the playground writes it. Text on its own is not quoted (that is
 * how console.log prints it); pass `{ quoted: true }` to quote it, as is done
 * for return values, where the difference between 5 and '5' matters.
 */
export function formatValue(value, { quoted = false } = {}) {
  try {
    if (typeof value === 'string' && !quoted) return value
    return formatInner(value, 0, [])
  } catch {
    return '[a value that could not be shown]'
  }
}

/** The values given to one console.log call, as one printed line (or several, if the text holds line breaks). */
export function formatLogged(values) {
  const parts = []
  for (let index = 0; index < values.length; index += 1) parts[parts.length] = formatValue(values[index])
  return parts.join(' ')
}

/** A function call with its arguments, as it would be written in code: area(3, 4). */
export function formatCall(name, args) {
  const parts = []
  for (let index = 0; index < args.length; index += 1) parts[parts.length] = formatValue(args[index], { quoted: true })
  return `${name}(${parts.join(', ')})`
}
