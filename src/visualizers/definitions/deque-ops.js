// A deque, a queue that can be used at both ends, kept in a row of places
// that wraps round, from the lesson on circular queues and deques. Each end
// can take and give values in a fixed number of steps.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { plural } from '../listOps'
import { createRecorder } from '../trace'

const CAPACITY = { name: 'capacity', label: 'Places in the row', kind: 'number', min: 2, max: 6, hint: 'A whole number from 2 to 6: how many values the deque can hold at once.' }

const FIELD = {
  name: 'commands',
  label: 'The commands, in order',
  kind: 'commands',
  commands: [{ name: 'addFront', takes: ['number'] }, { name: 'addBack', takes: ['number'] }, { name: 'removeFront' }, { name: 'removeBack' }],
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 10,
  hint: 'From 1 to 10 commands separated by commas: addFront or addBack and a whole number from 0 to 99, removeFront, or removeBack.',
}

const NAMES = ['addFront', 'addBack', 'removeFront', 'removeBack']
const LINE_OF = (entry) => (entry.args.length ? `${entry.command}(deque, ${entry.args[0]})` : `console.log(${entry.command}(deque))`)

const FUNCTIONS = {
  addFront: `function addFront(deque, value) {
  if (deque.size === deque.slots.length) {
    console.log('full: ' + value + ' cannot join')
    return
  }
  deque.front = (deque.front - 1 + deque.slots.length) % deque.slots.length
  deque.slots[deque.front] = value
  deque.size++
}
`,
  addBack: `function addBack(deque, value) {
  if (deque.size === deque.slots.length) {
    console.log('full: ' + value + ' cannot join')
    return
  }
  const back = (deque.front + deque.size) % deque.slots.length
  deque.slots[back] = value
  deque.size++
}
`,
  removeFront: `function removeFront(deque) {
  if (deque.size === 0) {
    return 'empty'
  }
  const value = deque.slots[deque.front]
  deque.slots[deque.front] = undefined
  deque.front = (deque.front + 1) % deque.slots.length
  deque.size--
  return value
}
`,
  removeBack: `function removeBack(deque) {
  if (deque.size === 0) {
    return 'empty'
  }
  const back = (deque.front + deque.size - 1) % deque.slots.length
  const value = deque.slots[back]
  deque.slots[back] = undefined
  deque.size--
  return value
}
`,
}

