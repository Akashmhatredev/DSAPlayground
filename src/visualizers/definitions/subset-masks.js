// Every subset by counting, from the lesson on bitmasks: with n items, each
// number from 0 to 2ⁿ − 1 is a bitmask, and the 1s in its binary digits choose
// the items. Item i goes with the digit worth 1 << i.
import { binary, listed, ones, plural } from '../bitsOps'
import { lineFinder } from '../codeLines'
import { createRecorder } from '../trace'

const ITEMS = { name: 'items', label: 'The items', kind: 'text', minLength: 1, maxLength: 4, characters: 'abcdefgh', hint: '1 to 4 letters from a to h, each letter an item, such as abc. 4 items already make 16 subsets.' }

const words = (subset) => `{${subset.join(', ')}}`

function trace({ items: text }) {
  const items = [...text]
  const n = items.length
  const code = `const items = [${items.map((item) => `'${item}'`).join(', ')}]
const n = items.length
for (let mask = 0; mask < (1 << n); mask++) {
  const subset = []
  for (let i = 0; i < n; i++) {
    if ((mask & (1 << i)) !== 0) {
      subset.push(items[i])
    }
  }
  console.log(mask + ': {' + subset.join(', ') + '}')
}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const total = 1 << n
  const printed = []
  const step = (line, operation, note, variables, bits) => recorder.step({ line, operation, note, variables, bits: { width: n, ...bits }, printed: [...printed] })

  const pairs = items.map((item, i) => `${item} with the digit worth ${1 << i}`)
  step(
    at('const n = items.length'),
    'start',
    `${plural(n, 'item')}, so ${plural(n, 'binary digit')}, one for each item: ${listed(pairs)}. Every number from 0 to ${total - 1} is a bitmask, and the 1s in it choose the items.`,
    { n },
    { rows: [{ label: 'mask', value: 0 }] },
  )
  const subsets = []
  for (let mask = 0; mask < total; mask++) {
    const subset = []
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) subset.push(items[i])
    }
    subsets.push(words(subset))
    printed.push(`${mask}: ${words(subset)}`)
    const chosen = ones(mask, n)
    const why =
      chosen.length === 0
        ? `mask ${mask} is ${binary(mask, n)}: no digit is 1, so no item is taken. That is the empty subset, {}.`
        : `mask ${mask} is ${binary(mask, n)}: the ${chosen.length === 1 ? 'digit' : 'digits'} worth ${listed(chosen.map((i) => String(1 << i)))} ${chosen.length === 1 ? 'is' : 'are'} 1, so take ${listed(chosen.map((i) => items[i]))}: ${words(subset)}.`
    step(at("console.log(mask + ': {'"), 'mask', why, { n, mask, subset }, { rows: [{ label: 'mask', value: mask, role: 'result' }], changed: chosen })
  }
  step(
    at('for (let mask = 0; mask < (1 << n); mask++)'),
    'done',
    `mask reaches ${total}, which is 1 << ${n}, so the loop stops: every subset has been printed, ${total} in all, each once.`,
    { n, mask: total },
    { rows: [{ label: 'last mask', value: total - 1 }] },
  )
  return recorder.finish(
    { answer: [total, ...subsets], text: `With ${plural(n, 'item')} there are ${total} subsets, one for each mask from 0 to ${total - 1}.` },
    { counted: `${plural(total, 'mask')}, and ${plural(total * n, 'test')} of a digit, ${n} for each mask.` },
  )
}

const LETTERS = 'abcdefgh'

export default {
  id: 'subset-masks',
  title: 'Every subset by counting: the bits of a number choose the items',
  views: ['bits', 'variables'],
  inputs: [ITEMS],
  presets: [
    { label: 'The example: a, b and c', input: { items: 'abc' } },
    { label: 'Four items', input: { items: 'abcd' } },
    { label: 'One item', input: { items: 'a' } },
    { label: 'The same letter twice', input: { items: 'aa' } },
  ],
  random: () => {
    const length = 1 + Math.floor(Math.random() * 4)
    return { items: Array.from({ length }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('') }
  },
  complexity: {
    time: 'There are 2ⁿ masks and each tests n digits: about n × 2ⁿ steps, doubling with every item added.',
    space: 'One subset at a time, at most n items, besides what is printed: the masks themselves are plain numbers.',
  },
  trace,
}
