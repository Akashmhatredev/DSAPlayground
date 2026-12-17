// Hash tables, written once as real code: two ways of handling collisions
// (chaining and linear probing) and four hash functions to choose from.
//
// A table here maps short words (keys) to numbers (values). Commands are
// set, get and remove. Each command is run for real on a real table, and
// counts what it did as it goes:
//
//   hashed    keys turned into a bucket number (one per command)
//   looked    buckets or entries looked at: an entry of a chain compared, or
//             a place visited while probing
//
// The hash table visualizer runs a whole list of commands, and the hash lab
// runs one at a time on a table the learner keeps.
import { lineFinder } from './codeLines'
import { createRecorder } from './trace'

const silent = () => {}
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

/** How each hash function is written, and how it is worked out by hand. */
export const HASH_FUNCTIONS = Object.freeze([
  {
    id: 'letters',
    label: 'Add up the letter codes',
    code: `function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}
`,
    work(key, size) {
      const codes = [...key].map((char) => char.charCodeAt(0))
      const total = codes.reduce((sum, code) => sum + code, 0)
      return { index: total % size, text: `${[...key].map((char, at) => `${char} ${codes[at]}`).join(' + ')} = ${total}, and ${total} % ${size} = ${total % size}.` }
    },
  },
  {
    id: 'weighted',
    label: 'Mix the letters in order (× 31)',
    code: `function hash(key) {
  let total = 0
  for (const char of key) {
    total = (total * 31 + char.charCodeAt(0)) % size
  }
  return total
}
`,
    work(key, size) {
      let total = 0
      const parts = []
      for (const char of key) {
        const next = (total * 31 + char.charCodeAt(0)) % size
        parts.push(`${char}: (${total} × 31 + ${char.charCodeAt(0)}) % ${size} = ${next}`)
        total = next
      }
      return { index: total, text: `${parts.join(', ')}.` }
    },
  },
  {
    id: 'first',
    label: 'Only the first letter',
    code: `function hash(key) {
  return key.charCodeAt(0) % size
}
`,
    work(key, size) {
      const code = key.charCodeAt(0)
      return { index: code % size, text: `${key[0]} is ${code}, and ${code} % ${size} = ${code % size}.` }
    },
  },
  {
    id: 'length',
    label: 'Only the length',
    code: `function hash(key) {
  return key.length % size
}
`,
    work(key, size) {
      return { index: key.length % size, text: `${plural(key.length, 'letter')}, and ${key.length} % ${size} = ${key.length % size}.` }
    },
  },
])

export const hashFunctionById = (id) => HASH_FUNCTIONS.find((candidate) => candidate.id === id) ?? null

// Labelled in plain words, because these choices appear before the lessons that name them.
export const METHODS = Object.freeze([
  { value: 'chaining', label: 'Keep a list in each bucket' },
  { value: 'probing', label: 'Try the next place along' },
])

const CHAINING = {
  setUp: (size) => `const size = ${size}
const buckets = []
for (let i = 0; i < size; i++) {
  buckets.push([])
}
`,
  set: `function set(key, value) {
  const bucket = buckets[hash(key)]
  for (const entry of bucket) {
    if (entry.key === key) {
      entry.value = value
      return
    }
  }
  bucket.push({ key: key, value: value })
}
`,
  get: `function get(key) {
  const bucket = buckets[hash(key)]
  for (const entry of bucket) {
    if (entry.key === key) {
      return entry.value
    }
  }
  return 'not found'
}
`,
  remove: `function remove(key) {
  const bucket = buckets[hash(key)]
  for (let i = 0; i < bucket.length; i++) {
    if (bucket[i].key === key) {
      bucket.splice(i, 1)
      return
    }
  }
}
`,
}

const PROBING = {
  setUp: (size) => `const size = ${size}
const slots = new Array(size).fill(null)
const DELETED = { key: '' }
`,
  find: `function find(key) {
  let index = hash(key)
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null) {
      return -1
    }
    if (slots[index] !== DELETED && slots[index].key === key) {
      return index
    }
    index = (index + 1) % size
  }
  return -1
}
`,
  set: `function set(key, value) {
  const found = find(key)
  if (found !== -1) {
    slots[found].value = value
    return
  }
  let index = hash(key)
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null || slots[index] === DELETED) {
      slots[index] = { key: key, value: value }
      return
    }
    index = (index + 1) % size
  }
  console.log('The table is full')
}
`,
  get: `function get(key) {
  const index = find(key)
  if (index === -1) {
    return 'not found'
  }
  return slots[index].value
}
`,
  remove: `function remove(key) {
  const index = find(key)
  if (index !== -1) {
    slots[index] = DELETED
  }
}
`,
}