function trace({ capacity, commands }) {
  const used = NAMES.filter((name) => commands.some((entry) => entry.command === name))
  const code = `const deque = { slots: new Array(${capacity}), front: 0, size: 0 }\n\n${commands.map(LINE_OF).join('\n')}\n\n${used.map((name) => FUNCTIONS[name]).join('\n')}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const deque = { slots: new Array(capacity).fill(undefined), front: 0, size: 0 }
  const printed = []
  const lastPlace = () => (deque.front + deque.size - 1 + capacity) % capacity
  const step = (line, operation, note, { changed = [], active = [], removed = null } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { 'deque.front': deque.front, 'deque.size': deque.size },
      queue: { name: 'deque.slots', ring: true, slots: [...deque.slots], changed, active, removed, pointers: deque.size > 0 ? { front: deque.front, back: lastPlace() } : {} },
      printed: [...printed],
    })
  const inside = (name, text) => at(text, at(`function ${name}(deque`))

  step(1, 'declare', `A row of ${capacity} empty places, front 0, size 0: the deque is empty.`)
  commands.forEach((entry, position) => {
    const line = 3 + position
    const name = entry.command
    if (name === 'addFront' || name === 'addBack') {
      const value = entry.args[0]
      const full = deque.size === capacity
      step(inside(name, 'if (deque.size === deque.slots.length)'), 'check', full ? `${name} ${value}: every place is taken.` : `${name} ${value}: there is room.`)
      if (full) {
        printed.push(`full: ${value} cannot join`)
        step(inside(name, "console.log('full: '"), 'refuse', `Print that ${value} cannot join. Nothing changes.`)
        return
      }
      if (name === 'addFront') {
        const was = deque.front
        deque.front = (deque.front - 1 + capacity) % capacity
        step(inside(name, 'deque.front = (deque.front - 1'), 'wrap', `front steps back one place: (${was} - 1 + ${capacity}) % ${capacity} = ${deque.front}.${was === 0 ? ` From place 0, stepping back wraps round to place ${capacity - 1}.` : ''}`, { active: [deque.front] })
        deque.slots[deque.front] = value
        deque.size += 1
        step(inside(name, 'deque.size++'), 'add', `Put ${value} there, in front of everything else. size is ${deque.size}.`, { changed: [deque.front] })
      } else {
        const back = (deque.front + deque.size) % capacity
        deque.slots[back] = value
        deque.size += 1
        step(inside(name, 'deque.size++'), 'add', `The place after the back is (${deque.front} + ${deque.size - 1}) % ${capacity} = ${back}. Put ${value} there. size is ${deque.size}.`, { changed: [back] })
      }
      return
    }
    step(inside(name, 'if (deque.size === 0)'), 'check', deque.size === 0 ? `${name}: the deque is empty.` : `${name}: ${plural(deque.size, 'value')} in the deque.`, { active: deque.size === 0 ? [] : [name === 'removeFront' ? deque.front : lastPlace()] })
    if (deque.size === 0) {
      printed.push('empty')
      step(line, 'print', `There is nothing to remove, so ${name} gives back 'empty', which is printed.`)
      return
    }
    if (name === 'removeFront') {
      const value = deque.slots[deque.front]
      const was = deque.front
      deque.slots[was] = undefined
      deque.front = (deque.front + 1) % capacity
      deque.size -= 1
      step(inside(name, 'deque.size--'), 'remove', `Take ${value} from place ${was} at the front. front moves on to ${deque.front}${deque.front < was ? ', wrapping round' : ''}, and size is ${deque.size}.`, { removed: { value, name: 'removed' } })
      printed.push(String(value))
      step(line, 'print', `Print the value taken out, ${value}.`, { removed: { value, name: 'removed' } })
      return
    }
    const back = lastPlace()
    const value = deque.slots[back]
    deque.slots[back] = undefined
    deque.size -= 1
    step(inside(name, 'deque.size--'), 'remove', `The back is place (${deque.front} + ${deque.size + 1} - 1) % ${capacity} = ${back}. Take ${value} from there. size is ${deque.size}.`, { removed: { value, name: 'removed' } })
    printed.push(String(value))
    step(line, 'print', `Print the value taken out, ${value}.`, { removed: { value, name: 'removed' } })
  })

  const inOrder = Array.from({ length: deque.size }, (unused, offset) => deque.slots[(deque.front + offset) % capacity])
  return recorder.finish(
    { answer: [...printed], text: `${printed.length ? `Printed ${printed.join(', ')}` : 'Nothing was printed'}. ${inOrder.length ? `Left, front to back: ${inOrder.join(', ')}.` : 'The deque ends empty.'}` },
    { counted: `${plural(commands.length, 'command')}, each a fixed number of steps at either end.` },
  )
}

export default {
  id: 'deque-ops',
  title: 'A deque: adding and removing at both ends',
  views: ['queue', 'variables'],
  inputs: [CAPACITY, FIELD],
  presets: [
    { label: 'The example', input: { capacity: 5, commands: [{ command: 'addBack', args: [1] }, { command: 'addBack', args: [2] }, { command: 'addFront', args: [0] }, { command: 'removeBack', args: [] }, { command: 'removeFront', args: [] }] } },
    { label: 'Remove when empty', input: { capacity: 3, commands: [{ command: 'removeFront', args: [] }, { command: 'removeBack', args: [] }] } },
    { label: 'Used as a stack', input: { capacity: 4, commands: [{ command: 'addBack', args: [1] }, { command: 'addBack', args: [2] }, { command: 'removeBack', args: [] }, { command: 'removeBack', args: [] }] } },
    { label: 'Too full', input: { capacity: 2, commands: [{ command: 'addFront', args: [1] }, { command: 'addFront', args: [2] }, { command: 'addBack', args: [3] }] } },
  ],
  random: () => ({
    capacity: randomInteger(2, 6),
    commands: Array.from({ length: randomInteger(3, 9) }, () => {
      const name = NAMES[randomInteger(0, 3)]
      return { command: name, args: name.startsWith('add') ? [randomInteger(0, 99)] : [] }
    }),
  }),
  complexity: {
    time: 'Every command at either end is a fixed number of steps: nothing ever shifts.',
    space: 'A fixed row of places. When every place is taken, new values are refused.',
  },
  trace,
}
