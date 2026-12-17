// Walking a linked list from its head node to null, from the first lesson on
// linked lists. There is no position to jump to: the only way to reach a node
// is to follow the pointers from the head node, one node at a time.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { ListPicture, MAKE_LIST, plural } from '../listOps'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'values',
  label: 'The values in the list',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 7,
  hint: 'From 0 to 7 whole numbers from 0 to 99, separated by commas. Each one becomes a node.',
}

function trace({ values }) {
  const code = `let head = makeList([${formatField(FIELD, values)}])
let node = head
while (node !== null) {
  console.log(node.value)
  node = node.next
}
console.log('Reached null')

// Helper: build a linked list from an array.
${MAKE_LIST}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = new ListPicture()
  const head = picture.build(values)
  const printed = []
  const visited = []
  const step = (line, operation, note, node, extra = {}) =>
    recorder.step({ line, operation, note, list: picture.snapshot({ pointers: { head, node }, active: [node], done: [...visited], ...extra }), printed: [...printed] })

  recorder.step({
    line: at('let head = makeList'),
    operation: 'build',
    note: values.length === 0 ? 'makeList gives back null: there are no nodes, so head holds null.' : `makeList makes ${plural(values.length, 'node')}, each holding a value and a pointer to the next. head points at the first.`,
    list: picture.snapshot({ pointers: { head } }),
  })

  let node = head
  step(at('let node = head'), 'start', node ? `node starts where head points: the node holding ${node.value}.` : 'node starts where head points: at null.', node)
  while (node !== null) {
    step(at('while (node !== null)'), 'check', `node is not null, so there is a node to look at: ${node.value}.`, node)
    printed.push(String(node.value))
    step(at('console.log(node.value)'), 'print', `Print the value inside it: ${node.value}.`, node)
    visited.push(node)
    const from = node
    node = node.next
    step(at('node = node.next'), 'follow', node ? `Follow ${from.value}'s pointer to the next node, which holds ${node.value}.` : `Follow ${from.value}'s pointer: it holds null. There is no next node.`, node)
  }
  step(at('while (node !== null)'), 'check', 'node is null: the walk has passed the last node.', null)
  printed.push('Reached null')
  recorder.step({
    line: at("console.log('Reached null')"),
    operation: 'print',
    note: values.length === 0 ? 'The loop never ran: the list was empty. Print that null was reached.' : `Every node was visited once, in order. ${plural(values.length, 'pointer')} followed in all.`,
    list: picture.snapshot({ pointers: { head, node: null }, done: [...visited] }),
    printed: [...printed],
  })

  return recorder.finish(
    { answer: [...values], text: values.length === 0 ? 'An empty list: head is null, so nothing was printed before reaching null.' : `Printed ${values.join(', ')} by following ${plural(values.length, 'pointer')} from the head node to null.` },
    { counted: `${plural(values.length, 'node')} visited, one at a time, from the head node.` },
  )
}

export default {
  id: 'linked-list-walk',
  title: 'Walking a linked list, from the head node to null',
  views: ['list'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { values: [4, 9, 2] } },
    { label: 'An empty list', input: { values: [] } },
    { label: 'One node', input: { values: [8] } },
    { label: 'Seven nodes', input: { values: [3, 1, 4, 1, 5, 9, 2] } },
  ],
  random: () => ({ values: Array.from({ length: randomInteger(2, 6) }, () => randomInteger(0, 99)) }),
  complexity: {
    time: 'One visit for each node: twice as many nodes, twice the work. There is no way to skip ahead.',
    space: 'One variable, node, however long the list is.',
  },
  trace,
}