/** The line of the program that runs a command. */
export const commandLine = ({ command, args }) =>
  command === 'set' ? `set('${args[0]}', ${args[1]})` : command === 'get' ? `console.log(get('${args[0]}'))` : `remove('${args[0]}')`

/**
 * The whole program for a list of commands: the table, the commands, the
 * hash function, and only the functions the commands use. `before` is the
 * table's contents to start from, set up first.
 */
export function tableCode({ method, hashing, size, commands, before = [] }) {
  const parts = method === 'probing' ? PROBING : CHAINING
  const used = ['set', 'get', 'remove'].filter((name) => commands.some((entry) => entry.command === name) || (name === 'set' && before.length > 0))
  const functions = [hashFunctionById(hashing).code, ...(method === 'probing' && used.length ? [PROBING.find] : []), ...used.map((name) => parts[name])]
  const filled = before.map(({ key, value }) => commandLine({ command: 'set', args: [key, value] }))
  return `${parts.setUp(size)}\n${filled.length ? `${filled.join('\n')}\n\n` : ''}${commands.map(commandLine).join('\n')}\n\n${functions.join('\n')}`
}

/** The line number of the first command in tableCode's program. */
export function firstCommandLine({ method, size, before = [] }) {
  const setUpLines = (method === 'probing' ? PROBING : CHAINING).setUp(size).split('\n').length - 1
  return setUpLines + 2 + (before.length ? before.length + 1 : 0)
}

/** An empty table of either kind. */
export function emptyTable(method, size) {
  return { method, size, buckets: Array.from({ length: size }, () => []) }
}

/** The table's entries, each { key, value }, in bucket order. */
export function entriesOf(table) {
  return table.buckets.flatMap((bucket) => bucket.filter((entry) => !entry.tombstone).map(({ key, value }) => ({ key, value })))
}

const copyTable = (table) => ({ ...table, buckets: table.buckets.map((bucket) => bucket.map((entry) => ({ ...entry }))) })

/**
 * Runs one command on a table, for real. Returns { table, printed, counts:
 * { hashed, looked }, outcome }, where outcome is 'added', 'updated',
 * 'found', 'missing', 'removed', 'absent' or 'full'. `record`, when given, is
 * called with descriptions of each step: { line, operation, note, drawing }.
 */
