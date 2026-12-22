// Lesson 1 of "Stacks and queues". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'stacks',
  module: 'stacks-and-queues',
  title: 'Stacks: push, pop and peek',
  summary:
    'A stack keeps values in a pile that is used only from the top: push puts a value on, pop takes the newest one off, and peek reads it, each in one step.',

  terms: [
    {
      term: 'LIFO',
      meaning: 'Short for “last in, first out”: the value put in most recently is always the first one to come out. Every stack works this way.',
    },
    {
      term: 'peek',
      meaning: 'To read the value on top of a stack without taking it off. The stack is left exactly as it was.',
    },
    {
      term: 'stack underflow',
      meaning: 'Trying to pop or peek when the stack is empty, so there is no top value to give back. Good code checks for it before taking.',
    },
  ],

  intro: [
    'In the recursion lessons you met the call stack: the pile of unfinished calls that JavaScript keeps, with the newest call on top. That pile is one example of a stack, a pile you only add to and take from at the top. JavaScript built that one for you.',
    'This lesson builds stacks of your own, out of an ordinary array. A stack needs only three operations. Push puts a value on the top. Pop takes the top value off and gives it to you. Peek reads the top value without taking it. You will also see why the top should be the end of the array, and what happens when you take from an empty stack.',
  ],

  why: [
    'Plenty of jobs need the most recent thing first. Undo in a text editor reverses your latest change before any older one. The back button in a browser returns to the page you have just left. A program that checks brackets must close the newest one first. JavaScript itself always finishes the newest call first.',
    'An array can do all of that, but an array lets you read and change any position, and with that freedom it is easy to take the wrong value by mistake. A stack is an array with a rule: only the top may be touched. The rule makes the order automatic. And because only the top is touched, every operation is a single step, however many values are underneath.',
  ],

  analogy: [
    'Think of a pile of clean plates in a kitchen cupboard. When you wash a plate, you put it on top of the pile. When you need a plate, you take the one on top. You never pull one out from the bottom: the whole pile would fall over.',
    'So the plate you put away last is the first one you use again, and the plate at the bottom can wait a very long time. If you want to know whether the top plate is the blue one, you can look at it without lifting it. And if you reach for a plate when the cupboard is empty, your hand finds nothing.',
    'Those are the four things this lesson is about: putting a plate on, taking one off, looking at the top one, and finding nothing there.',
  ],

  beginner: [
    'A stack has a top, and three operations that use it. To push a value is to put it on the top. To pop is to take the top value off and get it back. To **peek** is to read the top value and leave it where it is.',
    'A JavaScript array already has what a stack needs, as long as you use only its end. The end of the array is the top. `push` adds a value at the end, `pop` removes the value at the end and gives it back, and `stack[stack.length - 1]` reads it: a peek.',
    {
      type: 'code',
      code: {
        javascript: `const stack = []
stack.push(4)
stack.push(7)
stack.push(2)
console.log(stack.pop())
console.log(stack[stack.length - 1])
console.log(stack)
`,
      },
      caption: 'Prints 2, then 7, then [4, 7].',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'Push 4, then 7, then 2. The stack is `[4, 7, 2]`, with 2 on top.',
        'Pop: 2 comes off and is printed. The stack is `[4, 7]` again.',
        'Peek: 7 is on top, so 7 is printed. It stays where it is.',
        'The stack still holds 4 and 7, bottom to top.',
      ],
    },
    'Look at the order. 2 went in last and came out first. A stack always works this way, and the rule has a name: **LIFO**, short for “last in, first out”. The value at the bottom, 4, went in first and will come out last.',
    'Nothing in the stack ever moves. A push writes one value at the end, a pop removes one, a peek reads one. Each is a single step, whether the stack holds three values or three million.',
    'What if the stack is empty and you pop? There is no top value to give. Taking from an empty stack is a **stack underflow**: the opposite of the stack overflow from the recursion lessons, where the call stack had too much on it instead of nothing.',
    'JavaScript does not stop the program when it happens. `pop` on an empty array gives back `undefined`, which travels on through your code and causes trouble later, far from where it began. So check that the stack is not empty before you take from it.',
    {
      type: 'code',
      code: {
        javascript: `const stack = [5]
console.log(stack.pop())
console.log(stack.pop())
if (stack.length === 0) {
  console.log('nothing to pop')
}
`,
      },
      caption: 'Prints 5, then undefined, then nothing to pop.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the plates',
      text: 'The array is the pile, and its end is the top plate. Push puts a clean plate on top, pop takes the top plate away, and peek is a look at the top plate without lifting it. A stack underflow is reaching into an empty cupboard.',
    },
  ],

  technical: [
    'A stack is defined by what it allows: push, pop and peek, often with a size, and nothing else. That limit is the point. Code that is handed a stack knows the values can only leave in LIFO order.',
    'Why the top is the end of the array: adding or removing at the end touches one place, but adding or removing at the front makes every other element shift along, as the lesson on inserting and deleting showed. A stack with its top at the front, using `unshift` and `shift`, gives the same order but moves every value on every push and pop.',
    {
      type: 'table',
      caption: 'The same stack of n values, with its top at either end of the array',
      head: ['Operation', 'Top at the end', 'Steps', 'Top at the front', 'Steps'],
      rows: [
        ['push', '`stack.push(value)`', '1', '`stack.unshift(value)`', 'n moves, then 1 write'],
        ['pop', '`stack.pop()`', '1', '`stack.shift()`', '1 read, then n − 1 moves'],
        ['peek', '`stack[stack.length - 1]`', '1', '`stack[0]`', '1'],
      ],
    },
    'A push sometimes costs more. When the array has used up its capacity, JavaScript copies every element into a bigger block, as the lesson on dynamic arrays explained. Shared out over all the pushes, those rare copies add only a constant amount to each: push is constant time amortized. Pop and peek never copy anything.',
    'Underflow in detail: `[].pop()` returns `undefined`, and so does a peek on an empty array, which reads `stack[-1]`. Neither is an error. Check `stack.length === 0` before taking, or write your own pop that returns a value that cannot be mistaken for real data, such as the `\'empty\'` in the demonstration. Do not test the popped value for `undefined`: if `undefined` was ever pushed, you could not tell it from an empty stack.',
    'A stack can also be kept as a linked list whose head node is the top: a push adds a new head, and a pop moves the head on. Both are one step and nothing is ever copied, though each node takes more memory. JavaScript has no separate built-in stack: an array used only at its end is the stack.',
  ],

  figures: [
    {
      figure: 'plate-stack',
      caption:
        'The stack after pushing 4, 7 and 2, drawn as a pile of plates and as the array that holds it. Push, pop and peek all happen at the top, which is the end of the array, position 2.',
    },
  ],

  walkthrough: {
    intro: 'The worked example again, with pop and peek written as functions that check for an empty stack first. Watch the one pop too many.',
    code: {
      javascript: `function pop(stack) {
  if (stack.length === 0) {
    return 'empty'
  }
  return stack.pop()
}

function peek(stack) {
  if (stack.length === 0) {
    return 'empty'
  }
  return stack[stack.length - 1]
}

const stack = []
stack.push(4)
stack.push(7)
stack.push(2)
console.log(pop(stack))
console.log(peek(stack))
console.log(pop(stack))
console.log(pop(stack))
console.log(pop(stack))
console.log(stack.length)
`,
    },
    steps: [
      { lines: [15], text: 'An empty array: the stack. Its end will be the top.' },
      { lines: [16, 18], text: 'Three pushes: 4, then 7 on top of it, then 2. The stack is [4, 7, 2].' },
      { lines: [19], text: 'Call pop, and print whatever it gives back.' },
      { lines: [1, 2], text: 'Inside pop, check for an empty stack first. It holds three values, so line 3 is skipped.' },
      { lines: [5], text: 'Take the top value off with the array’s own pop: 2, the last value pushed. Line 19 prints it.' },
      { lines: [20], text: 'Call peek, and print whatever it gives back.' },
      { lines: [8, 10], text: 'peek makes the same check, with the same answer on line 10. The stack holds 4 and 7, so it is not empty.' },
      { lines: [12], text: 'Read the value at the end, position 1: 7. Nothing is removed. Line 20 prints 7.' },
      { lines: [21, 22], text: 'Two more pops take 7 and then 4, and each is printed. The stack is now empty.' },
      { lines: [23], text: 'One pop too many: a stack underflow.' },
      { lines: [2, 3], text: 'This time the check is true, so pop gives back the string empty instead of undefined.' },
      { lines: [24], text: 'The length is 0: the underflow changed nothing.' },
    ],
    output: ['2', '7', '7', '4', 'empty', '0'],
  },

  complexity: {
    time: {
      summary: 'Push, pop and peek each touch only the top: one step, however many values are underneath.',
      best: 'Every pop and peek, and almost every push, is a single step, whatever the stack holds.',
      average: 'One step each. The rare copy when the array grows adds only a constant amount to each push.',
      worst: 'A single push into a full array copies all n values first. Pop and peek are always one step.',
      growth: { best: 'constant', average: 'constant', worst: 'linear' },
      why: [
        'With the top at the end of the array, no other value ever moves.',
        'A push writes one place, a pop clears one place, and a peek reads one place.',
        'Only growing the array costs more, and that averages out to a constant amount per push: amortized constant time.',
      ],
    },
    space: {
      summary: 'One place in the array for each value on the stack.',
      growth: 'linear',
      why: [
        'A stack of n values needs n places, plus whatever spare capacity the array is keeping.',
        'The operations themselves need no extra memory: no copy of the stack is made, except when the array grows.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Push, pop and peek are one step each, however big the stack gets.',
      'The order looks after itself: the value you need next is always on top.',
      'An ordinary JavaScript array is already a stack. There is nothing extra to write.',
      'Code that is handed a stack cannot take values out of order by mistake.',
    ],
    cons: [
      'Only the top can be reached. Getting at a value deeper down means popping everything above it.',
      'Popping or peeking an empty array gives `undefined` instead of an error, so a stack underflow can go unnoticed.',
      'Nothing in JavaScript stops other code from reading the middle of the array. The rule is a promise you keep, not one the language keeps.',
    ],
  },

  mistakes: [
    {
      title: 'Keeping the top at the front',
      text: '`unshift` and `shift` give the right order, but every push and every pop moves every other value along: about a thousand moves on a stack of a thousand values. Use the end of the array.',
      wrong: {
        javascript: `const stack = []
stack.unshift(4)
stack.unshift(7)
console.log(stack.shift())
`,
      },
      right: {
        javascript: `const stack = []
stack.push(4)
stack.push(7)
console.log(stack.pop())
`,
      },
    },
    {
      title: 'Popping when you only meant to look',
      text: 'pop gives you the top value and also removes it. If you only wanted to see it, it has now gone from the stack, and the next pop gets the wrong value. To look without changing anything, peek.',
      wrong: {
        javascript: `const stack = [4, 7]
if (stack.pop() === 7) {
  console.log('7 is on top')
}
console.log(stack.length)
`,
      },
      right: {
        javascript: `const stack = [4, 7]
if (stack[stack.length - 1] === 7) {
  console.log('7 is on top')
}
console.log(stack.length)
`,
      },
    },
    {
      title: 'Taking from an empty stack',
      text: 'pop on an empty array gives `undefined` and the program carries on. Doing sums with it gives NaN, and the program goes wrong somewhere else, where the cause is hard to see. Check the length first.',
      wrong: {
        javascript: `const stack = []
const top = stack.pop()
console.log(top * 2)
`,
      },
      right: {
        javascript: `const stack = []
if (stack.length === 0) {
  console.log('The stack is empty')
} else {
  console.log(stack.pop() * 2)
}
`,
      },
    },
  ],

  applications: [
    {
      title: 'The call stack',
      text: 'Every JavaScript program runs on a stack. Each function call pushes a stack frame and each return pops it, which is why the newest call always finishes first.',
    },
    {
      title: 'Undo in an editor',
      text: 'Text editors keep your changes on a stack, newest on top, so that undo reverses the most recent change first. The next lesson builds one.',
    },
    {
      title: 'Turning an order round',
      text: 'Pushing values one at a time and then popping them all gives them back in reverse order: a simple way to reverse a list, or to retrace a route back to its start.',
    },
  ],

  interview: [
    {
      id: 'stacks-explain',
      level: 'beginner',
      type: 'concept',
      question: 'What is a stack? Describe push, pop and peek, and say how long each one takes.',
      expects:
        'A collection used only from one end, the top, so it is LIFO. Push adds on top, pop removes and returns the top, peek returns it without removing it. With the top at the end of an array, each is constant time, push amortized. A good answer also covers the empty stack.',
      approach: 'Start from a picture, such as a pile of plates. Then name each operation and say which end of the array it uses, and why.',
      steps: [
        'A stack only gives access to the newest value, the top.',
        'Push puts a value on top; pop takes it off and returns it; peek returns it and leaves it.',
        'Keep the stack in an array with the top at the end, so no other value ever moves.',
        'Each is one step; push is amortized constant time because the array sometimes grows.',
        'Popping or peeking an empty stack is a stack underflow, so check the size first.',
      ],
      why: 'All three operations work at the end an array can change without moving anything else, so none of them depends on how many values the stack holds.',
      alternatives: ['A linked list whose head node is the top: push and pop are also one step, with no copying.'],
      hints: ['Which value comes out first?', 'Which end of an array can change without moving the others?'],
      followUps: ['What happens if you pop an empty stack in JavaScript?'],
    },
    {
      id: 'stacks-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const stack = []
stack.push(1)
stack.push(2)
console.log(stack.pop())
stack.push(3)
stack.push(4)
console.log(stack.pop())
console.log(stack.pop())
console.log(stack[stack.length - 1])
console.log(stack.length)
`,
      },
      expects:
        'It prints 2, 4, 3, 1 and 1. The candidate should notice that the peek on line 9 leaves 1 in place, so the length is still 1.',
      approach: 'Write the stack down as an array after every line, with the top on the right, and only ever change that end.',
      steps: [
        'Two pushes make [1, 2]. The pop prints 2 and leaves [1].',
        'Two more pushes make [1, 3, 4]. The pops print 4, then 3, leaving [1].',
        'Reading the last position is a peek: it prints 1 and removes nothing, so the length is 1.',
      ],
      why: 'Every pop takes the most recent value still on the stack, which is why 4 comes out before 3.',
      alternatives: [],
      hints: ['Write the stack down after each line, with the top on the right.', 'Does line 9 change the stack?'],
      followUps: ['What would one more pop print, and one after that?'],
    },
    {
      id: 'stacks-smallest',
      level: 'advanced',
      type: 'coding',
      question: 'Build a stack that can also give its smallest value. Push, pop and the smallest value must each take one step. Write it as `makeStack()`, `push(stack, value)`, `pop(stack)` and `smallest(stack)`: each test is a list of actions that the starter’s `play` carries out.',
      expects:
        'A second stack that records, for every push, the smallest value on the stack at that moment. Pop pops both; the smallest is the top of the second stack. All constant time, with O(n) extra memory.',
      approach: 'Searching the stack takes a step per value. Instead, keep the answer after each push, so that a pop can bring back the answer from before.',
      steps: [
        'Keep two arrays: the values, and the smallest value at each height of the stack.',
        'On a push, push the value, and push the smaller of the value and the current smallest.',
        'On a pop, pop both arrays. The smallest goes back to what it was before that push.',
        'The smallest value is a peek at the second array.',
      ],
      code: {
        javascript: `function makeStack() {
  return { values: [], smallest: [] }
}

function push(stack, value) {
  stack.values.push(value)
  let least = value
  if (stack.smallest.length > 0) {
    least = Math.min(value, stack.smallest[stack.smallest.length - 1])
  }
  stack.smallest.push(least)
}

function pop(stack) {
  stack.smallest.pop()
  return stack.values.pop()
}

function smallest(stack) {
  return stack.smallest[stack.smallest.length - 1]
}

// Helper: do not change this. It carries out a test's actions and collects what pop and smallest give.
function play(actions) {
  const stack = makeStack()
  const answers = []
  for (const action of actions) {
    if (action[0] === 'push') {
      push(stack, action[1])
    } else if (action[0] === 'pop') {
      answers.push(pop(stack))
    } else {
      answers.push(smallest(stack))
    }
  }
  return answers
}

const stack = makeStack()
push(stack, 5)
push(stack, 2)
push(stack, 8)
console.log(smallest(stack))
pop(stack)
pop(stack)
console.log(smallest(stack))
`,
      },
      why: 'The smallest value only changes when a value is pushed or popped. With the answer recorded at every height, a pop returns to the answer from before, with no search. The program prints 2, then 5.',
      complexity: { time: 'O(1) for push, pop and smallest.', space: 'O(n): a second array as long as the stack.' },
      alternatives: [
        'Keep one array of pairs, each value beside the smallest value at the moment it was pushed.',
        'Push onto the second array only when the new value is smaller than or equal to its top, and pop it only when the value popped equals its top. It saves memory when the smallest value rarely changes.',
      ],
      hints: ['What changes the smallest value?', 'Keep a second stack beside the first.'],
      run: {
        kind: 'function',
        functionName: 'play',
        starter: {
          javascript: `function makeStack() {
  // Return a new, empty stack.
  return { values: [] }
}

function push(stack, value) {
  stack.values.push(value)
}

function pop(stack) {
  return stack.values.pop()
}

function smallest(stack) {
  // Return the smallest value on the stack, in one step.
  return stack.values[0]
}

// Helper: do not change this. It carries out a test's actions and collects what pop and smallest give.
function play(actions) {
  const stack = makeStack()
  const answers = []
  for (const action of actions) {
    if (action[0] === 'push') {
      push(stack, action[1])
    } else if (action[0] === 'pop') {
      answers.push(pop(stack))
    } else {
      answers.push(smallest(stack))
    }
  }
  return answers
}
`,
        },
        tests: [
          { args: [[['push', 5], ['push', 2], ['push', 8], ['smallest'], ['pop'], ['pop'], ['smallest']]], returns: [2, 8, 2, 5] },
          { args: [[['push', 3], ['smallest']]], returns: [3] },
          { args: [[['push', 4], ['push', 4], ['pop'], ['smallest']]], returns: [4, 4] },
          { args: [[['push', -1], ['push', -7], ['push', 0], ['smallest'], ['pop'], ['pop'], ['smallest']]], returns: [-7, 0, -7, -1] },
          { args: [[['push', 1], ['push', 2], ['push', 3], ['smallest']]], returns: [1] },
        ],
      },
      followUps: ['How would you also give the largest value?', 'What should smallest return on an empty stack?'],
    },
  ],

  exercises: [
    {
      id: 'stacks-reverse',
      title: 'Reverse with a stack',
      level: 'beginner',
      kind: 'function',
      functionName: 'reverse',
      prompt: [
        'Write a function `reverse(values)` that returns a new array holding the same values in the opposite order. Use a stack: push every value, then pop them all into the new array.',
        'Because a stack is LIFO, the last value pushed is the first one popped.',
      ],
      examples: [
        { input: 'reverse([1, 2, 3])', output: '[3, 2, 1]' },
        { input: 'reverse([])', output: '[]' },
      ],
      constraints: ['values holds up to 1,000 numbers.', 'Do not change values itself, and do not use the array method reverse.'],
      starter: {
        javascript: `function reverse(values) {
  const stack = []
  const result = []
  return result
}
`,
      },
      tests: [
        { args: [[1, 2, 3]], returns: [3, 2, 1] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [5] },
        { args: [[2, 2, 1]], returns: [1, 2, 2] },
        { args: [[-1, 0, -4, 7]], returns: [7, -4, 0, -1] },
      ],
      hints: [
        'First push every value of values onto the stack.',
        'Then pop until the stack is empty, pushing each popped value onto result.',
        'while (stack.length > 0) { result.push(stack.pop()) }',
      ],
      solutions: [
        {
          title: 'Push them all, then pop them all',
          code: {
            javascript: `function reverse(values) {
  const stack = []
  for (const value of values) {
    stack.push(value)
  }
  const result = []
  while (stack.length > 0) {
    result.push(stack.pop())
  }
  return result
}
`,
          },
          explanation:
            'Every value goes onto the stack in order, so the last one ends up on top. Popping until the stack is empty gives them back last first, and never pops an empty stack.',
          complexity: { time: 'O(n): each value is pushed once and popped once.', space: 'O(n): the stack and the result.' },
        },
        {
          title: 'A loop from the end',
          code: {
            javascript: `function reverse(values) {
  const result = []
  for (let i = values.length - 1; i >= 0; i--) {
    result.push(values[i])
  }
  return result
}
`,
          },
          explanation:
            'Reading the array from its last index down to 0 gives the same order with one array fewer. The stack version is still worth knowing: it also works when values arrive one at a time.',
          complexity: { time: 'O(n).', space: 'O(n) for the result.' },
        },
      ],
    },
    {
      id: 'stacks-backspace',
      title: 'Typing with backspace',
      level: 'intermediate',
      kind: 'function',
      functionName: 'typed',
      prompt: [
        'Here `#` stands for the backspace key. Write a function `typed(keys)` that returns the text on the screen after every key in the string `keys` has been pressed, in order.',
        'A letter adds itself to the end of the text. `#` deletes the last letter, and does nothing when the text is empty. Keep the letters on a stack: backspace always deletes the one typed most recently.',
      ],
      examples: [
        { input: "typed('cat#r')", output: "'car'" },
        { input: "typed('a##b')", output: "'b'", note: 'The second # finds nothing to delete, so it does nothing.' },
      ],
      constraints: ['keys holds up to 100 characters: lower-case letters and #.', 'Backspace on an empty screen must not cause an error.'],
      starter: {
        javascript: `function typed(keys) {
  const stack = []
  for (const key of keys) {
    stack.push(key)
  }
  return stack.join('')
}
`,
      },
      tests: [
        { args: ['cat#r'], returns: 'car' },
        { args: ['a##b'], returns: 'b' },
        { args: [''], returns: '' },
        { args: ['###'], returns: '' },
        { args: ['abc'], returns: 'abc' },
        { args: ['ab#c#d'], returns: 'ad' },
      ],
      hints: [
        'Letters go on the stack with push, as the starter does.',
        'For #, pop the top letter, but only when the stack is not empty.',
        'At the end, stack.join(\'\') turns the letters into the text.',
      ],
      solutions: [
        {
          title: 'A stack of letters',
          code: {
            javascript: `function typed(keys) {
  const stack = []
  for (const key of keys) {
    if (key === '#') {
      if (stack.length > 0) {
        stack.pop()
      }
    } else {
      stack.push(key)
    }
  }
  return stack.join('')
}
`,
          },
          explanation:
            'Each letter is pushed. Each # pops the most recent letter, exactly the one backspace deletes. The check on the length guards against a stack underflow. Joining the stack at the end gives the text, first letter first.',
          complexity: { time: 'O(n): one push or pop per key, and one join.', space: 'O(n): the stack holds up to every letter.' },
        },
        {
          title: 'Reading backwards and counting',
          code: {
            javascript: `function typed(keys) {
  let text = ''
  let skip = 0
  for (let i = keys.length - 1; i >= 0; i--) {
    if (keys[i] === '#') {
      skip = skip + 1
    } else if (skip > 0) {
      skip = skip - 1
    } else {
      text = keys[i] + text
    }
  }
  return text
}
`,
          },
          explanation:
            'Reading from the last key, every # means one more letter to delete. A letter is kept only when nothing is left to delete. No stack is needed, but adding each letter to the front of the text makes a new string every time.',
          complexity: { time: 'O(n²) at worst, because each new string copies the text kept so far.', space: 'O(n) for the text.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'stack-ops',
    input: {
      commands: [
        { command: 'push', args: [4] },
        { command: 'push', args: [7] },
        { command: 'push', args: [2] },
        { command: 'pop', args: [] },
        { command: 'peek', args: [] },
      ],
    },
    intro: 'The worked example: push 4, 7 and 2, then pop and peek. Watch every push land on the top while nothing below it moves, and see pop take 2, the last value pushed.',
  },

  experiment: {
    visualizer: 'stack-lab',
    input: { start: [4, 7, 2], operation: 'pop' },
    intro: 'Your own stack, starting from 4, 7 and 2. Run push, pop and peek, and compare the steps with a stack whose top is the front of the array.',
    tasks: [
      'Pop three times, saying before each run which value will come out. Then predict what a fourth pop does, and check.',
      'Push 5 and read the two counts. Predict both counts for a push onto a stack of 7 values, then type 7 values and check.',
      'Peek twice in a row. Predict what the stack holds afterwards, then check.',
      'Which operation costs the same with the top at either end? Predict, then run all three and compare the columns.',
    ],
  },

  quiz: [
    {
      id: 'stacks-quiz-order',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const stack = []
stack.push('a')
stack.push('b')
stack.push('c')
console.log(stack.pop())
stack.push('d')
console.log(stack.pop())
console.log(stack.pop())
`,
      },
      answer: ['c', 'd', 'b'],
      why: 'After three pushes c is on top, so the first pop gives c. Then d goes on top and is popped straight away. The next pop gives b, the newest value still there.',
    },
    {
      id: 'stacks-quiz-end',
      type: 'choice',
      question: 'Why is the top of a stack kept at the end of a JavaScript array rather than at the front?',
      options: [
        { text: 'Adding or removing at the end moves no other value, so each operation is one step.', correct: true, why: 'At the front, every other value would have to shift along on every push and pop.' },
        { text: 'The front of an array cannot be changed.', why: 'It can, with unshift and shift. It is just slower, because the other values shift along.' },
        { text: 'Values only come out in LIFO order when the top is the end.', why: 'unshift and shift also give LIFO order. Only the cost differs.' },
        { text: 'It makes the stack use less memory.', why: 'The memory is the same either way: one place for each value.' },
      ],
    },
    {
      id: 'stacks-quiz-peek',
      type: 'bug',
      question: 'This peek should print 7, the top of the stack. Which line is wrong?',
      code: {
        javascript: `function peek(stack) {
  if (stack.length === 0) {
    return 'empty'
  }
  return stack[stack.length]
}

console.log(peek([4, 7]))
`,
      },
      line: 5,
      fixed: {
        javascript: `function peek(stack) {
  if (stack.length === 0) {
    return 'empty'
  }
  return stack[stack.length - 1]
}

console.log(peek([4, 7]))
`,
      },
      fixedPrints: ['7'],
      why: 'An array of length 2 has positions 0 and 1, so position 2 is out of range and gives undefined. The top is at stack.length - 1.',
    },
    {
      id: 'stacks-quiz-underflow',
      type: 'choice',
      question: 'What does `[].pop()` give back in JavaScript?',
      options: [
        { text: 'undefined', correct: true, why: 'An empty array has no last element, so pop gives back undefined and the program carries on, with nothing reported.' },
        { text: 'An error that stops the program.', why: 'Some languages do stop here, but JavaScript does not. That is why you must check the length yourself.' },
        { text: '0', why: '0 is a real number that could have been pushed. JavaScript gives undefined: no value at all.' },
        { text: 'An empty array, []', why: 'pop gives back the value it removed, not the array. With nothing to remove, it gives undefined.' },
      ],
    },
    {
      id: 'stacks-quiz-top',
      type: 'blank',
      question: 'Fill in the gap with an expression that peeks at the top of any stack, so that this program prints 9 and then 3.',
      code: {
        javascript: `const stack = [1, 5, 9]
console.log(stack[___])
console.log(stack.length)
`,
      },
      answers: ['stack.length - 1', 'stack.length-1'],
      prints: ['9', '3'],
      why: 'The last position is one less than the length, because positions start at 0. Reading it is a peek: the length is still 3.',
    },
    {
      id: 'stacks-quiz-out',
      type: 'order',
      question: 'The values 1, 2, 3 and 4 are pushed onto an empty stack, in that order. Then the stack is popped until it is empty. Put the values in the order they come out.',
      steps: ['The value 4', 'The value 3', 'The value 2', 'The value 1'],
      why: 'A stack is LIFO. 4 was pushed last, so it comes out first; 1 is at the bottom and comes out last.',
    },
  ],

  takeaways: [
    'A stack is used only from the top: push puts a value on, pop takes the top value off, and peek reads it without taking it.',
    'Stacks are LIFO: the last value in is the first value out.',
    'In JavaScript, an array is a stack when you use only its end: push, pop and stack[stack.length - 1].',
    'Keep the top at the end, never the front. Then nothing moves, and every operation is one step.',
    'Popping or peeking an empty stack is a stack underflow. JavaScript gives back undefined without complaint, so check the length first.',
  ],

  related: [
    { lesson: 'the-call-stack', why: 'The stack JavaScript keeps for its own calls, which works by the same push and pop.' },
    { lesson: 'stack-applications', why: 'What stacks are used for: checking brackets, undo and the back button.' },
    { lesson: 'dynamic-arrays', why: 'Why a push is constant time on average, even though the array sometimes has to grow.' },
    { lesson: 'queues', why: 'The opposite rule: first in, first out.' },
  ],
}
