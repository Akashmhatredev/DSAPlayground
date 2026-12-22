// Reading and checking the input a learner types for a visualizer.
//
// A visualizer describes each thing it needs as a FIELD:
//
//   { name, label, kind: 'number', min, max, hint? }
//   { name, label, kind: 'number-list', min, max, minItems, maxItems, increasing?, repeats?, hint? }
//       with `increasing: '<why>'`, the numbers must be in order, smallest
//       first, each once (or, with `repeats: true`, equal numbers side by
//       side are allowed). A list that is not is explained with that reason,
//       and a fix is offered: the same numbers put in order. Nothing is put
//       in order without the learner choosing the fix.
//   { name, label, kind: 'choice', options: [{ value, label }], hint? }
//   { name, label, kind: 'number-grid', min, max, maxRows, maxColumns, minColumns?, hint? }
//       rows of numbers, the rows separated by a slash: 1 2 3 / 4 5 6. With
//       minColumns, a row of fewer numbers is refused (a weight with no value).
//   { name, label, kind: 'text', minLength, maxLength, characters?, hint? }
//       letters and spaces only, so that the text can be written into code as
//       it is. Spaces at either end are dropped; spaces inside are kept. With
//       `characters: '()[]{}'`, only those characters are allowed instead.
//   { name, label, kind: 'tree', min, max, maxItems, hint? }
//       a binary tree in level order: the root, then its two children, then
//       theirs, left to right, with - for an empty place: 4 2 6 1 - - 7.
//       The value is a list of numbers and nulls. A number may not sit under
//       an empty place, and empty places at the end are dropped.
//   { name, label, kind: 'graph', directed: true | false | 'either', weighted, min, max,
//     maxNodes, maxLinks, hint? }
//       a graph written as its links, separated by commas: A-B for a link
//       both ways, A>B for a link one way, from A to B, and a weight after
//       each link when the graph is weighted: A-B 4 (from min to max). A
//       node with no links is written alone: E. Nodes are capital letters.
//       With directed: 'either', the arrows typed decide, all the same kind.
//       The value is { directed, nodes, links }: the nodes in alphabetical
//       order, and the links in the order typed, each [from, to] or
//       [from, to, weight], as the code shown writes them.
//   { name, label, kind: 'intervals', min, max, minItems, maxItems, hint? }
//       stretches of a line, separated by commas, each its start and its end
//       with a dash between: 1-3, 2-6, 8-10. A start may not be after its end.
//       The value is [[start, end]] in the order typed.
//   { name, label, kind: 'commands', commands: [{ name, takes?: ['number' | 'word'] }],
//     min, max, wordLength, minItems, maxItems, hint? }
//       a list of commands separated by commas, each a name and what it
//       takes: push 4, pop, set cat 3. The value is [{ command, args }].
//       Numbers are whole numbers from min to max; words are lower-case
//       letters, 1 to wordLength of them.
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
  const repeated = field.repeats ? undefined : value.find((number, index) => value.indexOf(number) !== index)
  if (wrong === -1 && repeated === undefined) return { value }

  const sorted = [...value].sort((a, b) => a - b)
  const fixed = field.repeats ? sorted : [...new Set(sorted)]
  const problem = wrong !== -1 ? `here ${value[wrong - 1]} comes before ${value[wrong]}` : `here ${repeated} appears more than once`
  return {
    error: `${field.increasing} The numbers must be in order, smallest first${field.repeats ? '' : ', each once'}, and ${problem}.`,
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
  if (field.minColumns && rows[0].length < field.minColumns) {
    return { error: `Give each row ${field.minColumns} numbers, such as ${Array.from({ length: field.minColumns }, (unused, i) => i + 2).join(' ')}.` }
  }

  const value = rows.map((row) => row.map(Number))
  if (value.flat().some((number) => number < field.min || number > field.max)) return { error: `Every number must be ${range(field)}.` }
  return { value }
}

const LETTERS_AND_SPACES = /^[A-Za-z ]*$/

function parseText(field, text) {
  const value = text.trim()

  if (field.characters) {
    const stranger = [...value].find((char) => !field.characters.includes(char))
    if (stranger !== undefined) return { error: `Use only these characters: ${[...field.characters].join(' ')}.` }
  } else if (!LETTERS_AND_SPACES.test(value)) return { error: 'Use letters and spaces only.' }
  if (value.length < field.minLength) {
    return { error: field.minLength === 1 ? 'Type at least one letter.' : `Type at least ${field.minLength} letters.` }
  }
  if (value.length > field.maxLength) {
    return { error: field.maxLength === 1 ? 'Type a single letter.' : `Use at most ${field.maxLength} characters, so that every step stays easy to follow.` }
  }
  return { value }
}

