// Lesson 4 of "Linked lists". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'reversing-a-linked-list',
  module: 'linked-lists',
  title: 'Reversing a linked list',
  summary:
    'Reversing a linked list turns every pointer round in one walk, with three pointers, prev, current and next, saving the rest of the list before each turn; no node moves and none is made.',

  terms: [
    {
      term: 'in-place reversal',
      meaning: 'Turning a list round by changing the pointers of the nodes it already has, without making new nodes or a second list.',
    },
  ],

  intro: [
    'Turning a list round means the last value comes first and the first comes last: 4, 9, 2, 7 becomes 7, 2, 9, 4. With an array you would swap the two ends and work inwards. A singly linked list has no quick way to reach its last node and no way to step backwards, so swapping is out.',
    'Instead, you leave every node where it is and turn its pointer round. This lesson shows how to do that in one walk with three variables, and why one of them is easy to forget.',
  ],

  why: [
    'Lists often arrive in the wrong order. A list built by inserting at the head comes out newest first, when a report may need it oldest first. Checking whether a list reads the same both ways means comparing it with itself turned round.',
    'Turning a linked list round is also the clearest exercise in changing pointers safely. Every node’s pointer is overwritten, and if you overwrite one before saving what it held, the rest of the list is gone for good.',
  ],

  analogy: [
    'Picture the treasure hunt again, but now you want it to run backwards, from the last clue to the first. You walk the hunt from the start with a pencil. At each clue, before changing anything, you read where the next clue is and remember it. Then you rub out the directions and write where you have just come from instead. Then you walk on to the clue you remembered.',
    'The first clue gets “the end” written on it. When you reach the last clue and turn it round, it points back to the one before, and it becomes the new first clue. Not one clue has moved from its hiding place: only the directions have changed.',
  ],

  beginner: [
    'Turning a list round where it is, by turning its pointers, is called an **in-place reversal**. No new nodes are made, and no second list. You need three variables as you walk:',
    {
      type: 'list',
      items: [
        '`prev`: the start of the part already turned round. At first nothing is turned, so it is null.',
        '`current`: the node being turned now. It starts at the head node.',
        '`next`: the rest of the list, saved before `current`’s pointer is overwritten.',
      ],
    },
    'Each round of the loop does four things, in this order:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Save the rest: `next = current.next`.',
        'Turn the pointer: `current.next = prev`.',
        'Move prev up: `prev = current`.',
        'Move on: `current = next`.',
      ],
    },
    'When `current` is null, every node has been turned, and `prev` holds the old tail node: the new head node.',
    {
      type: 'code',
      code: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

let head = { value: 4, next: { value: 9, next: { value: 2, next: { value: 7, next: null } } } }
head = reverse(head)
let text = ''
for (let node = head; node !== null; node = node.next) {
  text = text + node.value + ' -> '
}
console.log(text + 'null')
`,
      },
      caption: 'Prints 7 -> 2 -> 9 -> 4 -> null.',
    },
    {
      type: 'table',
      caption: 'The four rounds on 4, 9, 2, 7',
      head: ['Round', 'current', 'next, saved', 'The turned part afterwards'],
      rows: [
        ['1', '4', '9', '4 -> null'],
        ['2', '9', '2', '9 -> 4 -> null'],
        ['3', '2', '7', '2 -> 9 -> 4 -> null'],
        ['4', '7', 'null', '7 -> 2 -> 9 -> 4 -> null'],
      ],
    },
    'Look down the last column. After every round, the turned part is a proper linked list of its own, ending in null, and it has grown by one node at the front. The part still to do has shrunk by one. No node is ever out of reach: prev holds the turned part and current holds the rest.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the treasure hunt',
      text: 'Saving next is reading where the next clue is before rubbing anything out. Turning the pointer is writing where you came from. prev is the clue you have just left, and current is the one in your hand.',
    },
  ],

  technical: [
    'At the start of every round there are two lists side by side: the turned part, starting at prev and ending in null, and the part still to do, starting at current and ending in null. Each round takes one node off the front of the second and puts it on the front of the first. That is the same move as inserting at the head, which is why each round is a fixed amount of work.',
    'The edge cases need no extra code. An empty list never enters the loop and gives back null. A list of one node runs one round: its pointer is set to null, which it already was, and it is given back as the head node.',
    'The function gives back the new head node, and the caller must store it: `head = reverse(head)`. If it does not, head still points at the old head node, which is now the tail node with a null pointer, so the list seems to hold one value.',
    'There is also a recursive version. Reverse everything after the head node first. The old second node is then the tail of that turned part, so point it back at the head node, and set the head node’s own pointer to null:',
    {
      type: 'code',
      code: {
        javascript: `function reverse(head) {
  if (head === null || head.next === null) {
    return head
  }
  const newHead = reverse(head.next)
  head.next.next = head
  head.next = null
  return newHead
}

const head = reverse({ value: 1, next: { value: 2, next: { value: 3, next: null } } })
console.log(head.value + ' ' + head.next.value + ' ' + head.next.next.value)
`,
      },
      caption: 'Prints 3 2 1.',
    },
    'It is short, but it makes one call for every node, so the call stack holds n frames at its deepest. That is O(n) memory against the loop’s O(1), and a stack overflow on a list some thousands of nodes long. On long lists, use the loop.',
    'A doubly linked list is turned round differently: swap each node’s `next` and `prev`, then swap head and tail. Every node is still visited once.',
  ],

  figures: [
    {
      figure: 'reverse-pointers',
      caption:
        'Reversing 4, 9, 2, 7 after two rounds. 9 now points back at 4, and 4 at null: the turned part, starting at prev. 2 and 7 still point forwards, starting at current. The nodes have not moved.',
    },
  ],

  walkthrough: {
    intro: 'A list built by inserting at the head, printed, then turned round in place and printed again.',
    code: {
      javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

function printList(head) {
  let text = ''
  for (let node = head; node !== null; node = node.next) {
    text = text + node.value + ' -> '
  }
  console.log(text + 'null')
}

let head = null
for (const value of [7, 2, 9, 4]) {
  head = { value: value, next: head }
}
printList(head)
head = reverse(head)
printList(head)
`,
    },
    steps: [
      { lines: [21, 24], text: 'Build the list by inserting 7, 2, 9 and 4 at the head, one after another. The last one inserted comes first: 4, 9, 2, 7.' },
      { lines: [25], text: 'Print it in its starting order.' },
      { lines: [13, 18], text: 'printList walks from the head node to null and prints 4 -> 9 -> 2 -> 7 -> null.' },
      { lines: [26], text: 'Reverse it, and store the head node that comes back.' },
      { lines: [1, 3], text: 'prev starts at null, the empty turned part, and current at the head node, 4.' },
      { lines: [4, 5], text: 'current is not null. Save the rest of the list: next is 9.' },
      { lines: [6], text: 'Turn 4’s pointer round: it now points at prev, which is null. 4 will be the tail node.' },
      { lines: [7, 8], text: 'prev moves up to 4, and current moves on to 9, through the saved next.' },
      { lines: [4, 8], text: 'Three more rounds turn 9, 2 and 7 the same way. After the last one, current is null and the loop stops.' },
      { lines: [10], text: 'Give back prev: the node holding 7, the new head node.' },
      { lines: [26, 27], text: 'head now points at 7, and printList prints the list turned round.' },
    ],
    output: ['4 -> 9 -> 2 -> 7 -> null', '7 -> 2 -> 9 -> 4 -> null'],
  },

  complexity: {
    time: {
      summary: 'One walk: each node’s pointer is turned once.',
      best: 'There is no lucky list: every one of the n pointers must be turned, whatever the values are.',
      average: 'n rounds of four fixed steps each.',
      worst: 'n rounds: the work grows in step with the length of the list.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop runs once for each node, and each round does four fixed steps.',
        'No node is visited twice, and none can be skipped: every pointer points the wrong way until it is turned.',
        'The values play no part, so every list of n nodes takes the same work.',
      ],
    },
    space: {
      summary: 'Three variables, prev, current and next, however long the list is.',
      growth: 'constant',
      why: [
        'No new nodes are made and there is no second list: the nodes are reused where they are.',
        'The recursive version needs n frames on the call stack instead, which is O(n) memory.',
      ],
    },
  },

  prosCons: {
    pros: [
      'One walk and three variables, whatever the length of the list.',
      'No new nodes and no copy: the list is turned round where it is.',
      'Empty lists and one-node lists need no special code.',
    ],
    cons: [
      'Forgetting to save next before turning a pointer loses the rest of the list.',
      'The old order is gone: anything still holding the old head node now sees a list of one node.',
      'The recursive version is shorter but needs a frame for every node, and overflows on long lists.',
    ],
  },

  mistakes: [
    {
      title: 'Turning the pointer before saving next',
      text: 'If you write `current.next = prev` and then move on with `current = current.next`, you move back to prev instead of forwards. The only pointer to the rest of the list was the one you just overwrote, so the loop stops after one node and every other node is lost.',
      wrong: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    current.next = prev
    prev = current
    current = current.next
  }
  return prev
}
`,
      },
      right: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

const head = reverse({ value: 1, next: { value: 2, next: null } })
console.log(head.value + ' ' + head.next.value)
`,
      },
    },
    {
      title: 'Giving back current',
      text: 'When the loop ends, current is null: that is why it ended. The new head node is in prev. Returning current gives back null, which looks like an empty list.',
    },
    {
      title: 'Not storing the new head',
      text: 'Calling `reverse(head)` without `head =` leaves head pointing at the old head node. That node is now the tail node, with a null pointer, so printing from head shows a single value.',
      wrong: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

let head = { value: 1, next: { value: 2, next: null } }
reverse(head)
console.log(head.value + ' ' + head.next)
`,
      },
      right: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

let head = { value: 1, next: { value: 2, next: null } }
head = reverse(head)
console.log(head.value + ' ' + head.next.value)
`,
      },
    },
  ],

  applications: [
    {
      title: 'Reading the same both ways',
      text: 'To check whether a linked list is a palindrome with no extra memory, a program can turn its second half round in place and compare it with the first half, node by node.',
    },
    {
      title: 'Adding very long numbers',
      text: 'A number too long for JavaScript’s numbers can be kept as a linked list of digits. Adding two of them starts from the last digits, so one way is to turn both lists round first, then add digit by digit, carrying as you go.',
    },
  ],

  interview: [
    {
      id: 'reversing-a-linked-list-iterative',
      level: 'beginner',
      type: 'coding',
      question: 'Reverse a singly linked list in place and return its new head node. Write it as `reverse(head)`: the other functions in the starter only turn the test arrays into lists and back.',
      expects:
        'The loop with prev, current and next: save next, turn current’s pointer to prev, move prev and current on, and return prev. Mention the empty list and a single node, O(n) time and O(1) extra memory.',
      approach: 'Keep a turned part and a part still to do, and move one node from the second to the first in each round.',
      steps: [
        'prev = null, current = head.',
        'While current is not null: save next = current.next, set current.next = prev, then prev = current and current = next.',
        'Return prev, which holds the old tail node.',
      ],
      code: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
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

function reverseValues(values) {
  return toArray(reverse(makeList(values)))
}

console.log(reverseValues([1, 2, 3]))
`,
      },
      why: 'Each round keeps both parts as proper lists ending in null, and moves exactly one node across, so after n rounds every node is in the turned part, in the opposite order.',
      complexity: { time: 'O(n): one round for each node.', space: 'O(1): three variables.' },
      alternatives: [
        'Recursion: reverse the rest, then point the old second node back at the head node. O(n) frames on the call stack.',
        'Copy the values into an array and write them back in the opposite order. O(n) extra memory, and the nodes keep their places but swap their values.',
      ],
      hints: ['What must you remember before you overwrite current.next?', 'Where is the new head node when the loop ends?'],
      run: {
        kind: 'function',
        functionName: 'reverseValues',
        starter: {
          javascript: `function reverse(head) {
  // Turn every next pointer round, and return the new head node.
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

function reverseValues(values) {
  return toArray(reverse(makeList(values)))
}
`,
        },
        tests: [
          { args: [[1, 2, 3]], returns: [3, 2, 1] },
          { args: [[]], returns: [] },
          { args: [[8]], returns: [8] },
          { args: [[1, 2]], returns: [2, 1] },
          { args: [[5, 5, 3]], returns: [3, 5, 5] },
        ],
      },
      followUps: ['Reverse only the first k nodes.', 'How would you turn a doubly linked list round?'],
    },
    {
      id: 'reversing-a-linked-list-recursive',
      level: 'intermediate',
      type: 'scenario',
      question: 'Describe the recursive way to reverse a linked list, and say what it costs compared with the loop.',
      expects:
        'Base case: an empty list or one node is already reversed. Otherwise reverse the list after the head node; the old second node is now that part’s tail, so set head.next.next = head and head.next = null, and return the new head from the call. O(n) time, but O(n) frames on the call stack, so it can overflow where the loop cannot.',
      approach: 'Trust the recursive call to turn the rest round, then work out what is left to fix at the front.',
      steps: [
        'If head is null or head.next is null, return head.',
        'newHead = reverse(head.next): the rest is now turned round, ending at the old second node.',
        'head.next.next = head points that node back at the head node.',
        'head.next = null makes the old head node the tail node. Return newHead.',
      ],
      why: 'After the call, head.next still points at the old second node, which is now the last node of the turned part, so one change attaches the head node behind it.',
      complexity: { time: 'O(n): one call for each node, the same as the loop.', space: 'O(n): one frame on the call stack for each node, where the loop needs O(1).' },
      alternatives: ['The loop with prev, current and next: the same O(n) time, O(1) memory, and no risk of a stack overflow on a long list.'],
      hints: ['What does head.next point at after the recursive call returns?', 'Which node becomes the tail node?'],
      followUps: ['How deep is the call stack for a list of n nodes?', 'Why can the loop not overflow?'],
    },
    {
      id: 'reversing-a-linked-list-debug',
      level: 'beginner',
      type: 'debugging',
      question: 'This should print the reversed list’s head node, but prints null. Find the bug.',
      snippet: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return current
}

console.log(reverse({ value: 1, next: { value: 2, next: null } }))
`,
      },
      expects: 'The loop only stops when current is null, so returning current always gives null. The new head node is in prev. Return prev.',
      approach: 'Ask what each variable must hold for the loop to have stopped.',
      steps: ['The loop ends exactly when current is null.', 'prev holds the last node turned, the old tail node.', 'Change the last line to return prev.'],
      code: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

const head = reverse({ value: 1, next: { value: 2, next: null } })
console.log(head.value + ' ' + head.next.value)
`,
      },
      why: 'The condition of a loop tells you what is true after it: here, that current is null. The answer must be in another variable.',
      complexity: { time: 'O(n): one round for each node.', space: 'O(1): three variables.' },
      alternatives: ['Stop the loop on the last node, while `current.next !== null`, turn that node after the loop and return current. It works, but an empty list then needs its own check, so returning prev is simpler.'],
      hints: ['When does the loop stop?', 'Which variable holds the last node that was turned?'],
      followUps: ['What does the fixed function give back for an empty list?'],
    },
  ],

  exercises: [
    {
      id: 'reversing-a-linked-list-reverse',
      title: 'Turn the list round',
      level: 'beginner',
      kind: 'function',
      functionName: 'reverseValues',
      prompt: [
        'Write `reverse(head)`, which turns a singly linked list round in place and returns its new head node. Change pointers only: do not make new nodes.',
        'The tests call `reverseValues`, which builds a list from an array, calls your function, and turns the result back into an array. Only `reverse` needs writing.',
      ],
      examples: [
        { input: 'reverseValues([1, 2, 3])', output: '[3, 2, 1]' },
        { input: 'reverseValues([])', output: '[]', note: 'An empty list turned round is still empty.' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'Values are whole numbers from -100 to 100.', 'Make no new nodes.'],
      starter: {
        javascript: `function reverse(head) {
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

function reverseValues(values) {
  return toArray(reverse(makeList(values)))
}
`,
      },
      tests: [
        { args: [[1, 2, 3]], returns: [3, 2, 1] },
        { args: [[]], returns: [] },
        { args: [[8]], returns: [8] },
        { args: [[1, 2]], returns: [2, 1] },
        { args: [[5, 5, 3, 5]], returns: [5, 3, 5, 5] },
        { args: [[-1, 0, 1, 2, 3, 4]], returns: [4, 3, 2, 1, 0, -1] },
      ],
      hints: [
        'Use three variables: prev, current and next.',
        'Each round: save current.next, point current at prev, then move prev and current one step on.',
        'Return prev, not current.',
      ],
      solutions: [
        {
          title: 'Three pointers, one walk',
          code: {
            javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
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

function reverseValues(values) {
  return toArray(reverse(makeList(values)))
}
`,
          },
          explanation:
            'Each round moves one node from the part still to do onto the front of the turned part. next is saved first, so the rest of the list is never lost. When current is null, prev is the new head node.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Recursion: turn the rest, then fix the front',
          code: {
            javascript: `function reverse(head) {
  if (head === null || head.next === null) {
    return head
  }
  const newHead = reverse(head.next)
  head.next.next = head
  head.next = null
  return newHead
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

function reverseValues(values) {
  return toArray(reverse(makeList(values)))
}
`,
          },
          explanation:
            'The rest of the list is turned round by a recursive call, which leaves the old second node as its tail. One change points that node back at the head node, and another makes the head node the new tail. It needs a frame for every node.',
          complexity: { time: 'O(n).', space: 'O(n) frames on the call stack.' },
        },
      ],
    },
    {
      id: 'reversing-a-linked-list-palindrome',
      title: 'The same both ways',
      level: 'intermediate',
      kind: 'function',
      functionName: 'readsSameBothWays',
      prompt: [
        'Write `isPalindrome(head)`, which returns true if the values of a linked list read the same from the head node to the tail node as from the tail node back, and false if not.',
        'The tests call `readsSameBothWays`, which builds the list from an array first. Only `isPalindrome` needs writing. Your function may change the list.',
      ],
      examples: [
        { input: 'readsSameBothWays([1, 2, 2, 1])', output: 'true' },
        { input: 'readsSameBothWays([1, 2, 3])', output: 'false' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'Values are whole numbers from 0 to 9.', 'An empty list and a list of one node both count as reading the same both ways.'],
      starter: {
        javascript: `function isPalindrome(head) {
  // Your code here
  return true
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function readsSameBothWays(values) {
  return isPalindrome(makeList(values))
}
`,
      },
      tests: [
        { args: [[1, 2, 2, 1]], returns: true },
        { args: [[1, 2, 3]], returns: false },
        { args: [[]], returns: true },
        { args: [[7]], returns: true },
        { args: [[1, 2, 1]], returns: true },
        { args: [[1, 2]], returns: false },
      ],
      hints: [
        'The simple way: copy the values into an array, then compare the ends working inwards.',
        'Without an array: count the nodes, walk to the start of the second half, and turn that half round in place.',
        'Then walk from the head node and from the new head of the turned half together, comparing values until the turned half runs out.',
      ],
      solutions: [
        {
          title: 'Copy into an array and compare the ends',
          code: {
            javascript: `function isPalindrome(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  for (let i = 0; i < values.length / 2; i++) {
    if (values[i] !== values[values.length - 1 - i]) {
      return false
    }
  }
  return true
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function readsSameBothWays(values) {
  return isPalindrome(makeList(values))
}
`,
          },
          explanation:
            'An array allows random access, so the first value can be compared with the last, the second with the one before last, and so on inwards. It is simple, but it keeps a copy of every value.',
          complexity: { time: 'O(n).', space: 'O(n) for the array.' },
        },
        {
          title: 'Turn the second half round in place',
          code: {
            javascript: `function isPalindrome(head) {
  let length = 0
  for (let node = head; node !== null; node = node.next) {
    length = length + 1
  }
  let middle = head
  for (let i = 0; i < Math.ceil(length / 2); i++) {
    middle = middle.next
  }
  let prev = null
  let current = middle
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  let left = head
  let right = prev
  while (right !== null) {
    if (left.value !== right.value) {
      return false
    }
    left = left.next
    right = right.next
  }
  return true
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function readsSameBothWays(values) {
  return isPalindrome(makeList(values))
}
`,
          },
          explanation:
            'The second half starts after the first ⌈n ÷ 2⌉ nodes, so for an odd length the middle node is left out: it matches itself. Turning that half round in place lets it be read from the tail end, and comparing it with the first half, node by node, needs only a few variables.',
          complexity: { time: 'O(n): three walks.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'reverse-list',
    input: { values: [4, 9, 2, 7] },
    intro: 'Turning 4, 9, 2, 7 round in place. Watch next being saved before each pointer turns, and prev and current moving up one node a round.',
  },

  experiment: {
    visualizer: 'reverse-list',
    intro: 'Choose a list and turn it round again. Follow prev, current and next, and count the pointers turned.',
    tasks: [
      'Empty the list. Predict what reverse gives back and how many rounds the loop runs, then check.',
      'Use a single node. Predict how many pointers are turned, then run it.',
      'Use two nodes. Predict what prev, current and next hold just after the first pointer turns, then step to it.',
      'Use six nodes. Predict how many pointers are turned in all, then check the count.',
    ],
  },

  quiz: [
    {
      id: 'reversing-a-linked-list-quiz-after',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

const head = reverse({ value: 'a', next: { value: 'b', next: { value: 'c', next: null } } })
console.log(head.value)
console.log(head.next.next.value)
console.log(head.next.next.next)
`,
      },
      answer: ['c', 'a', 'null'],
      why: 'The list is now c, b, a. The head node holds c, two steps on is a, the new tail node, and its pointer was turned to null in the first round.',
    },
    {
      id: 'reversing-a-linked-list-quiz-end',
      type: 'choice',
      question: 'When the loop in reverse ends, what do prev and current hold?',
      options: [
        { text: 'prev holds the old tail node, and current is null', correct: true, why: 'The loop stops when current is null, and prev is the last node that was turned: the old tail node, now the head node.' },
        { text: 'prev is null, and current holds the new head node', why: 'That is how they start, the other way round. By the end, prev has moved through every node.' },
        { text: 'prev holds the old head node, and current is null', why: 'The old head node was turned first. prev has moved on from it to every later node.' },
        { text: 'Both hold the old tail node', why: 'current always moves one node past prev, so it ends one step beyond the last node: at null.' },
      ],
    },
    {
      id: 'reversing-a-linked-list-quiz-save',
      type: 'bug',
      question: 'This should print 3 2 1. It prints 1. Which line is wrong?',
      code: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = current.next
  }
  return prev
}

const head = reverse({ value: 1, next: { value: 2, next: { value: 3, next: null } } })
const values = []
for (let node = head; node !== null; node = node.next) {
  values.push(node.value)
}
console.log(values.join(' '))
`,
      },
      line: 8,
      fixed: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = prev
    prev = current
    current = next
  }
  return prev
}

const head = reverse({ value: 1, next: { value: 2, next: { value: 3, next: null } } })
const values = []
for (let node = head; node !== null; node = node.next) {
  values.push(node.value)
}
console.log(values.join(' '))
`,
      },
      fixedPrints: ['3 2 1'],
      why: 'By line 8, current.next has already been turned to point back, at null in the first round, so current goes backwards and the loop ends after one node. The rest of the list was saved in next, which is where current must go.',
    },
    {
      id: 'reversing-a-linked-list-quiz-turn',
      type: 'blank',
      question: 'Fill in the gap that turns the pointer, so that the program prints 3 2 1.',
      code: {
        javascript: `function reverse(head) {
  let prev = null
  let current = head
  while (current !== null) {
    const next = current.next
    current.next = ___
    prev = current
    current = next
  }
  return prev
}

const head = reverse({ value: 1, next: { value: 2, next: { value: 3, next: null } } })
const values = []
for (let node = head; node !== null; node = node.next) {
  values.push(node.value)
}
console.log(values.join(' '))
`,
      },
      answers: ['prev'],
      prints: ['3 2 1'],
      why: 'Each node is pointed back at the node before it, which prev holds. For the first node prev is null, so it becomes the tail node.',
    },
    {
      id: 'reversing-a-linked-list-quiz-round',
      type: 'order',
      question: 'Put the four steps of one round of the loop in order.',
      steps: ['Save the rest: next = current.next.', 'Turn the pointer: current.next = prev.', 'Move prev up: prev = current.', 'Move on: current = next.'],
      why: 'next must be saved before the pointer is overwritten. prev must move up before current moves on, or prev would skip a node, and current can only move on through the saved next.',
    },
    {
      id: 'reversing-a-linked-list-quiz-memory',
      type: 'choice',
      question: 'The recursive version turns round a list of 1,000 nodes. What extra memory does it use at its deepest?',
      options: [
        { text: 'About 1,000 frames on the call stack', correct: true, why: 'It makes one call for each node, and none can finish until the calls after it have, so they are all on the call stack at once.' },
        { text: 'None at all, because it is in place', why: 'It makes no new nodes, but each waiting call keeps a frame, and that is memory too.' },
        { text: 'A second list of 1,000 nodes', why: 'It never makes a node; it only changes pointers.' },
        { text: 'Three variables, like the loop', why: 'Each call has its own frame with its own variables, and 1,000 calls are waiting at the deepest point.' },
      ],
    },
  ],

  takeaways: [
    'An in-place reversal turns every pointer round, leaving the nodes where they are and making no new ones.',
    'Three variables do it: prev, the turned part; current, the node being turned; next, the rest of the list.',
    'Save next before turning current’s pointer, or the rest of the list is lost.',
    'When current is null, prev holds the new head node, and the caller must store it.',
    'The loop needs O(1) memory; the recursive version needs a frame for every node, which is O(n).',
  ],

  related: [
    { lesson: 'singly-linked-list-operations', why: 'Each round is an insert at the head of the turned part.' },
    { lesson: 'string-operations', why: 'Turning a string round, where a new string has to be built.' },
    { lesson: 'the-call-stack', why: 'The frames the recursive version piles up.' },
    { lesson: 'fast-and-slow-pointers', why: 'Finding the middle in one walk, the first step of turning half a list round.' },
  ],
}
