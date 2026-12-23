// Finding the middle node with a slow pointer and a fast pointer, from the
// lesson on fast and slow pointers. The fast one moves two nodes for each one
// the slow one moves, so when fast reaches the end, slow is halfway.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { ListPicture, MAKE_LIST, plural } from '../listOps'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'values',
  label: 'The list',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 8,
  hint: 'From 0 to 8 whole numbers from 0 to 99, separated by commas. Try an odd and an even number of them.',
}

function trace({ values }) {
  const code = `function middle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}

const head = makeList([${formatField(FIELD, values)}])
const found = middle(head)
if (found === null) {
  console.log('The list is empty')
} else {
  console.log(found.value)
}

// Helper: build a list from an array.
${MAKE_LIST}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = new ListPicture()
  const head = picture.build(values)
  const printed = []
  let rounds = 0
  const step = (line, operation, note, pointers, extra = {}) =>
    recorder.step({ line, operation, note, list: picture.snapshot({ pointers: { head, ...pointers }, ...extra }), printed: [...printed] })

  step(at('const head = makeList'), 'build', values.length === 0 ? 'makeList gives back null: the list is empty.' : `makeList builds ${plural(values.length, 'node')}.`, {})
  step(at('const found = middle(head)'), 'call', 'Call middle. It will walk the list once, with a slow pointer and a fast pointer.', {})
  let slow = head
  step(at('let slow = head'), 'declare', slow ? `slow starts at the head node, ${slow.value}.` : 'slow starts at null.', { slow })
  let fast = head
  step(at('let fast = head'), 'declare', fast ? `fast starts at the head node too.` : 'fast starts at null too.', { slow, fast })
  while (fast !== null && fast.next !== null) {
    step(at('while (fast !== null'), 'check', `fast is at ${fast.value}, and there is a node after it, so fast can move two nodes.`, { slow, fast }, { active: [fast] })
    slow = slow.next
    step(at('slow = slow.next'), 'move slow', `slow moves one node, to ${slow.value}.`, { slow, fast }, { active: [slow] })
    fast = fast.next.next
    rounds += 1
    step(at('fast = fast.next.next'), 'move fast', fast ? `fast moves two nodes, to ${fast.value}. After ${plural(rounds, 'round')}, fast has gone twice as far as slow.` : `fast moves two nodes and falls off the end: it is null. After ${plural(rounds, 'round')}, fast has gone twice as far as slow.`, { slow, fast }, { active: [fast] })
  }
  step(
    at('while (fast !== null'),
    'check',
    fast === null ? 'fast is null: it ran off the end, so the loop stops.' : `fast is at ${fast.value}, the last node: there is no node after it, so the loop stops.`,
    { slow, fast },
    { found: [slow] },
  )
  step(at('return slow'), 'return', slow ? `Give back slow, ${slow.value}. It moved half as far as fast, so it is in the middle.` : 'Give back slow, which is null: an empty list has no middle.', { slow }, { found: [slow] })
  step(at('if (found === null)'), 'check', slow ? `found is the node holding ${slow.value}, not null.` : 'found is null.', { found: slow }, { found: [slow] })
  printed.push(slow ? String(slow.value) : 'The list is empty')
  step(at(slow ? 'console.log(found.value)' : "console.log('The list is empty')"), 'print', slow ? `Print the value in the middle node, ${slow.value}.` : 'Print that the list is empty.', { found: slow }, { found: [slow] })

  const position = slow ? Math.floor(values.length / 2) : -1
  return recorder.finish(
    {
      answer: slow ? slow.value : null,
      text: slow
        ? `The middle node holds ${slow.value}, at position ${position} of ${values.length}${values.length % 2 === 0 ? ': with an even number of nodes there are two middles, and this way finds the second' : ''}. ${plural(rounds, 'round')}, in a single walk.`
        : 'An empty list has no middle node, so the answer is null.',
    },
    { counted: `${plural(rounds, 'round')}: slow moved ${rounds} and fast moved ${rounds * 2}.` },
  )
}

export default {
  id: 'middle-node',
  title: 'The middle node: a slow pointer and a fast pointer',
  views: ['list'],
  inputs: [FIELD],
  presets: [
    { label: 'Five nodes', input: { values: [4, 9, 2, 7, 5] } },
    { label: 'An empty list', input: { values: [] } },
    { label: 'One node', input: { values: [8] } },
    { label: 'Six nodes', input: { values: [1, 2, 3, 4, 5, 6] } },
    { label: 'Two nodes', input: { values: [3, 6] } },
  ],
  random: () => ({ values: Array.from({ length: randomInteger(1, 8) }, () => randomInteger(0, 99)) }),
  complexity: {
    time: 'One walk: fast reaches the end after about n ÷ 2 rounds, so the work grows in step with the length.',
    space: 'Just slow and fast, whatever the length. No count of the nodes is needed first.',
  },
  trace,
}
