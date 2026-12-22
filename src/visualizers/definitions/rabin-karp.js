// The Rabin–Karp algorithm, from its lesson. Each letter has a value (a = 1
// to z = 26, a space 27), and a window of the text as long as the pattern
// has a hash: its values mixed with 31, kept as a remainder by the modulus.
// The hash is rolled along the text: the letter leaving is taken out and the
// letter arriving put in, in a few steps whatever the length. Only a window
// whose hash equals the pattern's is read letter by letter; when the letters
// then differ, the equal hashes were a spurious hit.
import { count, listInWords } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { foundText, PATTERN, printCode, printedFor, printedSentence, printLine, quoted, randomTextAndPattern, shown, TEXT } from '../stringsOps'
import { createRecorder } from '../trace'

const MODULUS = {
  name: 'modulus',
  label: 'Remainder by',
  kind: 'choice',
  options: [
    { value: 101, label: '101: few windows share a hash' },
    { value: 7, label: '7: a small one, to see spurious hits' },
  ],
  hint: 'Every hash is a remainder after dividing by this number: from 0 to 100, or from 0 to 6.',
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz '

/** A letter's value, as the code shown works it out: a = 1 to z = 26, a space 27, capitals as small letters. */
export const letterValue = (char) => LETTERS.indexOf(char.toLowerCase()) + 1

function trace({ text, pattern, modulus: q }) {
  const code = `const letters = '${LETTERS}'

function value(char) {
  return letters.indexOf(char.toLowerCase()) + 1
}

function search(text, pattern, q) {
  const m = pattern.length
  const found = []
  if (m > text.length) {
    return found
  }
  let high = 1
  for (let k = 1; k < m; k++) {
    high = (high * 31) % q
  }
  let p = 0
  let h = 0
  for (let k = 0; k < m; k++) {
    p = (p * 31 + value(pattern[k])) % q
    h = (h * 31 + value(text[k])) % q
  }
  for (let shift = 0; shift + m <= text.length; shift++) {
    if (shift > 0) {
      const out = (value(text[shift - 1]) * high) % q
      h = ((h - out + q) * 31 + value(text[shift + m - 1])) % q
    }
    if (h === p) {
      let j = 0
      while (j < m && text[shift + j] === pattern[j]) {
        j++
      }
      if (j === m) {
        found.push(shift)
      }
    }
  }
  return found
}

${printCode(`search('${text}', '${pattern}', ${q})`)}`
  const at = lineFinder(code)
  const LINE = {
    start: at('const found = search('),
    tooLong: at('    return found'),
    high: at('high = (high * 31) % q'),
    first: at('h = (h * 31 + value(text[k])) % q'),
    roll: at('h = ((h - out + q) * 31'),
    equal: at('if (h === p)'),
    compare: at('while (j < m && text[shift + j] === pattern[j])'),
    found: at('found.push(shift)'),
  }
  const recorder = createRecorder({ code })
  const m = pattern.length
  const windows = Math.max(text.length - m + 1, 0)
  const found = []
  const hashes = Array.from({ length: text.length }, () => null)
  let high = 1
  let p = 0
  let h = 0
  let hashed = 0
  let equal = 0
  let spurious = 0
  // How far the code has gone: the variables it has made so far, and no others.
  let stage = 'call'
  const variables = (shift, j) => {
    if (stage === 'call') return {}
    const made = { m, found: [...found] }
    if (stage === 'high' || stage === 'hashes') made.high = high
    if (stage === 'hashes') Object.assign(made, { p, h }, shift === null ? {} : { shift }, j === null ? {} : { j })
    return made
  }
  const step = (line, operation, note, { shift = null, j = null, state = null, printed = [] } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: variables(shift, j),
      match: {
        text,
        pattern,
        shift,
        compare: state === 'match' || state === 'mismatch' ? j : null,
        matched: state === 'found' ? m : (j ?? 0),
        state,
        found: [...found],
        table: { name: 'hash', values: [...hashes], under: 'text', active: shift },
        window: shift === null ? null : [shift, shift + m - 1],
      },
      printed,
    })

  const capitals = /[A-Z]/.test(text + pattern) ? ' A capital letter has the value of its small letter.' : ''
  step(LINE.start, 'start', `Look for ${quoted(pattern)} in ${quoted(text)}. Each letter has a value, a = 1 to z = 26 and a space 27; a window's hash mixes its values with 31 and keeps the remainder after dividing by ${q}.${capitals}`)
  stage = 'started'
  if (m > text.length) {
    step(LINE.tooLong, 'too long', `The pattern has ${count(m, 'letter')} and the text only ${text.length}: no window fits, so there is nothing to hash.`)
  } else {
    for (let k = 1; k < m; k++) high = (high * 31) % q
    stage = 'high'
    step(LINE.high, 'weight', m === 1 ? 'With a pattern of one letter, high stays 1: a window is a single letter, worth its own value.' : `high is ${Array(m - 1).fill(31).join(' × ')}, kept as a remainder by ${q}: ${high}. It is the weight of the first letter of a window, used to take that letter out.`)

    for (let k = 0; k < m; k++) {
      p = (p * 31 + letterValue(pattern[k])) % q
      h = (h * 31 + letterValue(text[k])) % q
    }
    stage = 'hashes'
    for (let shift = 0; shift + m <= text.length; shift++) {
      hashed += 1
      let made
      if (shift === 0) {
        const values = (piece) => listInWords([...piece].map((char) => String(letterValue(char))))
        made = `The pattern's letters are worth ${values(pattern)}, so its hash p is ${p}. The first window, ${quoted(text.slice(0, m))}, is worth ${values(text.slice(0, m))}, so h is ${h}.`
      } else {
        const leaving = text[shift - 1]
        const arriving = text[shift + m - 1]
        const out = (letterValue(leaving) * high) % q
        const before = h
        h = ((h - out + q) * 31 + letterValue(arriving)) % q
        made = `Roll the window to shift ${shift}: ${shown(leaving)} leaves, taking out ${letterValue(leaving)} × ${high} % ${q} = ${out}, and ${shown(arriving)} (${letterValue(arriving)}) arrives: h becomes ((${before} − ${out} + ${q}) × 31 + ${letterValue(arriving)}) % ${q} = ${h}.`
      }
      hashes[shift] = h
      if (h !== p) {
        step(shift === 0 ? LINE.first : LINE.roll, shift === 0 ? 'hash' : 'roll', `${made} ${h} is not p, ${p}, so this window cannot match: its letters are not read.`, { shift })
        continue
      }
      step(shift === 0 ? LINE.first : LINE.roll, shift === 0 ? 'hash' : 'roll', `${made} That is p, the pattern's hash.`, { shift })
      equal += 1
      step(LINE.equal, 'hashes equal', `h equals p, ${p}: the window ${quoted(text.slice(shift, shift + m))} might be the pattern. Equal hashes do not prove it, so check letter by letter.`, { shift })
      let j = 0
      while (j < m) {
        const what = `Compare pattern letter ${j}, ${shown(pattern[j])}, with text letter ${shift + j}, ${shown(text[shift + j])}`
        if (text[shift + j] !== pattern[j]) {
          spurious += 1
          step(LINE.compare, 'spurious hit', `${what}: they differ. The hashes were equal but the letters are not: a spurious hit.`, { shift, j, state: 'mismatch' })
          break
        }
        step(LINE.compare, 'match', `${what}: they match${j === m - 1 ? ', and that was the last letter' : ''}.`, { shift, j, state: 'match' })
        j++
      }
      if (j === m) {
        found.push(shift)
        step(LINE.found, 'found', `All ${count(m, 'letter')} match: a real match at position ${shift}.`, { shift, j, state: 'found' })
      }
    }
  }

  step(printLine(at, found), 'print', windows === 0 ? `No window was hashed. ${printedSentence(found)}` : `Every window has been hashed: ${count(equal, 'window')} had the pattern's hash, ${count(spurious, 'spurious hit')} among them. ${printedSentence(found)}`, { printed: [printedFor(found)] })

  return recorder.finish(
    { answer: found, text: foundText(pattern, found) },
    {
      counted:
        windows === 0
          ? 'No windows hashed: the pattern is longer than the text.'
          : `${count(hashed, 'window')} hashed; the hash equalled the pattern's ${count(equal, 'time')}: ${count(found.length, 'real match', 'real matches')} and ${count(spurious, 'spurious hit')}.`,
    },
  )
}

export default {
  id: 'rabin-karp',
  title: 'Rabin–Karp: a rolling hash, and letters read only when hashes agree',
  views: ['match', 'variables'],
  inputs: [TEXT, PATTERN, MODULUS],
  presets: [
    { label: 'The example', input: { text: 'abracadabra', pattern: 'abra', modulus: 101 } },
    { label: 'A small remainder: spurious hits', input: { text: 'the cat sat', pattern: 'at', modulus: 7 } },
    { label: 'Matches that overlap', input: { text: 'aaaaaa', pattern: 'aaa', modulus: 101 } },
    { label: 'Capital letters', input: { text: 'Abc abc', pattern: 'abc', modulus: 101 } },
    { label: 'Pattern longer than the text', input: { text: 'cat', pattern: 'catch', modulus: 101 } },
  ],
  random: () => ({ ...randomTextAndPattern(), modulus: randomInteger(0, 1) === 0 ? 101 : 7 }),
  complexity: {
    time: 'Rolling the hash takes a few steps per window, about n in all; only windows whose hash equals the pattern’s are read letter by letter, so the usual total is about n + m, and n × m at worst when many hashes are equal.',
    space: 'A few numbers: the two hashes, the weight of the letter leaving, and the list of places found.',
  },
  trace,
}
