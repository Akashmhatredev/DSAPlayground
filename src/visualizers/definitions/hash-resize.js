// A hash table that grows, from the lesson on the load factor and resizing.
// After each key is added the table works out its load factor, keys divided
// by buckets; when that goes over 0.75 it makes twice as many buckets and
// puts every key again, because a key's bucket depends on the number of
// buckets.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { hashFunctionById } from '../hashOps'
import { createRecorder } from '../trace'

const START = { name: 'start', label: 'Buckets to start with', kind: 'number', min: 1, max: 4, hint: 'A whole number from 1 to 4.' }
const COMMANDS = {
  name: 'commands',
  label: 'The keys to add, in order',
  kind: 'commands',
  commands: [{ name: 'add', takes: ['word'] }],
  wordLength: 6,
  min: 0,
  max: 0,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 commands separated by commas, each add and a key of 1 to 6 lower-case letters: add cat, add dog.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`
const LIMIT = 0.75
const letters = hashFunctionById('letters')
const ratio = (count, size) => Number((count / size).toFixed(2))

function trace({ start, commands }) {
  const keys = commands.map((entry) => entry.args[0])
  const code = `let size = ${start}
let buckets = makeBuckets(size)
let count = 0

${keys.map((key) => `add('${key}')`).join('\n')}
console.log(count + ' keys in ' + size + ' buckets')

function add(key) {
  const bucket = buckets[hash(key, size)]
  if (bucket.includes(key)) {
    return
  }
  bucket.push(key)
  count++
  if (count / size > 0.75) {
    resize()
  }
}

function resize() {
  const old = buckets
  size = size * 2
  buckets = makeBuckets(size)
  for (const bucket of old) {
    for (const key of bucket) {
      buckets[hash(key, size)].push(key)
    }
  }
}

function hash(key, size) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function makeBuckets(size) {
  const buckets = []
  for (let i = 0; i < size; i++) {
    buckets.push([])
  }
  return buckets
}
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  let size = start
  let buckets = Array.from({ length: size }, () => [])
  let count = 0
  let moved = 0
  let resizes = 0
  const printed = []
  const snapshot = (list, name, extra = {}) => ({
    name,
    method: 'chaining',
    buckets: list.map((bucket, index) => bucket.map((key) => ({ key, value: null, state: extra.states?.[`${index}:${key}`] }))),
    working: extra.working ?? null,
    active: extra.active ?? [],
    found: extra.found ?? [],
  })
  const step = (line, operation, note, tables) => recorder.step({ line, operation, note, variables: { size, count, 'count / size': ratio(count, size) }, tables, printed: [...printed] })

  step(1, 'declare', `Start with ${plural(size, 'bucket')} and no keys.`, [snapshot(buckets, `buckets (${size})`)])
  keys.forEach((key) => {
    const { index, text } = letters.work(key, size)
    const working = { key, text, index }
    step(at('const bucket = buckets[hash(key, size)]'), 'hash', `add ${key}: hash('${key}', ${size}) gives bucket ${index}. ${text}`, [snapshot(buckets, `buckets (${size})`, { working, active: [index] })])
    if (buckets[index].includes(key)) {
      step(at('return', at('if (bucket.includes(key))')), 'skip', `${key} is already in bucket ${index}, so nothing is added.`, [snapshot(buckets, `buckets (${size})`, { found: [index] })])
      return
    }
    buckets[index].push(key)
    count += 1
    step(at('count++'), 'add', `Put ${key} in bucket ${index}. ${plural(count, 'key')} in ${plural(size, 'bucket')}.`, [snapshot(buckets, `buckets (${size})`, { found: [index], states: { [`${index}:${key}`]: 'changed' } })])
    const load = count / size
    step(at('if (count / size > 0.75)'), 'load factor', `The load factor is ${count} ÷ ${size} = ${ratio(count, size)}. ${load > LIMIT ? `That is over ${LIMIT}: the buckets are getting crowded, so grow.` : `That is not over ${LIMIT}, so there is room enough.`}`, [snapshot(buckets, `buckets (${size})`)])
    if (load <= LIMIT) return
    const old = buckets
    const oldSize = size
    size = size * 2
    resizes += 1
    buckets = Array.from({ length: size }, () => [])
    step(at('buckets = makeBuckets(size)'), 'resize', `Make ${plural(size, 'bucket')}, twice as many, all empty. Every key must be put again: hash(key, ${size}) can give a different bucket from hash(key, ${oldSize}).`, [snapshot(old, `old buckets (${oldSize})`), snapshot(buckets, `new buckets (${size})`)])
    const states = {}
    old.forEach((bucket, oldIndex) => {
      for (const moving of bucket) {
        const result = letters.work(moving, size)
        buckets[result.index].push(moving)
        moved += 1
        states[`${result.index}:${moving}`] = 'changed'
        step(
          at('buckets[hash(key, size)].push(key)'),
          'rehash',
          `Rehash ${moving}: it was in old bucket ${oldIndex}. hash('${moving}', ${size}) gives bucket ${result.index}. ${result.text}`,
          [snapshot(old, `old buckets (${oldSize})`, { active: [oldIndex], states: { [`${oldIndex}:${moving}`]: 'active' } }), snapshot(buckets, `new buckets (${size})`, { found: [result.index], working: { key: moving, text: result.text, index: result.index }, states: { [`${result.index}:${moving}`]: 'changed' } })],
        )
        delete states[`${result.index}:${moving}`]
      }
    })
    step(at('size = size * 2'), 'resized', `All ${plural(count, 'key')} are in the new buckets. The load factor is back down to ${count} ÷ ${size} = ${ratio(count, size)}. The old buckets are thrown away.`, [snapshot(buckets, `buckets (${size})`)])
  })
  printed.push(`${count} keys in ${size} buckets`)
  step(at("console.log(count + ' keys in '"), 'print', `Print the totals: ${plural(count, 'key')} in ${plural(size, 'bucket')}.`, [snapshot(buckets, `buckets (${size})`)])

  return recorder.finish(
    { answer: [count, size, moved], text: `The table ended with ${plural(count, 'key')} in ${plural(size, 'bucket')}, after the table grew ${plural(resizes, 'time')}. Growing moved ${plural(moved, 'key')} in all.` },
    { counted: `${plural(count, 'key')} added and ${plural(moved, 'key')} rehashed while growing.` },
  )
}

const add = (key) => ({ command: 'add', args: [key] })
const WORDS = ['cat', 'dog', 'ant', 'bee', 'owl', 'fox', 'yak', 'emu', 'hen', 'cow']

export default {
  id: 'hash-resize',
  title: 'A hash table that grows when it gets crowded',
  views: ['table', 'variables'],
  inputs: [START, COMMANDS],
  presets: [
    { label: 'The example', input: { start: 2, commands: ['cat', 'dog', 'ant', 'bee', 'owl'].map(add) } },
    { label: 'One key', input: { start: 1, commands: [add('cat')] } },
    { label: 'The same key twice', input: { start: 2, commands: [add('cat'), add('cat'), add('dog')] } },
    { label: 'Eight keys from one bucket', input: { start: 1, commands: WORDS.slice(0, 8).map(add) } },
  ],
  random: () => ({ start: randomInteger(1, 4), commands: Array.from({ length: randomInteger(2, 8) }, () => add(WORDS[randomInteger(0, WORDS.length - 1)])) }),
  complexity: {
    time: 'Most adds take one step. An add that makes the table grow moves every key, but doubling makes those rare, so the average stays a fixed number of steps.',
    space: 'The buckets grow with the keys: never more than about two buckets for every key, so the memory grows in step with the number of keys.',
  },
  trace,
}
