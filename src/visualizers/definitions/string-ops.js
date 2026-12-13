// Three things to do with a string, each one character at a time: turn it
// round, check whether it reads the same both ways, and count one letter.
import { randomInteger } from '../inputs'
import { createRecorder, formatValue } from '../trace'

const TEXT = { name: 'text', label: 'The text', kind: 'text', minLength: 1, maxLength: 12, hint: 'From 1 to 12 letters and spaces.' }
const JOBS = [
  { value: 'reverse', label: 'Turn it round' },
  { value: 'palindrome', label: 'Does it read the same both ways?' },
  { value: 'count', label: 'Count one letter' },
]
const JOB = { name: 'job', label: 'The job', kind: 'choice', options: JOBS, hint: 'Each job looks at the characters one at a time.' }
const LETTER = { name: 'letter', label: 'The letter to count', kind: 'text', minLength: 1, maxLength: 1, hint: 'Exactly 1 letter. Used only when counting.' }

const PROGRAMS = {
  reverse: (text) => `const text = '${text}'
let reversed = ''

for (let i = text.length - 1; i >= 0; i--) {
  reversed = reversed + text[i]
}

console.log(reversed)
`,
  palindrome: (text) => `const text = '${text}'
let left = 0
let right = text.length - 1
let same = true

while (left < right) {
  if (text[left] !== text[right]) {
    same = false
    break
  }
  left = left + 1
  right = right - 1
}

console.log(same)
`,
  count: (text, letter) => `const text = '${text}'
const letter = '${letter}'
let count = 0

for (let i = 0; i < text.length; i++) {
  if (text[i] === letter) {
    count = count + 1
  }
}

console.log(count)
`,
}

const spoken = (char) => (char === ' ' ? 'a space' : `'${char}'`)
const upTo = (end) => Array.from({ length: Math.max(0, end) }, (unused, index) => index)

function reverse(text, recorder) {
  let reversed = ''
  const kept = (extra = {}) => ({ name: 'text', text, status: 'kept', ...extra })
  recorder.step({ line: 2, operation: 'new string', note: 'reversed starts as the empty string.', variables: {}, strings: [kept(), { name: 'reversed', text: reversed, status: 'new' }] })
  for (let i = text.length - 1; i >= 0; i--) {
    reversed = reversed + text[i]
    recorder.step({
      line: 5,
      operation: 'join',
      note: `Join text[${i}], ${spoken(text[i])}, on to the end. That makes a new string, ${formatValue(reversed)}.`,
      variables: { i },
      active: ['i'],
      strings: [kept({ active: [i], done: upTo(text.length).filter((index) => index > i), pointers: { i } }), { name: 'reversed', text: reversed, status: 'new', changed: [reversed.length - 1] }],
    })
  }
  recorder.step({ line: 8, operation: 'print', note: `Print reversed: ${formatValue(reversed)}.`, variables: {}, strings: [kept(), { name: 'reversed', text: reversed, status: 'kept' }], printed: [reversed] })
  return { answer: reversed, text: `Turned round, ${formatValue(text)} is ${formatValue(reversed)}.` }
}

function palindrome(text, recorder) {
  let left = 0
  let right = text.length - 1
  let same = true
  const matched = []
  const view = (extra = {}) => [{ name: 'text', text, status: 'kept', done: [...matched], ...extra }]

  recorder.step({ line: 3, operation: 'declare', note: `left starts at the first character and right at the last, position ${right}.`, variables: { left, right }, strings: view({ pointers: { left, right } }) })
  recorder.step({ line: 4, operation: 'declare', note: 'same starts as true. One pair that differs is enough to make it false.', variables: { left, right, same }, strings: view({ pointers: { left, right } }) })

  if (left >= right) {
    recorder.step({ line: 6, operation: 'loop ends', note: 'There is only one character, so there is no pair to compare.', variables: { left, right, same }, strings: view() })
  }

  while (left < right) {
    if (text[left] !== text[right]) {
      same = false
      recorder.step({
        line: 8,
        operation: 'differ',
        note: `text[${left}] is ${spoken(text[left])} and text[${right}] is ${spoken(text[right])}. They differ, so it does not read the same both ways. Stop.`,
        variables: { left, right, same },
        strings: view({ compared: [left, right], pointers: { left, right } }),
      })
      break
    }
    recorder.step({
      line: 7,
      operation: 'compare',
      note: `text[${left}] and text[${right}] are both ${spoken(text[left])}. They match.`,
      variables: { left, right, same },
      active: ['left', 'right'],
      strings: view({ active: [left, right], pointers: { left, right } }),
    })
    matched.push(left, right)
    left = left + 1
    right = right - 1
    recorder.step({
      line: 12,
      operation: 'move inwards',
      note: left < right ? 'Move both marks one place towards the middle.' : 'The marks have met or passed: every pair has been compared.',
      variables: { left, right, same },
      strings: view(left <= right ? { pointers: { left, right } } : {}),
    })
  }

  recorder.step({ line: 15, operation: 'print', note: `Print same: ${same}.`, variables: { left, right, same }, active: ['same'], strings: view(), printed: [String(same)] })
  return {
    answer: same,
    text: same ? `The text ${formatValue(text)} reads the same both ways, so the code prints true.` : `The text ${formatValue(text)} does not read the same both ways, so the code prints false.`,
  }
}

