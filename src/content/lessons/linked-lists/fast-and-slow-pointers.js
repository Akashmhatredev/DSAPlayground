// Lesson 5 of "Linked lists". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'fast-and-slow-pointers',
  module: 'linked-lists',
  title: 'Fast and slow pointers: middles and loops',
  summary:
    'Fast and slow pointers walk one list at two speeds: when the fast one reaches the end, the slow one is in the middle, and if the list has a cycle, the fast one catches the slow one from behind.',

  terms: [
    {
      term: 'fast and slow pointers',
      meaning: 'A way of walking one linked list with a slow pointer that moves one node at a time and a fast pointer that moves two, to learn about the list’s shape in a single walk.',
    },
    {
      term: 'cycle',
      meaning: 'A linked list has a cycle when some node’s pointer leads back to an earlier node, so following the pointers goes round for ever and never reaches null.',
    },
  ],

  intro: [
    'Two questions sound simple. Where is the middle of a linked list? And does a linked list end at all? With an array you would halve its length, and every array ends. A linked list does not know its length, and if a pointer has been set wrongly, following the pointers can go round for ever.',
    'This lesson answers both questions with one idea: walk the list with a slow pointer and a fast pointer at the same time, one moving a node at a time and the other moving two. Where the fast one ends up tells you something about where the slow one is.',
  ],

  why: [
    'The middle is needed whenever a list is split in two, as merge sort does on a linked list. Counting the nodes and then walking to half the count works, but it walks the list one and a half times.',
    'The second question matters more. A walk that waits for null never finishes on a list that goes round, and the program hangs. Remembering every node seen and checking each new one against them works, but needs memory for every node. A method that needs only a pair of variables, however long the list, is worth having.',
  ],

  analogy: [
    'Two friends play the treasure hunt together. One reads every clue. The other is in a hurry and skips every other clue, reading only every second one. They start together, and each time the slow friend moves on one clue, the fast friend moves on two.',
    'When the fast friend reaches the clue that says “the end”, the slow friend has covered exactly half the distance: they are standing at the middle clue.',
    'Now suppose a careless organiser made the last clue point back to an earlier one, so the hunt goes round and round. The fast friend never finds “the end”. Instead, like a faster runner on a running track, they come round behind the slow friend and catch up. If the two friends ever stand at the same clue, the hunt goes round.',
  ],

  beginner: [
    '**Fast and slow pointers** means walking one list with two variables at different speeds: `slow` moves one node at a time, `slow.next`, and `fast` moves two, `fast.next.next`. Both start at the head node.',
    'To find the middle, keep going while fast can still take its two steps. When it cannot, slow is in the middle. Here it is on 4, 9, 2, 7, 5:',
    {
      type: 'code',
      code: {
        javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}

const head = { value: 4, next: { value: 9, next: { value: 2, next: { value: 7, next: { value: 5, next: null } } } } }
console.log(middle(head).value)
`,
      },
      caption: 'Prints 2.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'Both start on 4.',
        'Round 1: slow moves to 9, and fast moves two nodes, to 2.',
        'Round 2: slow moves to 2, and fast moves to 5.',
        'fast is on 5, the tail node, so it cannot take two more steps. The loop stops with slow on 2, the middle of five nodes.',
      ],
    },
    'With an even number of nodes there are two middles. On 1, 2, 3, 4, 5, 6 this loop stops with slow on 4, the second of them, because fast runs off the end onto null.',
    'A list has a **cycle** when some node’s pointer leads back to an earlier node. Following the pointers then goes round for ever and never meets null. To find out whether a list has one, run the same pair of pointers, and after each round ask whether they are on the same node. If fast reaches null, the list ends, so there is no cycle. If fast lands on slow, the list must go round: something that only moves forwards can only be caught from behind on a path that comes back on itself.',
    'This is Floyd’s method, usually credited to the computer scientist Robert Floyd. It needs no counting and no memory of the nodes it has passed.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the treasure hunt',
      text: 'slow is the friend who reads every clue, and fast is the one who skips every other clue. Standing at the same clue means the clues go round; finding “the end” means they do not.',
    },
  ],

  technical: [
    'The loop test `fast !== null && fast.next !== null` must be written in that order. `&&` stops as soon as its left side is false, so `fast.next` is only read when fast is a node. With an odd number of nodes the loop ends with fast on the tail node; with an even number, fast ends on null.',
    'Which middle you get depends on the test. On a list that is not empty, testing `fast.next !== null && fast.next.next !== null` instead stops one round earlier for even lengths and gives the first of the two middles. For odd lengths both tests give the same node.',
    {
      type: 'code',
      code: {
        javascript: `function firstMiddle(head) {
  let slow = head
  let fast = head
  while (fast.next !== null && fast.next.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}

const six = { value: 1, next: { value: 2, next: { value: 3, next: { value: 4, next: { value: 5, next: { value: 6, next: null } } } } } }
console.log(firstMiddle(six).value)
`,
      },
      caption: 'Prints 3.',
    },
    'Why must fast land on slow in a cycle, instead of jumping over it? Once both are inside the cycle, count how many steps fast is behind slow, going forwards round the cycle. Each round slow moves one step and fast moves two, so that gap shrinks by exactly one. A gap that shrinks by one each round cannot skip past zero: it reaches zero, and then they are on the same node. The gap is always smaller than the length of the cycle, so they meet before slow has gone once round it. In all that is at most about n rounds, with two variables.',
    'Compare nodes, not values: `slow === fast`. Two different nodes can hold the same value, and `slow.value === fast.value` would report a cycle where there is none.',
    'The other way to spot a cycle is to remember every node visited and check each new node against them. With an array, each check walks through everything seen so far: O(n²) time and O(n) memory, where Floyd’s method needs O(n) time and O(1) memory.',
    'Floyd’s method can also find the node where the cycle starts. After they meet, put one pointer back on the head node and move both one node at a time: the node where they meet again is the first node of the cycle.',
  ],

  figures: [
    {
      figure: 'cycle-chase',
      caption:
        'The list 4, 9, 2, 7, 5 with its last node pointing back at 9: a cycle. The table follows slow and fast round by round. In round 4 both are on 5, which proves the list goes round.',
    },
  ],

  walkthrough: {
    intro: 'Floyd’s method run twice on the same five nodes: first as an ordinary list, then after its last node is pointed back at the second.',
    code: {
      javascript: `function hasCycle(head) {
  let slow = head
  let fast = head
  let rounds = 0
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
    rounds = rounds + 1
    if (slow === fast) {
      console.log('Met on ' + slow.value + ' after ' + rounds + ' rounds')
      return true
    }
  }
  console.log('fast reached the end after ' + rounds + ' rounds')
  return false
}

const nodes = []
for (const value of [4, 9, 2, 7, 5]) {
  nodes.push({ value: value, next: null })
}
for (let i = 0; i + 1 < nodes.length; i++) {
  nodes[i].next = nodes[i + 1]
}
console.log(hasCycle(nodes[0]))
nodes[4].next = nodes[1]
console.log(hasCycle(nodes[0]))
`,
    },
    steps: [
      { lines: [18, 21], text: 'Make five separate nodes holding 4, 9, 2, 7 and 5, kept in an array so that the code can reach any of them.' },
      { lines: [22, 24], text: 'Point each node at the next one. The last node’s pointer stays null: an ordinary list.' },
      { lines: [25], text: 'Ask whether this list has a cycle.' },
      { lines: [1, 4], text: 'slow and fast both start at the head node, 4, and no rounds have run yet.' },
      { lines: [5, 8], text: 'fast has a node after it, so the round runs: slow moves to 9 and fast to 2.' },
      { lines: [9], text: 'They are on different nodes, so carry on.' },
      { lines: [5, 9], text: 'Round 2: slow moves to 2 and fast to 5. Still different.' },
      { lines: [5], text: 'fast is on 5, whose pointer is null, so fast cannot take two steps and the loop ends.' },
      { lines: [14, 15], text: 'Print the rounds it took, and give back false: the list ends.' },
      { lines: [25], text: 'The program prints false.' },
      { lines: [26], text: 'Point the last node, 5, back at the node holding 9. Now the list has a cycle.' },
      { lines: [27], text: 'Ask again, starting from the head node.' },
      { lines: [5, 9], text: 'Rounds 1 and 2 go as before. Round 3: slow moves to 7, while fast goes from 5 round to 9 and on to 2. Round 4: slow moves to 5, and fast goes from 2 through 7 to 5.' },
      { lines: [10, 11], text: 'slow and fast are on the same node, 5. Print where they met, and give back true.' },
      { lines: [27], text: 'The program prints true.' },
    ],
    output: ['fast reached the end after 2 rounds', 'false', 'Met on 5 after 4 rounds', 'true'],
  },

  complexity: {
    time: {
      summary: 'One walk, whatever the shape of the list: fast either reaches the end or lands on slow within about n rounds.',
      best: 'There is no lucky list of n nodes: every shape takes at least about n ÷ 2 rounds.',
      average: 'Between about n ÷ 2 and n rounds, depending on where the cycle is, if there is one.',
      worst: 'About n rounds, when the whole list is the cycle: slow goes once round before fast lands on it.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Without a cycle, fast moves two nodes a round, so it reaches the end after about n ÷ 2 rounds.',
        'With a cycle, once both are in it the gap between them shrinks by one each round, so they meet before slow has gone once round.',
        'Either way there are at most n rounds, and each round is a fixed amount of work.',
      ],
    },
    space: {
      summary: 'Two variables, slow and fast, however long the list is.',
      growth: 'constant',
      why: [
        'Nothing about the nodes is remembered except where slow and fast are now.',
        'Remembering every node seen, the other way to spot a cycle, needs memory for each of the n nodes.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Finds the middle in one walk, without counting the nodes first.',
      'Spots a cycle with two variables, however long the list is.',
      'Works on any singly linked list: no extra pointers or counts are needed in the nodes.',
    ],
    cons: [
      'The loop test must be written in the right order, or it reads a property of null.',
      'With an even length it finds one particular middle, and getting the other means changing the test.',
      'It says whether there is a cycle, not where it starts; finding that takes a second walk.',
    ],
  },

  mistakes: [
    {
      title: 'Testing fast.next before fast',
      text: 'On a list with an even number of nodes, fast ends up on null. The next test then reads `fast.next` on null and stops with a TypeError before checking fast itself. Put `fast !== null` first: `&&` then skips the second test when the first is false.',
      wrong: {
        javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast.next !== null && fast !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}
`,
      },
      right: {
        javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}

console.log(middle({ value: 1, next: { value: 2, next: null } }).value)
`,
      },
    },
    {
      title: 'Walking until null on a list that may have a cycle',
      text: 'A loop such as `while (node !== null)` takes it for granted that the list ends. If the list has a cycle, node never becomes null and the program never finishes. When a list might be broken, check it first.',
      wrong: {
        javascript: `const a = { value: 1, next: null }
const b = { value: 2, next: a }
a.next = b
let node = a
while (node !== null) {
  node = node.next
}
`,
      },
    },
    {
      title: 'Comparing values instead of nodes',
      text: 'Two different nodes can hold the same value. Testing `slow.value === fast.value` stops as soon as the two land on equal values and reports a cycle that is not there. Test `slow === fast`: the very same node.',
      wrong: {
        javascript: `function hasCycle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
    if (slow.value === fast.value) {
      return true
    }
  }
  return false
}
`,
      },
      right: {
        javascript: `function hasCycle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
    if (slow === fast) {
      return true
    }
  }
  return false
}

