// A circular queue in a fixed row of places, from the lesson on circular
// queues and deques. The back wraps round to place 0 when it passes the last
// place, so the places freed at the front are used again.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { plural } from '../listOps'
import { createRecorder } from '../trace'

const CAPACITY = { name: 'capacity', label: 'Places in the row', kind: 'number', min: 2, max: 6, hint: 'A whole number from 2 to 6: how many values the queue can hold at once.' }

const FIELD = {
  name: 'commands',
  label: 'The commands, in order',
  kind: 'commands',
  commands: [{ name: 'enqueue', takes: ['number'] }, { name: 'dequeue' }],
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 10,
  hint: 'From 1 to 10 commands separated by commas: enqueue and a whole number from 0 to 99, or dequeue.',
}

const LINE_OF = { enqueue: ({ args }) => `enqueue(queue, ${args[0]})`, dequeue: () => 'console.log(dequeue(queue))' }

const FUNCTIONS = {
  enqueue: `function enqueue(queue, value) {
  if (queue.size === queue.slots.length) {
    console.log('full: ' + value + ' cannot join')
    return
  }
  const back = (queue.front + queue.size) % queue.slots.length
  queue.slots[back] = value
  queue.size++
}
`,
  dequeue: `function dequeue(queue) {
  if (queue.size === 0) {
    return 'empty'
  }
  const value = queue.slots[queue.front]
  queue.slots[queue.front] = undefined
  queue.front = (queue.front + 1) % queue.slots.length
  queue.size--
  return value
}
`,
}

