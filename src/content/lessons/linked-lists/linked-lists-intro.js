// Lesson 1 of "Linked lists". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'linked-lists-intro',
  module: 'linked-lists',
  title: 'Linked lists: a treasure hunt of nodes',
  summary:
    'A linked list keeps each value in its own node, which also holds a pointer to the next node, so you reach any value by following pointers from the head node until you meet null.',

  terms: [
    {
      term: 'linked list',
      meaning: 'A list made of separate nodes, each holding a value and a pointer to the next node.',
    },
    {
      term: 'node',
      meaning: 'One item of a linked list: an object holding a value and a pointer to the next node.',
    },
    {
      term: 'object',
      meaning: 'A JavaScript value that keeps several values together under names, written in braces. Each named part is read with a dot, as in node.value.',
    },
    {
      term: 'pointer',
      meaning: 'A value that says where something is kept, instead of holding a copy of it.',
    },
    {
      term: 'head node',
      meaning: 'The first node of a linked list. A variable called head points at it, and every walk starts there.',
    },
    {
      term: 'null',
      meaning: 'A JavaScript value that means “nothing here”. The last node’s pointer holds it, and so does head in an empty list.',
    },
  ],

  intro: [
    'You already know one way to keep a list of values: an array, a row of numbered lockers side by side. Because the lockers are numbered and next to each other, you can open locker 5 straight away. But putting a new value at the front means shifting every element one place along.',
    'This lesson shows a second way. A linked list does not keep its values side by side at all. Each value sits in its own small box, anywhere in memory, and each box says where the next box is. You will build one by hand, walk through it, and see what it is good and bad at.',
  ],

  why: [
    'Arrays have two costs that you met in the arrays lessons. Inserting or deleting near the front shifts every element after it, so the work grows with the length of the array. And because an array must sit in one unbroken row of memory, growing past its capacity means finding a bigger row and copying everything across.',
    'Programs that add and remove items all the time wanted a list where adding an item never moves the others. The answer was to let every item say where the next one is, so that adding an item only changes what one item says. The price is that you can no longer jump straight to position 5.',
  ],

  analogy: [
    'Think of a treasure hunt. You are handed the first clue. It has a small prize stuck to it, and at the bottom it says where the next clue is hidden: “under the doormat”. Under the doormat you find the second clue, with its own prize, saying “inside the blue flowerpot”. The last clue says “the end: there are no more clues”.',
    'The clues can be hidden anywhere in the house, in any order. Nobody needs them to be in a neat row, because each clue tells you where to go next.',
    'But you cannot run straight to the fifth clue. You do not know where it is until you have read the fourth one, and you cannot read the fourth until you have found the third. The only way in is the first clue, and the only way on is to follow the clues one by one.',
  ],

  beginner: [
    'To build a list like that in JavaScript, you need to keep two things together: a value, and where the next one is. JavaScript has exactly that: an **object**. An object keeps several values together under names, written inside braces. Each named part is called a property, and you read it with a dot.',
    {
      type: 'code',
      code: {
        javascript: `const pet = { name: 'Rex', age: 3 }
console.log(pet.name)
console.log(pet.age)
`,
      },
      caption: 'Prints Rex, then 3.',
    },
    'A **node** is an object used as one item of a list. It has two properties: `value`, the item itself, and `next`, which says where the next node is. The `next` property is a **pointer**: it does not hold a copy of the next node, it leads to it, the way a clue leads to the next clue. In pictures, a pointer is drawn as an arrow from one node to the next.',
    'The last node has no next node. Its `next` holds **null**, a JavaScript value that means “nothing here”. When you follow the pointers and reach null, the list has ended.',
    'A **linked list** is the whole chain: nodes, each pointing to the next, ending in null. The first node is the **head node**, and a variable called `head` points at it. That variable is the only way into the list, just as the first clue is the only way into the hunt. An empty list has no nodes at all, so `head` holds null.',
    'Here is the list 4, 9, 2 built by hand. The last node is made first, because each node must point at a node that already exists.',
    {
      type: 'code',
      code: {
        javascript: `const third = { value: 2, next: null }
const second = { value: 9, next: third }
const head = { value: 4, next: second }

console.log(head.value)
console.log(head.next.value)
console.log(head.next.next.value)
console.log(head.next.next.next)
`,
      },
      caption: 'Prints 4, then 9, then 2, then null.',
    },
    'Read `head.next.value` from left to right: start at the head node, follow its pointer to the next node, and read that node’s value. Each `.next` is one step along the list. To reach the third value you take two steps; there is no shortcut.',
    'Writing `.next` again and again only works when you know how long the list is. A loop walks any length: start a variable at the head node, and follow pointers until it holds null.',
    {
      type: 'code',
      code: {
        javascript: `const head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }

let node = head
while (node !== null) {
  console.log(node.value)
  node = node.next
}
`,
      },
      caption: 'Prints 4, then 9, then 2.',
    },
    'Each time round, `node = node.next` moves one node along. After the node holding 2, `node.next` is null, so `node` becomes null and the loop stops. This is a traversal, as with an array; only the way of moving on is different.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the treasure hunt',
      text: 'The head node is the first clue you are handed. Each value is a prize, each pointer is “the next clue is under the doormat”, and null is “the end”. The loop is you, walking from clue to clue and reading each prize as you go.',
    },
  ],

  technical: [
    'An array keeps its elements in one row of memory, so the computer can work out where element 5 is with one sum and go straight there: random access. The nodes of a linked list are separate objects, kept wherever there was room, and nothing records where the fifth node is except the fourth node’s pointer. So reaching position k means following k pointers from the head node: k + 1 visits.',
    'In JavaScript, a variable or a property that holds an object does not hold a copy of it. JavaScript calls this a reference; books on data structures call it a pointer. Two variables can point at one object, and a change made through either one is seen through both.',
    {
      type: 'code',
      code: {
        javascript: `const first = { value: 1, next: null }
const same = first
same.value = 5
console.log(first.value)
console.log(same === first)
console.log(first === { value: 5, next: null })
`,
      },
      caption: 'Prints 5, then true, then false.',
    },
    '`===` on objects asks “is this the very same object?”, not “do they hold the same values?”. The last line builds a new object with the same properties, which is a different object, so the answer is false. Later lessons compare nodes with `===` for this reason: it tells two nodes apart even when they hold equal values.',
    'Reading a property of null is an error: `null.value` stops the program with a TypeError, which Chrome words as “Cannot read properties of null”. So code that follows pointers must check for null before it reads from a node. The empty list, where head is null, is the case that most often catches people out.',
    'Set `next` to null on purpose, too. A property that was never set reads as undefined, which is not equal to null, so a loop testing `node !== null` would not stop there.',
    {
      type: 'table',
      caption: 'What each job costs, for n values',
      head: ['Job', 'Array', 'Linked list'],
      rows: [
        ['Read position k', 'One step', 'k + 1 visits'],
        ['Put a value in front', 'Shift all n elements', 'A new node; nothing shifts'],
        ['Memory for each value', 'The value', 'The value and a pointer'],
      ],
    },
    'Because every node holds a pointer as well as its value, a linked list of numbers takes more memory than an array of the same numbers. And computers read memory fastest when it sits side by side, so walking an array is quicker in practice than walking a linked list in the same number of steps.',
  ],

  figures: [
    {
      figure: 'treasure-hunt',
      caption:
        'The list 4, 9, 2 as three nodes. head points at the head node; each next pointer leads to the next node, and the last one holds null. To reach 2 you must pass 4 and 9 first.',
    },
  ],

  walkthrough: {
    intro: 'The list 4, 9, 2 built by hand, then walked from the head node to null, printing every value and counting the nodes.',
    code: {
      javascript: `const third = { value: 2, next: null }
const second = { value: 9, next: third }
const head = { value: 4, next: second }

let node = head
let count = 0
while (node !== null) {
  console.log(node.value)
  count = count + 1
  node = node.next
}
console.log('Reached null after ' + count + ' nodes')
`,
    },
    steps: [
      { lines: [1, 3], text: 'Build the list from the end: the node holding 2 points at null, 9 points at it, and 4 points at 9. head points at the node holding 4.' },
      { lines: [5], text: 'node starts where head points: the head node, holding 4. head itself is never moved, so the start of the list is never lost.' },
      { lines: [6], text: 'count will count the nodes visited. It starts at 0.' },
      { lines: [7], text: 'node is not null, so there is a node to look at.' },
      { lines: [8, 9], text: 'Print its value, 4, and count it.' },
      { lines: [10], text: 'Follow the pointer: node now points at the node holding 9.' },
      { lines: [7, 10], text: 'The same again for 9, then for 2. After 2, node.next is null, so node becomes null.' },
      { lines: [7], text: 'node is null, so the loop stops. Every node was visited once, in order.' },
      { lines: [12], text: 'Print the count: 3 nodes.' },
    ],
    output: ['4', '9', '2', 'Reached null after 3 nodes'],
  },

  complexity: {
    time: {
      summary: 'Finding a value means walking from the head node, one pointer at a time, until it turns up or the list ends.',
      best: 'The value is in the head node: one visit, however long the list is.',
      average: 'The value is somewhere in the middle: about half of the n nodes are visited.',
      worst: 'The value is in the last node, or not in the list at all: all n nodes are visited.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'The only way to reach a node is to follow the pointer of the node before it, starting at the head node.',
        'So the node at position k is reached after k + 1 visits, where an array would need one step.',
        'Walking the whole list, as the walkthrough does, is always n visits.',
      ],
    },
    space: {
      summary: 'One variable, node, however long the list is.',
      growth: 'constant',
      why: [
        'A walk only needs to know which node it is on now. Moving on overwrites node with the next node.',
        'The list itself is the input, so it is not counted here.',
      ],
    },
  },

  prosCons: {
    pros: [
      'A new value can go in front of the head node without moving any other node, as the next lesson shows.',
      'The list grows one node at a time. There is no capacity to run out of, and nothing is ever copied to a bigger row.',
      'Nodes can be anywhere in memory, so a long list never needs one big unbroken block of it.',
    ],
    cons: [
      'There is no random access: reaching position k means following k pointers from the head node.',
      'Every node holds a pointer as well as its value, so the same values take more memory than in an array.',
      'Nodes are scattered in memory, which computers read more slowly than elements kept side by side.',
    ],
  },

  mistakes: [
    {
      title: 'Stopping one node early',
      text: 'Testing `node.next !== null` instead of `node !== null` stops the loop on the last node, before its value is printed. Worse, on an empty list `node` is null from the start, and reading `node.next` stops the program with a TypeError.',
      wrong: {
        javascript: `const head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }
let node = head
while (node.next !== null) {
  console.log(node.value)
  node = node.next
}
`,
      },
      right: {
        javascript: `const head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }
let node = head
while (node !== null) {
  console.log(node.value)
  node = node.next
}
`,
      },
    },
    {
      title: 'Walking with head itself',
      text: 'If you move `head` along the list instead of a separate variable, then head is null when the loop ends, and the start of the list is gone. Nothing else points at the head node, so the list can never be reached again. Walk with a variable of its own and leave head where it is.',
      wrong: {
        javascript: `let head = { value: 4, next: { value: 9, next: null } }
while (head !== null) {
  console.log(head.value)
  head = head.next
}
console.log(head.value)
`,
      },
      right: {
        javascript: `const head = { value: 4, next: { value: 9, next: null } }
let node = head
while (node !== null) {
  console.log(node.value)
  node = node.next
}
console.log(head.value)
`,
      },
    },
    {
      title: 'Asking for a position with square brackets',
      text: 'A linked list is not an array: `head[2]` looks for a property called “2” on the head node, finds none, and gives undefined. To reach position 2, follow the pointers, `head.next.next`, or use a loop that counts.',
    },
  ],

  applications: [
    {
      title: 'Files stored in pieces',
      text: 'The FAT file system, used on many USB sticks and memory cards, can store a file in pieces scattered over the disk. A table records, for each piece, where the next piece is, so reading a file means following that chain from its first piece to the end.',
    },
    {
      title: 'Keeping track of free memory',
      text: 'Programs that hand out memory often keep the blocks not in use as a linked list, called a free list: each free block holds a pointer to the next free block, so no separate array is needed to list them.',
    },
  ],

  interview: [
    {
      id: 'linked-lists-intro-versus-array',
      level: 'beginner',
      type: 'concept',
      question: 'How is a linked list different from an array, and when would you choose each?',
      expects:
        'An array keeps its elements side by side: reading any index takes one step, but inserting near the front shifts elements. A linked list joins separate nodes with pointers: reaching position k takes k + 1 visits, but adding or removing a node where you already are only changes pointers. An array for reading by position; a linked list for many changes at the front.',
      approach: 'Compare how each one finds an item, and what each one does to make room for a new one.',
      steps: [
        'Describe the layout: one row of memory, or separate nodes joined by pointers.',
        'Reading position k: one step, or k + 1 visits.',
        'Inserting at the front: every element shifts, or a node is made and pointers change.',
      ],
      why: 'Every difference comes from the layout: side by side gives random access and costs shifting, while pointers give cheap changes and cost the walk.',
      alternatives: [],
      hints: ['How does each one find position 5?', 'What has to move when a value goes in at the front?'],
      followUps: ['What does it cost to insert at the end of each?', 'Why is walking an array faster in practice, even with the same number of steps?'],
    },
    {
      id: 'linked-lists-intro-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print, and which nodes does the loop visit?',
      snippet: {
        javascript: `const c = { value: 3, next: null }
const b = { value: 1, next: c }
const a = { value: 7, next: b }
let node = a.next
let total = 0
while (node !== null) {
  total = total + node.value
  node = node.next
}
console.log(total)
`,
      },
      expects: 'node starts at a.next, the node holding 1, so 7 is never visited. The loop adds 1 and 3, and prints 4.',
      approach: 'Draw the three nodes and their arrows, then mark where node starts before following the loop.',
      steps: [
        'The list is a, b, c: 7, then 1, then 3, then null.',
        'node starts at a.next, which is b, holding 1.',
        'The loop adds 1, follows to c, adds 3, then follows to null and stops.',
        'total is 4, which is printed.',
      ],
      why: 'A walk starts wherever its variable starts, so starting one pointer along skips the head node.',
      alternatives: [],
      hints: ['Which node does a.next point at?', 'Is the node holding 7 ever added?'],
      followUps: ['What would it print if node started at a?', 'What happens if node starts at c.next?'],
    },
    {
      id: 'linked-lists-intro-length',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that returns how many nodes a linked list has. Write it as `length(head)`: the other functions in the starter only turn the test arrays into lists.',
      expects: 'A walk from the head node to null with a counter, returning 0 for an empty list. O(n) time and O(1) extra memory.',
      approach: 'There is no length property to read, so the only way is to visit every node and count.',
      steps: [
        'Start a count at 0 and a variable at head.',
        'While the variable is not null, add 1 to the count and follow the pointer.',
        'Return the count. An empty list never enters the loop and gives 0.',
      ],
      code: {
        javascript: `function length(head) {
  let count = 0
  for (let node = head; node !== null; node = node.next) {
    count = count + 1
  }
  return count
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function lengthOf(values) {
  return length(makeList(values))
}

console.log(lengthOf([4, 9, 2]))
`,
      },
      why: 'Each node is reached exactly once on the way from the head node to null, so the count is the number of nodes.',
      complexity: { time: 'O(n): one visit for each node.', space: 'O(1): one counter and one variable for the node.' },
      alternatives: ['Keep a count beside head and change it on every insert and delete, so the length is known in one step.'],
      hints: ['How do you know when the list has ended?', 'What should an empty list give?'],
      run: {
        kind: 'function',
        functionName: 'lengthOf',
        starter: {
          javascript: `function length(head) {
  // Return how many nodes the list that starts at head has.
  return 0
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function lengthOf(values) {
  return length(makeList(values))
}
`,
        },
        tests: [
          { args: [[4, 9, 2]], returns: 3 },
          { args: [[]], returns: 0 },
          { args: [[7]], returns: 1 },
          { args: [[5, 5, 5, 5]], returns: 4 },
        ],
      },
      followUps: ['How would you find the last node instead?', 'Could you know the length without walking?'],
    },
  ],

  exercises: [
    {
      id: 'linked-lists-intro-sum',
      title: 'Add up a linked list',
      level: 'beginner',
      kind: 'function',
      functionName: 'sumValues',
      prompt: [
        'Write `sumList(head)`, which returns the total of the values in a linked list. An empty list adds up to 0.',
        'The tests call `sumValues`, a helper that builds a linked list from an array and passes its head node to your function. Only `sumList` needs writing; leave the helpers as they are.',
      ],
      examples: [
        { input: 'sumValues([4, 9, 2])', output: '15' },
        { input: 'sumValues([])', output: '0', note: 'head is null: there are no values to add.' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'Values are whole numbers from -100 to 100.', 'Walk the nodes; do not turn the list back into an array.'],
      starter: {
        javascript: `function sumList(head) {
  let total = 0
  // Your code here
  return total
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function sumValues(values) {
  return sumList(makeList(values))
}
`,
      },
      tests: [
        { args: [[4, 9, 2]], returns: 15 },
        { args: [[]], returns: 0 },
        { args: [[7]], returns: 7 },
        { args: [[-3, 3, 5]], returns: 5 },
        { args: [[1, 1, 1, 1]], returns: 4 },
        { args: [[-5, -5]], returns: -10 },
      ],
      hints: [
        'Start a variable at head, the head node.',
        'Loop while that variable is not null: add its value to total, then follow its pointer.',
        'node = node.next moves one node along.',
      ],
      solutions: [
        {
          title: 'Walk from the head node to null',
          code: {
            javascript: `function sumList(head) {
  let total = 0
  let node = head
  while (node !== null) {
    total = total + node.value
    node = node.next
  }
  return total
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function sumValues(values) {
  return sumList(makeList(values))
}
`,
          },
          explanation:
            'node visits every node once, from the head node to null, adding each value to the total. An empty list never enters the loop, so the total stays 0.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Recursion: this value plus the rest',
          code: {
            javascript: `function sumList(head) {
  if (head === null) {
    return 0
  }
  return head.value + sumList(head.next)
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function sumValues(values) {
  return sumList(makeList(values))
}
`,
          },
          explanation:
            'The list after the head node is a smaller linked list, so its total is a recursive call. The base case is the empty list, null, which adds up to 0. It makes one call for each node, so it uses n frames on the call stack.',
          complexity: { time: 'O(n).', space: 'O(n) frames on the call stack.' },
        },
      ],
    },
    {
      id: 'linked-lists-intro-position',
      title: 'Read a position',
      level: 'beginner',
      kind: 'function',
      functionName: 'valueAt',
      prompt: [
        'Write `getAt(head, index)`, which returns the value of the node at position `index`, counting from 0 at the head node. If the list has no such position, return null.',
        'The tests call `valueAt`, a helper that builds the list from an array first. Only `getAt` needs writing.',
      ],
      examples: [
        { input: 'valueAt([4, 9, 2], 2)', output: '2' },
        { input: 'valueAt([4, 9, 2], 3)', output: 'null', note: 'The positions are 0, 1 and 2.' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'index is a whole number from 0 to 25.'],
      starter: {
        javascript: `function getAt(head, index) {
  if (head === null) {
    return null
  }
  return head.value
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function valueAt(values, index) {
  return getAt(makeList(values), index)
}
`,
      },
      tests: [
        { args: [[4, 9, 2], 0], returns: 4 },
        { args: [[4, 9, 2], 2], returns: 2 },
        { args: [[4, 9, 2], 3], returns: null },
        { args: [[], 0], returns: null },
        { args: [[5, 5, 5], 1], returns: 5 },
        { args: [[1, 2, 3, 4, 5, 6], 5], returns: 6 },
      ],
      hints: [
        'Follow the pointer index times, starting at the head node.',
        'Stop early if the variable becomes null: the list was too short.',
        'After the loop, return null if you ran off the end, or the value of the node you stopped on.',
      ],
      solutions: [
        {
          title: 'Count the steps along the list',
          code: {
            javascript: `function getAt(head, index) {
  let node = head
  for (let i = 0; i < index && node !== null; i++) {
    node = node.next
  }
  if (node === null) {
    return null
  }
  return node.value
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function valueAt(values, index) {
  return getAt(makeList(values), index)
}
`,
          },
          explanation:
            'The loop follows a pointer index times, stopping early if it reaches null. Then position index is either the node it stopped on or past the end.',
          complexity: { time: 'O(n): up to index + 1 visits.', space: 'O(1).' },
        },
        {
          title: 'Recursion: one step closer each call',
          code: {
            javascript: `function getAt(head, index) {
  if (head === null) {
    return null
  }
  if (index === 0) {
    return head.value
  }
  return getAt(head.next, index - 1)
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function valueAt(values, index) {
  return getAt(makeList(values), index)
}
`,
          },
          explanation:
            'Position index of a list is position index − 1 of the list after its head node. There are two base cases: the list has run out, or the position is 0, the head node itself.',
          complexity: { time: 'O(n).', space: 'O(n) frames on the call stack, one for each step.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'linked-list-walk',
    input: { values: [4, 9, 2] },
    intro: 'The list 4, 9, 2 walked from the head node to null. Watch node follow one pointer at a time, and see what it holds when the loop stops.',
  },

  experiment: {
    visualizer: 'linked-list-walk',
    intro: 'Type your own values and walk the list again. Each value becomes a node, and the walk starts at the head node.',
    tasks: [
      'Empty the list. Predict what head holds and how many values are printed, then run it.',
      'Use a single value. How many times does node follow a pointer before it reaches null? Predict, then check.',
      'Use seven values. Predict how many nodes are visited compared with three values, then run both.',
      'Put the same value in twice, such as 5, 3, 5. Predict whether the walk treats the two nodes holding 5 as one node or two, then check.',
    ],
  },

  quiz: [
    {
      id: 'linked-lists-intro-quiz-follow',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const c = { value: 'c', next: null }
const b = { value: 'b', next: c }
const a = { value: 'a', next: b }
console.log(a.next.value)
console.log(b.next.next)
console.log(a.next.next.value)
`,
      },
      answer: ['b', 'null', 'c'],
      why: 'a.next is the node b. b.next is c, and c.next is null. a.next.next is two steps from a: the node c.',
    },
    {
      id: 'linked-lists-intro-quiz-visits',
      type: 'choice',
      question: 'A linked list has 6 nodes. How many nodes must be visited to read the value at position 3, counting from 0 at the head node?',
      options: [
        { text: '4', correct: true, why: 'Positions 0, 1, 2 and 3 are each visited on the way: the head node, then three pointers followed.' },
        { text: '1', why: 'That is an array, which can jump straight to an index. A linked list has to follow pointers from the head node.' },
        { text: '3', why: 'Three pointers are followed, but the head node is visited too before the first one.' },
        { text: '6', why: 'The walk can stop at position 3. Only finding a value that is not there needs every node.' },
      ],
    },
    {
      id: 'linked-lists-intro-quiz-end',
      type: 'choice',
      question: 'What does the pointer of the last node in a linked list hold?',
      options: [
        { text: 'null', correct: true, why: 'null means “nothing here”: there is no next node, and a walk stops when it reaches it.' },
        { text: 'The head node', why: 'Then following the pointers would go round and round and a walk would never end.' },
        { text: 'undefined', why: 'undefined is what a property that was never set reads as. Lists set the pointer to null on purpose, so that loops can test for it.' },
        { text: '0', why: '0 is a number, and a node may well hold 0 as its value. It cannot also mean “no node”.' },
      ],
    },
    {
      id: 'linked-lists-intro-quiz-stop',
      type: 'bug',
      question: 'This should print 1, 2 and 3. Which line is wrong?',
      code: {
        javascript: `const head = { value: 1, next: { value: 2, next: { value: 3, next: null } } }
let node = head
while (node.next !== null) {
  console.log(node.value)
  node = node.next
}
`,
      },
      line: 3,
      fixed: {
        javascript: `const head = { value: 1, next: { value: 2, next: { value: 3, next: null } } }
let node = head
while (node !== null) {
  console.log(node.value)
  node = node.next
}
`,
      },
      fixedPrints: ['1', '2', '3'],
      why: 'The loop stops as soon as node is the last node, before its value is printed, so 3 is missed. The walk must carry on until node itself is null.',
    },
    {
      id: 'linked-lists-intro-quiz-step',
      type: 'blank',
      question: 'Fill in the gap so that the loop prints 5, then 8.',
      code: {
        javascript: `const head = { value: 5, next: { value: 8, next: null } }
let node = head
while (node !== null) {
  console.log(node.value)
  node = ___
}
`,
      },
      answers: ['node.next'],
      prints: ['5', '8'],
      why: 'Each time round, node must move on to the node its pointer leads to. After 8 that pointer is null, so the loop stops.',
    },
    {
      id: 'linked-lists-intro-quiz-walk',
      type: 'order',
      question: 'Put the steps of a walk through a linked list in order, for one pass round the loop and the end.',
      steps: [
        'Set node to head, the head node.',
        'Check that node is not null.',
        'Read the value inside node.',
        'Set node to node.next, following its pointer.',
        'When node is null, stop: the list has ended.',
      ],
      why: 'The walk starts at the head node, checks before it reads, reads before it moves on, and ends when the pointer it followed was null.',
    },
  ],

  takeaways: [
    'A linked list keeps each value in a node, an object holding the value and a pointer to the next node.',
    'The head node is the only way in: a variable called head points at it, and every walk starts there.',
    'The last node’s pointer holds null, which means “nothing here”; an empty list has head equal to null.',
    'There is no jumping: reaching position k means following k pointers, which takes k + 1 visits.',
    'Check for null before reading from a node, and walk with a variable of its own so that head is never lost.',
  ],

  related: [
    { lesson: 'singly-linked-list-operations', why: 'Inserting and deleting nodes by changing pointers, with nothing shifted.' },
    { lesson: 'array-insert-and-delete', why: 'The shifting that a linked list avoids.' },
    { lesson: 'array-access-and-update', why: 'Random access, which a linked list gives up.' },
    { module: 'stacks-and-queues', why: 'Structures that can be built from linked nodes.' },
  ],
}
