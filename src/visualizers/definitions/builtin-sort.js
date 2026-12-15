// JavaScript's own sort, watched through its comparator.
//
// The built-in sort is written inside the JavaScript engine, so its steps
// cannot be recorded line by line. What can be watched is every question it
// asks: each time it needs to know which of two items goes first, it calls
// the comparator. This visualizer records those calls as the browser's own
// sort makes them, so the pairs shown are the ones the engine really compared,
// and they can differ from one browser to another.
//
// With no comparator, sort compares the items as text. To watch that, the
// run passes a comparator that does exactly the comparison the default does
// (text against text, character by character), which gives the same order.
import { formatField, randomInteger } from '../inputs'
import { equalOrderText, nameOf, tagged } from '../sorts'
import { createRecorder, formatValue } from '../trace'

const NUMBERS = {
  name: 'numbers',
  label: 'The array',
  kind: 'number-list',
  min: 0,
  max: 200,
  minItems: 1,
  maxItems: 8,
  hint: 'From 1 to 8 whole numbers from 0 to 200, separated by commas. Mix one-digit and two-digit numbers to see the trap.',
}

const COMPARATORS = [
  { value: 'none', label: 'No comparator: items.sort()' },
  { value: 'ascending', label: 'Smallest first: (a, b) => a - b' },
  { value: 'descending', label: 'Largest first: (a, b) => b - a' },
]
const COMPARATOR = { name: 'comparator', label: 'The comparator', kind: 'choice', options: COMPARATORS, hint: 'What sort is told about how to compare two items.' }

const CALLS = {
  none: 'items.sort()',
  ascending: 'items.sort((a, b) => a - b)',
  descending: 'items.sort((a, b) => b - a)',
}

const code = (list, comparator) => `const items = [${list}]

${comparator === 'none' ? '// With no comparator, sort compares the items as text.\n' : ''}${CALLS[comparator]}

console.log(items)
`

/** The default comparison: both items as text, character by character, as sort does with no comparator. */
function asText(a, b) {
  const x = String(a)
  const y = String(b)
  return x < y ? -1 : x > y ? 1 : 0
}

const ANSWERS = {
  none: (a, b) => asText(a, b),
  ascending: (a, b) => a - b,
  descending: (a, b) => b - a,
}

/** Which of two numbers goes first as text, and why, in words. */
function textReason(a, b) {
  const x = String(a)
  const y = String(b)
  if (x === y) return `'${x}' and '${y}' are the same text, so neither goes first.`
  let at = 0
  while (at < x.length && at < y.length && x[at] === y[at]) at += 1
  const [first, second] = asText(a, b) < 0 ? [x, y] : [y, x]
  if (at === x.length || at === y.length) return `'${first}' is the start of '${second}', so as text it goes first.`
  return `As text, the first characters that differ are ${x[at]} and ${y[at]}, and ${first[at]} comes first, so '${first}' goes before '${second}'.`
}

/** A number as it is written in a sentence, with a true minus sign. */
const signed = (number) => (number < 0 ? `−${-number}` : String(number))

function explain(comparator, a, b, answer) {
  const order =
    answer < 0 ? `negative, so ${nameOf(a)} goes before ${nameOf(b)}` : answer > 0 ? `positive, so ${nameOf(b)} goes before ${nameOf(a)}` : 'zero, so they keep the order they are in'
  if (comparator === 'none') return `The sort asks about ${nameOf(a)} and ${nameOf(b)}. ${textReason(a.value, b.value)}`
  const [rule, sum] = comparator === 'ascending' ? ['a − b', `${a.value} − ${b.value}`] : ['b − a', `${b.value} − ${a.value}`]
  return `The sort asks the comparator about a = ${nameOf(a)} and b = ${nameOf(b)}. It returns ${rule}: ${sum} is ${signed(answer)}, ${order}.`
}

function trace({ numbers, comparator }) {
  const recorder = createRecorder({ code: code(formatField(NUMBERS, numbers), comparator) })
  const items = tagged(numbers)
  const sortLine = comparator === 'none' ? 4 : 3
  const printLine = comparator === 'none' ? 6 : 5

  recorder.step({
    line: 1,
    operation: 'declare',
    note: `An array of ${numbers.length === 1 ? '1 item' : `${numbers.length} items`}. The built-in sort will put it in order, asking which of two items goes first whenever it needs to know.`,
    variables: {},
    bars: { name: 'items', items },
    counts: { comparisons: 0, swaps: 0, writes: 0 },
  })

  let asked = 0
  const working = [...items]
  working.sort((a, b) => {
    const answer = ANSWERS[comparator](a.value, b.value)
    asked += 1
    // Where the two items are in the array at this moment, found by who they are, not by their values.
    const at = [working.indexOf(a), working.indexOf(b)]
    recorder.step({
      line: sortLine,
      operation: 'compare',
      note: explain(comparator, a, b, answer),
      variables: comparator === 'none' ? {} : { a: a.value, b: b.value },
      bars: { name: 'items', items: [...working], compared: at, pointers: { a: at[0], b: at[1] } },
      counts: { comparisons: asked, swaps: 0, writes: 0 },
    })
    return answer
  })

  const values = working.map((item) => item.value)
  const printed = [formatValue(values)]
  recorder.step({
    line: printLine,
    operation: 'print',
    note: `The sort has finished after ${asked} ${asked === 1 ? 'question' : 'questions'}. Print the array: ${formatValue(values)}.`,
    variables: {},
    bars: { name: 'items', items: working, done: working.map((unused, index) => index) },
    counts: { comparisons: asked, swaps: 0, writes: 0 },
    printed,
  })

  const order = comparator === 'none' ? 'as text' : comparator === 'ascending' ? 'smallest first' : 'largest first'
  return recorder.finish(
    {
      answer: values,
      text: `The array is now ${formatValue(values)}, in order ${order}. Your browser’s sort asked ${asked} ${asked === 1 ? 'question' : 'questions'}.${equalOrderText(working)}`,
    },
    { counted: `${asked} ${asked === 1 ? 'call' : 'calls'} of the comparator, counted as your browser’s own sort made them. How it moved the items inside is hidden.` },
  )
}

export default {
  id: 'builtin-sort',
  title: 'JavaScript’s own sort, through its comparator',
  views: ['bars', 'variables'],
  inputs: [NUMBERS, COMPARATOR],
  presets: [
    { label: 'The trap', input: { numbers: [10, 9, 1, 25, 100], comparator: 'none' } },
    { label: 'Fixed with a comparator', input: { numbers: [10, 9, 1, 25, 100], comparator: 'ascending' } },
    { label: 'Largest first', input: { numbers: [10, 9, 1, 25, 100], comparator: 'descending' } },
    { label: 'Equal values', input: { numbers: [30, 7, 30, 7, 15], comparator: 'ascending' } },
  ],
  random: () => ({
    numbers: Array.from({ length: randomInteger(3, 8) }, () => (randomInteger(0, 1) === 0 ? randomInteger(0, 9) : randomInteger(10, 200))),
    comparator: COMPARATORS[randomInteger(0, COMPARATORS.length - 1)].value,
  }),
  complexity: {
    time: 'Today’s browsers use merge sort, often mixed with insertion sort for short runs: about n × log₂ n comparisons, fewer when the array is nearly in order.',
    space: 'A sort built on merging needs extra room, up to n places, which the engine manages itself.',
  },
  trace,
}