export function runCommand(given, hashing, { command, args }, at, report = silent, programLine = null) {
  const table = copyTable(given)
  const { method, size } = table
  const [key, value] = args
  const counts = { hashed: 0, looked: 0 }
  const printed = []
  // Every step carries what this command has printed so far.
  const record = (description) => report({ ...description, printed: [...printed] })
  const scope = (name) => at(`function ${name}(key`)
  // A command that prints does so on its own line of the program, after its function has returned.
  const print = (text, note) => {
    printed.push(text)
    if (programLine !== null) record({ line: programLine, operation: 'print', note, drawing: draw() })
  }
  const draw = (extra = {}) => ({ table, ...extra })
  const { index: home, text } = hashFunctionById(hashing).work(key, size)
  counts.hashed += 1
  const working = { key, text, index: home }
  if (method === 'chaining') {
    record({ line: at('const bucket = buckets[hash(key)]', scope(command)), operation: 'hash', note: `${command} ${key}: hash('${key}') gives bucket ${home}. ${text}`, drawing: draw({ working, active: [home] }) })
    const bucket = table.buckets[home]
    for (let position = 0; position < bucket.length; position++) {
      counts.looked += 1
      const entry = bucket[position]
      const same = entry.key === key
      entry.state = same ? 'found' : 'compared'
      record({
        line: command === 'remove' ? at('if (bucket[i].key === key)', scope('remove')) : at('if (entry.key === key)', scope(command)),
        operation: 'compare',
        note: `Is ${entry.key} the key ${key}? ${same ? 'Yes.' : `No: ${entry.key} landed in the same bucket. Look further along the chain.`}`,
        drawing: draw({ working, active: [home] }),
      })
      if (same) {
        if (command === 'set') {
          const old = entry.value
          entry.value = value
          entry.state = 'changed'
          record({ line: at('entry.value = value', scope('set')), operation: 'update', note: `${key} is already in the table: change its value from ${old} to ${value}.`, drawing: draw({ found: [home] }) })
          return { table: clean(table), printed, counts, outcome: 'updated' }
        }
        if (command === 'get') {
          record({ line: at('return entry.value', scope('get')), operation: 'found', note: `Found ${key}: give back its value, ${entry.value}.`, drawing: draw({ found: [home] }) })
          print(String(entry.value), `Print the value, ${entry.value}.`)
          return { table: clean(table), printed, counts, outcome: 'found' }
        }
        entry.state = 'removed'
        record({ line: at('bucket.splice(i, 1)', scope('remove')), operation: 'remove', note: `Take ${key} out of the chain. The entries after it in this bucket close up.`, drawing: draw({ found: [home] }) })
        bucket.splice(position, 1)
        return { table: clean(table), printed, counts, outcome: 'removed' }
      }
    }
    if (command === 'set') {
      bucket.push({ key, value, state: 'changed' })
      record({ line: at('bucket.push(', scope('set')), operation: 'add', note: bucket.length === 1 ? `Bucket ${home} was empty: put ${key} with ${value} there.` : `${key} is not in bucket ${home} yet, so add it to the end of the chain, which is now ${bucket.length} long.`, drawing: draw({ found: [home] }) })
      return { table: clean(table), printed, counts, outcome: 'added' }
    }
    if (command === 'get') {
      record({ line: at("return 'not found'", scope('get')), operation: 'missing', note: bucket.length === 0 ? `Bucket ${home} is empty, so ${key} is not in the table. Only one bucket was looked at.` : `${key} is not in bucket ${home}'s chain, so it is not in the table at all. No other bucket needs looking at.`, drawing: draw({ active: [home] }) })
      print('not found', 'Print not found.')
      return { table: clean(table), printed, counts, outcome: 'missing' }
    }
    record({ line: at('for (let i = 0; i < bucket.length; i++)', scope('remove')), operation: 'missing', note: `${key} is not in bucket ${home}, so there is nothing to remove.`, drawing: draw({ active: [home] }) })
    return { table: clean(table), printed, counts, outcome: 'absent' }
  }

  // Linear probing: every command starts by finding the key.
  record({ line: commandLineNumber(at, command), operation: 'call', note: `${command} ${key}: first find out whether ${key} is in the table already.`, drawing: draw() })
  record({ line: at('let index = hash(key)', at('function find(key)')), operation: 'hash', note: `find: hash('${key}') gives place ${home}. ${text}`, drawing: draw({ working, active: [home] }) })
  const probed = []
  let index = home
  let found = -1
  for (let probe = 0; probe < size; probe++) {
    counts.looked += 1
    const slot = table.buckets[index][0]
    if (slot === undefined) {
      record({ line: at('return -1', at('function find(key)')), operation: 'probe', note: `Place ${index} is empty, so ${key} cannot be further along: it would have been put here. ${key} is not in the table.`, drawing: draw({ working, active: [index], compared: [...probed] }) })
      break
    }
    if (slot.tombstone) {
      record({ line: at('if (slots[index] !== DELETED', at('function find(key)')), operation: 'probe', note: `Place ${index} holds a marker left by a deletion. Keep going: ${key} may have been put further along before that deletion.`, drawing: draw({ working, active: [index], compared: [...probed] }) })
    } else if (slot.key === key) {
      found = index
      slot.state = 'found'
      record({ line: at('return index', at('function find(key)')), operation: 'probe', note: `Place ${index} holds ${key}: found${probed.length ? `, after ${plural(probed.length + 1, 'place')}` : ''}.`, drawing: draw({ working, found: [index], compared: [...probed] }) })
      break
    } else {
      slot.state = 'compared'
      record({ line: at('index = (index + 1) % size', at('function find(key)')), operation: 'probe', note: `Place ${index} holds ${slot.key}, not ${key}. Try the next place, ${(index + 1) % size}${index + 1 === size ? ', wrapping round to the start' : ''}.`, drawing: draw({ working, active: [index], compared: [...probed] }) })
    }
    probed.push(index)
    index = (index + 1) % size
    if (probe === size - 1) {
      record({ line: at('return -1', at('for (let probe = 0; probe < size; probe++)', at('function find(key)')) + 7), operation: 'probe', note: `Every place has been tried, and ${key} is not there.`, drawing: draw({ compared: [...probed] }) })
    }
  }
  clean(table)

  if (command === 'get') {
    if (found === -1) {
      record({ line: at("return 'not found'", scope('get')), operation: 'missing', note: `${key} is not in the table, so get gives back not found.`, drawing: draw({ compared: probed }) })
      print('not found', 'Print not found.')
      return { table, printed, counts, outcome: 'missing' }
    }
    const result = table.buckets[found][0].value
    record({ line: at('return slots[index].value', scope('get')), operation: 'found', note: `Read the value at place ${found}: ${result}.`, drawing: draw({ found: [found] }) })
    print(String(result), `Print the value, ${result}.`)
    return { table, printed, counts, outcome: 'found' }
  }

  if (command === 'remove') {
    if (found === -1) {
      record({ line: at('if (index !== -1)', scope('remove')), operation: 'missing', note: `${key} is not in the table, so there is nothing to remove.`, drawing: draw() })
      return { table, printed, counts, outcome: 'absent' }
    }
    table.buckets[found] = [{ key: '', value: null, tombstone: true, state: 'removed' }]
    record({ line: at('slots[index] = DELETED', scope('remove')), operation: 'remove', note: `Replace ${key} at place ${found} with a marker, not with an empty place: an empty place would stop later searches too soon.`, drawing: draw({ found: [found] }) })
    return { table: clean(table), printed, counts, outcome: 'removed' }
  }

  if (found !== -1) {
    const entry = table.buckets[found][0]
    const old = entry.value
    entry.value = value
    entry.state = 'changed'
    record({ line: at('slots[found].value = value', scope('set')), operation: 'update', note: `${key} is already at place ${found}: change its value from ${old} to ${value}.`, drawing: draw({ found: [found] }) })
    return { table: clean(table), printed, counts, outcome: 'updated' }
  }
  record({ line: at('let index = hash(key)', scope('set')), operation: 'hash', note: `${key} is not in the table. Go back to place ${home} and look for the first place that is free.`, drawing: draw({ working, active: [home] }) })
  index = home
  const walked = []
  for (let probe = 0; probe < size; probe++) {
    counts.looked += 1
    const slot = table.buckets[index][0]
    if (slot === undefined || slot.tombstone) {
      table.buckets[index] = [{ key, value, state: 'changed' }]
      record({ line: at('slots[index] = { key: key, value: value }', scope('set')), operation: 'add', note: `Place ${index} is ${slot ? 'a deletion marker, which can be used again' : 'empty'}: put ${key} with ${value} there.${walked.length ? ` It is ${plural(walked.length, 'place')} past its own place, ${home}.` : ''}`, drawing: draw({ found: [index], compared: [...walked] }) })
      return { table: clean(table), printed, counts, outcome: 'added' }
    }
    record({ line: at('index = (index + 1) % size', scope('set')), operation: 'probe', note: `Place ${index} is taken by ${slot.key}. Try the next place, ${(index + 1) % size}.`, drawing: draw({ active: [index], compared: [...walked] }) })
    walked.push(index)
    index = (index + 1) % size
  }
  printed.push('The table is full')
  record({ line: at("console.log('The table is full')", scope('set')), operation: 'full', note: `Every place is taken, so ${key} cannot be added. Print that the table is full.`, drawing: draw({ compared: walked }) })
  return { table: clean(table), printed, counts, outcome: 'full' }
}