const head = { value: 1, next: { value: 1, next: { value: 1, next: { value: 1, next: null } } } }
console.log(hasCycle(head))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Splitting a list in half',
      text: 'Merge sort on a linked list finds the middle node with fast and slow pointers, cuts the list there, sorts each half and merges them.',
    },
    {
      title: 'Finding a repeated number',
      text: 'In an array of n + 1 numbers, each from 1 to n, some number must repeat. Reading each number as a pointer to the position it names turns the array into a linked list with a cycle, and Floyd’s method finds where the cycle starts, which is the repeated number, with no extra memory.',
    },
  ],

  interview: [
    {
      id: 'fast-and-slow-pointers-why-meet',
      level: 'intermediate',
      type: 'concept',
      question: 'In Floyd’s method, why is the fast pointer sure to land on the slow one when there is a cycle, instead of jumping over it?',
      expects:
        'Once both are in the cycle, measure how far fast is behind slow. Each round slow moves one step and fast two, so the gap shrinks by exactly one, and must reach zero: they land on the same node within one lap of slow, O(n) rounds in all.',
      approach: 'Stop thinking about positions in the list, and think about the distance between slow and fast instead.',
      steps: [
        'Measure the gap: the steps fast needs to reach slow, going forwards.',
        'Each round the gap changes by 2 − 1 = 1, always downwards.',
        'A gap that goes down by one each time cannot skip zero, so they meet.',
      ],
      why: 'Jumping over would need the gap to go from 1 to below zero in one round, but it only ever shrinks by one.',
      alternatives: [],
      hints: ['How much closer does fast get each round?', 'What would happen if fast moved three nodes a round?'],
      followUps: ['How do you find where the cycle starts?', 'How would you find the length of the cycle?'],
    },
    {
      id: 'fast-and-slow-pointers-middle',
      level: 'beginner',
      type: 'coding',
      question: 'Return the middle node of a singly linked list in one walk. With an even number of nodes, return the second middle. Write it as `middle(head)`: the other functions in the starter only turn each test array into a list and read the value of the node you return.',
      expects:
        'slow and fast start at the head node; while fast and fast.next are not null, slow moves one and fast two; return slow. An empty list gives null. O(n) time, O(1) memory.',
      approach: 'When fast has walked the whole list, slow has walked half of it.',
      steps: [
        'Set slow and fast to head.',
        'While fast !== null and fast.next !== null: slow = slow.next, fast = fast.next.next.',
        'Return slow.',
      ],
      code: {
        javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function middleOf(values) {
  const node = middle(makeList(values))
  if (node === null) {
    return null
  }
  return node.value
}

console.log(middleOf([1, 2, 3, 4]))
`,
      },
      why: 'fast always stands at twice slow’s position. When fast cannot take two more steps it is at or just past the end, so slow is at half the length.',
      complexity: { time: 'O(n): about n ÷ 2 rounds.', space: 'O(1): two variables.' },
      alternatives: ['Count the nodes, then walk to position ⌊n ÷ 2⌋: the same answer in one and a half walks.'],
      hints: ['How far has fast gone when slow has gone k nodes?', 'When must the loop stop so that fast.next.next is safe?'],
      run: {
        kind: 'function',
        functionName: 'middleOf',
        starter: {
          javascript: `function middle(head) {
  // Return the middle node (the second middle for an even count), or null for an empty list.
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

function middleOf(values) {
  const node = middle(makeList(values))
  if (node === null) {
    return null
  }
  return node.value
}
`,
        },
        tests: [
          { args: [[1, 2, 3, 4, 5]], returns: 3 },
          { args: [[1, 2, 3, 4]], returns: 3 },
          { args: [[8]], returns: 8 },
          { args: [[]], returns: null },
          { args: [[3, 6]], returns: 6 },
        ],
      },
      followUps: ['How do you get the first middle for even lengths?', 'How would you split the list into two halves at the middle?'],
    },
    {
      id: 'fast-and-slow-pointers-start',
      level: 'advanced',
      type: 'scenario',
      question: 'A linked list has a cycle. How would you find the node where the cycle starts, using O(1) memory?',
      expects:
        'Run Floyd’s method until slow and fast meet. Then move one of them back to the head node and step both one node at a time: they meet again at the first node of the cycle. O(n) time, O(1) memory.',
      approach: 'Use the meeting point from the first walk, and compare how far each pointer has travelled.',
      steps: [
        'Move slow one node and fast two until they are on the same node.',
        'Set one of them back to the head node.',
        'Move both one node at a time until they are on the same node again.',
        'That node is where the cycle starts.',
      ],
      why: 'When they first meet, fast has walked twice as far as slow, and the extra distance is a whole number of laps. So walking on from the meeting point and walking from the head node, at the same speed, brings both to the start of the cycle together.',
      complexity: { time: 'O(n): slow takes at most n steps before they meet, and the second walk at most n more.', space: 'O(1): two variables, slow and fast.' },
      alternatives: ['Remember every node visited and stop at the first one seen twice: simple, but O(n) memory.'],
      hints: ['How far has fast gone when they meet, compared with slow?', 'What do you know about a distance that is a whole number of laps?'],
      followUps: ['How would you find the length of the cycle once they have met?', 'How could you break the cycle?'],
    },
    {
      id: 'fast-and-slow-pointers-by-position',
      level: 'intermediate',
      type: 'complexity',
      question: 'This adds up the n values of a linked list by asking for each position in turn, as you would with an array. How do the time and the extra memory grow with n?',
      snippet: {
        javascript: `function valueAt(head, index) {
  let node = head
  for (let step = 0; step < index; step++) {
    node = node.next
  }
  return node.value
}

function total(head, n) {
  let sum = 0
  for (let i = 0; i < n; i++) {
    sum = sum + valueAt(head, i)
  }
  return sum
}

const head = { value: 4, next: { value: 9, next: { value: 2, next: null } } }
console.log(total(head, 3))
`,
      },
      expects:
        'valueAt(head, i) has to walk i steps from the head node, so the work adds up to 0 + 1 + 2 + … + (n − 1), about n² ÷ 2 steps: O(n²) time. The extra memory is a few variables: O(1). One walk with a running total does the same job in O(n).',
      approach: 'Work out what one call of valueAt costs, then add that cost up over every value of i.',
      steps: [
        'A linked list cannot jump to a position: valueAt walks i steps from the head node to reach position i.',
        'total asks for i = 0, 1, 2, … up to n − 1, so the steps add up to n × (n − 1) ÷ 2.',
        'That grows with n²: a list twice as long takes about four times as long. O(n²) time.',
        'Only sum, i, node and step are kept, whatever n is: O(1) extra memory.',
      ],
      why: 'Reading position i is one step in an array but i steps in a linked list. Code that is linear for an array becomes quadratic when it reads a list position by position.',
      complexity: { time: 'O(n²): position i costs i steps, about n² ÷ 2 steps in all.', space: 'O(1): a few variables.' },
      answer: { time: 'quadratic', space: 'constant' },
      alternatives: ['Walk the list once with a running total, following next from node to node: O(n) time and O(1) memory.'],
      hints: ['How many steps does valueAt take to reach position 5?', 'Add up the steps for positions 0, 1, 2, … up to n − 1.'],
      followUps: ['How would you rewrite total so that it is O(n)?', 'Why is the same loop only O(n) on an array?'],
    },
  ],

  exercises: [
    {
      id: 'fast-and-slow-pointers-middle-value',
      title: 'The middle value',
      level: 'beginner',
      kind: 'function',
      functionName: 'middleValue',
      prompt: [
        'Write `middle(head)`, which returns the value of the middle node of a linked list, or null for an empty list. With an even number of nodes, return the value of the second middle node.',
        'The tests call `middleValue`, which builds the list from an array first. Only `middle` needs writing.',
      ],
      examples: [
        { input: 'middleValue([4, 9, 2, 7, 5])', output: '2' },
        { input: 'middleValue([1, 2, 3, 4, 5, 6])', output: '4', note: 'The two middles are 3 and 4; the second is wanted.' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'Values are whole numbers from 0 to 99, and may repeat.'],
      starter: {
        javascript: `function middle(head) {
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

function middleValue(values) {
  return middle(makeList(values))
}
`,
      },
      tests: [
        { args: [[4, 9, 2, 7, 5]], returns: 2 },
        { args: [[1, 2, 3, 4, 5, 6]], returns: 4 },
        { args: [[8]], returns: 8 },
        { args: [[]], returns: null },
        { args: [[3, 6]], returns: 6 },
        { args: [[1, 1, 2, 1]], returns: 2 },
      ],
      hints: [
        'Start slow and fast at head.',
        'Each round, slow moves one node and fast moves two.',
        'Stop when fast is null or fast.next is null, and return slow’s value, or null if slow is null.',
      ],
      solutions: [
        {
          title: 'Count, then walk halfway',
          code: {
            javascript: `function middle(head) {
  let length = 0
  for (let node = head; node !== null; node = node.next) {
    length = length + 1
  }
  if (length === 0) {
    return null
  }
  let node = head
  for (let i = 0; i < Math.floor(length / 2); i++) {
    node = node.next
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

function middleValue(values) {
  return middle(makeList(values))
}
`,
          },
          explanation:
            'The first walk counts the nodes; the second stops at position ⌊n ÷ 2⌋, which is the middle for odd lengths and the second middle for even ones. Easy to follow, but it walks the list one and a half times.',
          complexity: { time: 'O(n): about 1.5n visits.', space: 'O(1).' },
        },
        {
          title: 'Fast and slow pointers, one walk',
          code: {
            javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  if (slow === null) {
    return null
  }
  return slow.value
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function middleValue(values) {
  return middle(makeList(values))
}
`,
          },
          explanation:
            'fast is always twice as far along as slow, so when fast cannot take two more steps, slow is halfway. For an even length fast runs onto null, which leaves slow on the second middle.',
          complexity: { time: 'O(n): about n ÷ 2 rounds.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'fast-and-slow-pointers-has-cycle',
      title: 'Does it go round?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'cycleCheck',
      prompt: [
        'Write `hasCycle(head)`, which returns true if the linked list has a cycle and false if it ends in null. A walk that waits for null will never finish on a list with a cycle, so it cannot be used here.',
        'The tests call `cycleCheck(values, loopTo)`, which builds the list and then points its last node back at position `loopTo`; -1 means the last node keeps pointing at null. Only `hasCycle` needs writing.',
      ],
      examples: [
        { input: 'cycleCheck([4, 9, 2, 7, 5], 1)', output: 'true', note: 'The last node points back at 9.' },
        { input: 'cycleCheck([4, 9, 2, 7, 5], -1)', output: 'false' },
      ],
      constraints: ['The list has 0 to 20 nodes.', 'loopTo is -1 or a position in the list.', 'Values may repeat.'],
      starter: {
        javascript: `function hasCycle(head) {
  // Your code here
  return false
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function cycleCheck(values, loopTo) {
  const head = makeList(values)
  let target = null
  let last = null
  let i = 0
  for (let node = head; node !== null; node = node.next) {
    if (i === loopTo) {
      target = node
    }
    last = node
    i++
  }
  if (target !== null) {
    last.next = target
  }
  return hasCycle(head)
}
`,
      },
      tests: [
        { args: [[4, 9, 2, 7, 5], 1], returns: true },
        { args: [[4, 9, 2, 7, 5], -1], returns: false },
        { args: [[8], 0], returns: true },
        { args: [[], -1], returns: false },
        { args: [[1, 2, 3, 4], 3], returns: true },
        { args: [[5, 5, 5, 5], -1], returns: false },
      ],
      hints: [
        'Use slow and fast, starting at head, moving one and two nodes a round.',
        'If fast or fast.next is null, the list ends: return false.',
        'After each round, compare the nodes themselves, slow === fast, not their values.',
      ],
      solutions: [
        {
          title: 'Floyd’s method',
          code: {
            javascript: `function hasCycle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
    if (slow === fast) {
      return true
    }
  }
  return false
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function cycleCheck(values, loopTo) {
  const head = makeList(values)
  let target = null
  let last = null
  let i = 0
  for (let node = head; node !== null; node = node.next) {
    if (i === loopTo) {
      target = node
    }
    last = node
    i++
  }
  if (target !== null) {
    last.next = target
  }
  return hasCycle(head)
}
`,
          },
          explanation:
            'Without a cycle, fast reaches the end and the loop stops. With one, fast gains one node a round on slow and lands on it, so the comparison of nodes is true. The list of four 5s ends, and comparing nodes rather than values is what keeps it from looking like a cycle.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Remember every node seen',
          code: {
            javascript: `function hasCycle(head) {
  const seen = []
  for (let node = head; node !== null; node = node.next) {
    if (seen.includes(node)) {
      return true
    }
    seen.push(node)
  }
  return false
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function cycleCheck(values, loopTo) {
  const head = makeList(values)
  let target = null
  let last = null
  let i = 0
  for (let node = head; node !== null; node = node.next) {
    if (i === loopTo) {
      target = node
    }
    last = node
    i++
  }
  if (target !== null) {
    last.next = target
  }
  return hasCycle(head)
}
`,
          },
          explanation:
            'The first node visited twice proves the walk has come round. includes compares objects with ===, so it looks for the very same node, not an equal value. But each check walks the whole array of nodes seen, which grows to n.',
          complexity: { time: 'O(n²): each check walks the nodes seen so far.', space: 'O(n) for the array.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'middle-node',
    input: { values: [4, 9, 2, 7, 5] },
    intro: 'Finding the middle of 4, 9, 2, 7, 5 in one walk. Watch fast move two nodes for each one slow moves, and where slow is when fast cannot go on.',
  },

  experiment: {
    visualizer: 'cycle-detection',
    intro: 'Build a list and choose where its last node points back to, or -1 for no cycle. Watch slow and fast, and count the rounds.',
    tasks: [
      'Choose -1, so that the list ends. Predict after how many rounds fast reaches the end of 4, 9, 2, 7, 5, then check.',
      'Point the last node back to position 0, so the whole list is the cycle. Predict whether they meet sooner or later than with position 1, then compare.',
      'Use a single node pointing at itself. Predict after how many rounds they meet, then run it.',
      'Use 1, 2, 3, 4, 5, 6 with the last node pointing at itself, position 5. Predict on which node they meet, then check.',
    ],
  },

  quiz: [
    {
      id: 'fast-and-slow-pointers-quiz-middle',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}

const six = { value: 1, next: { value: 2, next: { value: 3, next: { value: 4, next: { value: 5, next: { value: 6, next: null } } } } } }
console.log(middle(six).value)
console.log(middle({ value: 7, next: null }).value)
`,
      },
      answer: ['4', '7'],
      why: 'On six nodes, slow moves to 2, 3 and 4 while fast moves to 3, 5 and then null, so slow stops on 4, the second middle. A single node is its own middle: fast.next is null at once.',
    },
    {
      id: 'fast-and-slow-pointers-quiz-distance',
      type: 'choice',
      question: 'slow and fast start at the head node of a long list with no cycle. After 3 rounds, at which position is fast, counting from 0?',
      options: [
        { text: 'Position 6', correct: true, why: 'fast moves two nodes a round: 2, 4, then 6.' },
        { text: 'Position 3', why: 'That is where slow is, moving one node a round.' },
        { text: 'Position 4', why: 'That is one node ahead of slow, but the gap grows by one every round.' },
        { text: 'Position 9', why: 'That would be three nodes a round. fast moves two.' },
      ],
    },
    {
      id: 'fast-and-slow-pointers-quiz-test',
      type: 'bug',
      question: 'This should print 3, the second middle of 1, 2, 3, 4. It stops with a TypeError instead. Which line is wrong?',
      code: {
        javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast.next !== null && fast !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}

const head = { value: 1, next: { value: 2, next: { value: 3, next: { value: 4, next: null } } } }
console.log(middle(head).value)
`,
      },
      line: 4,
      fixed: {
        javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  return slow
}

const head = { value: 1, next: { value: 2, next: { value: 3, next: { value: 4, next: null } } } }
console.log(middle(head).value)
`,
      },
      fixedPrints: ['3'],
      why: 'After round 2 fast is null, because 4 has nothing after it. The test then reads fast.next on null before it checks fast itself. With fast !== null first, && stops there and the loop ends cleanly.',
    },
    {
      id: 'fast-and-slow-pointers-quiz-step',
      type: 'blank',
      question: 'Fill in the gap so that this finds the middle of 4, 9, 2, 7, 5 and prints 2.',
      code: {
        javascript: `function middle(head) {
  let slow = head
  let fast = head
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = ___
  }
  return slow
}

const head = { value: 4, next: { value: 9, next: { value: 2, next: { value: 7, next: { value: 5, next: null } } } } }
console.log(middle(head).value)
`,
      },
      answers: ['fast.next.next'],
      prints: ['2'],
      why: 'fast must move two nodes for every one slow moves, so that it reaches the end when slow is halfway. The loop test has checked that fast.next is a node, so fast.next.next is safe.',
    },
    {
      id: 'fast-and-slow-pointers-quiz-same',
      type: 'choice',
      question: 'Why does Floyd’s method test `slow === fast` rather than `slow.value === fast.value`?',
      options: [
        { text: 'Different nodes can hold equal values; only the same node proves the list goes round', correct: true, why: 'A list of 5, 5, 5, 5 has no cycle, but comparing values would stop at once and say it has.' },
        { text: 'Comparing values is slower', why: 'Both are a single comparison. The problem is that comparing values gives wrong answers.' },
        { text: 'Objects cannot be compared with ===', why: 'They can: === on two objects asks whether they are the very same object, which is exactly the question here.' },
        { text: 'In a cycle, every value is null', why: 'The nodes in a cycle hold their values as usual; it is a pointer that leads back.' },
      ],
    },
    {
      id: 'fast-and-slow-pointers-quiz-order',
      type: 'order',
      question: 'Put the steps of Floyd’s method in order, for the start and one round.',
      steps: [
        'Start slow and fast at the head node.',
        'Check that fast and fast.next are not null.',
        'Move slow one node and fast two nodes.',
        'If slow and fast are the same node, report a cycle.',
      ],
      why: 'Both must start before anything moves. The check must come before the move, because the move reads fast.next.next, and only after moving can they have landed on the same node.',
    },
  ],

  takeaways: [
    'Fast and slow pointers walk one list at two speeds: slow moves one node a round, fast moves two.',
    'When fast cannot take two more steps, slow is in the middle; for an even length this loop gives the second middle.',
    'A cycle is a pointer leading back to an earlier node, so a walk never reaches null; never wait for null on a list that may have one.',
    'Floyd’s method: if fast reaches null there is no cycle; if fast lands on slow there is. The gap shrinks by one a round, so fast cannot jump over.',
    'Test fast !== null before fast.next, and compare nodes with ===, not their values.',
  ],

  related: [
    { lesson: 'linked-lists-intro', why: 'Walking a list from the head node to null, which a cycle prevents.' },
    { lesson: 'reversing-a-linked-list', why: 'Turning the second half round, starting from the middle found here.' },
    { lesson: 'merge-sort', why: 'Splitting a list in the middle, then merging the sorted halves.' },
    { module: 'two-pointers', why: 'Markers walking an array from both ends, or one behind the other.' },
  ],
}
