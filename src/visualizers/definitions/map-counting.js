// Counting with a JavaScript Map, and finding the different values with a
// Set, from the lesson on Maps and Sets in JavaScript. JavaScript hides the
// buckets, but each look-up is still a hash and a short search.
import { lineFinder } from '../codeLines'
import { createRecorder } from '../trace'

const TEXT = { name: 'word', label: 'The word', kind: 'text', minLength: 0, maxLength: 12, hint: 'Up to 12 letters. Capital and small letters count as different.' }
const JOB = {
  name: 'job',
  label: 'The job',
  kind: 'choice',
  options: [
    { value: 'count', label: 'Count each letter, with a Map' },
    { value: 'distinct', label: 'Find the different letters, with a Set' },
  ],
  hint: 'A Map keeps a value for each key; a Set only remembers which keys it has seen.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function trace({ word, job }) {
  const letters = [...word.replace(/ /g, '')]
  const counting = job === 'count'
  const code = counting
    ? `const word = '${word}'
const counts = new Map()
for (const letter of word) {
  if (letter === ' ') {
    continue
  }
  if (counts.has(letter)) {
    counts.set(letter, counts.get(letter) + 1)
  } else {
    counts.set(letter, 1)
  }
}
for (const letter of counts.keys()) {
  console.log(letter + ' ' + counts.get(letter))
}
`
    : `const word = '${word}'
const seen = new Set()
for (const letter of word) {
  if (letter === ' ') {
    continue
  }
  seen.add(letter)
}
console.log(seen.size + ' different letters')
console.log([...seen].join(' '))
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const map = new Map()
  const printed = []
  const draw = (states = {}) => [{ name: counting ? 'counts' : 'seen', kind: counting ? 'map' : 'set', entries: [...map].map(([key, value]) => ({ key, value, state: states[key] })) }]
  const step = (line, operation, note, index = null, states = {}) =>
    recorder.step({
      line,
      operation,
      note,
      strings: [{ name: 'word', text: word, active: index === null ? [] : [index], pointers: index === null ? {} : { letter: index } }],
      maps: draw(states),
      printed: [...printed],
    })

  step(1, 'declare', word.length === 0 ? 'The word is empty.' : `The word has ${plural(word.length, 'character')}.`)
  step(2, 'declare', counting ? 'An empty Map: it will map each letter to how many times it has been seen.' : 'An empty Set: it will hold each letter once, however often it appears.')
  ;[...word].forEach((letter, index) => {
    if (letter === ' ') {
      step(at('continue'), 'skip', 'A space is not a letter: skip it.', index)
      return
    }
    if (counting) {
      const has = map.has(letter)
      step(at('if (counts.has(letter))'), 'look up', `Is ${letter} in the Map? ${has ? `Yes, with ${map.get(letter)}.` : 'No.'} JavaScript hashes ${letter} to find out, without looking through the other entries.`, index, has ? { [letter]: 'active' } : {})
      map.set(letter, has ? map.get(letter) + 1 : 1)
      step(at(has ? 'counts.set(letter, counts.get(letter) + 1)' : 'counts.set(letter, 1)'), has ? 'update' : 'add', has ? `Add one: ${letter} has now been seen ${plural(map.get(letter), 'time')}.` : `Add ${letter} with a count of 1.`, index, { [letter]: 'changed' })
    } else {
      const has = map.has(letter)
      map.set(letter, null)
      step(at('seen.add(letter)'), 'add', has ? `${letter} is already in the Set, so adding it again changes nothing.` : `${letter} is new: add it to the Set.`, index, { [letter]: has ? 'active' : 'changed' })
    }
  })
  if (counting) {
    for (const [letter, count] of map) {
      printed.push(`${letter} ${count}`)
      step(at("console.log(letter + ' ' + counts.get(letter))"), 'print', `Print ${letter} and its count, ${count}. A Map gives its keys back in the order they were first added.`, null, { [letter]: 'found' })
    }
  } else {
    printed.push(`${map.size} different letters`)
    step(at("console.log(seen.size + ' different letters')"), 'print', `The Set's size is ${map.size}: that many different letters.`)
    printed.push([...map.keys()].join(' '))
    step(at("console.log([...seen].join(' '))"), 'print', 'Print the letters in the Set, in the order they were first added.')
  }

  const answer = counting ? [...map].map(([letter, count]) => `${letter} ${count}`) : [map.size, ...map.keys()]
  return recorder.finish(
    {
      answer,
      text: counting
        ? letters.length === 0 ? 'There were no letters, so the Map stayed empty and nothing was printed.' : `Counted ${plural(letters.length, 'letter')}: ${answer.join(', ')}. One look-up in the Map for each letter.`
        : `There are ${map.size} different letters${map.size ? `, ${[...map.keys()].join(' ')}` : ''}, found with one add for each of the ${plural(letters.length, 'letter')}.`,
    },
    { counted: `${plural(letters.length, 'letter')}, each one look-up in the ${counting ? 'Map' : 'Set'}.` },
  )
}

export default {
  id: 'map-counting',
  title: 'Counting with a Map, collecting with a Set',
  views: ['string', 'map'],
  inputs: [TEXT, JOB],
  presets: [
    { label: 'The example', input: { word: 'banana', job: 'count' } },
    { label: 'The different letters', input: { word: 'banana', job: 'distinct' } },
    { label: 'An empty word', input: { word: '', job: 'count' } },
    { label: 'No letter twice', input: { word: 'stack', job: 'count' } },
    { label: 'Capitals count apart', input: { word: 'Anna', job: 'distinct' } },
  ],
  random: () => {
    const pool = 'abcde'
    return { word: Array.from({ length: 3 + Math.floor(Math.random() * 9) }, () => pool[Math.floor(Math.random() * pool.length)]).join(''), job: Math.random() < 0.5 ? 'count' : 'distinct' }
  },
  complexity: {
    time: 'One look-up or add for each letter, and each takes about the same small amount of work however many letters are stored.',
    space: 'One entry for each different letter, at most one for every letter in the word.',
  },
  trace,
}
