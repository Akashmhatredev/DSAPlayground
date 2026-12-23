// Lesson 3 of "Linked lists". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'doubly-linked-lists',
  module: 'linked-lists',
  title: 'Doubly linked lists: pointers both ways',
  summary:
    'A doubly linked list gives every node a previous pointer as well as a next pointer, and keeps both its ends, so either end changes in one step and the list can be walked backwards.',

  terms: [
    {
      term: 'doubly linked list',
      meaning: 'A linked list whose nodes point both ways, to the next node and to the node before, kept with pointers to both its head node and its tail node.',
    },
    {
      term: 'previous pointer',
      meaning: 'The pointer in a node of a doubly linked list that leads to the node before it. The head node’s previous pointer holds null.',
    },
  ],

  intro: [
    'A singly linked list only goes one way. You can walk from the head node to the tail node, but never back, and deleting the tail node means walking the whole list to find the node before it.',
    'This lesson gives every node a second pointer, leading back to the node before it. With pointers both ways, and the list keeping track of both its ends, deleting the tail node becomes one step, and walking backwards is as easy as walking forwards.',
  ],

  why: [
    'Plenty of jobs move both ways or change both ends. A music player has a “previous” button as well as a “next” one. A list of recently used items moves an item to the front whenever it is used, and throws out the item at the far end when the list is full.',
    'In a singly linked list, every step backwards means starting again from the head node, and every change at the far end means a walk. Adding one pointer to each node removes both walks.',
  ],

  analogy: [
    'Imagine a treasure hunt where every clue says two things: where the next clue is hidden, and where the clue before it was. If you lose your way, or want to show a friend the prize two clues back, you can walk the hunt backwards as easily as forwards.',
    'The organiser also keeps a card in their pocket saying where the first clue and the last clue are. To remove the last clue, they read the card, go straight to it, read where the clue before it is, and make that one the end. No walk from the start.',
    'The price is that every time a clue is added or removed, both directions must be rewritten, or the hunt forwards and the hunt backwards will disagree.',
  ],

  beginner: [
    'A **doubly linked list** is a linked list whose nodes point both ways. Each node has three properties: its `value`; `next`, leading to the node after it; and `prev`, leading to the node before it. `prev` is the **previous pointer**. The head node’s previous pointer is null, just as the tail node’s next pointer is.',
    'The list is usually kept as one object holding both ends, `{ head, tail }`. An empty list has both set to null. Here is the list 4, 9, 2, built by hand and walked backwards:',
    {
      type: 'code',
      code: {
        javascript: `const a = { value: 4, prev: null, next: null }
const b = { value: 9, prev: a, next: null }
const c = { value: 2, prev: b, next: null }
a.next = b
b.next = c
const list = { head: a, tail: c }

let node = list.tail
while (node !== null) {
  console.log(node.value)
  node = node.prev
}
`,
      },
      caption: 'Prints 2, then 9, then 4.',
    },
    'The walk backwards is the walk forwards turned round: start at the tail node, follow `prev`, and stop at null.',
    'Deleting the tail node shows what the new pointer buys. In the list 4, 9, 2, the tail node holds 2. Its previous pointer already says where the node before it is, so there is nothing to search for:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Move tail back one node: `list.tail = list.tail.prev`. tail now points at 9.',
        'Cut the new tail node off from the old one: `list.tail.next = null`.',
      ],
    },
    'That is two pointer changes and no walk, however long the list is. Nothing points at the node holding 2 any more, so garbage collection frees it. Its own `prev` still leads to 9, but that does not matter: what counts is whether anything points at it.',
    'Inserting at the head takes three changes: the new node’s next points at the head node, the head node’s previous pointer points back at the new node, and head moves to the new node. Every change has to keep the two directions in agreement: whenever one node’s next leads to another, that node’s prev must lead back.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the treasure hunt',
      text: 'The organiser’s card is `{ head, tail }`. A clue saying where the one before it was is the previous pointer. Removing the last clue without walking the hunt is `list.tail = list.tail.prev`.',
    },
  ],

  technical: [
    'A doubly linked list has a rule that must hold after every operation: for any two nodes a and b, `a.next === b` exactly when `b.prev === a`. `head.prev` and `tail.next` are null, and head and tail are either both null or both nodes. A list with one node has head and tail pointing at the same node.',
    'Each operation changes more pointers than in a singly linked list, and has more cases to check:',
    {
      type: 'list',
      items: [
        'Insert at the head or the tail: three pointer changes. If the list was empty, the new node becomes both the head node and the tail node.',
        'Delete the head or the tail: two pointer changes. If that was the only node, head and tail both become null.',
        'Delete a node you already hold: point its neighbours at each other, `node.prev.next = node.next` and `node.next.prev = node.prev`. If there is no node before it, head moves on instead; if there is none after it, tail moves back instead.',
      ],
    },
    'The last one is the real gain. In a singly linked list, deleting a node needs the node before it, which means a walk. Here the node knows its own neighbours, so once a program holds a pointer to a node, removing it is O(1).',
    'Reaching a position is still a walk. But because both ends are known, a walk to position i can start from whichever end is nearer, which at most halves the work.',
    'There are two costs. Memory: one more pointer in every node. And care: more pointer changes mean more chances to forget one. A common trick removes the special cases at the ends. Two placeholder nodes that are never removed sit before the head node and after the tail node, so every real node always has a neighbour on each side.',
    {
      type: 'table',
      caption: 'The cost of each job for a list of n nodes',
      head: ['Job', 'Singly linked list', 'Doubly linked list'],
      rows: [
        ['Insert at either end', 'O(1), with a tail variable', 'O(1)'],
        ['Delete the head', 'O(1)', 'O(1)'],
        ['Delete the tail', 'O(n): walk to the node before it', 'O(1): tail.prev is that node'],
        ['Delete a node you hold', 'O(n): walk to the node before it', 'O(1)'],
        ['Walk backwards', 'Not without help', 'O(n), as forwards'],
      ],
    },
  ],

  figures: [
    {
      figure: 'two-way-nodes',
      caption:
        'The list 4, 9, 2 as a doubly linked list. Each node has a previous pointer, a value and a next pointer. head and tail point at the two ends, and null closes the list on both sides.',
    },
  ],

  walkthrough: {
    intro: 'A doubly linked list built by inserting at the tail, printed backwards, then printed again after its tail node is deleted.',
    code: {
      javascript: `function insertAtTail(list, value) {
  const node = { value: value, prev: list.tail, next: null }
  if (list.tail === null) {
    list.head = node
  } else {
    list.tail.next = node
  }
  list.tail = node
}

function deleteTail(list) {
  if (list.tail === null) {
    return
  }
  list.tail = list.tail.prev
  if (list.tail === null) {
    list.head = null
  } else {
    list.tail.next = null
  }
}

function backwards(list) {
  const values = []
  for (let node = list.tail; node !== null; node = node.prev) {
    values.push(node.value)
  }
  console.log(values.join(', '))
}

const list = { head: null, tail: null }
insertAtTail(list, 4)
insertAtTail(list, 9)
insertAtTail(list, 2)
backwards(list)
deleteTail(list)
backwards(list)
console.log(list.head.value + ' ' + list.tail.value)
`,
    },
    steps: [
      { lines: [31], text: 'An empty list: head and tail are both null.' },
      { lines: [32], text: 'Insert 4 at the tail.' },
      { lines: [1, 2], text: 'The new node’s previous pointer is the old tail, which is null here, and its next is null.' },
      { lines: [3, 4], text: 'The list was empty, so the new node is the head node too.' },
      { lines: [8], text: 'And it is the tail node: head and tail point at the same node.' },
      { lines: [33, 34], text: 'Insert 9, then 2, the same way.' },
      { lines: [5, 8], text: 'Each time the list is not empty, so the old tail node’s next points at the new node, whose prev already points back at it, and tail moves on. Three nodes, linked both ways.' },
      { lines: [35], text: 'Print the list backwards.' },
      { lines: [23, 28], text: 'Start at the tail node and follow prev until null, collecting 2, 9, 4, and print them.' },
      { lines: [36], text: 'Delete the tail node.' },
      { lines: [11, 14], text: 'The list is not empty, so there is a tail node to delete.' },
      { lines: [15], text: 'tail moves back along the previous pointer, to the node holding 9. No walk.' },
      { lines: [16, 19], text: 'The list is not empty now, so the new tail node’s next is set to null. Nothing points at the node holding 2 any more.' },
      { lines: [37], text: 'Backwards again: 9, 4.' },
      { lines: [38], text: 'head still holds 4, and tail now holds 9.' },
    ],
    output: ['2, 9, 4', '9, 4', '4 9'],
  },

  complexity: {
    time: {
      summary: 'Deleting the node at a position: a fixed number of pointer changes, after a walk from the nearer end.',
      best: 'The node is at either end: head or tail leads straight to it, and a few pointer changes remove it.',
      average: 'A node somewhere inside: the walk from the nearer end visits up to n ÷ 2 nodes.',
      worst: 'The node in the middle: about n ÷ 2 visits from either end, then a fixed number of pointer changes.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Removing a node you hold is a fixed number of steps: its own pointers say who its neighbours are.',
        'Reaching it is the part that grows: there is no jumping, only walking from an end.',
        'Starting from the nearer end at most halves the walk, which still grows in step with n.',
      ],
    },
    space: {
      summary: 'An operation needs only a few variables, though the list holds one more pointer in every node.',
      growth: 'constant',
      why: [
        'Each operation uses one or two variables and changes the nodes where they are.',
        'The list itself, the input, holds 2n pointers instead of n: the price of going both ways.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Both ends change in a fixed number of steps, deleting the tail node included.',
      'The list can be walked backwards as easily as forwards.',
      'A node you already hold can be removed in a fixed number of steps, because it knows both its neighbours.',
    ],
    cons: [
      'Every node holds one more pointer, so the list takes more memory.',
      'Every insert and delete changes more pointers, and forgetting one leaves the two directions disagreeing.',
      'Reaching a position in the middle is still a walk.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the previous pointer',
      text: 'Inserting at the head and setting only next gives a list that looks right forwards and wrong backwards. The old head node’s prev is still null, so a walk from the tail node stops before it reaches the new node.',
      wrong: {
        javascript: `const old = { value: 9, prev: null, next: null }
const list = { head: old, tail: old }

const node = { value: 4, prev: null, next: list.head }
list.head = node
`,
      },
      right: {
        javascript: `const old = { value: 9, prev: null, next: null }
const list = { head: old, tail: old }

const node = { value: 4, prev: null, next: list.head }
list.head.prev = node
list.head = node

for (let walker = list.tail; walker !== null; walker = walker.prev) {
  console.log(walker.value)
}
`,
      },
    },
    {
      title: 'Deleting the only node',
      text: 'When the list has one node, head and tail both point at it. Code that always runs `list.tail.next = null` after moving tail back fails here with a TypeError, because tail is now null. Check whether the list has become empty, and if it has, set head to null as well.',
    },
  ],

  applications: [
    {
      title: 'Lists inside an operating system',
      text: 'The Linux kernel uses doubly linked lists for many of its internal lists, such as the list of running programs, so that an entry can be removed from wherever it is in a fixed number of steps.',
    },
    {
      title: 'Recently used items',
      text: 'A cache that keeps recently used items and throws out the one unused for longest often keeps them in a doubly linked list. An item that is used is unlinked from its place and moved to the front, and the oldest is deleted from the tail, each in a fixed number of steps.',
    },
    {
      title: 'Previous and next buttons',
      text: 'A music player or a photo viewer steps through its items both ways. Keeping them in a doubly linked list gives a pointer each way from whatever item is showing.',
    },
  ],

  interview: [
    {
      id: 'doubly-linked-lists-trade-off',
      level: 'beginner',
      type: 'concept',
      question: 'What does a doubly linked list give you over a singly linked list, and what does it cost?',
      expects:
        'Backwards walks, O(1) deletion of the tail node, and O(1) removal of any node you already hold, because each node knows its neighbour on both sides. The cost is one more pointer per node and more pointer changes per operation, each of which must keep next and prev in agreement. Reaching the middle is still O(n).',
      approach: 'List what a singly linked list cannot do without a walk, and check which of those the extra pointer fixes.',
      steps: [
        'A singly linked list cannot find the node before a node without walking from the head node.',
        'The previous pointer gives that node in one step, so deleting the tail node or any held node is O(1).',
        'Walking backwards becomes possible.',
        'The price is memory for n more pointers, and more changes, and more ways to get them wrong.',
      ],
      why: 'Every gain comes from knowing the node before a node without a walk; every cost comes from storing and updating that knowledge.',
      alternatives: [],
      hints: ['Which jobs need the node before a node?', 'How many pointers does each node hold?'],
      followUps: ['Is reading position i any faster?', 'What are placeholder nodes at the ends for?'],
    },
    {
      id: 'doubly-linked-lists-unlink',
      level: 'intermediate',
      type: 'coding',
      question: 'Given a doubly linked list and one of its nodes, remove that node in O(1). Write it as `unlink(list, node)`: the starter’s helpers build the list from the test array, remove the node at the given position and read the list forwards and backwards.',
      expects:
        'Point the node before it past it and the node after it back past it, using the node’s own pointers, with the head and tail cases handled: no node before means head moves; no node after means tail moves. No walk.',
      approach: 'Handle the two sides one at a time: the pointer that leads into the node from the front, and the one from the back.',
      steps: [
        'If node.prev is null, head moves to node.next; otherwise node.prev.next = node.next.',
        'If node.next is null, tail moves to node.prev; otherwise node.next.prev = node.prev.',
        'Nothing points at the node any more, so garbage collection frees it.',
      ],
      code: {
        javascript: `function unlink(list, node) {
  if (node.prev === null) {
    list.head = node.next
  } else {
    node.prev.next = node.next
  }
  if (node.next === null) {
    list.tail = node.prev
  } else {
    node.next.prev = node.prev
  }
}

// Helpers: do not change these.
function makeList(values) {
  const list = { head: null, tail: null }
  for (const value of values) {
    const node = { value: value, prev: list.tail, next: null }
    if (list.tail === null) {
      list.head = node
    } else {
      list.tail.next = node
    }
    list.tail = node
  }
  return list
}

function readBoth(list) {
  const forwards = []
  for (let node = list.head; node !== null; node = node.next) {
    forwards.push(node.value)
  }
  const backwards = []
  for (let node = list.tail; node !== null; node = node.prev) {
    backwards.push(node.value)
  }
  return [forwards, backwards]
}

function removeAt(values, index) {
  const list = makeList(values)
  let node = list.head
  for (let i = 0; i < index; i++) {
    node = node.next
  }
  unlink(list, node)
  return readBoth(list)
}

console.log(removeAt([4, 9, 2], 1))
`,
      },
      why: 'The node’s own pointers say exactly which nodes point into it, so both of those pointers can be changed without searching. The two checks cover the ends, where head or tail is the pointer that leads in.',
      complexity: { time: 'O(1): at most two pointer changes and two checks.', space: 'O(1).' },
      alternatives: ['With placeholder nodes at both ends, every node has both neighbours, and the two checks disappear.'],
      hints: ['Which pointers lead into the node?', 'What leads into the head node, if not another node?'],
      run: {
        kind: 'function',
        functionName: 'removeAt',
        starter: {
          javascript: `function unlink(list, node) {
  // Take node out of list by changing the pointers around it. Nothing to return.
}

// Helpers: do not change these.
function makeList(values) {
  const list = { head: null, tail: null }
  for (const value of values) {
    const node = { value: value, prev: list.tail, next: null }
    if (list.tail === null) {
      list.head = node
    } else {
      list.tail.next = node
    }
    list.tail = node
  }
  return list
}

function readBoth(list) {
  const forwards = []
  for (let node = list.head; node !== null; node = node.next) {
    forwards.push(node.value)
  }
  const backwards = []
  for (let node = list.tail; node !== null; node = node.prev) {
    backwards.push(node.value)
  }
  return [forwards, backwards]
}

function removeAt(values, index) {
  const list = makeList(values)
  let node = list.head
  for (let i = 0; i < index; i++) {
    node = node.next
  }
  unlink(list, node)
  return readBoth(list)
}
`,
        },
        tests: [
          { args: [[4, 9, 2], 1], returns: [[4, 2], [2, 4]] },
          { args: [[4, 9, 2], 0], returns: [[9, 2], [2, 9]] },
          { args: [[4, 9, 2], 2], returns: [[4, 9], [9, 4]] },
          { args: [[7], 0], returns: [[], []] },
          { args: [[3, 3, 3], 1], returns: [[3, 3], [3, 3]] },
        ],
      },
      followUps: ['What happens when the list has one node?', 'Why can a singly linked list not do this in O(1)?'],
    },
    {
      id: 'doubly-linked-lists-trace',
      level: 'beginner',
      type: 'output',
      question: 'Three values are inserted at the head of an empty doubly linked list. What does it print?',
      snippet: {
        javascript: `const list = { head: null, tail: null }
for (const value of [1, 2, 3]) {
  const node = { value: value, prev: null, next: list.head }
  if (list.head === null) {
    list.tail = node
  } else {
    list.head.prev = node
  }
  list.head = node
}
console.log(list.head.value + ' ' + list.tail.value)
console.log(list.tail.prev.value)
`,
      },
      expects: 'Each value goes in front, so the list is 3, 2, 1: head holds 3 and tail holds 1. The node before the tail node holds 2. It prints 3 1, then 2.',
      approach: 'Draw the list after each pass of the loop, with both arrows between neighbours.',
      steps: [
        'After 1: the only node, both head and tail.',
        'After 2: 2 in front of 1, with 1’s prev pointing back at 2.',
        'After 3: 3, 2, 1. tail is still the node holding 1.',
        'It prints 3 1, then the value before the tail node: 2.',
      ],
      why: 'Inserting at the head never changes the tail, except for the first node, which is both ends at once.',
      alternatives: [],
      hints: ['Which node becomes the tail node, and when?', 'What does list.tail.prev lead to at the end?'],
      followUps: ['What would it print if each value were inserted at the tail instead?'],
    },
  ],

  exercises: [
    {
      id: 'doubly-linked-lists-backwards',
      title: 'Read it backwards',
      level: 'beginner',
      kind: 'function',
      functionName: 'backwards',
      prompt: [
        'Write `readBackwards(list)`, which returns an array of the values of a doubly linked list from the tail node to the head node. `list` is an object `{ head, tail }`.',
        'The tests call `backwards`, which builds the doubly linked list from an array first. Only `readBackwards` needs writing.',
      ],
      examples: [
        { input: 'backwards([4, 9, 2])', output: '[2, 9, 4]' },
        { input: 'backwards([])', output: '[]', note: 'head and tail are both null.' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'Values are whole numbers from -100 to 100.'],
      starter: {
        javascript: `function readBackwards(list) {
  const values = []
  for (let node = list.head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

// Helpers: do not change these.
function makeList(values) {
  const list = { head: null, tail: null }
  for (const value of values) {
    const node = { value: value, prev: list.tail, next: null }
    if (list.tail === null) {
      list.head = node
    } else {
      list.tail.next = node
    }
    list.tail = node
  }
  return list
}

function backwards(values) {
  return readBackwards(makeList(values))
}
`,
      },
      tests: [
        { args: [[4, 9, 2]], returns: [2, 9, 4] },
        { args: [[]], returns: [] },
        { args: [[7]], returns: [7] },
        { args: [[1, 1, 2]], returns: [2, 1, 1] },
        { args: [[5, -1, 3, 0]], returns: [0, 3, -1, 5] },
      ],
      hints: ['The starter walks forwards from head. Which end should the walk start from instead?', 'Start at list.tail and follow prev until null.'],
      solutions: [
        {
          title: 'Walk from the tail node along prev',
          code: {
            javascript: `function readBackwards(list) {
  const values = []
  for (let node = list.tail; node !== null; node = node.prev) {
    values.push(node.value)
  }
  return values
}

// Helpers: do not change these.
function makeList(values) {
  const list = { head: null, tail: null }
  for (const value of values) {
    const node = { value: value, prev: list.tail, next: null }
    if (list.tail === null) {
      list.head = node
    } else {
      list.tail.next = node
    }
    list.tail = node
  }
  return list
}

function backwards(values) {
  return readBackwards(makeList(values))
}
`,
          },
          explanation:
            'The walk forwards turned round: start at the tail node and follow the previous pointers. The head node’s previous pointer is null, so the loop stops after it.',
          complexity: { time: 'O(n).', space: 'O(n) for the array returned.' },
        },
        {
          title: 'Recursion along next, collecting on the way back',
          code: {
            javascript: `function readBackwards(list) {
  const values = []
  function visit(node) {
    if (node === null) {
      return
    }
    visit(node.next)
    values.push(node.value)
  }
  visit(list.head)
  return values
}

// Helpers: do not change these.
function makeList(values) {
  const list = { head: null, tail: null }
  for (const value of values) {
    const node = { value: value, prev: list.tail, next: null }
    if (list.tail === null) {
      list.head = node
    } else {
      list.tail.next = node
    }
    list.tail = node
  }
  return list
}

function backwards(values) {
  return readBackwards(makeList(values))
}
`,
          },
          explanation:
            'This works on a singly linked list too: each call visits the rest of the list first and only then adds its own value, so the last node’s value is added first. It needs n frames on the call stack instead of a previous pointer in every node.',
          complexity: { time: 'O(n).', space: 'O(n): the array and n frames.' },
        },
      ],
    },
    {
      id: 'doubly-linked-lists-unlink-node',
      title: 'Take out a node you hold',
      level: 'intermediate',
      kind: 'function',
      functionName: 'removeAt',
      prompt: [
        'Write `unlink(list, node)`, which removes `node` from the doubly linked list `list`, an object `{ head, tail }`, without walking. The node may be the head node, the tail node, both, or neither.',
        'The tests call `removeAt(values, index)`, which builds the list, walks to the node at `index`, calls your function, and returns the values read forwards and then backwards, so that both directions are checked. Only `unlink` needs writing.',
      ],
      examples: [
        { input: 'removeAt([4, 9, 2], 1)', output: '[[4, 2], [2, 4]]' },
        { input: 'removeAt([7], 0)', output: '[[], []]', note: 'The only node goes: head and tail both become null.' },
      ],
      constraints: ['The list has 1 to 20 nodes.', 'index is a position in the list.', 'Use the node’s own pointers: no walk.'],
      starter: {
        javascript: `function unlink(list, node) {
  // Your code here
}

// Helpers: do not change these.
function makeList(values) {
  const list = { head: null, tail: null }
  for (const value of values) {
    const node = { value: value, prev: list.tail, next: null }
    if (list.tail === null) {
      list.head = node
    } else {
      list.tail.next = node
    }
    list.tail = node
  }
  return list
}

function readBoth(list) {
  const forwards = []
  for (let node = list.head; node !== null; node = node.next) {
    forwards.push(node.value)
  }
  const backwards = []
  for (let node = list.tail; node !== null; node = node.prev) {
    backwards.push(node.value)
  }
  return [forwards, backwards]
}

function removeAt(values, index) {
  const list = makeList(values)
  let node = list.head
  for (let i = 0; i < index; i++) {
    node = node.next
  }
  unlink(list, node)
  return readBoth(list)
}
`,
      },
      tests: [
        { args: [[4, 9, 2], 1], returns: [[4, 2], [2, 4]] },
        { args: [[4, 9, 2], 0], returns: [[9, 2], [2, 9]] },
        { args: [[4, 9, 2], 2], returns: [[4, 9], [9, 4]] },
        { args: [[7], 0], returns: [[], []] },
        { args: [[1, 2, 3, 4], 2], returns: [[1, 2, 4], [4, 2, 1]] },
        { args: [[5, 5], 1], returns: [[5], [5]] },
      ],
      hints: [
        'A pointer leads into the node from each side, one from the front and one from the back. Deal with each side separately.',
        'If node.prev is null, the pointer leading in from the front is list.head.',
        'If node.next is null, the pointer leading in from the back is list.tail.',
      ],
      solutions: [
        {
          title: 'One side at a time',
          code: {
            javascript: `function unlink(list, node) {
  if (node.prev === null) {
    list.head = node.next
  } else {
    node.prev.next = node.next
  }
  if (node.next === null) {
    list.tail = node.prev
  } else {
    node.next.prev = node.prev
  }
}

// Helpers: do not change these.
function makeList(values) {
  const list = { head: null, tail: null }
  for (const value of values) {
    const node = { value: value, prev: list.tail, next: null }
    if (list.tail === null) {
      list.head = node
    } else {
      list.tail.next = node
    }
    list.tail = node
  }
  return list
}

function readBoth(list) {
  const forwards = []
  for (let node = list.head; node !== null; node = node.next) {
    forwards.push(node.value)
  }
  const backwards = []
  for (let node = list.tail; node !== null; node = node.prev) {
    backwards.push(node.value)
  }
  return [forwards, backwards]
}

function removeAt(values, index) {
  const list = makeList(values)
  let node = list.head
  for (let i = 0; i < index; i++) {
    node = node.next
  }
  unlink(list, node)
  return readBoth(list)
}
`,
          },
          explanation:
            'The front side: whatever leads into the node from the front, the node before it or head, now leads to the node after it. The back side is the same in the other direction. For the only node, both checks are true, so head and tail both become null.',
          complexity: { time: 'O(1).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'doubly-linked-ops',
    input: { values: [4, 9, 2], operation: 'delete-tail', index: 0, value: 0 },
    intro: 'Deleting the tail node of 4, 9, 2. Watch tail move back along the previous pointer with no walk, then the new tail node’s next being cut.',
  },

  experiment: {
    visualizer: 'doubly-linked-ops',
    intro: 'Choose a list and an operation. Every pointer change is its own step, and the list is printed both ways at the end, so you can check the two directions agree.',
    tasks: [
      'Delete the tail of 4, 9, 2 and count the pointer changes. Predict the count for a list of six nodes, then check.',
      'Delete the only node of a one-node list. Predict what head and tail hold afterwards, then run it.',
      'Insert 5 at the tail of an empty list. Predict which pointers change, then check.',
      'Delete position 1 of 4, 9, 2. Predict how many nodes are visited and how many pointers change, then run it.',
    ],
  },

  quiz: [
    {
      id: 'doubly-linked-lists-quiz-both-ways',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const a = { value: 'a', prev: null, next: null }
const b = { value: 'b', prev: a, next: null }
const c = { value: 'c', prev: b, next: null }
a.next = b
b.next = c
console.log(c.prev.value)
console.log(a.next.next.prev.value)
console.log(a.prev)
`,
      },
      answer: ['b', 'b', 'null'],
      why: 'c.prev is b. a.next.next is c, and one step back from c is b again. a is the head node, so its previous pointer is null.',
    },
    {
      id: 'doubly-linked-lists-quiz-tail',
      type: 'choice',
      question: 'A doubly linked list has 1,000 nodes. How many pointer changes does deleting its tail node take?',
      options: [
        { text: '2', correct: true, why: 'tail moves back along the previous pointer, and the new tail node’s next is set to null.' },
        { text: '1,000', why: 'That would be walking the whole list. tail.prev already leads to the node before the tail node.' },
        { text: '999', why: 'Walking to the node before the tail node is what a singly linked list needs, not a doubly linked one.' },
        { text: '1', why: 'Moving tail is not enough: the new tail node’s next would still lead to the removed node.' },
      ],
    },
    {
      id: 'doubly-linked-lists-quiz-prev',
      type: 'bug',
      question: 'This inserts 9 and then 4 at the head, then prints the list backwards. It should print 9 4, but prints only 9. Which line is wrong?',
      code: {
        javascript: `const list = { head: null, tail: null }
for (const value of [9, 4]) {
  const node = { value: value, prev: null, next: list.head }
  if (list.head === null) {
    list.tail = node
  } else {
    list.head.next = node
  }
  list.head = node
}
const values = []
for (let node = list.tail; node !== null; node = node.prev) {
  values.push(node.value)
}
console.log(values.join(' '))
`,
      },
      line: 7,
      fixed: {
        javascript: `const list = { head: null, tail: null }
for (const value of [9, 4]) {
  const node = { value: value, prev: null, next: list.head }
  if (list.head === null) {
    list.tail = node
  } else {
    list.head.prev = node
  }
  list.head = node
}
const values = []
for (let node = list.tail; node !== null; node = node.prev) {
  values.push(node.value)
}
console.log(values.join(' '))
`,
      },
      fixedPrints: ['9 4'],
      why: 'The old head node must point back at the new node through its previous pointer. Line 7 changes its next instead, so its prev stays null and the walk backwards stops after 9.',
    },
    {
      id: 'doubly-linked-lists-quiz-delete',
      type: 'blank',
      question: 'Fill in the gap so that the tail node is deleted and the program prints 4.',
      code: {
        javascript: `const a = { value: 4, prev: null, next: null }
const b = { value: 9, prev: a, next: null }
a.next = b
const list = { head: a, tail: b }
list.tail = ___
list.tail.next = null
console.log(list.tail.value)
`,
      },
      answers: ['list.tail.prev', 'b.prev', 'a'],
      prints: ['4'],
      why: 'The new tail node is the one before the old tail node, which its previous pointer leads to. Then its next is cut, so nothing points at the node holding 9.',
    },
    {
      id: 'doubly-linked-lists-quiz-cost',
      type: 'choice',
      question: 'What does a doubly linked list cost that a singly linked list does not?',
      options: [
        { text: 'One more pointer in every node', correct: true, why: 'Each node keeps prev as well as next, so n nodes hold n more pointers, and every change has more of them to update.' },
        { text: 'Deleting the head node takes a walk', why: 'It still takes a fixed number of steps: head moves on, and the new head node’s prev is set to null.' },
        { text: 'It can no longer be walked forwards', why: 'next is still there. The list can be walked both ways.' },
        { text: 'Reading position i becomes slower than a walk', why: 'Reaching a position is still a walk, and it can start from the nearer end, so it is never slower.' },
      ],
    },
    {
      id: 'doubly-linked-lists-quiz-steps',
      type: 'order',
      question: 'Put the steps for deleting the tail node of a doubly linked list in order.',
      steps: [
        'Check that the list is not empty.',
        'Move tail back to tail.prev.',
        'Check whether tail is now null.',
        'If it is not, set the new tail node’s next to null; if it is, set head to null too.',
      ],
      why: 'There must be a tail node before it can be moved past. Only after tail has moved can you tell whether the list is now empty, which decides what is cut.',
    },
  ],

  takeaways: [
    'A doubly linked list gives every node a previous pointer as well as a next pointer, and keeps its head node and its tail node.',
    'Both ends change in a fixed number of steps. Deleting the tail node needs no walk, because tail.prev is the node before it.',
    'A node you already hold can be removed in a fixed number of steps by pointing its neighbours at each other.',
    'Every change must keep the two directions in agreement: a.next is b exactly when b.prev is a.',
    'The price is one more pointer per node and more pointer changes per operation; reaching the middle is still a walk.',
  ],

  related: [
    { lesson: 'singly-linked-list-operations', why: 'The same jobs with one pointer per node, and where they need a walk.' },
    { lesson: 'reversing-a-linked-list', why: 'Turning a list round by changing its pointers.' },
    { module: 'stacks-and-queues', why: 'A deque, open at both ends, can be built on a doubly linked list.' },
    { module: 'hashing', why: 'A cache of recently used items pairs a doubly linked list with a hash map.' },
  ],
}
