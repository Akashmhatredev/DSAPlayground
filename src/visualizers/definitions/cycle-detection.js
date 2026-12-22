// Finding out whether a linked list goes round in a loop, with a slow pointer
// and a fast pointer (Floyd's method), from the lesson on fast and slow
// pointers. In a loop the fast one catches the slow one up; without one, it
// reaches null.
import { lineFinder } from '../codeLines'
import { formatField, randomInteger } from '../inputs'
import { ListPicture, MAKE_LIST, plural } from '../listOps'
import { createRecorder } from '../trace'

const VALUES = {
  name: 'values',
  label: 'The list',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 7,
  hint: 'From 1 to 7 whole numbers from 0 to 99, separated by commas.',
}

const LOOP = {
  name: 'loopTo',
  label: 'The last node points back to position',
  kind: 'number',
  min: -1,
  max: 6,
  hint: 'A whole number from -1 to 6. Use -1, or a position past the end, for no loop: the last node then points to null.',
}

function trace({ values, loopTo }) {
  const code = `function hasCycle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
    if (slow === fast) {
      return true
    }
  }
  return false
}

const head = makeList([${formatField(VALUES, values)}])
makeLoop(head, ${loopTo})
console.log(hasCycle(head))

// Helpers: build a list, then point its last node back at a position.
function makeLoop(head, position) {
  let target = null
  let last = null
  let i = 0
  for (let node = head; node !== null; node = node.next) {
    if (i === position) {
      target = node
    }
    last = node
    i++
  }
  if (target !== null) {
    last.next = target
  }
}

${MAKE_LIST}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const picture = new ListPicture()
  const head = picture.build(values)
  const printed = []
  let rounds = 0
  const step = (line, operation, note, pointers, extra = {}) => recorder.step({ line, operation, note, list: picture.snapshot({ pointers: { head, ...pointers }, ...extra }), printed: [...printed] })

  step(at('const head = makeList'), 'build', `makeList builds ${plural(values.length, 'node')}. The last one points to null for now.`, {})
  const loops = loopTo >= 0 && loopTo < values.length
  const last = picture.order.at(-1)
  if (loops) last.next = picture.order[loopTo]
  step(
    at(`makeLoop(head, ${loopTo})`),
    'loop',
    loops
      ? `makeLoop points the last node, ${last.value}, back at position ${loopTo}, which holds ${picture.order[loopTo].value}. Following the pointers now goes round for ever.`
      : `There is no position ${loopTo}, so makeLoop changes nothing: the last node still points to null.`,
    {},
    loops ? { rewired: [{ node: last }] } : {},
  )
  step(at('console.log(hasCycle(head))'), 'call', 'Call hasCycle. Walking until null would never stop if there is a loop, so it uses a slow pointer and a fast pointer instead.', {})
  let slow = head
  step(at('let slow = head'), 'declare', `slow starts at the head node, ${slow.value}.`, { slow })
  let fast = head
  step(at('let fast = head'), 'declare', 'fast starts there too.', { slow, fast })
  let met = false
  while (fast !== null && fast.next !== null) {
    step(at('while (fast !== null'), 'check', `fast is at ${fast.value} and there is a node after it, so fast can move two nodes.`, { slow, fast }, { active: [fast] })
    slow = slow.next
    step(at('slow = slow.next'), 'move slow', `slow moves one node, to ${slow.value}.`, { slow, fast }, { active: [slow] })
    fast = fast.next.next
    rounds += 1
    step(at('fast = fast.next.next'), 'move fast', fast ? `fast moves two nodes, to ${fast.value}.` : 'fast moves two nodes and reaches null.', { slow, fast }, { active: [fast] })
    const same = slow === fast
    step(at('if (slow === fast)'), 'compare', same ? `slow and fast are on the same node, ${slow.value}. Something that only moves forward can only be caught up from behind if the path goes round.` : 'Are slow and fast on the same node? No.', { slow, fast }, same ? { found: [slow] } : { active: [slow, fast] })
    if (same) {
      met = true
      break
    }
  }
  if (met) {
    printed.push('true')
    step(at('return true'), 'return', `Return true, after ${plural(rounds, 'round')}: there is a loop.`, { slow, fast }, { found: [slow] })
  } else {
    step(at('while (fast !== null'), 'check', fast === null ? 'fast is null: it reached the end of the list.' : `fast is at ${fast.value}, the last node, and nothing comes after it.`, { slow, fast })
    printed.push('false')
    step(at('return false'), 'return', `Return false, after ${plural(rounds, 'round')}: the list ends, so there is no loop.`, { slow, fast })
  }

  return recorder.finish(
    { answer: met, text: met ? `The answer is true: the list goes round in a loop, and the fast pointer caught the slow one after ${plural(rounds, 'round')}.` : `The answer is false: the fast pointer reached the end after ${plural(rounds, 'round')}, so the list has no loop.` },
    { counted: `${plural(rounds, 'round')}: slow moved ${rounds} and fast moved up to ${rounds * 2}.` },
  )
}

export default {
  id: 'cycle-detection',
  title: 'Does the list go round in a loop? A slow and a fast pointer',
  views: ['list'],
  inputs: [VALUES, LOOP],
  presets: [
    { label: 'A loop back to position 1', input: { values: [4, 9, 2, 7, 5], loopTo: 1 } },
    { label: 'No loop', input: { values: [4, 9, 2, 7, 5], loopTo: -1 } },
    { label: 'One node pointing at itself', input: { values: [8], loopTo: 0 } },
    { label: 'A loop back to the start', input: { values: [1, 2, 3, 4], loopTo: 0 } },
    { label: 'The last node to itself', input: { values: [1, 2, 3, 4, 5, 6], loopTo: 5 } },
  ],
  random: () => {
    const length = randomInteger(1, 7)
    return { values: Array.from({ length }, () => randomInteger(0, 99)), loopTo: randomInteger(-1, length - 1) }
  },
  complexity: {
    time: 'Without a loop, fast reaches the end in about n ÷ 2 rounds. With one, fast gains one node a round, so it catches slow within about n more rounds: the work grows in step with the length.',
    space: 'Just slow and fast, whatever the length. Remembering every node seen would need memory for each of them.',
  },
  trace,
}
