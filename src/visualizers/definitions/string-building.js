// Building a long string out of pieces, in two ways. Joining one piece at a
// time makes a whole new string every time, copying everything so far. Keeping
// the pieces in an array and joining them once copies each character once.
//
// The counting follows the simple picture of strings: making a new string
// copies every character into it. Some JavaScript engines delay those copies
// with cleverer tricks, so the lesson says this is a model, not a timing.
import { randomInteger } from '../inputs'
import { createRecorder, formatValue } from '../trace'

const PIECE = { name: 'piece', label: 'The piece', kind: 'text', minLength: 1, maxLength: 3, hint: 'From 1 to 3 letters.' }
const COUNT = { name: 'count', label: 'How many pieces', kind: 'number', min: 1, max: 8, hint: 'A whole number from 1 to 8.' }
const METHODS = [
  { value: 'join-each', label: 'Join one piece at a time' },
  { value: 'collect', label: 'Collect the pieces, join once' },
]
const METHOD = { name: 'method', label: 'How to build it', kind: 'choice', options: METHODS, hint: 'Both ways make the same string.' }

const PROGRAMS = {
  'join-each': (piece, count) => `const piece = '${piece}'
const count = ${count}
let result = ''
let copied = 0

for (let i = 0; i < count; i++) {
  result = result + piece
  copied = copied + result.length
}

console.log(result)
console.log(copied)
`,
  collect: (piece, count) => `const piece = '${piece}'
const count = ${count}
const parts = []
let copied = 0

for (let i = 0; i < count; i++) {
  parts.push(piece)
}

const result = parts.join('')
copied = copied + result.length

console.log(result)
console.log(copied)
`,
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function joinEach(piece, count, recorder) {
  let result = ''
  let copied = 0
  recorder.step({ line: 3, operation: 'new string', note: 'result starts as the empty string.', variables: { piece, count }, strings: [{ name: 'result', text: result, status: 'new' }] })
  recorder.step({ line: 4, operation: 'declare', note: 'copied will count every character copied into a new string.', variables: { piece, count, copied }, strings: [{ name: 'result', text: result, status: 'kept' }] })

  for (let i = 0; i < count; i++) {
    const before = result
    result = result + piece
    copied = copied + result.length
    recorder.step({
      line: 8,
      operation: 'join',
      note: `Join piece ${i + 1}. That makes a new string of ${plural(result.length, 'character')}, and every one of them is copied into it: ${copied} copied so far.`,
      variables: { piece, count, i, copied },
      active: ['copied'],
      strings: [
        { name: 'result, before', text: before, status: 'old' },
        { name: 'result', text: result, status: 'new', changed: Array.from({ length: result.length }, (unused, index) => index) },
      ],
    })
  }

  recorder.step({ line: 11, operation: 'print', note: `Print the result: ${formatValue(result)}.`, variables: { piece, count, copied }, strings: [{ name: 'result', text: result, status: 'kept' }], printed: [result] })
  recorder.step({
    line: 12,
    operation: 'print',
    note: `Print copied: ${copied}. The finished string has only ${result.length} characters, but the early ones were copied again and again.`,
    variables: { piece, count, copied },
    active: ['copied'],
    strings: [{ name: 'result', text: result, status: 'kept' }],
    printed: [result, String(copied)],
  })
  return { answer: copied, text: `Joining one piece at a time copied ${plural(copied, 'character')} to make ${formatValue(result)}.` }
}

function collect(piece, count, recorder) {
  const parts = []
  let copied = 0
  recorder.step({ line: 3, operation: 'declare', note: 'parts starts as an empty array. It will hold the pieces until the end.', variables: { piece, count }, array: { name: 'parts', items: parts } })
  recorder.step({ line: 4, operation: 'declare', note: 'copied will count every character copied into a new string.', variables: { piece, count, copied }, array: { name: 'parts', items: parts } })

  for (let i = 0; i < count; i++) {
    parts.push(piece)
    recorder.step({
      line: 7,
      operation: 'push',
      note: `Add piece ${i + 1} to the end of the array. No string is made, so nothing is copied.`,
      variables: { piece, count, i, copied },
      array: { name: 'parts', items: parts, changed: [i] },
    })
  }

  const result = parts.join('')
  recorder.step({
    line: 10,
    operation: 'join once',
    note: `Join all the pieces in one go. One new string of ${plural(result.length, 'character')} is made, and each character is copied into it once.`,
    variables: { piece, count, copied },
    array: { name: 'parts', items: parts, done: parts.map((unused, index) => index) },
    strings: [{ name: 'result', text: result, status: 'new' }],
  })
  copied = copied + result.length
  recorder.step({
    line: 11,
    operation: 'count',
    note: `That copied ${plural(result.length, 'character')}.`,
    variables: { piece, count, copied },
    active: ['copied'],
    array: { name: 'parts', items: parts },
    strings: [{ name: 'result', text: result, status: 'kept' }],
  })
  recorder.step({ line: 13, operation: 'print', note: `Print the result: ${formatValue(result)}.`, variables: { piece, count, copied }, array: { name: 'parts', items: parts }, strings: [{ name: 'result', text: result, status: 'kept' }], printed: [result] })
  recorder.step({
    line: 14,
    operation: 'print',
    note: `Print copied: ${copied}, one for each character of the result.`,
    variables: { piece, count, copied },
    active: ['copied'],
    array: { name: 'parts', items: parts },
    strings: [{ name: 'result', text: result, status: 'kept' }],
    printed: [result, String(copied)],
  })
  return { answer: copied, text: `Collecting the pieces and joining once copied ${plural(copied, 'character')} to make ${formatValue(result)}.` }
}

function trace({ piece, count, method }) {
  const recorder = createRecorder({ code: PROGRAMS[method](piece, count) })
  recorder.step({ line: 1, operation: 'declare', note: `The piece is ${formatValue(piece)}.`, variables: { piece }, strings: [] })
  recorder.step({ line: 2, operation: 'declare', note: `The finished string will be ${plural(count, 'piece')} long.`, variables: { piece, count } })
  return recorder.finish(method === 'join-each' ? joinEach(piece, count, recorder) : collect(piece, count, recorder))
}

export default {
  id: 'string-building',
  title: 'Building a string out of pieces',
  views: ['string', 'array', 'variables'],
  inputs: [PIECE, COUNT, METHOD],
  presets: [
    { label: 'The example', input: { piece: 'ab', count: 5, method: 'join-each' } },
    { label: 'The same, collected', input: { piece: 'ab', count: 5, method: 'collect' } },
    { label: 'Eight pieces, joined each time', input: { piece: 'abc', count: 8, method: 'join-each' } },
    { label: 'Eight pieces, collected', input: { piece: 'abc', count: 8, method: 'collect' } },
    { label: 'One piece', input: { piece: 'a', count: 1, method: 'join-each' } },
  ],
  random: () => ({ piece: ['a', 'ab', 'abc', 'xyz', 'no'][randomInteger(0, 4)], count: randomInteger(2, 8), method: METHODS[randomInteger(0, 1)].value }),
  complexity: {
    time: 'Joining one piece at a time copies 1 + 2 + 3 and so on, up to n pieces: about n × n ÷ 2 pieces in all. Collecting and joining once copies each character once.',
    space: 'Both end with one string of every character. Joining each time also makes a string at every step that is thrown away straight after.',
  },
  trace,
}
