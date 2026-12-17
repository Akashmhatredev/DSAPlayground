// Turning a linked list round where it is, from the lesson on reversing a
// linked list. The nodes stay where they are; only the arrows turn, one at a
// time, and three pointers keep track of where the work has got to.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { ListPicture, MAKE_LIST, PRINT_LIST, listText, plural } from '../listOps'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'values',
  label: 'The list to turn round',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 6,
  hint: 'From 0 to 6 whole numbers from 0 to 99, separated by commas. Each node adds five steps.',
}

function trace({ values }) {
  const code = `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

let head = makeList([${formatField(FIELD, values)}])
head = reverse(head)
printList(head)

// Helpers: build a list from an array, and print a list.
${MAKE_LIST}
${PRINT_LIST}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = new ListPicture()
  let head = picture.build(values)
  const printed = []
  let changed = 0
  const done = []
  const step = (line, operation, note, pointers, extra = {}) => recorder.step({ line, operation, note, list: picture.snapshot({ pointers, done: [...done], ...extra }), printed: [...printed] })

  step(at('let head = makeList'), 'build', values.length === 0 ? 'makeList gives back null: the list is empty.' : `makeList builds ${plural(values.length, 'node')}: ${listText(values)}.`, { head })
  step(at('head = reverse(head)'), 'call', 'Call reverse. The nodes will stay where they are drawn; only their pointers will turn.', { head })
  let prev = null
  step(at('let prev = null'), 'declare', 'prev holds the part already turned round. Nothing has been turned yet, so it is null.', { head, prev })
  let current = head
  step(at('let current = head'), 'declare', current ? `current is the node to turn next: the head node, ${current.value}.` : 'current starts at null: there is nothing to turn.', { head, prev, current }, { active: [current] })
  while (current !== null) {
    step(at('while (current !== null)'), 'check', `current is ${current.value}, not null: there is a node to turn.`, { head, prev, current }, { active: [current] })
    const next = current.next
    step(at('const next = current.next'), 'save', next ? `Save the rest of the list first: next is ${next.value}. Without this, turning current's pointer would lose it.` : 'Save the rest of the list first: next is null, because current is the last node.', { head, prev, current, next }, { active: [current] })
    current.next = prev
    changed += 1
    step(at('current.next = prev'), 'rewire', `Turn ${current.value}'s pointer round: it now points ${prev ? `back at ${prev.value}` : 'at null, because it will be the last node'}.`, { head, prev, current, next }, { active: [current], rewired: [{ node: current }] })
    prev = current
    done.push(current)
    step(at('prev = current'), 'move', `prev moves up to ${prev.value}: the turned part now starts there.`, { head, prev, current, next })
    current = next
    step(at('current = next', at('prev = current')), 'move', current ? `current moves on to ${current.value}, using the pointer saved in next.` : 'current moves on to null: every node has been turned.', { head, prev, current, next }, { active: [current] })
  }
  step(at('while (current !== null)'), 'check', 'current is null, so the loop stops.', { head, prev, current })
  step(at('return prev'), 'return', prev ? `Give back prev, ${prev.value}: the old last node is the new head node.` : 'Give back prev, which is null: an empty list turned round is still empty.', { head, prev })
  head = prev
  step(at('head = reverse(head)'), 'assign', head ? `head now points at ${head.value}. ${plural(changed, 'pointer')} turned, and no node moved.` : 'head is still null.', { head })
  const reversed = [...values].reverse()
  printed.push(listText(reversed))
  step(at('printList(head)', at('head = reverse(head)')), 'print', `printList follows the pointers from the new head node: ${listText(reversed)}.`, { head })

  return recorder.finish(
    { answer: reversed, text: values.length === 0 ? 'The list was empty, so there was nothing to turn: the answer is null.' : `The list is now ${listText(reversed)}: ${plural(changed, 'pointer')} turned, one for each node, and nothing new was made.` },
    { counted: `${plural(changed, 'pointer')} turned, one for each node.` },
  )
}

export default {
  id: 'reverse-list',
  title: 'Reversing a linked list in place',
  views: ['list'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { values: [4, 9, 2, 7] } },
    { label: 'An empty list', input: { values: [] } },
    { label: 'One node', input: { values: [8] } },
    { label: 'Two nodes', input: { values: [1, 2] } },
    { label: 'Six nodes', input: { values: [6, 5, 4, 3, 2, 1] } },
  ],
  random: () => ({ values: Array.from({ length: randomInteger(2, 6) }, () => randomInteger(0, 99)) }),
  complexity: {
    time: 'Each node is visited once and its pointer turned once: the work grows in step with the length of the list.',
    space: 'Three pointers, prev, current and next, whatever the length. No new nodes are made.',
  },
  trace,
}