const WORD = /^[a-z]+$/

/** One argument of a command: a whole number or a lower-case word, within the field's limits. */
function parseArgument(field, kind, text, command) {
  if (kind === 'word') {
    if (!WORD.test(text)) return { error: `${command} takes a word of lower-case letters, such as ${command} cat.` }
    if (text.length > field.wordLength) return { error: `Use words of at most ${field.wordLength} letters.` }
    return { value: text }
  }
  if (!WHOLE_NUMBER.test(text)) return { error: `${command} takes a whole number, such as ${command} 4.` }
  const value = Number(text)
  if (value < field.min || value > field.max) return { error: `Use numbers ${range(field)}.` }
  return { value }
}

const example = (command) => [command.name, ...(command.takes ?? []).map((kind) => (kind === 'word' ? 'cat' : '4'))].join(' ')

function parseCommands(field, text) {
  const parts = text
    .split(/[,\n]+/)
    .map((part) => part.trim())
    .filter(Boolean)
  const names = field.commands.map((command) => command.name)

  if (parts.length < field.minItems) {
    return { error: field.minItems === 1 ? `Enter at least one command, such as ${example(field.commands[0])}.` : `Enter at least ${field.minItems} commands.` }
  }
  if (parts.length > field.maxItems) return { error: `Use at most ${field.maxItems} commands, so that every step stays easy to follow.` }

  const value = []
  for (const part of parts) {
    const [name, ...given] = part.split(/\s+/)
    const command = field.commands.find((candidate) => candidate.name === name)
    if (!command) return { error: `"${name}" is not a command here. Use ${names.join(', ')}, separated by commas.` }
    const takes = command.takes ?? []
    if (given.length !== takes.length) {
      return { error: takes.length === 0 ? `${name} takes nothing after it.` : `Write ${name} like this: ${example(command)}.` }
    }
    const args = []
    for (const [position, kind] of takes.entries()) {
      const parsed = parseArgument(field, kind, given[position], name)
      if (parsed.error) return parsed
      args.push(parsed.value)
    }
    value.push({ command: name, args })
  }
  return { value }
}

function parseTree(field, text) {
  const parts = text.split(/[\s,]+/).filter(Boolean)
  if (parts.some((part) => part !== '-' && !WHOLE_NUMBER.test(part))) {
    return { error: 'Use whole numbers, with - for an empty place, such as 4 2 6 - 3.' }
  }
  const value = parts.map((part) => (part === '-' ? null : Number(part)))
  while (value.length > 0 && value.at(-1) === null) value.pop()
  if (value.length > field.maxItems) return { error: `Use at most ${field.maxItems} places, so that every step stays easy to follow.` }
  if (value.some((number) => number !== null && (number < field.min || number > field.max))) return { error: `Every number must be ${range(field)}.` }
  const orphan = value.findIndex((number, index) => index > 0 && number !== null && value[Math.floor((index - 1) / 2)] === null)
  if (orphan !== -1) {
    const parent = Math.floor((orphan - 1) / 2)
    return { error: `Place ${orphan + 1} holds ${value[orphan]}, but the place above it, place ${parent + 1}, is empty. A node needs a parent node.` }
  }
  return { value }
}

const LINK = /^([A-Za-z])(?:\s*([->])\s*([A-Za-z])(?:\s+(-?\d+))?)?$/

/** How a link is typed in this field, for the examples in messages. */
function linkExample(field, a = 'A', b = 'B') {
  const arrow = field.directed === true ? '>' : '-'
  return `${a}${arrow}${b}${field.weighted ? ' 4' : ''}`
}