function trace({ capacity, commands }) {
  const used = ['enqueue', 'dequeue'].filter((name) => commands.some((entry) => entry.command === name))
  const code = `const queue = { slots: new Array(${capacity}), front: 0, size: 0 }\n\n${commands.map((entry) => LINE_OF[entry.command](entry)).join('\n')}\n\n${used.map((name) => FUNCTIONS[name]).join('\n')}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const queue = { slots: new Array(capacity).fill(undefined), front: 0, size: 0 }
  const printed = []
  let wraps = 0
  const step = (line, operation, note, { changed = [], active = [], removed = null, back = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { 'queue.front': queue.front, 'queue.size': queue.size, ...(back === null ? {} : { back }) },
      queue: { name: 'queue.slots', ring: true, slots: [...queue.slots], changed, active, removed, pointers: { front: queue.front, ...(back === null ? {} : { back }) } },
      printed: [...printed],
    })

  step(1, 'declare', `A row of ${capacity} empty places. front is 0 and size is 0: nobody is waiting.`)
  commands.forEach((entry, position) => {
    const line = 3 + position
    if (entry.command === 'enqueue') {
      const value = entry.args[0]
      const full = queue.size === capacity
      step(at('if (queue.size === queue.slots.length)'), 'check', full ? `enqueue ${value}: all ${capacity} places are taken, so there is no room.` : `enqueue ${value}: ${plural(queue.size, 'place')} taken out of ${capacity}, so there is room.`)
      if (full) {
        printed.push(`full: ${value} cannot join`)
        step(at("console.log('full: '"), 'refuse', `Print that ${value} cannot join. Nothing changes.`)
        return
      }
      const back = (queue.front + queue.size) % capacity
      const wrapped = queue.front + queue.size >= capacity
      if (wrapped) wraps += 1
      step(at('const back ='), 'wrap', `The back is front + size = ${queue.front} + ${queue.size} = ${queue.front + queue.size}, and ${queue.front + queue.size} % ${capacity} = ${back}.${wrapped ? ` That is past the last place, so it wraps round to place ${back}.` : ''}`, { back, active: [back] })
      queue.slots[back] = value
      step(at('queue.slots[back] = value'), 'enqueue', `Put ${value} in place ${back}.`, { back, changed: [back] })
      queue.size += 1
      step(at('queue.size++'), 'count', `size goes up to ${queue.size}.`, { changed: [back] })
      return
    }
    step(at('if (queue.size === 0)'), 'check', queue.size === 0 ? 'dequeue: size is 0, so nobody is waiting.' : `dequeue: the value at the front, in place ${queue.front}, is ${queue.slots[queue.front]}.`, { active: queue.size === 0 ? [] : [queue.front] })
    if (queue.size === 0) {
      printed.push('empty')
      step(line, 'print', "The queue is empty, so dequeue gives back 'empty', which is printed.")
      return
    }
    const value = queue.slots[queue.front]
    const was = queue.front
    queue.slots[was] = undefined
    step(at('queue.slots[queue.front] = undefined'), 'dequeue', `Take ${value} out of place ${was}. The place is free to be used again.`, { removed: { value, name: 'dequeued' } })
    queue.front = (queue.front + 1) % capacity
    if (queue.front < was) wraps += 1
    step(at('queue.front = (queue.front + 1)'), 'wrap', `front moves on: (${was} + 1) % ${capacity} = ${queue.front}.${queue.front < was ? ' It wraps round to place 0.' : ''}`, { removed: { value, name: 'dequeued' } })
    queue.size -= 1
    printed.push(String(value))
    step(line, 'print', `size goes down to ${queue.size}, and ${value} is printed: the value that waited longest leaves first.`, { removed: { value, name: 'dequeued' } })
  })

  const waiting = Array.from({ length: queue.size }, (unused, offset) => queue.slots[(queue.front + offset) % capacity])
  return recorder.finish(
    { answer: [...printed], text: `${printed.length ? `Printed ${printed.join(', ')}` : 'Nothing was printed'}. ${waiting.length ? `Waiting, front first: ${waiting.join(', ')}` : 'Nobody is waiting'}, in a row of ${capacity} places${wraps ? `, wrapping round ${plural(wraps, 'time')}` : ''}.` },
    { counted: `${plural(commands.length, 'command')}, each a fixed number of steps: no value ever moves.` },
  )
}

const pick = () => (randomInteger(0, 2) === 0 ? { command: 'dequeue', args: [] } : { command: 'enqueue', args: [randomInteger(0, 99)] })

export default {
  id: 'circular-queue',
  title: 'A circular queue: a row of places that wraps round',
  views: ['queue', 'variables'],
  inputs: [CAPACITY, FIELD],
  presets: [
    { label: 'The example', input: { capacity: 4, commands: [{ command: 'enqueue', args: [1] }, { command: 'enqueue', args: [2] }, { command: 'enqueue', args: [3] }, { command: 'dequeue', args: [] }, { command: 'dequeue', args: [] }, { command: 'enqueue', args: [4] }, { command: 'enqueue', args: [5] }, { command: 'enqueue', args: [6] }] } },
    { label: 'Too full', input: { capacity: 2, commands: [{ command: 'enqueue', args: [1] }, { command: 'enqueue', args: [2] }, { command: 'enqueue', args: [3] }] } },
    { label: 'Dequeue when empty', input: { capacity: 3, commands: [{ command: 'dequeue', args: [] }, { command: 'enqueue', args: [8] }, { command: 'dequeue', args: [] }] } },
    { label: 'Round and round', input: { capacity: 2, commands: [{ command: 'enqueue', args: [1] }, { command: 'dequeue', args: [] }, { command: 'enqueue', args: [2] }, { command: 'dequeue', args: [] }, { command: 'enqueue', args: [3] }, { command: 'dequeue', args: [] }] } },
  ],
  random: () => ({ capacity: randomInteger(2, 6), commands: Array.from({ length: randomInteger(3, 9) }, pick) }),
  complexity: {
    time: 'Each enqueue and dequeue is a fixed number of steps: one write or one read, and a little arithmetic.',
    space: 'A fixed row of places, used again and again. It never grows, so a full queue must refuse new values.',
  },
  trace,
}