/** Clears the marks one step left on the entries, so the next step starts clean. */
function clean(table) {
  for (const bucket of table.buckets) for (const entry of bucket) delete entry.state
  return table
}

function commandLineNumber(at, command) {
  return at(`function ${command}(key`)
}

/** The snapshot of a table for recorder.step. */
export function tableSnapshot(table, name, extra = {}) {
  const { working = null, active = [], compared = [], found = [] } = extra
  return {
    name,
    method: table.method,
    buckets: table.buckets.map((bucket) => bucket.map((entry) => ({ ...entry }))),
    working,
    active,
    compared,
    found,
  }
}

/**
 * Runs a list of commands for real and records every step, for the visualizer
 * shell. Returns { trace parts: recorder, table, printed, totals, outcomes }.
 */
export function tableTrace({ method, hashing, size, commands, before = [] }) {
  const code = tableCode({ method, hashing, size, commands, before })
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const name = method === 'probing' ? 'slots' : 'buckets'
  let table = emptyTable(method, size)
  for (const { key, value } of before) table = runCommand(table, hashing, { command: 'set', args: [key, value] }, at).table
  const printed = []
  const totals = { hashed: 0, looked: 0 }
  const outcomes = []
  const start = firstCommandLine({ method, size, before })

  recorder.step({
    line: 1,
    operation: 'declare',
    note: `${method === 'probing' ? `A row of ${plural(size, 'place')}, all empty` : `${plural(size, 'bucket')}, each an empty list`}${before.length ? `, then ${plural(before.length, 'key')} put in` : ''}.`,
    table: tableSnapshot(table, name),
  })
  commands.forEach((entry, position) => {
    const outcome = runCommand(
      table,
      hashing,
      entry,
      at,
      ({ line, operation, note, drawing, printed: now }) => recorder.step({ line, operation, note, table: tableSnapshot(drawing.table, name, drawing), printed: [...printed, ...now] }),
      start + position,
    )
    printed.push(...outcome.printed)
    table = outcome.table
    totals.hashed += outcome.counts.hashed
    totals.looked += outcome.counts.looked
    outcomes.push(outcome.outcome)
  })
  return { recorder, table, printed, totals, outcomes, at }
}
