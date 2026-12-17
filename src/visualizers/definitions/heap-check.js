// Is this array a heap? From the lesson on heaps as arrays: every position
// after the first has a parent at Math.floor((i - 1) / 2), and the heap rule
// says no value belongs above its parent. One look at each position decides.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { KINDS, KIND_FIELD, plural } from '../heapOps'
import { createRecorder } from '../trace'

const ITEMS = { name: 'items', label: 'The array', kind: 'number-list', min: 0, max: 99, minItems: 0, maxItems: 8, hint: 'From 0 to 8 whole numbers from 0 to 99, separated by commas.' }

function trace({ items, kind }) {
  const { strict, top } = KINDS[kind]
  const sign = strict === '<' ? '>' : '<'
  const code = `function isHeap(items) {
  for (let i = 1; i < items.length; i++) {
    const parent = Math.floor((i - 1) / 2)
    if (items[parent] ${sign} items[i]) {
      return false
    }
  }
  return true
}

console.log(isHeap([${formatField(ITEMS, items)}]))
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const printed = []
  const passed = []
  const step = (line, operation, note, extra = {}) => recorder.step({ line, operation, note, heap: { name: 'items', kind, items, done: [...passed], ...extra }, printed: [...printed] })

  step(at('console.log(isHeap('), 'call', `Is this array a ${kind}-heap, with the ${top} value on top? Check every value against its parent.`)
  let answer = true
  for (let i = 1; i < items.length; i++) {
    const parent = Math.floor((i - 1) / 2)
    step(at('const parent = Math.floor'), 'parent', `Position ${i} holds ${items[i]}. Its parent is at ⌊(${i} − 1) ÷ 2⌋ = ${parent}, holding ${items[parent]}.`, { active: [i], compared: [parent], pointers: { i, parent } })
    if (KINDS[kind].above(items[i], items[parent])) {
      answer = false
      step(at('return false'), 'broken', `${items[i]} is ${KINDS[kind].word} than its parent ${items[parent]}: it belongs above it. The heap rule is broken, so this is not a heap.`, { removed: [i], compared: [parent] })
      break
    }
    passed.push(i)
    step(at(`if (items[parent] ${sign} items[i])`), 'ok', `${items[parent]} is not ${KINDS[kind].word === 'smaller' ? 'bigger' : 'smaller'} than ${items[i]}: this pair keeps the rule.`, { compared: [parent, i] })
  }
  if (answer) step(at('return true'), 'return', items.length < 2 ? `With ${plural(items.length, 'value')} there is no pair to check: it is a heap.` : 'Every value keeps the rule with its parent: it is a heap.')
  printed.push(String(answer))
  step(at('console.log(isHeap('), 'print', `Print ${answer}.`)
  return recorder.finish(
    { answer, text: `The answer is ${answer}: ${answer ? `the array is a ${kind}-heap` : `the array is not a ${kind}-heap`}, checked with at most one look at each position.` },
    { counted: `${plural(Math.max(0, passed.length + (answer ? 0 : 1)), 'position')} checked against its parent.` },
  )
}

export default {
  id: 'heap-check',
  title: 'Is this array a heap? Each value and its parent',
  views: ['heap'],
  inputs: [ITEMS, KIND_FIELD],
  presets: [
    { label: 'A heap', input: { items: [1, 3, 2, 7, 5, 9], kind: 'min' } },
    { label: 'An empty array', input: { items: [], kind: 'min' } },
    { label: 'Broken deep down', input: { items: [1, 3, 2, 7, 0, 9], kind: 'min' } },
    { label: 'Sorted is a min-heap', input: { items: [1, 2, 3, 4, 5, 6, 7], kind: 'min' } },
    { label: 'Sorted is not a max-heap', input: { items: [1, 2, 3, 4, 5, 6, 7], kind: 'max' } },
  ],
  random: () => ({ items: Array.from({ length: randomInteger(2, 8) }, () => randomInteger(0, 20)), kind: Math.random() < 0.5 ? 'min' : 'max' }),
  complexity: {
    time: 'One look at each position after the first: O(n), and it stops at the first broken pair.',
    space: 'Two positions to remember, whatever the length.',
  },
  trace,
}
