// A hash table that maps words to numbers, from the hashing lessons. The
// learner chooses how collisions are handled, the hash function and the
// number of buckets, so collisions can be caused on purpose, then writes the
// commands. Everything runs for real in ../hashOps.js.
import { randomInteger } from '../inputs'
import { HASH_FUNCTIONS, METHODS, entriesOf, tableTrace } from '../hashOps'

const METHOD = { name: 'method', label: 'When two keys share a bucket', kind: 'choice', options: METHODS, hint: 'Keep them all in a list in that bucket, or put the newer one in the next free place.' }
const HASHING = { name: 'hashing', label: 'The hash function', kind: 'choice', options: HASH_FUNCTIONS.map(({ id, label }) => ({ value: id, label })), hint: 'Some spread the keys out better than others.' }
const SIZE = { name: 'size', label: 'Number of buckets', kind: 'number', min: 1, max: 11, hint: 'A whole number from 1 to 11.' }
const COMMANDS = {
  name: 'commands',
  label: 'The commands, in order',
  kind: 'commands',
  commands: [{ name: 'set', takes: ['word', 'number'] }, { name: 'get', takes: ['word'] }, { name: 'remove', takes: ['word'] }],
  min: 0,
  max: 99,
  wordLength: 6,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 commands separated by commas: set cat 3, get cat or remove cat. Keys are 1 to 6 lower-case letters; values are whole numbers from 0 to 99.',
}

const plural = (count, word) => `${count} ${count === 1 ? word : word === 'entry' ? 'entries' : `${word}s`}`
const contentsOf = (table) => entriesOf(table).sort((a, b) => (a.key < b.key ? -1 : 1)).map(({ key, value }) => `${key}: ${value}`)

function trace(input) {
  const { recorder, table, printed, totals } = tableTrace(input)
  const contents = contentsOf(table)
  const per = totals.hashed ? totals.looked / totals.hashed : 0
  return recorder.finish(
    {
      answer: [...printed, ...contents],
      text: `${printed.length ? `Printed ${printed.join(', ')}. ` : ''}${contents.length ? `The table holds ${contents.join(', ')}.` : 'The table ends empty.'} ${plural(totals.looked, input.method === 'probing' ? 'place' : 'entry')} looked at for ${plural(totals.hashed, 'command')}${totals.hashed ? `, about ${per.toFixed(1)} each` : ''}.`,
    },
    { counted: `${plural(totals.hashed, 'key')} hashed, and ${plural(totals.looked, input.method === 'probing' ? 'place' : 'entry')} looked at after hashing.` },
  )
}

const set = (key, value) => ({ command: 'set', args: [key, value] })
const get = (key) => ({ command: 'get', args: [key] })
const remove = (key) => ({ command: 'remove', args: [key] })
const WORDS = ['cat', 'dog', 'ant', 'bee', 'owl', 'fox', 'yak', 'emu', 'tea', 'eat', 'ate', 'hen']

export default {
  id: 'hash-table',
  title: 'A hash table, bucket by bucket',
  views: ['table'],
  inputs: [METHOD, HASHING, SIZE, COMMANDS],
  presets: [
    { label: 'The example', input: { method: 'chaining', hashing: 'letters', size: 7, commands: [set('cat', 3), set('dog', 5), set('ant', 1), get('dog'), get('owl')] } },
    { label: 'Two keys, one bucket', input: { method: 'chaining', hashing: 'letters', size: 7, commands: [set('tea', 1), set('eat', 2), get('eat')] } },
    { label: 'Same first letter', input: { method: 'chaining', hashing: 'first', size: 5, commands: [set('cat', 1), set('cow', 2), set('cod', 3), get('cod')] } },
    { label: 'Probing past a key', input: { method: 'probing', hashing: 'letters', size: 7, commands: [set('tea', 1), set('eat', 2), set('ate', 3), get('ate')] } },
    { label: 'Removing with probing', input: { method: 'probing', hashing: 'letters', size: 7, commands: [set('tea', 1), set('eat', 2), remove('tea'), get('eat'), set('ate', 3)] } },
    { label: 'One bucket for all', input: { method: 'chaining', hashing: 'letters', size: 1, commands: [set('cat', 1), set('dog', 2), set('owl', 3), get('owl')] } },
    { label: 'A full table', input: { method: 'probing', hashing: 'length', size: 2, commands: [set('cat', 1), set('dog', 2), set('owl', 3)] } },
  ],
  random: () => ({
    method: METHODS[randomInteger(0, 1)].value,
    hashing: HASH_FUNCTIONS[randomInteger(0, HASH_FUNCTIONS.length - 1)].id,
    size: randomInteger(3, 11),
    commands: Array.from({ length: randomInteger(3, 8) }, () => {
      const key = WORDS[randomInteger(0, WORDS.length - 1)]
      const roll = randomInteger(0, 5)
      return roll < 4 ? set(key, randomInteger(0, 99)) : roll === 4 ? get(key) : remove(key)
    }),
  }),
  complexity: {
    time: 'On average a key is found by hashing it and looking at one or two entries, however many keys there are. At worst every key lands in the same place, and a search looks at all of them.',
    space: 'One place for every bucket, plus one entry for every key.',
  },
  trace,
}
