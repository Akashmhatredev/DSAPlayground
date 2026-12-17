// Checking that brackets are balanced with a stack, from the lesson on what
// stacks are used for. Every opening bracket is pushed; every closing bracket
// must match the one on top, which is popped.
import { lineFinder } from '../codeLines'
import { plural } from '../listOps'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'text',
  label: 'The brackets',
  kind: 'text',
  characters: '()[]{}',
  minLength: 0,
  maxLength: 12,
  hint: 'Up to 12 of the characters ( ) [ ] { }, with no spaces.',
}

const OPENERS = '([{'
const PARTNER = { ')': '(', ']': '[', '}': '{' }

function trace({ text }) {
  const code = `function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char)
    } else {
      const open = stack.pop()
      if (open !== partner(char)) {
        return false
      }
    }
  }
  return stack.length === 0
}

function partner(close) {
  if (close === ')') {
    return '('
  }
  if (close === ']') {
    return '['
  }
  return '{'
}

console.log(isBalanced('${text}'))
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const stack = []
  const printed = []
  const step = (line, operation, note, { index = null, removed = null, changed = [], state = 'active' } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      strings: [{ name: 'text', text, [state]: index === null ? [] : [index], pointers: index === null ? {} : { char: index } }],
      stack: { name: 'stack', items: stack, changed, removed },
      printed: [...printed],
    })

  step(at('console.log(isBalanced'), 'call', text.length === 0 ? 'Call isBalanced on an empty string: there are no brackets at all.' : `Call isBalanced on ${plural(text.length, 'character')}.`)
  step(at('const stack = []'), 'declare', 'An empty stack, to hold the opening brackets still waiting for their partner.')
  let answer = null
  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    const opens = OPENERS.includes(char)
    step(at("if (char === '('"), 'check', `${char} is ${opens ? 'an opening bracket' : 'a closing bracket'}.`, { index })
    if (opens) {
      stack.push(char)
      step(at('stack.push(char)'), 'push', `Push ${char}: it waits on the stack until its partner comes. The newest one waiting is on top.`, { index, changed: [stack.length - 1] })
      continue
    }
    const open = stack.pop()
    step(at('const open = stack.pop()'), 'pop', open === undefined ? `Pop: the stack is empty, so pop gives back undefined. Nothing is waiting for ${char}.` : `Pop the opening bracket on top: ${open}. It is the most recent one still open, so it is the one ${char} must close.`, { index, removed: open === undefined ? null : { value: open, name: 'popped' } })
    const match = open === PARTNER[char]
    step(at('if (open !== partner(char))'), 'compare', `Does ${open === undefined ? 'undefined' : open} match ${char}? ${match ? 'Yes: they are a pair.' : `No: ${char} needs ${PARTNER[char]}.`}`, { index, state: match ? 'done' : 'active', removed: open === undefined ? null : { value: open, name: 'popped' } })
    if (!match) {
      answer = false
      printed.push('false')
      step(at('return false'), 'return', `Give back false straight away: the brackets are not balanced at position ${index}.`, { index })
      break
    }
  }
  if (answer === null) {
    answer = stack.length === 0
    printed.push(String(answer))
    step(at('return stack.length === 0'), 'return', answer ? 'Every character has been read and the stack is empty: every opening bracket found its partner. Give back true.' : `Every character has been read, but ${plural(stack.length, 'opening bracket')} ${stack.length === 1 ? 'is' : 'are'} still waiting on the stack. Give back false.`)
  }

  return recorder.finish(
    { answer, text: text.length === 0 ? 'The answer is true: an empty string has no brackets, so none are left unmatched.' : answer ? `The answer is true: '${text}' is balanced.` : `The answer is false: '${text}' is not balanced.` },
    { counted: `${plural(text.length, 'character')}, each pushed or matched once.` },
  )
}

const CHARS = '()[]{}'

export default {
  id: 'bracket-matching',
  title: 'Balanced brackets, checked with a stack',
  views: ['string', 'stack'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { text: '([]{})' } },
    { label: 'Nothing at all', input: { text: '' } },
    { label: 'Crossed pairs', input: { text: '([)]' } },
    { label: 'Left open', input: { text: '(()' } },
    { label: 'Closed too soon', input: { text: '())(' } },
    { label: 'Nested deep', input: { text: '{[(())]}' } },
  ],
  random: () => ({ text: Array.from({ length: 2 + Math.floor(Math.random() * 9) }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('') }),
  complexity: {
    time: 'One look at each character, and one push or pop for it: the work grows in step with the length.',
    space: 'At worst every character is an opening bracket and all of them wait on the stack.',
  },
  trace,
}
