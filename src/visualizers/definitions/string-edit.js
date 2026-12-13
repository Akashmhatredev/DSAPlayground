// Trying to change one letter of a string. The direct way does nothing,
// because a string cannot be changed. The way that works builds a new string,
// letter by letter, and leaves the old one exactly as it was.
import { randomInteger } from '../inputs'
import { createRecorder, formatValue } from '../trace'

const WORD = { name: 'word', label: 'The word', kind: 'text', minLength: 1, maxLength: 10, hint: 'From 1 to 10 letters.' }
const INDEX = { name: 'index', label: 'The position to change', kind: 'number', min: 0, max: 9, hint: 'A whole number from 0 to 9.' }
const LETTER = { name: 'letter', label: 'The new letter', kind: 'text', minLength: 1, maxLength: 1, hint: 'Exactly 1 letter.' }

function trace({ word, index, letter }) {
  const code = `const word = '${word}'
const index = ${index}
const letter = '${letter}'

word[index] = letter
console.log(word)

let changed = ''
for (let i = 0; i < word.length; i++) {
  if (i === index) {
    changed = changed + letter
  } else {
    changed = changed + word[i]
  }
}

console.log(changed)
console.log(word)
`
  const recorder = createRecorder({ code })
  const exists = index < word.length
  const kept = (extra = {}) => ({ name: 'word', text: word, status: 'kept', ...extra })

  recorder.step({ line: 1, operation: 'declare', note: `word holds the string '${word}': ${word.length} ${word.length === 1 ? 'character' : 'characters'}, numbered from 0.`, variables: {}, strings: [kept()] })
  recorder.step({
    line: 3,
    operation: 'declare',
    note: `The plan: put '${letter}' at position ${index}.`,
    variables: { index, letter },
    strings: [kept(exists ? { pointers: { index } } : {})],
  })
  recorder.step({
    line: 5,
    operation: 'try to change',
    note: `Try to write '${letter}' straight into position ${index}. Nothing happens: a string cannot be changed once it is made. In strict mode, which many programs use, this line stops the program with an error instead.`,
    variables: { index, letter },
    strings: [kept(exists ? { active: [index], pointers: { index } } : {})],
  })
  const printed = [word]
  recorder.step({ line: 6, operation: 'print', note: `Print word: still '${word}'.`, variables: { index, letter }, strings: [kept()], printed: [...printed] })

  let changed = ''
  recorder.step({
    line: 8,
    operation: 'new string',
    note: 'The way that works: build a new string. changed starts as the empty string.',
    variables: { index, letter },
    strings: [kept(), { name: 'changed', text: changed, status: 'new' }],
    printed: [...printed],
  })

  for (let i = 0; i < word.length; i++) {
    const before = changed
    const swap = i === index
    changed = changed + (swap ? letter : word[i])
    recorder.step({
      line: swap ? 11 : 13,
      operation: swap ? 'new letter' : 'copy letter',
      note: swap
        ? `Position ${i} is the one to change: join '${letter}' on. That makes a new string, '${changed}'.`
        : `Join word[${i}], '${word[i]}', on. That makes a new string, '${changed}'; the old one, '${before}', is no longer used.`,
      variables: { index, letter, i },
      active: ['i'],
      strings: [
        kept({ [swap ? 'compared' : 'active']: [i], pointers: { i } }),
        { name: 'changed, before', text: before, status: 'old' },
        { name: 'changed', text: changed, status: 'new', changed: [i] },
      ],
      printed: [...printed],
    })
  }

  printed.push(changed)
  recorder.step({ line: 17, operation: 'print', note: `Print changed: '${changed}'.`, variables: { index, letter }, active: [], strings: [kept(), { name: 'changed', text: changed, status: 'kept' }], printed: [...printed] })
  printed.push(word)
  recorder.step({
    line: 18,
    operation: 'print',
    note: exists ? `Print word: '${word}', exactly as it was. Two strings now exist side by side.` : `Print word: '${word}'. Position ${index} does not exist, so nothing was replaced and the copy is the same.`,
    variables: { index, letter },
    strings: [kept(), { name: 'changed', text: changed, status: 'kept' }],
    printed: [...printed],
  })

  return recorder.finish({ answer: changed, text: `The new string is ${formatValue(changed)}, and word is still ${formatValue(word)}.` })
}

export default {
  id: 'string-edit',
  title: 'Changing one letter of a string',
  views: ['string', 'variables'],
  inputs: [WORD, INDEX, LETTER],
  presets: [
    { label: 'The example', input: { word: 'cat', index: 0, letter: 'b' } },
    { label: 'The last letter', input: { word: 'cat', index: 2, letter: 'p' } },
    { label: 'A longer word', input: { word: 'lockers', index: 3, letter: 'r' } },
    { label: 'One letter', input: { word: 'a', index: 0, letter: 'I' } },
    { label: 'Past the end', input: { word: 'cat', index: 5, letter: 's' } },
  ],
  random: () => {
    const words = ['cat', 'dog', 'lamp', 'river', 'stone', 'garden', 'planet']
    const word = words[randomInteger(0, words.length - 1)]
    return { word, index: randomInteger(0, word.length - 1), letter: 'abcdefghijklmnopqrstuvwxyz'[randomInteger(0, 25)] }
  },
  complexity: {
    time: 'One step for each character: changing a single letter still means building a whole new string.',
    space: 'A whole new string as long as the old one, plus the old one, which is not changed.',
  },
  trace,
}
