// A stack kept in an array, from the lesson on stacks: push puts a value on
// the top, pop takes the top value off, peek reads it without taking it.
// The learner writes the commands; each one runs for real.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { plural } from '../listOps'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'commands',
  label: 'The commands, in order',
  kind: 'commands',
  commands: [{ name: 'push', takes: ['number'] }, { name: 'pop' }, { name: 'peek' }],
  min: 0,
  max: 99,
  minItems: 1,
  maxItems: 10,
  hint: 'From 1 to 10 commands separated by commas: push and a whole number from 0 to 99, pop, or peek.',
}

const LINE_OF = { push: ({ args }) => `stack.push(${args[0]})`, pop: () => 'console.log(pop(stack))', peek: () => 'console.log(peek(stack))' }

function trace({ commands }) {
  const used = new Set(commands.map((entry) => entry.command))
  const functions = [
    used.has('pop') ? `function pop(stack) {\n  if (stack.length === 0) {\n    return 'empty'\n  }\n  return stack.pop()\n}\n` : '',
    used.has('peek') ? `function peek(stack) {\n  if (stack.length === 0) {\n    return 'empty'\n  }\n  return stack[stack.length - 1]\n}\n` : '',
  ].filter(Boolean)
  const code = `const stack = []\n\n${commands.map((entry) => LINE_OF[entry.command](entry)).join('\n')}\n${functions.length ? `\n${functions.join('\n')}` : ''}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const stack = []
  const printed = []
  let steps = 0
  const step = (line, operation, note, extra = {}) => recorder.step({ line, operation, note, stack: { name: 'stack', items: stack, ...extra }, printed: [...printed] })

  step(1, 'declare', 'An empty array: the stack. Its end will be the top.')
  commands.forEach((entry, position) => {
    const line = 3 + position
    if (entry.command === 'push') {
      stack.push(entry.args[0])
      steps += 1
      step(line, 'push', `Push ${entry.args[0]}: it goes on the top, at position ${stack.length - 1} of the array. Nothing else moves. The stack holds ${plural(stack.length, 'value')}.`, { changed: [stack.length - 1] })
      return
    }
    const name = entry.command
    const empty = stack.length === 0
    step(at('if (stack.length === 0)', at(`function ${name}(stack)`)), 'check', empty ? `${name}: the stack is empty, so there is no top value.` : `${name}: the stack holds ${plural(stack.length, 'value')}, so there is a top value, ${stack.at(-1)}.`, empty ? {} : { active: [stack.length - 1] })
    if (empty) {
      printed.push('empty')
      step(line, 'print', `${name} on an empty stack has nothing to give back. Instead of failing, it returns 'empty', and that is printed.`)
      return
    }
    steps += 1
    if (name === 'peek') {
      const top = stack.at(-1)
      printed.push(String(top))
      step(at('return stack[stack.length - 1]'), 'peek', `Read the top value, ${top}, at position ${stack.length - 1}. It stays on the stack.`, { active: [stack.length - 1] })
      step(line, 'print', `Print ${top}. The stack still holds ${plural(stack.length, 'value')}.`, { active: [stack.length - 1] })
      return
    }
    const value = stack.pop()
    step(at('return stack.pop()'), 'pop', `Take the top value off: ${value}. It was the last one pushed, so it is the first one out.`, { removed: { value, name: 'popped' } })
    printed.push(String(value))
    step(line, 'print', `Print ${value}. The stack holds ${plural(stack.length, 'value')}${stack.length ? `, and ${stack.at(-1)} is on top now` : ''}.`, { removed: { value, name: 'popped' } })
  })

  const outputs = printed.length ? `Printed ${printed.join(', ')}.` : 'Nothing was printed.'
  return recorder.finish(
    { answer: [...printed], text: `${outputs} ${stack.length ? `The stack ends holding ${stack.join(', ')}, bottom to top, with ${stack.at(-1)} on top.` : 'The stack ends empty.'}` },
    { counted: `${plural(steps, 'value')} pushed, popped or read, each in one step.` },
  )
}

export default {
  id: 'stack-ops',
  title: 'A stack: push, pop and peek',
  views: ['stack'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { commands: [{ command: 'push', args: [4] }, { command: 'push', args: [7] }, { command: 'push', args: [2] }, { command: 'pop', args: [] }, { command: 'peek', args: [] }] } },
    { label: 'Pop an empty stack', input: { commands: [{ command: 'pop', args: [] }, { command: 'push', args: [5] }, { command: 'pop', args: [] }, { command: 'pop', args: [] }] } },
    { label: 'In and out again', input: { commands: [{ command: 'push', args: [1] }, { command: 'push', args: [2] }, { command: 'push', args: [3] }, { command: 'pop', args: [] }, { command: 'pop', args: [] }, { command: 'pop', args: [] }] } },
    { label: 'Peek twice', input: { commands: [{ command: 'push', args: [9] }, { command: 'peek', args: [] }, { command: 'peek', args: [] }] } },
  ],
  random: () => ({
    commands: Array.from({ length: randomInteger(3, 8) }, () =>
      randomInteger(0, 2) === 0 ? { command: randomInteger(0, 1) ? 'pop' : 'peek', args: [] } : { command: 'push', args: [randomInteger(0, 99)] },
    ),
  }),
  complexity: {
    time: 'Push, pop and peek each take one step, however full the stack is: they only ever touch the top.',
    space: 'One place in the array for each value on the stack.',
  },
  trace,
}