function parseGraph(field, text) {
  const parts = text
    .split(/[,\n]+/)
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length === 0) return { error: `Enter at least one link, such as ${linkExample(field)}.` }

  const nodes = new Set()
  const links = []
  const seen = new Set()
  let oneWay = field.directed === 'either' ? null : field.directed
  for (const part of parts) {
    const match = LINK.exec(part)
    if (!match) return { error: `"${part}" is not a node or a link. Write each link like ${linkExample(field)}, with commas between them.` }
    const [, first, arrow, second, weight] = match
    const a = first.toUpperCase()
    nodes.add(a)
    if (!arrow) continue
    const b = second.toUpperCase()
    const typedOneWay = arrow === '>'
    if (a === b) return { error: `${a}${arrow}${b} joins ${a} to itself. A link must join two different nodes.` }
    if (field.directed === true && !typedOneWay) return { error: `Links here go one way: write ${a}>${b} for a link from ${a} to ${b}.` }
    if (field.directed === false && typedOneWay) return { error: `Links here go both ways: write ${a}-${b}.` }
    if (oneWay === null) oneWay = typedOneWay
    else if (field.directed === 'either' && oneWay !== typedOneWay) return { error: 'Use - for every link (both ways) or > for every link (one way), not a mix of the two.' }
    if (field.weighted && weight === undefined) return { error: `Give every link a weight from ${field.min} to ${field.max}, such as ${a}${arrow}${b} 4.` }
    if (!field.weighted && weight !== undefined) return { error: `Links here have no weights: write ${a}${arrow}${b}.` }
    if (field.weighted && (Number(weight) < field.min || Number(weight) > field.max)) return { error: `Every weight must be ${range(field)}.` }
    const key = typedOneWay ? `${a}>${b}` : [a, b].sort().join('-')
    if (seen.has(key)) return { error: typedOneWay ? `The link ${a}>${b} appears twice.` : `The link between ${a} and ${b} appears twice. ${a}-${b} and ${b}-${a} are the same link.` }
    seen.add(key)
    nodes.add(b)
    links.push(field.weighted ? [a, b, Number(weight)] : [a, b])
  }
  if (nodes.size > field.maxNodes) return { error: `Use at most ${field.maxNodes} nodes, so that every step stays easy to follow.` }
  if (links.length > field.maxLinks) return { error: `Use at most ${field.maxLinks} links, so that every step stays easy to follow.` }
  return { value: { directed: Boolean(oneWay), nodes: [...nodes].sort(), links } }
}

/** A graph as the text a learner would type for it: its links, then any node with no link. */
function formatGraph(value) {
  const arrow = value.directed ? '>' : '-'
  const linked = new Set(value.links.flatMap(([a, b]) => [a, b]))
  return [...value.links.map(([a, b, weight]) => `${a}${arrow}${b}${weight === undefined ? '' : ` ${weight}`}`), ...value.nodes.filter((node) => !linked.has(node))].join(', ')
}

const STRETCH = /^(\d+)\s*-\s*(\d+)$/

function parseIntervals(field, text) {
  const parts = text
    .split(/[,\n]+/)
    .map((part) => part.trim())
    .filter(Boolean)
  if (parts.length < field.minItems) return { error: field.minItems === 1 ? 'Enter at least one stretch, such as 1-3.' : `Enter at least ${field.minItems} stretches, such as 1-3, 2-6.` }
  if (parts.length > field.maxItems) return { error: `Use at most ${field.maxItems} stretches, so that every step stays easy to follow.` }
  const value = []
  for (const part of parts) {
    const match = STRETCH.exec(part)
    if (!match) return { error: `"${part}" is not a stretch. Write each one as its start, a dash and its end, such as 1-3, with commas between them.` }
    const [start, end] = [Number(match[1]), Number(match[2])]
    if (start < field.min || end > field.max) return { error: `Every start and end must be ${range(field)}.` }
    if (start > end) return { error: `${part} starts after it ends. Write the smaller number first: ${end}-${start}.` }
    value.push([start, end])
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
  if (field.kind === 'commands') return parseCommands(field, typed)
  if (field.kind === 'tree') return parseTree(field, typed)
  if (field.kind === 'graph') return parseGraph(field, typed)
  if (field.kind === 'intervals') return parseIntervals(field, typed)
  return field.kind === 'number-list' ? parseNumberList(field, typed) : parseNumber(field, typed)
}

/** A field's value as the text a learner would type for it. */
export function formatField(field, value) {
  if (field.kind === 'number-list') return value.join(', ')
  if (field.kind === 'number-grid') return value.map((row) => row.join(' ')).join(' / ')
  if (field.kind === 'commands') return value.map(({ command, args }) => [command, ...args].join(' ')).join(', ')
  if (field.kind === 'tree') return value.map((number) => (number === null ? '-' : number)).join(' ')
  if (field.kind === 'graph') return formatGraph(value)
  if (field.kind === 'intervals') return value.map(([start, end]) => `${start}-${end}`).join(', ')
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
    // A graph must be written as typing it would give it: nodes in order, each link once.
    if (field.kind === 'graph' && JSON.stringify(result.value) !== JSON.stringify(input[field.name])) return `"${field.name}" is not written as typing it would give it`
  }
  const extra = Object.keys(input ?? {}).find((name) => !fields.some((field) => field.name === name))
  return extra ? `"${extra}" is not an input of this visualizer` : null
}

/** A whole number chosen at random from min to max, both included. */
export function randomInteger(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}
