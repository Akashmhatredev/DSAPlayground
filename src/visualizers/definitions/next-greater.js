// The next greater element, from the lesson on monotonic stacks: walk along
// the numbers keeping a stack of the positions still waiting for a greater
// number. Each new number pops every waiting position whose number it beats,
// and that is their answer; then it waits too. The numbers of the positions
// on the stack never go up from the bottom to the top. The same walk answers
// "how many days until a warmer day": the answer is the gap in positions.
import { count, listInWords } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const NUMBERS = { name: 'numbers', label: 'The numbers (or temperatures)', kind: 'number-list', min: 0, max: 20, minItems: 1, maxItems: 8, hint: 'From 1 to 8 whole numbers from 0 to 20, separated by commas.' }
const ASK = {
  name: 'ask',
  label: 'The question',
  kind: 'choice',
  options: [
    { value: 'value', label: 'The next greater number, or -1 when there is none' },
    { value: 'days', label: 'Days to wait for a warmer day, or 0 when there is none' },
  ],
  hint: 'Both use the same stack of positions; only what is written down for a popped position differs.',
}

function trace({ numbers, ask }) {
  const values = ask === 'value'
  const name = values ? 'answer' : 'wait'
  const list = values ? 'numbers' : 'temps'
  const call = `console.log(${values ? 'nextGreater' : 'daysToWait'}([${numbers.join(', ')}]).join(', '))`
  const code = `function ${values ? 'nextGreater' : 'daysToWait'}(${list}) {
  const ${name} = []
  const stack = []
  for (let i = 0; i < ${list}.length; i++) {
    ${name}.push(${values ? -1 : 0})
    while (stack.length > 0 && ${list}[i] > ${list}[stack[stack.length - 1]]) {
      const top = stack.pop()
      ${name}[top] = ${values ? `${list}[i]` : 'i - top'}
    }
    stack.push(i)
  }
  return ${name}
}

${call}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const answer = []
  const stack = []
  const answered = []
  const printed = []
  let comparisons = 0
  let pops = 0
  const none = values ? -1 : 0
  const step = (line, operation, note, variables, { i = null, compared = null, removed = null, pushed = false } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { [name]: answer, ...variables },
      array: {
        name: list,
        items: numbers,
        active: i === null ? [] : [i],
        compared: compared === null ? [] : [compared],
        done: answered,
        pointers: { ...(i === null ? {} : { i }), ...(compared === null ? {} : { top: compared }) },
      },
      stack: { name: 'stack', items: stack, changed: pushed ? [stack.length - 1] : [], removed: removed === null ? null : { value: removed, name: 'popped' } },
      printed: [...printed],
    })

  step(
    at(call),
    'call',
    values
      ? `For each of the ${count(numbers.length, 'number')}, find the next number to its right that is greater.`
      : `${count(numbers.length, 'day')} of temperatures. For each day, count the days until a warmer one.`,
    {},
  )
  for (let i = 0; i < numbers.length; i++) {
    answer.push(none)
    step(
      at(`${name}.push(`),
      'look',
      values
        ? `Position ${i} holds ${numbers[i]}. Its answer starts as -1: no greater number found yet.`
        : `Day ${i} is ${numbers[i]}. Its wait starts as 0: no warmer day found yet.`,
      { i },
      { i },
    )
    while (stack.length > 0) {
      const waiting = stack[stack.length - 1]
      comparisons += 1
      if (!(numbers[i] > numbers[waiting])) break
      stack.pop()
      pops += 1
      answer[waiting] = values ? numbers[i] : i - waiting
      answered.push(waiting)
      step(
        at(`${name}[top] =`),
        'pop',
        values
          ? `${numbers[i]} is greater than ${numbers[waiting]} at position ${waiting}, on top of the stack: pop ${waiting}. The next greater number after position ${waiting} is ${numbers[i]}.`
          : `${numbers[i]} is warmer than ${numbers[waiting]} on day ${waiting}, on top of the stack: pop ${waiting}. Day ${waiting} waits ${i} - ${waiting} = ${count(i - waiting, 'day')}.`,
        { i, top: waiting },
        { i, compared: waiting, removed: waiting },
      )
    }
    const top = stack.length > 0 ? stack[stack.length - 1] : null
    stack.push(i)
    const why =
      top === null
        ? i === 0
          ? 'The stack is empty.'
          : 'The stack is empty: nothing is left waiting.'
        : `${numbers[i]} is not ${values ? 'greater' : 'warmer'} than ${numbers[top]} ${values ? 'at position' : 'on day'} ${top}, on top, so stop popping.`
    const first = i === 0 ? ' From the bottom of the stack to the top, the numbers at its positions never go up: this is a monotonic stack.' : ''
    step(at('stack.push(i)'), 'push', `${why} Push ${values ? 'position' : 'day'} ${i}: it waits for a ${values ? 'greater number' : 'warmer day'}.${first}`, { i }, { i, pushed: true })
  }
  const left = [...stack]
  step(
    at(`return ${name}`),
    'return',
    left.length === numbers.length
      ? `Every position is still on the stack: none of them found ${values ? 'a greater number' : 'a warmer day'}, so all keep ${none}.`
      : left.length === 1
        ? `${values ? 'Position' : 'Day'} ${left[0]}, left on the stack, never found ${values ? 'a greater number' : 'a warmer day'}: it keeps ${none}.`
        : `${values ? 'Positions' : 'Days'} ${listInWords(left.map(String))}, left on the stack, never found ${values ? 'a greater number' : 'a warmer day'}: they keep ${none}.`,
    {},
  )
  printed.push(answer.join(', '))
  step(at(call), 'print', `Print the answers, joined with commas: ${answer.join(', ')}.`, {})

  return recorder.finish(
    { answer: [...answer], text: values ? `The next greater numbers are ${answer.join(', ')}.` : `The days to wait for a warmer day are ${answer.join(', ')}.` },
    { counted: `${count(numbers.length, 'position')} pushed and ${pops} popped, with ${count(comparisons, 'comparison')} against the top of the stack.` },
  )
}

export default {
  id: 'next-greater',
  title: 'The next greater number, with a monotonic stack',
  views: ['array', 'stack', 'variables'],
  inputs: [NUMBERS, ASK],
  presets: [
    { label: 'The example', input: { numbers: [2, 7, 3, 5, 4, 6, 8], ask: 'value' } },
    { label: 'Warmer days', input: { numbers: [13, 14, 15, 11, 9, 12, 16, 13], ask: 'days' } },
    { label: 'Falling numbers', input: { numbers: [9, 7, 5, 3], ask: 'value' } },
    { label: 'Rising numbers', input: { numbers: [1, 2, 3, 4], ask: 'value' } },
    { label: 'Equal numbers', input: { numbers: [5, 5, 5], ask: 'value' } },
    { label: 'One big drop', input: { numbers: [4, 3, 2, 1, 10], ask: 'days' } },
  ],
  random: () => ({ numbers: Array.from({ length: randomInteger(1, 8) }, () => randomInteger(0, 20)), ask: Math.random() < 0.5 ? 'value' : 'days' }),
  complexity: {
    time: 'Each position is pushed once and popped at most once, so the whole walk does about two pieces of work for each number, however they are arranged.',
    space: 'The answers, one for each number, and the stack, which holds every position when the numbers fall all the way.',
  },
  trace,
}