function count(text, recorder, letter) {
  let found = 0
  const view = (extra = {}) => [{ name: 'text', text, status: 'kept', ...extra }]
  recorder.step({ line: 2, operation: 'declare', note: `Count how many times ${spoken(letter)} appears.`, variables: { letter }, strings: view() })
  recorder.step({ line: 3, operation: 'declare', note: 'count starts at 0.', variables: { letter, count: found }, strings: view() })
  const hits = []
  for (let i = 0; i < text.length; i++) {
    if (text[i] === letter) {
      found = found + 1
      hits.push(i)
      recorder.step({
        line: 7,
        operation: 'match',
        note: `text[${i}] is ${spoken(letter)}. Add 1: count is ${found}.`,
        variables: { letter, count: found, i },
        strings: view({ changed: [i], done: upTo(i).filter((index) => !hits.includes(index)), pointers: { i } }),
      })
    } else {
      recorder.step({
        line: 6,
        operation: 'compare',
        note: `text[${i}] is ${spoken(text[i])}, not ${spoken(letter)}.`,
        variables: { letter, count: found, i },
        active: ['i'],
        strings: view({ compared: [i], done: upTo(i), pointers: { i } }),
      })
    }
  }
  recorder.step({ line: 11, operation: 'print', note: `Every character has been looked at once. Print the count, ${found}.`, variables: { letter, count: found }, active: ['count'], strings: view({ changed: hits }), printed: [String(found)] })
  return { answer: found, text: `The letter ${formatValue(letter)} appears in ${formatValue(text)} ${found === 1 ? 'once' : `${found} times`}: the count is ${found}.` }
}

function trace({ text, job, letter }) {
  const recorder = createRecorder({ code: PROGRAMS[job](text, letter) })
  recorder.step({
    line: 1,
    operation: 'declare',
    note: `text holds ${formatValue(text)}: ${text.length} ${text.length === 1 ? 'character' : 'characters'}, numbered from 0 to ${text.length - 1}.`,
    variables: {},
    strings: [{ name: 'text', text, status: 'kept' }],
  })
  const result = job === 'reverse' ? reverse(text, recorder) : job === 'palindrome' ? palindrome(text, recorder) : count(text, recorder, letter)
  return recorder.finish(result)
}

export default {
  id: 'string-ops',
  title: 'Working through a string',
  views: ['string', 'variables'],
  inputs: [TEXT, JOB, LETTER],
  presets: [
    { label: 'The example', input: { text: 'level', job: 'palindrome', letter: 'e' } },
    { label: 'Not the same', input: { text: 'lever', job: 'palindrome', letter: 'e' } },
    { label: 'Turn it round', input: { text: 'stressed', job: 'reverse', letter: 's' } },
    { label: 'Count the a', input: { text: 'banana', job: 'count', letter: 'a' } },
    { label: 'Capitals count', input: { text: 'Anna', job: 'palindrome', letter: 'a' } },
    { label: 'With a space', input: { text: 'race car', job: 'palindrome', letter: 'r' } },
  ],
  random: () => {
    const words = ['level', 'rotor', 'banana', 'kayak', 'planet', 'noon', 'stressed', 'river']
    const text = words[randomInteger(0, words.length - 1)]
    return { text, job: JOBS[randomInteger(0, 2)].value, letter: text[randomInteger(0, text.length - 1)] }
  },
  complexity: {
    time: 'At most one look at each character. Checking both ways can stop at the first pair that differs.',
    space: 'A few variables for checking and counting. Turning a string round builds a new string as long as the first.',
  },
  trace,
}
