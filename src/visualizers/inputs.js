// Reading and checking the input a learner types for a visualizer.
//
// A visualizer describes each thing it needs as a FIELD:
//
//   { name, label, kind: 'number', min, max, hint? }
//   { name, label, kind: 'number-list', min, max, minItems, maxItems, increasing?, hint? }
//       with `increasing: '<why>'`, the numbers must be in order, smallest
//       first, each once. A list that is not is explained with that reason,
//       and a fix is offered: the same numbers put in order. Nothing is put
//       in order without the learner choosing the fix.
//   { name, label, kind: 'choice', options: [{ value, label }], hint? }
//   { name, label, kind: 'number-grid', min, max, maxRows, maxColumns, hint? }
//       rows of numbers, the rows separated by a slash: 1 2 3 / 4 5 6
//   { name, label, kind: 'text', minLength, maxLength, hint? }
//       letters and spaces only, so that the text can be written into code as
//       it is. Spaces at either end are dropped; spaces inside are kept.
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
  if (field.increasing) return checkIncreasing(field, value)
  return { value }
}

/** A list that must be in order, smallest first, each number once: explained, with a fix, when it is not. */
function checkIncreasing(field, value) {
  const wrong = value.findIndex((number, index) => index > 0 && value[index - 1] > number)
  const repeated = value.find((number, index) => value.indexOf(number) !== index)
  if (wrong === -1 && repeated === undefined) return { value }

  const fixed = [...new Set(value)].sort((a, b) => a - b)
  const problem = wrong !== -1 ? `here ${value[wrong - 1]} comes before ${value[wrong]}` : `here ${repeated} appears more than once`
  return {
    error: `${field.increasing} The numbers must be in order, smallest first, each once, and ${problem}.`,
    fix: { label: repeated === undefined ? 'Put them in order' : 'Put them in order, each once', value: fixed },
  }
}

function parseNumberGrid(field, text) {
  const rows = text
    .split('/')
    .map((row) => row.split(/[\s,]+/).filter(Boolean))
    .filter((row) => row.length > 0)

  if (rows.length === 0) return { error: 'Enter at least one row of numbers, such as 1 2 3 / 4 5 6.' }
  if (rows.flat().some((part) => !WHOLE_NUMBER.test(part))) {
    return { error: 'Use whole numbers, with a slash between the rows, such as 1 2 3 / 4 5 6.' }
  }
  if (rows.length > field.maxRows) return { error: `Use at most ${field.maxRows} rows, so that the grid stays easy to follow.` }
  if (rows.some((row) => row.length > field.maxColumns)) {
    return { error: `Use at most ${field.maxColumns} numbers in a row, so that the grid stays easy to follow.` }
  }
  if (rows.some((row) => row.length !== rows[0].length)) return { error: 'Every row must have the same number of numbers.' }

  const value = rows.map((row) => row.map(Number))
  if (value.flat().some((number) => number < field.min || number > field.max)) return { error: `Every number must be ${range(field)}.` }
  return { value }
}

const LETTERS_AND_SPACES = /^[A-Za-z ]*$/

function parseText(field, text) {
  const value = text.trim()

  if (!LETTERS_AND_SPACES.test(value)) return { error: 'Use letters and spaces only.' }
  if (value.length < field.minLength) {
    return { error: field.minLength === 1 ? 'Type at least one letter.' : `Type at least ${field.minLength} letters.` }
  }
  if (value.length > field.maxLength) {
    return { error: field.maxLength === 1 ? 'Type a single letter.' : `Use at most ${field.maxLength} characters, so that every step stays easy to follow.` }
  }
  return { value }
}

function parseChoice(field, text) {
  const option = field.options.find((candidate) => String(candidate.value) === text)
  return option ? { value: option.value } : { error: `Choose one of: ${field.options.map((candidate) => candidate.label).join(', ')}.` }
}

/** Reads one field from the text typed for it. Returns { value }, or { error } with a `fix` when one can be offered. */
export function parseField(field, text) {
  const typed = String(text)
  if (field.kind === 'choice') return parseChoice(field, typed)
  if (field.kind === 'number-grid') return parseNumberGrid(field, typed)
  if (field.kind === 'text') return parseText(field, typed)
  return field.kind === 'number-list' ? parseNumberList(field, typed) : parseNumber(field, typed)
}

/** A field's value as the text a learner would type for it. */
export function formatField(field, value) {
  if (field.kind === 'number-list') return value.join(', ')
  if (field.kind === 'number-grid') return value.map((row) => row.join(' ')).join(' / ')
  return String(value)
}

/**
 * Reads every field. `texts` is { name: text typed }. Returns
 * { valid, values: { name: value }, errors: { name: message }, fixes: { name: { label, value } } }.
 */
export function parseInput(fields, texts) {
  const values = {}
  const errors = {}
  const fixes = {}

  for (const field of fields) {
    const result = parseField(field, texts[field.name] ?? '')
    if (result.error) errors[field.name] = result.error
    else values[field.name] = result.value
    if (result.fix) fixes[field.name] = result.fix
  }

  return { valid: Object.keys(errors).length === 0, values, errors, fixes }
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
