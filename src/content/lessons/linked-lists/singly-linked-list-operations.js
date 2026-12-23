// Lesson 2 of "Linked lists". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'singly-linked-list-operations',
  module: 'linked-lists',
  title: 'Inserting and deleting in a linked list',
  summary:
    'Inserting or deleting in a singly linked list only changes a pointer or two, so the head is cheap to change, but reaching a position or the tail node means walking there first.',

  terms: [
    {
      term: 'singly linked list',
      meaning: 'A linked list whose nodes each hold one pointer, to the next node, so it can only be walked forwards.',
    },
    {
      term: 'tail node',
      meaning: 'The last node of a linked list: the one whose pointer holds null.',
    },
    {
      term: 'garbage collection',
      meaning: 'JavaScript’s automatic clean-up: the memory of objects that nothing points at any more is freed for reuse.',
    },
  ],

  intro: [
    'In the last lesson you built a linked list and walked through it. Lists in real programs change: values arrive and values leave. This lesson inserts and deletes nodes at the head, at the tail, and at any position in between.',
    'With an array, inserting at the front shifts every element along. With a linked list, nothing shifts at all. You make a node and change a pointer or two, and the rest of the list stays exactly where it is. The work moves somewhere else: to finding the right place.',
  ],

  why: [
    'Many programs keep a list that changes all the time: the newest message goes at the front, a finished task comes out of the middle, a new song joins the end of a playlist. If every change shifts thousands of elements, the program slows down as the list grows.',
    'Changing a pointer costs the same for a list of ten nodes or ten million. Knowing which changes are cheap, which need a walk first, and which order to make them in, is what lets you use a linked list well instead of breaking it.',
  ],

  analogy: [
    'Back to the treasure hunt. To add a new clue between the second and the third, you write the new clue first, and at the bottom you copy where the third clue is hidden. Only then do you change the second clue to send players to the new one. If you rubbed out the second clue’s directions first, nobody would know where the third clue was any more, and the rest of the hunt would be lost.',
    'To take a clue out, you change the clue before it to point past it. The skipped clue is still under its flowerpot, but no player will ever reach it, and one day someone tidying the garden throws it away.',
    'And to add a clue at the very start, you simply hand the players a new first clue that points to the old one.',
  ],

  beginner: [
    'The linked lists of the last lesson have one pointer in each node, leading forwards. A list like that is called a **singly linked list**. Its last node, the one whose pointer holds null, is the **tail node**.',
    'At the head, everything is quick. To insert, make a node that points at the head node, then make head point at the new node. To delete the head node, make head point at the second node instead: `head = head.next`. It is the same couple of steps however long the list is.',
    {
      type: 'code',
      code: {
        javascript: `let head = { value: 9, next: { value: 2, next: null } }
head = { value: 4, next: head }
console.log(head.value + ' -> ' + head.next.value)
head = head.next
console.log(head.value)
`,
      },
      caption: 'Prints 4 -> 9, then 9.',
    },
    'Line 2 works because JavaScript builds the new object first, using the old head as its `next`, and only then makes head point at it.',
    'At a position, you walk first. To put 5 at position 2 of the list 4, 9, 2, walk to the node just before that position: the node holding 9, at position 1. Call it `before`. Then make two changes, in this order:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Point the new node at the node after before: `node.next = before.next`. The new node now leads to 2.',
        'Point before at the new node: `before.next = node`. The list is now 4, 9, 5, 2.',
      ],
    },
    'The order matters. If you changed `before.next` first, the only pointer to the node holding 2 would be gone, and with it every node after.',
    'Deleting at a position is one change: walk to the node before it, and point it past the node being removed, `before.next = before.next.next`.',
    'At the tail, you walk the whole way. The tail node is the only node whose pointer is null, so finding it means visiting every node. Inserting there is a walk and then one change, `last.next = node`. Deleting the tail node needs the node before it, which is also a walk, because a node does not know which node points at it.',
    'What happens to a node that has been taken out? Nothing points at it, so no code can ever reach it again. JavaScript notices objects like that and frees their memory for reuse. This is **garbage collection**, and it happens by itself: you never delete a node by hand.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the treasure hunt',
      text: 'Writing the new clue before changing the old one is `node.next = before.next` before `before.next = node`. The skipped clue thrown away by the gardener is the removed node freed by garbage collection.',
    },
  ],

  technical: [
    'Functions that change a list take its head node and give back the head node afterwards, because inserting or deleting at position 0 changes which node is the head. The caller must store what comes back: `head = insertAt(head, 2, 5)`. Without the `head =`, a change to the head is lost.',
    'Every such function must handle the awkward cases:',
    {
      type: 'list',
      items: [
        'The empty list. head is null: inserting at position 0 works, but there is nothing to delete, and reading `head.next` is a TypeError.',
        'Position 0. There is no node before it, so it is handled apart: the head itself changes.',
        'A position past the end. The walk runs into null before reaching it, so the function should refuse and leave the list as it was.',
        'A single node. Deleting it leaves an empty list, so head becomes null.',
      ],
    },
    'Many programs keep a second variable, `tail`, pointing at the tail node. Then inserting at the tail is one step: `tail.next = node`, then `tail = node`. Every other function must then keep `tail` up to date too. But deleting the tail node is still a walk: the new tail is the node before it, and only a walk from the head node can find that, because no pointer leads backwards. The next lesson adds pointers that do.',
    'Garbage collection runs when JavaScript decides, not at the moment a node is removed. And a node is only freed when nothing at all can reach it: if any variable still points at it, it stays. Some languages, such as C, have no garbage collection, and the programmer must free every removed node by hand.',
    {
      type: 'table',
      caption: 'The cost of each job for a list of n nodes',
      head: ['Job', 'Singly linked list', 'Array'],
      rows: [
        ['Insert at the head', 'O(1): a new node, two pointer changes', 'O(n): every element shifts'],
        ['Delete the head', 'O(1): one pointer change', 'O(n): every element shifts'],
        ['Insert at the tail', 'O(n) walk, or O(1) with a tail variable', 'O(1) amortized, with push'],
        ['Delete the tail', 'O(n): walk to the node before it', 'O(1), with pop'],
        ['Insert or delete at position i', 'O(i) walk, then O(1) changes', 'O(n − i) shifts'],
      ],
    },
  ],

  figures: [
    {
      figure: 'insert-node',
      caption:
        'Inserting 5 at position 2 of 4, 9, 2. First the new node is pointed at 2 (change 1), then before, the node holding 9, is pointed at the new node (change 2). No node moves.',
    },
  ],

  walkthrough: {
    intro: 'A function that inserts a value at any position, used twice: in the middle, then at the head. Watch which one needs a walk first.',
    code: {
      javascript: `function insertAt(head, index, value) {
  const node = { value: value, next: null }
  if (index === 0) {
    node.next = head
    return node
  }
  let before = head
  for (let i = 1; i < index; i++) {
    before = before.next
  }
  node.next = before.next
  before.next = node
  return head
}

function printList(head) {
  let text = ''
  for (let node = head; node !== null; node = node.next) {
    text = text + node.value + ' -> '
  }
  console.log(text + 'null')
}

let head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }
head = insertAt(head, 2, 5)
printList(head)
head = insertAt(head, 0, 1)
printList(head)
`,
    },
    steps: [
      { lines: [24], text: 'The list 4, 9, 2. head points at the node holding 4.' },
      { lines: [25], text: 'Insert 5 at position 2, and store the head node that comes back.' },
      { lines: [1, 2], text: 'Make the new node. Its pointer is null for now, and nothing points at it yet.' },
      { lines: [3], text: 'The position is 2, not 0, so the head will not change.' },
      { lines: [7, 10], text: 'before starts at the head node, position 0, and the loop moves it once, to the node holding 9 at position 1: the node just before position 2.' },
      { lines: [11], text: 'Change 1: the new node points at before.next, the node holding 2.' },
      { lines: [12, 13], text: 'Change 2: before points at the new node. Give back head, which is the same node as it was.' },
      { lines: [26], text: 'Print the list, starting from head.' },
      { lines: [16, 22], text: 'printList walks from head to null, adding each value to text, and prints 4 -> 9 -> 5 -> 2 -> null.' },
      { lines: [27], text: 'Insert 1 at position 0. insertAt makes a new node again.' },
      { lines: [3, 5], text: 'The position is 0: the new node points at the old head node and is given back. No walk at all.' },
      { lines: [27, 28], text: 'head now points at the new node, and printList prints the longer list.' },
    ],
    output: ['4 -> 9 -> 5 -> 2 -> null', '1 -> 4 -> 9 -> 5 -> 2 -> null'],
  },

  complexity: {
    time: {
      summary: 'Changing pointers is a fixed amount of work; the walk to the right place is what grows.',
      best: 'The position is 0: the new node becomes the head node with no walk at all.',
      average: 'A position in the middle: about n ÷ 2 nodes are visited before two pointer changes.',
      worst: 'The position is at the end: every node is visited before the change.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Making a node and two pointer changes take the same few steps for any list.',
        'Reaching the node before position i takes i visits from the head node.',
        'Nothing ever shifts. An array inserting at position i moves the n − i elements after it instead.',
      ],
    },
    space: {
      summary: 'One new node and a few variables, however long the list is.',
      growth: 'constant',
      why: [
        'The new node holds the value being stored, and before and i are single variables.',
        'No copy of the list is made: the nodes are changed where they are.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Inserting or deleting at the head takes the same few steps for any length.',
      'Nothing ever shifts: once you are at the right place, an insert or a delete is one or two pointer changes.',
      'Garbage collection frees removed nodes by itself, so deleting is only a matter of changing a pointer.',
    ],
    cons: [
      'Reaching a position, or the tail node, is a walk from the head node.',
      'Deleting the tail node needs the node before it, which a singly linked list can only find by walking.',
      'Pointer changes made in the wrong order lose the rest of the list, and the mistake is easy to make.',
    ],
  },

  mistakes: [
    {
      title: 'Changing the pointers in the wrong order',
      text: 'Pointing `before` at the new node first destroys the only pointer to the rest of the list. The next line then copies `before.next`, which is now the new node itself, so the new node points at itself and every node after it is lost.',
      wrong: {
        javascript: `const head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }
const before = head.next
const node = { value: 5, next: null }
before.next = node
node.next = before.next
`,
      },
      right: {
        javascript: `const head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }
const before = head.next
const node = { value: 5, next: null }
node.next = before.next
before.next = node
console.log(before.next.next.value)
`,
      },
    },
    {
      title: 'Not storing the new head',
      text: 'A function that inserts at the head gives back the new head node, but the variable outside does not change by itself. Calling `insertAtHead(head, 1)` on its own makes a node that nothing keeps, and garbage collection throws it away.',
      wrong: {
        javascript: `function insertAtHead(head, value) {
  return { value: value, next: head }
}

let head = { value: 4, next: null }
insertAtHead(head, 1)
console.log(head.value)
`,
      },
      right: {
        javascript: `function insertAtHead(head, value) {
  return { value: value, next: head }
}

let head = { value: 4, next: null }
head = insertAtHead(head, 1)
console.log(head.value)
`,
      },
    },
    {
      title: 'Forgetting the empty list',
      text: 'Code such as `head = head.next` or `before.next = before.next.next` reads a property of a node. When the list is empty, head is null, and the program stops with a TypeError. Check `head === null` first, and decide what an empty list should give.',
    },
  ],

  applications: [
    {
      title: 'Deleting by letting go',
      text: 'JavaScript, Java, Python and C# all have garbage collection. Programs written in them delete a node, or any other object, simply by making sure nothing points at it any more.',
    },
    {
      title: 'Lists that change at the front',
      text: 'A list where the newest item always goes first, such as recent messages, can add each one as the new head node in the same few steps, however long the list has grown.',
    },
  ],

  interview: [
    {
      id: 'singly-linked-list-operations-costs',
      level: 'beginner',
      type: 'concept',
      question: 'Why is inserting at the head of a singly linked list O(1) while inserting at the tail is O(n)? How could the tail be made O(1)?',
      expects:
        'At the head there is no walk: make a node pointing at the head node and move head, two pointer changes. At the tail you must first find the tail node, and only a walk from the head node reaches it. Keeping a tail variable makes inserting at the tail O(1), but deleting the tail stays O(n), because the node before it can only be found by walking.',
      approach: 'Separate the two parts of every change: reaching the place, and changing the pointers.',
      steps: [
        'Changing pointers is always a fixed amount of work.',
        'The head is known through head; the tail is not, so it must be walked to.',
        'A tail variable removes that walk, but deleting the tail still needs the node before it.',
      ],
      why: 'A change costs as much as reaching its place, and a singly linked list can only be walked from its head node, forwards.',
      alternatives: [],
      hints: ['What is the cost of the pointer changes themselves?', 'How do you find the last node?'],
      followUps: ['How could deleting the tail be made O(1)?', 'What must change in every function once you keep a tail variable?'],
    },
    {
      id: 'singly-linked-list-operations-order',
      level: 'intermediate',
      type: 'debugging',
      question: 'This should insert 5 after the node holding 9, so that the list is 4 9 5 2. It prints true. What went wrong, and how do you fix it?',
      snippet: {
        javascript: `const head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }
const before = head.next
const node = { value: 5, next: null }
before.next = node
node.next = before.next
console.log(node.next === node)
`,
      },
      expects:
        'After the first change, before.next is already the new node, so the second line points the new node at itself, and it prints true. The node holding 2 is lost, and a walk would go round the new node for ever. Swap the two lines: point the new node at the rest of the list first.',
      approach: 'Write down what before.next holds after each line, in order.',
      steps: [
        'Line 4 makes before.next the new node, so nothing points at 2 any more.',
        'Line 5 copies before.next, which is now the new node itself.',
        'Fix: node.next = before.next first, then before.next = node.',
      ],
      code: {
        javascript: `const head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }
const before = head.next
const node = { value: 5, next: null }
node.next = before.next
before.next = node

const values = []
for (let walker = head; walker !== null; walker = walker.next) {
  values.push(walker.value)
}
console.log(values.join(' '))
`,
      },
      why: 'A pointer must be copied before it is overwritten. Once before.next changes, the old value is gone unless something else still holds it.',
      complexity: { time: 'O(1): two pointer changes, once the node before is known.', space: 'O(1): one new node.' },
      alternatives: ['Keep the rest of the list in a variable first, `const after = before.next`, then set `before.next = node` and `node.next = after`: with the old pointer saved, the order of the two changes no longer matters.'],
      hints: ['What does before.next hold after line 4?', 'Which node points at 2 after line 4?'],
      followUps: ['How many pointers change when you insert at the head?', 'What if before is the tail node?'],
    },
    {
      id: 'singly-linked-list-operations-sorted',
      level: 'intermediate',
      type: 'coding',
      question: 'The values of a linked list are in ascending order. Write a function that inserts a new value so that the list stays in order. Write it as `insertSorted(head, value)`, returning the head node: the other functions in the starter only turn the test arrays into lists and back.',
      expects:
        'Handle the empty list and a value smaller than the head apart, since the head changes. Otherwise walk while the next node’s value is smaller, then make the two pointer changes. Return the head. O(n) time, O(1) extra memory.',
      approach: 'Find the last node whose value is smaller than the new one, then insert after it.',
      steps: [
        'If the list is empty or the new value is not bigger than the head’s value, the new node becomes the head node.',
        'Otherwise start before at the head node.',
        'Move before on while before.next exists and holds a smaller value.',
        'Point the new node at before.next, then before at the new node, and return head.',
      ],
      code: {
        javascript: `function insertSorted(head, value) {
  const node = { value: value, next: null }
  if (head === null || value <= head.value) {
    node.next = head
    return node
  }
  let before = head
  while (before.next !== null && before.next.value < value) {
    before = before.next
  }
  node.next = before.next
  before.next = node
  return head
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function insertInto(values, value) {
  return toArray(insertSorted(makeList(values), value))
}

console.log(insertInto([1, 3, 9], 5))
`,
      },
      why: 'Every node before the stopping point is smaller than the new value and every node after it is not, so the order is kept.',
      complexity: { time: 'O(n): the walk may reach the tail node.', space: 'O(1): one new node and one variable.' },
      alternatives: ['Put a placeholder node in front of the head node first. Inserting at the front is then the same as inserting anywhere else, and the answer is the placeholder’s next.', 'A recursive version: if the list is empty or the value goes first, put the new node in front; otherwise set head.next to the result of inserting into the rest. O(n) frames on the call stack.'],
      hints: ['When does the head change?', 'Stop on the node after which the new one goes, not on the node it goes before.'],
      run: {
        kind: 'function',
        functionName: 'insertInto',
        starter: {
          javascript: `function insertSorted(head, value) {
  // Insert a new node holding value so the list stays in ascending order, and return the head node.
  return head
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function insertInto(values, value) {
  return toArray(insertSorted(makeList(values), value))
}
`,
        },
        tests: [
          { args: [[1, 3, 9], 5], returns: [1, 3, 5, 9] },
          { args: [[], 4], returns: [4] },
          { args: [[2, 4], 1], returns: [1, 2, 4] },
          { args: [[2, 4], 7], returns: [2, 4, 7] },
          { args: [[3, 3], 3], returns: [3, 3, 3] },
          { args: [[-5, 0, 5], -1], returns: [-5, -1, 0, 5] },
        ],
      },
      followUps: ['What is the cost of inserting n values one by one this way?', 'How would you remove a value and keep the order?'],
    },
  ],

  exercises: [
    {
      id: 'singly-linked-list-operations-append',
      title: 'Insert at the tail',
      level: 'beginner',
      kind: 'function',
      functionName: 'appendValue',
      prompt: [
        'Write `insertAtTail(head, value)`, which adds a node holding `value` after the tail node and returns the head node. If the list is empty, the new node is the whole list.',
        'The tests call `appendValue`, which builds a list from an array, calls your function, and turns the result back into an array. Only `insertAtTail` needs writing.',
      ],
      examples: [
        { input: 'appendValue([4, 9, 2], 5)', output: '[4, 9, 2, 5]' },
        { input: 'appendValue([], 5)', output: '[5]', note: 'head is null, so the new node becomes the head node.' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'Values are whole numbers from -100 to 100.'],
      starter: {
        javascript: `function insertAtTail(head, value) {
  // Your code here
  return head
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function appendValue(values, value) {
  return toArray(insertAtTail(makeList(values), value))
}
`,
      },
      tests: [
        { args: [[4, 9, 2], 5], returns: [4, 9, 2, 5] },
        { args: [[], 5], returns: [5] },
        { args: [[7], 7], returns: [7, 7] },
        { args: [[1, 2], -3], returns: [1, 2, -3] },
        { args: [[0, 0, 0], 0], returns: [0, 0, 0, 0] },
      ],
      hints: [
        'Make the new node first, pointing at null.',
        'If head is null, return the new node.',
        'Otherwise walk while the node’s pointer is not null; you stop on the tail node. Point it at the new node.',
      ],
      solutions: [
        {
          title: 'Walk to the tail node',
          code: {
            javascript: `function insertAtTail(head, value) {
  const node = { value: value, next: null }
  if (head === null) {
    return node
  }
  let last = head
  while (last.next !== null) {
    last = last.next
  }
  last.next = node
  return head
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function appendValue(values, value) {
  return toArray(insertAtTail(makeList(values), value))
}
`,
          },
          explanation:
            'The loop stops on the node whose pointer is null, the tail node, and points it at the new node. An empty list has no tail node, so the new node is given back as the head node.',
          complexity: { time: 'O(n): every node is visited.', space: 'O(1).' },
        },
        {
          title: 'Recursion: add it to the rest',
          code: {
            javascript: `function insertAtTail(head, value) {
  if (head === null) {
    return { value: value, next: null }
  }
  head.next = insertAtTail(head.next, value)
  return head
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function appendValue(values, value) {
  return toArray(insertAtTail(makeList(values), value))
}
`,
          },
          explanation:
            'Adding to the end of a list is adding to the end of the list after its head node, and adding to an empty list gives a single node. Each call stores what comes back in its own pointer.',
          complexity: { time: 'O(n).', space: 'O(n) frames on the call stack.' },
        },
      ],
    },
    {
      id: 'singly-linked-list-operations-remove-all',
      title: 'Remove every match',
      level: 'intermediate',
      kind: 'function',
      functionName: 'withoutValue',
      prompt: [
        'Write `removeAll(head, target)`, which removes every node holding `target` and returns the head node of what is left. The head node itself may be removed, more than once.',
        'The tests call `withoutValue`, which builds the list from an array, calls your function, and turns the result back into an array. Only `removeAll` needs writing.',
      ],
      examples: [
        { input: 'withoutValue([1, 2, 1, 3], 1)', output: '[2, 3]' },
        { input: 'withoutValue([1, 1, 1], 1)', output: '[]', note: 'Every node goes, so head becomes null.' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'Values and target are whole numbers from -100 to 100.'],
      starter: {
        javascript: `function removeAll(head, target) {
  // Your code here
  return head
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function withoutValue(values, target) {
  return toArray(removeAll(makeList(values), target))
}
`,
      },
      tests: [
        { args: [[1, 2, 1, 3], 1], returns: [2, 3] },
        { args: [[1, 1, 1], 1], returns: [] },
        { args: [[4, 9, 2], 7], returns: [4, 9, 2] },
        { args: [[], 5], returns: [] },
        { args: [[4, 9, 2], 2], returns: [4, 9] },
        { args: [[5, 6, 5, 5], 5], returns: [6] },
      ],
      hints: [
        'First move head past any matching nodes at the front: while head is not null and holds target, head = head.next.',
        'Then walk with before. If before.next holds target, point before past it and stay where you are, because the new before.next may match too; otherwise move on.',
      ],
      solutions: [
        {
          title: 'Deal with the front, then walk with before',
          code: {
            javascript: `function removeAll(head, target) {
  while (head !== null && head.value === target) {
    head = head.next
  }
  if (head === null) {
    return null
  }
  let before = head
  while (before.next !== null) {
    if (before.next.value === target) {
      before.next = before.next.next
    } else {
      before = before.next
    }
  }
  return head
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function withoutValue(values, target) {
  return toArray(removeAll(makeList(values), target))
}
`,
          },
          explanation:
            'Matching nodes at the front change the head, so they are skipped first. After that, every node has a node before it, and removing it is one pointer change. before only moves on when the node after it stays, so two matches in a row are both removed.',
          complexity: { time: 'O(n): one walk.', space: 'O(1).' },
        },
        {
          title: 'A placeholder node in front',
          code: {
            javascript: `function removeAll(head, target) {
  const front = { value: 0, next: head }
  let before = front
  while (before.next !== null) {
    if (before.next.value === target) {
      before.next = before.next.next
    } else {
      before = before.next
    }
  }
  return front.next
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function withoutValue(values, target) {
  return toArray(removeAll(makeList(values), target))
}
`,
          },
          explanation:
            'An extra node in front of the head node means every real node has a node before it, so one loop handles every case. The real head is whatever the placeholder points at in the end, and the placeholder itself is freed by garbage collection.',
          complexity: { time: 'O(n).', space: 'O(1): one extra node.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'linked-list-ops',
    input: { values: [4, 9, 2], operation: 'insert-at', index: 2, value: 5 },
    intro: 'Inserting 5 at position 2 of 4, 9, 2. Watch the walk to the node before the position, then the two pointer changes, in their order, with no node moving.',
  },

  experiment: {
    visualizer: 'linked-list-lab',
    input: { start: [4, 9, 2, 7], operation: 'insert-head' },
    intro: 'Your own linked list. Run an operation, and the lab counts the steps it takes beside the steps an array takes for the same job.',
    tasks: [
      'Insert 5 at the head. Before you run it, predict which takes more steps, the linked list or the array. Then check the table.',
      'Keep inserting at the head until the list holds 8 values. Predict whether the linked list’s count grows with the list, then check. Does the array’s?',
      'Delete the tail, then delete the head. Predict which one visits more nodes, then run both.',
      'Insert a value at position 9 of your list. Predict what happens before you run it.',
    ],
  },

  quiz: [
    {
      id: 'singly-linked-list-operations-quiz-front',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let head = { value: 2, next: null }
head = { value: 7, next: head }
head = { value: 1, next: head }

const values = []
for (let node = head; node !== null; node = node.next) {
  values.push(node.value)
}
console.log(values.join(' '))
`,
      },
      answer: ['1 7 2'],
      why: 'Each new node goes in front of the head node, so the last one inserted, 1, is first. 7 points at 2, and 1 points at 7.',
    },
    {
      id: 'singly-linked-list-operations-quiz-order',
      type: 'choice',
      question: 'node is a new node and before is the node it should follow. Which changes insert it correctly?',
      options: [
        { text: '`node.next = before.next`, then `before.next = node`', correct: true, why: 'The new node is pointed at the rest of the list before anything is overwritten, so nothing is lost.' },
        { text: '`before.next = node`, then `node.next = before.next`', why: 'After the first change before.next is the new node, so the second makes it point at itself, and the rest of the list is lost.' },
        { text: '`before.next = node` on its own', why: 'The new node’s pointer stays null, so the nodes that came after before are cut off.' },
        { text: '`node.next = before`, then `before.next = node`', why: 'The two nodes would point at each other, so a walk would go back and forth between them for ever.' },
      ],
    },
    {
      id: 'singly-linked-list-operations-quiz-position',
      type: 'bug',
      question: 'This should delete the node at position 1 and print 4 2 7. Which line is wrong?',
      code: {
        javascript: `function deleteAt(head, index) {
  let before = head
  for (let i = 0; i < index; i++) {
    before = before.next
  }
  before.next = before.next.next
  return head
}

let head = { value: 4, next: { value: 9, next: { value: 2, next: { value: 7, next: null } } } }
head = deleteAt(head, 1)
const values = []
for (let node = head; node !== null; node = node.next) {
  values.push(node.value)
}
console.log(values.join(' '))
`,
      },
      line: 3,
      fixed: {
        javascript: `function deleteAt(head, index) {
  let before = head
  for (let i = 1; i < index; i++) {
    before = before.next
  }
  before.next = before.next.next
  return head
}

let head = { value: 4, next: { value: 9, next: { value: 2, next: { value: 7, next: null } } } }
head = deleteAt(head, 1)
const values = []
for (let node = head; node !== null; node = node.next) {
  values.push(node.value)
}
console.log(values.join(' '))
`,
      },
      fixedPrints: ['4 2 7'],
      why: 'before must stop at position index − 1. Counting from 0 moves it one node too far, onto 9, so the node after 9 is removed instead, and it prints 4 9 7.',
    },
    {
      id: 'singly-linked-list-operations-quiz-head',
      type: 'blank',
      question: 'Fill in the gap so that the head node is deleted and the program prints 8.',
      code: {
        javascript: `let head = { value: 3, next: { value: 8, next: null } }
head = ___
console.log(head.value)
`,
      },
      answers: ['head.next'],
      prints: ['8'],
      why: 'Deleting the head node is one pointer change: head moves on to the second node. Nothing points at the node holding 3 any more, so garbage collection frees it.',
    },
    {
      id: 'singly-linked-list-operations-quiz-cheap',
      type: 'choice',
      question: 'Which job takes the same number of steps however long a singly linked list is?',
      options: [
        { text: 'Deleting the head node', correct: true, why: 'head moves to the second node: one pointer change, with no walk.' },
        { text: 'Deleting the tail node', why: 'The node before the tail node must become the new tail, and only a walk from the head node finds it.' },
        { text: 'Finding a value', why: 'The value may be in the last node, or missing, so every node may be visited.' },
        { text: 'Inserting at the tail with no tail variable', why: 'Without a variable pointing at it, the tail node is found by walking the whole list.' },
      ],
    },
    {
      id: 'singly-linked-list-operations-quiz-steps',
      type: 'order',
      question: 'Put the steps for inserting a new node at position 2 in order.',
      steps: [
        'Start before at the head node.',
        'Follow the pointer once, to the node at position 1.',
        'Point the new node at the node after before.',
        'Point before at the new node.',
        'Give back head, which has not changed.',
      ],
      why: 'The walk must reach the node before the position first. Then the new node takes over before’s pointer, before is pointed at it, and the head is given back.',
    },
  ],

  takeaways: [
    'A singly linked list has one pointer in each node, leading forwards; its last node, the tail node, points at null.',
    'Inserting or deleting at the head takes a fixed number of steps: no walk, and nothing shifts.',
    'Anywhere else, the work is the walk to the node before the place; the change itself is a pointer or two.',
    'Point the new node at the rest of the list before pointing the list at the new node, or the rest is lost.',
    'A node that nothing points at is freed by garbage collection. Functions give back the head node, and the caller must store it.',
  ],

  related: [
    { lesson: 'linked-lists-intro', why: 'Nodes, pointers and walking from the head node to null.' },
    { lesson: 'doubly-linked-lists', why: 'Pointers backwards too, so that the tail node can be deleted in one step.' },
    { lesson: 'array-insert-and-delete', why: 'The same jobs on an array, where elements shift.' },
    { lesson: 'dynamic-arrays', why: 'Why push at the end of an array is usually one step.' },
  ],
}
