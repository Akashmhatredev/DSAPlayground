// Reading and checking the input a learner types for a visualizer.
//
// A visualizer describes each thing it needs as a FIELD:
//
//   { name, label, kind: 'number', min, max, hint? }
//   { name, label, kind: 'number-list', min, max, minItems, maxItems, hint? }
//   { name, label, kind: 'choice', options: [{ value, label }], hint? }
//
// Numbers are whole numbers. The limits keep a run short enough to follow and
// small enough to draw, and every message says what the limit is, so that a
// rejected input explains itself.

const WHOLE_NUMBER = /^-?\d+$/

const range = (field) => `from ${field.min} to ${field.max}`

function parseNumber(field, text) {
  const trimmed = text.trim()
  if (trimmed === '') return { error: `Enter a whole number ${range(field)}.` }
  if (!WHOLE_NUMBER.test(trimmed)) return { error: `Use a whole number, such as ${field.max > 9 ? 12 : field.max}.` }

  const value = Number(trimmed)
  if (value < field.min || value > field.max) return { error: `Use a number ${range(field)}.` }
  return { value }
}

function parseNumberList(field, text) {
  const parts = text.split(/[\s,]+/).filter(Boolean)

  if (parts.some((part) => !WHOLE_NUMBER.test(part))) {
    return { error: 'Use whole numbers separated by commas, such as 4, 9, 2.' }
  }
  if (parts.length < field.minItems) {
    return { error: field.minItems === 1 ? 'Enter at least one number.' : `Enter at least ${field.minItems} numbers.` }
  }
  if (parts.length > field.maxItems) {
    return { error: `Use at most ${field.maxItems} numbers, so that every step stays easy to follow.` }
  }

  const value = parts.map(Number)
  if (value.some((number) => number < field.min || number > field.max)) {
    return { error: `Every number must be ${range(field)}.` }
  }
  return { value }
}

function parseChoice(field, text) {
  const option = field.options.find((candidate) => String(candidate.value) === text)
  return option ? { value: option.value } : { error: `Choose one of: ${field.options.map((candidate) => candidate.label).join(', ')}.` }
}

/** Reads one field from the text typed for it. Returns { value } or { error }. */
export function parseField(field, text) {
  if (field.kind === 'choice') return parseChoice(field, String(text))
  return field.kind === 'number-list' ? parseNumberList(field, String(text)) : parseNumber(field, String(text))
}

/** A field's value as the text a learner would type for it. */
export function formatField(field, value) {
  return field.kind === 'number-list' ? value.join(', ') : String(value)
}

/**
 * Reads every field. `texts` is { name: text typed }. Returns
 * { valid, values: { name: value }, errors: { name: message } }.
 */
export function parseInput(fields, texts) {
  const values = {}
  const errors = {}

  for (const field of fields) {
    const result = parseField(field, texts[field.name] ?? '')
    if (result.error) errors[field.name] = result.error
    else values[field.name] = result.value
  }

  return { valid: Object.keys(errors).length === 0, values, errors }
}

/** Why a ready-made input (a preset, or a lesson's demo) breaks the rules, or null when it is fine. */
export function inputProblem(fields, input) {
  for (const field of fields) {
    if (!(field.name in (input ?? {}))) return `"${field.name}" is missing`
    const result = parseField(field, formatField(field, input[field.name]))
    if (result.error) return `"${field.name}": ${result.error}`
  }
  const extra = Object.keys(input ?? {}).find((name) => !fields.some((field) => field.name === name))
  return extra ? `"${extra}" is not an input of this visualizer` : null
}

/** A whole number chosen at random from min to max, both included. */
export function randomInteger(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}
