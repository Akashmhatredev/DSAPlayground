// A queue kept in an array with a front position, from the lesson on queues.
// enqueue adds a value at the back; dequeue takes the value at the front by
// moving the front position on, so nothing in the array has to shift.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { plural } from '../listOps'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'commands',
  label: 'The commands, in order',
  kind: 'commands',
  commands: [{ name: 'enqueue', takes: ['number'] }, { name: 'dequeue' }, { name: 'peek' }],
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 10,
  hint: 'From 1 to 10 commands separated by commas: enqueue and a whole number from 0 to 99, dequeue, or peek.',
}

const LINE_OF = {
  enqueue: ({ args }) => `enqueue(queue, ${args[0]})`,
  dequeue: () => 'console.log(dequeue(queue))',
  peek: () => 'console.log(peek(queue))',
}

const FUNCTIONS = {
  enqueue: `function enqueue(queue, value) {
  queue.items.push(value)
}
`,
  dequeue: `function dequeue(queue) {
  if (queue.front === queue.items.length) {
    return 'empty'
  }
  const value = queue.items[queue.front]
  queue.front++
  return value
}
`,
  peek: `function peek(queue) {
  if (queue.front === queue.items.length) {
    return 'empty'
  }
  return queue.items[queue.front]
}
`,
}

function trace({ commands }) {
  const used = ['enqueue', 'dequeue', 'peek'].filter((name) => commands.some((entry) => entry.command === name))
  const code = `const queue = { items: [], front: 0 }\n\n${commands.map((entry) => LINE_OF[entry.command](entry)).join('\n')}\n\n${used.map((name) => FUNCTIONS[name]).join('\n')}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const queue = { items: [], front: 0 }
  const printed = []
  const step = (line, operation, note, { changed = [], active = [], removed = null } = {}) => {
    const waiting = queue.items.slice(queue.front)
    recorder.step({
      line,
      operation,
      note,
      variables: { 'queue.front': queue.front },
      queue: { name: 'queue', items: waiting, changed: changed.map((index) => index - queue.front), active: active.map((index) => index - queue.front), removed },
      array: {
        name: 'queue.items',
        items: queue.items,
        discarded: queue.items.map((unused, index) => index).filter((index) => index < queue.front),
        changed,
        active,
        pointers: queue.front < queue.items.length ? { front: queue.front } : {},
      },
      printed: [...printed],
    })
  }

  step(1, 'declare', 'An empty array for the values, and front, the position of the value at the front of the queue: 0.')
  commands.forEach((entry, position) => {
    const line = 3 + position
    if (entry.command === 'enqueue') {
      queue.items.push(entry.args[0])
      step(at('queue.items.push(value)'), 'enqueue', `Enqueue ${entry.args[0]}: it joins at the back, the end of the array. ${plural(queue.items.length - queue.front, 'value')} waiting.`, { changed: [queue.items.length - 1] })
      return
    }
    const name = entry.command
    const empty = queue.front === queue.items.length
    step(at('if (queue.front === queue.items.length)', at(`function ${name}(queue)`)), 'check', empty ? `${name}: front has reached the end of the array, so nobody is waiting.` : `${name}: the value at the front is ${queue.items[queue.front]}, at position ${queue.front}.`, { active: empty ? [] : [queue.front] })
    if (empty) {
      printed.push('empty')
      step(line, 'print', `The queue is empty, so ${name} gives back 'empty', which is printed.`)
      return
    }
    const value = queue.items[queue.front]
    if (name === 'peek') {
      printed.push(String(value))
      step(line, 'print', `peek reads ${value} without taking it, and it is printed. ${value} is still first in line.`, { active: [queue.front] })
      return
    }
    queue.front += 1
    step(at('queue.front++'), 'dequeue', `Take ${value}, the value that has waited longest, and move front on to position ${queue.front}. Nothing in the array moves: the old place is just left behind.`, { removed: { value, name: 'dequeued' } })
    printed.push(String(value))
    step(line, 'print', `Print ${value}. ${plural(queue.items.length - queue.front, 'value')} still waiting.`, { removed: { value, name: 'dequeued' } })
  })

  const waiting = queue.items.slice(queue.front)
  return recorder.finish(
    { answer: [...printed], text: `${printed.length ? `Printed ${printed.join(', ')}` : 'Nothing was printed'}, in the order the values joined. ${waiting.length ? `Still waiting, front first: ${waiting.join(', ')}.` : 'Nobody is left waiting.'}` },
    { counted: `${plural(commands.length, 'command')}, each one step: nothing ever shifts along the array.` },
  )
}

export default {
  id: 'queue-ops',
  title: 'A queue: enqueue at the back, dequeue at the front',
  views: ['queue', 'array', 'variables'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { commands: [{ command: 'enqueue', args: [4] }, { command: 'enqueue', args: [7] }, { command: 'enqueue', args: [2] }, { command: 'dequeue', args: [] }, { command: 'peek', args: [] }] } },
    { label: 'Dequeue an empty queue', input: { commands: [{ command: 'dequeue', args: [] }, { command: 'enqueue', args: [5] }, { command: 'dequeue', args: [] }, { command: 'dequeue', args: [] }] } },
    { label: 'In and out again', input: { commands: [{ command: 'enqueue', args: [1] }, { command: 'enqueue', args: [2] }, { command: 'enqueue', args: [3] }, { command: 'dequeue', args: [] }, { command: 'dequeue', args: [] }, { command: 'dequeue', args: [] }] } },
    { label: 'Join while others leave', input: { commands: [{ command: 'enqueue', args: [1] }, { command: 'enqueue', args: [2] }, { command: 'dequeue', args: [] }, { command: 'enqueue', args: [3] }, { command: 'dequeue', args: [] }, { command: 'enqueue', args: [4] }] } },
  ],
  random: () => ({
    commands: Array.from({ length: randomInteger(3, 8) }, () =>
      randomInteger(0, 2) === 0 ? { command: randomInteger(0, 1) ? 'dequeue' : 'peek', args: [] } : { command: 'enqueue', args: [randomInteger(0, 99)] },
    ),
  }),
  complexity: {
    time: 'Each command is one step, however long the queue: enqueue writes at the end, and dequeue only moves front on.',
    space: 'The array keeps every value ever enqueued, even after it has left: the places before front are never used again.',
  },
  trace,
}
