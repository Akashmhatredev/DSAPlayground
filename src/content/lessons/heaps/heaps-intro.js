// Lesson 1 of "Heaps and priority queues". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'heaps-intro',
  module: 'heaps',
  title: 'Heaps: the most urgent item always on top',
  summary:
    'A priority queue always hands you the most urgent item next, whatever order things arrived in; a heap builds one as a binary tree where every parent is above its children, so the most urgent item is always on top.',

  terms: [
    {
      term: 'priority queue',
      meaning: 'A collection where you can add items in any order and always take out the most urgent one next, not the one that came first.',
    },
    {
      term: 'heap',
      meaning: 'A binary tree that keeps the heap property, so the item that should come out first is always at the root node.',
    },
    {
      term: 'heap property',
      meaning: 'The rule a heap keeps: every parent node is above its children, which means no bigger in a min-heap and no smaller in a max-heap.',
    },
    {
      term: 'min-heap',
      meaning: 'A heap in which every parent is smaller than or equal to its children, so the smallest value is on top.',
    },
    {
      term: 'max-heap',
      meaning: 'A heap in which every parent is larger than or equal to its children, so the largest value is on top.',
    },
  ],

  intro: [
    'A queue serves things in the order they arrive: first in, first out. That is fair at a bus stop, but not everywhere. Some jobs are more urgent than others, and they should go ahead of everything that has been waiting, even if they arrived last.',
    'This lesson is about a structure built for exactly that. You add items in any order, and it always hands you the most urgent one next. It is called a heap, and it is a binary tree that keeps one simple rule.',
  ],

  why: [
    'Programs often keep a changing collection of jobs and must keep picking the most important one: the next event in a game, the next timer to go off, the next message to send. New jobs arrive all the time, so the collection never stays still.',
    'The structures you know are slow at one half of that job. In an array in no order, adding is a push, but finding the most urgent means looking at every job. In a sorted array, the most urgent is at one end, but every new job must be inserted in its place, shifting others along. With a million jobs, either can cost a million steps. A heap does both with at most about 20 swaps.',
  ],

  analogy: [
    'Think of the waiting room of a hospital emergency department. Patients arrive in any order. Suppose a nurse gives each one a number for how urgent they are: 1 for someone who must be seen at once, up to 5 for someone who can safely wait.',
    'When a doctor is free, the next patient is not the one who came first. It is the most urgent one, the lowest number, even if they walked in a minute ago. Someone with a sprained ankle may wait while later arrivals go in ahead of them.',
    'The nurse does not keep the whole room in a perfect line from most to least urgent. That would mean reshuffling everyone each time a patient arrives. All that matters is knowing, at any moment, who goes next. A heap keeps exactly that much order, and no more.',
  ],

  beginner: [
    'A **priority queue** works like that waiting room. You can add an item at any time, and when you take one out, you always get the most urgent. The order of arrival does not matter. In this topic a smaller number means more urgent, as in the waiting room.',
    'A priority queue is an idea: it says what you can do, not how it is built. The usual way to build one is a **heap**: a binary tree that keeps one rule, the **heap property**. Every parent is above its children. Nothing else is required: the two children of a node can be in either order, and a node is never compared with nodes that are not its own children.',
    'In a **min-heap**, "above" means smaller or equal: every parent is no bigger than its children. Going down from the root node the values never get smaller, so the smallest value of all is at the root node. In a **max-heap** it is the other way round, and the largest value is on top.',
    'Here is a min-heap built from five patients who arrive with urgency 7, 3, 9, 1 and 5. Each new value goes into the next free place at the bottom of the tree. Then, while it is smaller than its parent, the two swap, so it climbs towards the top.',
    {
      type: 'list',
      ordered: true,
      items: [
        '7 arrives. The tree is empty, so 7 becomes the root node.',
        '3 arrives as the left child of 7. It is smaller than its parent, so they swap: 3 is on top.',
        '9 arrives as the right child of 3. It is not smaller than 3, so it stays.',
        '1 arrives as the left child of 7. It is smaller than 7, so they swap; then it is under 3 and smaller than 3, so they swap again. 1 is on top.',
        '5 arrives as the right child of 3. It is not smaller than 3, so it stays.',
      ],
    },
    'The tree ends with 1 on top, 3 and 9 under it, and 7 and 5 under 3. The rule holds at every link: 1 is no bigger than 3 or 9, and 3 is no bigger than 7 or 5.',
    'Now look at 9. It sits higher than 7 and 5, which are smaller. That is allowed, because 9 is not their parent. A heap is not sorted. You know one thing for certain: the top is the smallest. That is all a priority queue needs.',
    {
      type: 'code',
      code: {
        javascript: `function makeNode(value, left, right) {
  return { value: value, left: left, right: right }
}

const heap = makeNode(1, makeNode(3, makeNode(7, null, null), makeNode(5, null, null)), makeNode(9, null, null))
console.log('Next patient: ' + heap.value)
console.log('Under the top: ' + heap.left.value + ' and ' + heap.right.value)
`,
      },
      caption: 'Prints Next patient: 1, then Under the top: 3 and 9.',
    },
    'Reading the most urgent value is one step, however many patients are waiting.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the waiting room',
      text: 'The heap is the nurse’s chart of who goes next. The patient on top is the most urgent, and each other patient is at least as urgent as the ones drawn under them.',
    },
  ],

  technical: [
    'A heap of n values is a binary tree with n nodes. In a min-heap, parent ≤ child for every node and each of its children; in a max-heap, parent ≥ child. Equal values are allowed anywhere, even as parent and child.',
    'The rule carries all the way up, so in a min-heap every node is no bigger than any of its descendants. The root node is an ancestor of every other node, so it holds the smallest value, and reading it takes one step.',
    'The rule says nothing about two nodes where neither is an ancestor of the other. The second smallest value is always a child of the root node, but on either side. In a min-heap of different values, the largest is in a leaf node, but it could be any of them.',
    'Every operation must keep the rule. Adding a value swaps it upwards, one level per swap. Taking the top out leaves a gap at the root node, and filling it moves a value down, one level per swap. A heap also keeps a tidy shape, so its height is only about log₂ n links: 19 for a million values. The next lessons show the shape and both operations.',
    {
      type: 'table',
      caption: 'Three ways to keep a priority queue of n items, the most urgent being the smallest',
      head: ['Kept as', 'Add an item', 'Take the most urgent', 'Read the most urgent'],
      rows: [
        ['An array in no order', 'O(1): push it on the end', 'O(n): look at every item', 'O(n): look at every item'],
        ['A sorted array, most urgent last', 'O(n): shift items to make room', 'O(1): pop it off the end', 'O(1): the last item'],
        ['A heap', 'O(log n): climb at most the height', 'O(log n): repair at most the height', 'O(1): the root node'],
      ],
    },
    'JavaScript has no heap built in, so programs write one, as these lessons do, or use a library. Python has the `heapq` module, and Java has a `PriorityQueue` class.',
  ],

  figures: [
    {
      figure: 'urgent-top',
      caption:
        'The min-heap built from 7, 3, 9, 1 and 5. Every parent is no bigger than its children, yet 9 sits higher than the smaller 7 and 5, so the heap is not sorted.',
    },
  ],

  walkthrough: {
    intro: 'A check of the heap property on a tree of nodes: no child may be smaller than its parent. It runs on the worked example, then on a tree that breaks the rule.',
    code: {
      javascript: `function makeNode(value, left, right) {
  return { value: value, left: left, right: right }
}

function isMinHeap(node) {
  if (node === null) {
    return true
  }
  for (const child of [node.left, node.right]) {
    if (child !== null && child.value < node.value) {
      return false
    }
  }
  return isMinHeap(node.left) && isMinHeap(node.right)
}

const heap = makeNode(1, makeNode(3, makeNode(7, null, null), makeNode(5, null, null)), makeNode(9, null, null))
console.log(isMinHeap(heap))

const broken = makeNode(1, makeNode(3, makeNode(2, null, null), null), makeNode(9, null, null))
console.log(isMinHeap(broken))
`,
    },
    steps: [
      { lines: [17], text: 'The heap from the worked example. The innermost calls run first, and the root node, 1, is made last.' },
      { lines: [1, 2], text: 'Each call to makeNode gives back a node object with a value and two pointers; null means no child.' },
      { lines: [18], text: 'isMinHeap is called on the root node, 1.' },
      { lines: [5, 8], text: 'The node is not null, so the base case is skipped.' },
      { lines: [9, 13], text: 'The loop looks at the children, 3 and 9. Neither is smaller than 1, so line 11 does not run.' },
      { lines: [14], text: 'The same check runs on the subtree under 3, then the one under 9. && only asks the right side when the left side was true.' },
      { lines: [5, 13], text: 'Under 3, the children 7 and 5 are bigger. 7, 5 and 9 have no children, and the calls on null return true at line 7.' },
      { lines: [14], text: 'Every call returns true, so line 18 prints true.' },
      { lines: [20, 21], text: 'A second tree: 1 on top, 3 and 9 under it, and 2 under 3. isMinHeap is called on its root node.' },
      { lines: [9, 11], text: '3 and 9 are fine under 1. Then, in the call for 3, its child 2 is smaller, so that call returns false.' },
      { lines: [14], text: 'false && anything is false, so the subtree under 9 is never checked, and line 21 prints false.' },
    ],
    output: ['true', 'false'],
  },

  complexity: {
    time: {
      summary: 'Adding a value takes at most one swap per level, and a heap of n values has about log₂ n levels.',
      best: 'The new value is not smaller than its parent where it lands: one comparison and no swap.',
      average: 'For values arriving in random order, most new values climb only a level or two, as most of a heap is near the bottom.',
      worst: 'Each new value is the smallest so far, as when values arrive largest first: it climbs to the top, about log₂ n swaps.',
      growth: { best: 'constant', average: 'constant', worst: 'logarithmic' },
      why: [
        'Each swap moves the new value up one level, and it stops at the top at the latest.',
        'A heap’s tidy shape keeps its height at about log₂ n.',
        'Counting runs on random values shows a usual climb of about one swap, whatever the size.',
      ],
    },
    space: {
      summary: 'One place for each value in the heap.',
      growth: 'linear',
      why: ['A heap of n values keeps n nodes. Adding a value needs one more and nothing else: no copy is made.'],
    },
  },

  prosCons: {
    pros: [
      'The most urgent item can always be read in one step, on top.',
      'Adding an item and taking the most urgent both take at most about log₂ n swaps.',
      'Items can arrive in any order; the heap never sorts them.',
    ],
    cons: [
      'Only the top is known. Finding any other value, such as the largest in a min-heap, means looking at every item.',
      'Equal priorities come out in no promised order, so first come is not first served among equals.',
      'Reading every item in order means taking them out one at a time.',
    ],
  },

  mistakes: [
    {
      title: 'Thinking a heap is sorted',
      text: 'Only the top is certain. The second smallest is a child of the root node, but on either side. Reading the left child and calling it the second smallest is a guess.',
      wrong: {
        javascript: `function makeNode(value, left, right) {
  return { value: value, left: left, right: right }
}

const heap = makeNode(1, makeNode(6, null, null), makeNode(2, null, null))
console.log(heap.left.value)
`,
      },
      right: {
        javascript: `function makeNode(value, left, right) {
  return { value: value, left: left, right: right }
}

const heap = makeNode(1, makeNode(6, null, null), makeNode(2, null, null))
console.log(Math.min(heap.left.value, heap.right.value))
`,
      },
    },
    {
      title: 'Mixing up a min-heap and a max-heap',
      text: 'In a min-heap the top is the smallest; in a max-heap, the largest. Decide first what "most urgent" means. If bigger numbers are more urgent, use a max-heap, or store each number with its sign flipped in a min-heap.',
    },
    {
      title: 'Comparing nodes that are not parent and child',
      text: 'The rule only compares a parent with its own children. A min-heap can have 9 on the second level and 5 on the third, as long as 5 is not under 9.',
    },
  ],

  applications: [
    {
      title: 'Timers',
      text: 'A program can set many timers, such as "run this in 5 seconds", and must always know which goes off next. libuv, the library that runs timers for Node.js, keeps them in a min-heap ordered by the time each is due.',
    },
    {
      title: 'Events in a simulation or a game',
      text: 'A simulation keeps the things that will happen, each with its time, and always runs the earliest next. New events keep being added, so a priority queue ordered by time does exactly the job.',
    },
  ],

  interview: [
    {
      id: 'heaps-intro-queue',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between a queue and a priority queue, and how does a heap help to build a priority queue?',
      expects:
        'A queue hands items back in arrival order; a priority queue hands back the most urgent. A heap keeps the most urgent at the root node: O(1) to read, O(log n) to add or take out.',
      approach: 'Say what each one promises, then how a heap keeps that promise cheaply.',
      steps: [
        'A queue: the oldest item comes out first.',
        'A priority queue: always the most urgent next.',
        'A heap keeps the heap property, so the most urgent is on top, and repairs it along one line of the tree.',
      ],
      why: 'The heap keeps just enough order to know the top, and that little order is cheap to keep.',
      alternatives: ['A sorted array or an array in no order, each slow at one half of the job.'],
      hints: ['What decides which item leaves a queue next?', 'Where does a min-heap keep its smallest value?'],
      followUps: ['How would you make equal priorities come out in arrival order?'],
    },
    {
      id: 'heaps-intro-sorted',
      level: 'beginner',
      type: 'concept',
      question: 'Is a min-heap sorted? Where can its second smallest and its largest values be?',
      expects:
        'No: only the top is certain. The second smallest is a child of the root node, on either side. The largest is in some leaf node (with different values), so finding it means checking them all.',
      approach: 'Ask what the heap property says about a node and its descendants, and what it does not say.',
      steps: [
        'The rule compares each parent only with its own children.',
        'Only the smallest is above the second smallest, so its parent is the root node.',
        'The largest cannot have a child, which would have to be bigger.',
      ],
      why: 'The rule orders values from the top down, never across the tree.',
      alternatives: [],
      hints: ['Who can be the parent of the second smallest?', 'Could the largest value have a child?'],
      followUps: ['Where can the third smallest be?'],
    },
    {
      id: 'heaps-intro-largest',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given the root node of a min-heap made of nodes `{ value, left, right }`, write `largest(node)`, which returns the largest value. The heap has at least one value. The tests give the heap as its values in level order.',
      expects: 'A recursive walk that returns the biggest value in a leaf node. It must reach every leaf node, so it is O(n): a heap gives no shortcut to its largest value.',
      approach: 'Decide what a leaf node returns, and what a node with children returns.',
      steps: [
        'A leaf node returns its value.',
        'Any other node returns the bigger of its children’s answers; it is no bigger than them itself.',
      ],
      code: {
        javascript: `function largest(node) {
  if (node.left === null && node.right === null) {
    return node.value
  }
  let best = null
  for (const child of [node.left, node.right]) {
    if (child !== null) {
      const below = largest(child)
      if (best === null || below > best) {
        best = below
      }
    }
  }
  return best
}

// Helpers: build the heap's nodes from its values.
function makeTree(values) {
  const nodes = []
  for (const value of values) {
    if (value === null) {
      nodes.push(null)
    } else {
      nodes.push({ value: value, left: null, right: null })
    }
  }
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] !== null && 2 * i + 1 < nodes.length) {
      nodes[i].left = nodes[2 * i + 1]
    }
    if (nodes[i] !== null && 2 * i + 2 < nodes.length) {
      nodes[i].right = nodes[2 * i + 2]
    }
  }
  if (nodes.length === 0) {
    return null
  }
  return nodes[0]
}

function largestOf(values) {
  return largest(makeTree(values))
}

console.log(largestOf([1, 3, 9, 7, 5]))
`,
      },
      why: 'A value with children is never bigger than them, so the largest is at a leaf node, and the walk reaches them all.',
      complexity: { time: 'O(n): every node is visited.', space: 'O(h) frames on the call stack, for a heap of height h.' },
      alternatives: ['Keep the biggest value of every node: the same O(n), without using the rule.'],
      hints: ['Can a value with children be the largest in a min-heap?', 'So the largest value is at a leaf node. Visit every leaf node and keep the biggest.'],
      run: {
        kind: 'function',
        functionName: 'largestOf',
        starter: {
          javascript: `function largest(node) {
  // Return the largest value in the min-heap under node.
  return node.value
}

// Helpers: do not change these.
function makeTree(values) {
  const nodes = []
  for (const value of values) {
    if (value === null) {
      nodes.push(null)
    } else {
      nodes.push({ value: value, left: null, right: null })
    }
  }
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] !== null && 2 * i + 1 < nodes.length) {
      nodes[i].left = nodes[2 * i + 1]
    }
    if (nodes[i] !== null && 2 * i + 2 < nodes.length) {
      nodes[i].right = nodes[2 * i + 2]
    }
  }
  if (nodes.length === 0) {
    return null
  }
  return nodes[0]
}

function largestOf(values) {
  return largest(makeTree(values))
}
`,
        },
        tests: [
          { args: [[1, 3, 9, 7, 5]], returns: 9 },
          { args: [[4]], returns: 4 },
          { args: [[1, 1, 1]], returns: 1 },
          { args: [[2, 5, 3, 6, 8, 4]], returns: 8 },
          { args: [[-5, -3, -4]], returns: -3 },
        ],
      },
      followUps: ['If you need both the smallest and the largest quickly, what would you keep?'],
    },
  ],

  exercises: [
    {
      id: 'heaps-intro-see-order',
      title: 'Who is seen next?',
      level: 'beginner',
      kind: 'function',
      functionName: 'seeOrder',
      prompt: [
        'Patients arrive with these urgency numbers; smaller means more urgent. Write `seeOrder(levels)`, which returns the numbers in the order the doctor sees them.',
        'Build it as a priority queue kept in an array in no order: while anyone is waiting, find the smallest number, add it to the answer, and remove it from the waiting array.',
      ],
      examples: [
        { input: 'seeOrder([7, 3, 9, 1, 5])', output: '[1, 3, 5, 7, 9]' },
        { input: 'seeOrder([2, 2, 1])', output: '[1, 2, 2]' },
      ],
      constraints: ['levels holds 0 to 20 whole numbers, which may be negative or repeated.', 'Do not change the array you are given.'],
      starter: {
        javascript: `function seeOrder(levels) {
  const waiting = [...levels]
  const seen = []
  // Your code here
  return seen
}
`,
      },
      tests: [
        { args: [[7, 3, 9, 1, 5]], returns: [1, 3, 5, 7, 9] },
        { args: [[]], returns: [] },
        { args: [[4]], returns: [4] },
        { args: [[2, 2, 1]], returns: [1, 2, 2] },
        { args: [[5, 4, 3, 2, 1]], returns: [1, 2, 3, 4, 5] },
        { args: [[0, -3, 8, -3]], returns: [-3, -3, 0, 8] },
      ],
      hints: [
        'Loop while `waiting.length > 0`.',
        'Inside, find the position of the smallest number, as linear search walks an array.',
        'Push that number onto `seen`, then remove it with `waiting.splice(position, 1)`.',
      ],
      solutions: [
        {
          title: 'A priority queue kept in no order',
          code: {
            javascript: `function seeOrder(levels) {
  const waiting = [...levels]
  const seen = []
  while (waiting.length > 0) {
    let next = 0
    for (let i = 1; i < waiting.length; i++) {
      if (waiting[i] < waiting[next]) {
        next = i
      }
    }
    seen.push(waiting[next])
    waiting.splice(next, 1)
  }
  return seen
}
`,
          },
          explanation: 'Each round looks at every patient still waiting to find the most urgent, then removes them: the slow row of the table in this lesson. A heap would cut each round to about log₂ n swaps.',
          complexity: { time: 'O(n²): n rounds of up to n looks.', space: 'O(n) for the copy and the answer.' },
        },
        {
          title: 'Sort a copy',
          code: {
            javascript: `function seeOrder(levels) {
  const seen = [...levels]
  seen.sort((a, b) => a - b)
  return seen
}
`,
          },
          explanation: 'When every patient is known before anyone is seen, the order is the numbers sorted with a comparator. A priority queue earns its keep when patients keep arriving.',
          complexity: { time: 'O(n log n).', space: 'O(n) for the copy.' },
        },
      ],
    },
    {
      id: 'heaps-intro-second',
      title: 'The second most urgent',
      level: 'intermediate',
      kind: 'function',
      functionName: 'secondSmallestOf',
      prompt: [
        'Write `secondSmallest(top)`, which is given the root node of a min-heap of nodes `{ value, left, right }` and returns its second smallest value, or null if it holds fewer than two values.',
        'The tests call `secondSmallestOf`, a helper that builds the tree from its values level by level. Only `secondSmallest` needs writing.',
      ],
      examples: [
        { input: 'secondSmallestOf([1, 3, 9, 7, 5])', output: '3' },
        { input: 'secondSmallestOf([1, 6, 2, 8, 7, 4])', output: '2', note: 'Here it is the right child of the root node.' },
      ],
      constraints: ['The tree is always a min-heap, of 0 to 15 values.', 'Values are whole numbers and may repeat.'],
      starter: {
        javascript: `function secondSmallest(top) {
  // Your code here
  return null
}

// Helpers: do not change these.
function makeTree(values) {
  const nodes = []
  for (const value of values) {
    if (value === null) {
      nodes.push(null)
    } else {
      nodes.push({ value: value, left: null, right: null })
    }
  }
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] !== null && 2 * i + 1 < nodes.length) {
      nodes[i].left = nodes[2 * i + 1]
    }
    if (nodes[i] !== null && 2 * i + 2 < nodes.length) {
      nodes[i].right = nodes[2 * i + 2]
    }
  }
  if (nodes.length === 0) {
    return null
  }
  return nodes[0]
}

function secondSmallestOf(values) {
  return secondSmallest(makeTree(values))
}
`,
      },
      tests: [
        { args: [[1, 3, 9, 7, 5]], returns: 3 },
        { args: [[1, 6, 2, 8, 7, 4]], returns: 2 },
        { args: [[5]], returns: null },
        { args: [[]], returns: null },
        { args: [[2, 2, 2]], returns: 2 },
        { args: [[1, 4]], returns: 4 },
      ],
      hints: [
        'Which node can be the parent of the second smallest value?',
        'Return the smaller of the root node’s children, after checking that they exist.',
      ],
      solutions: [
        {
          title: 'The smaller child of the root node',
          code: {
            javascript: `function secondSmallest(top) {
  if (top === null) {
    return null
  }
  let best = null
  for (const child of [top.left, top.right]) {
    if (child !== null && (best === null || child.value < best)) {
      best = child.value
    }
  }
  return best
}

// Helpers: do not change these.
function makeTree(values) {
  const nodes = []
  for (const value of values) {
    if (value === null) {
      nodes.push(null)
    } else {
      nodes.push({ value: value, left: null, right: null })
    }
  }
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] !== null && 2 * i + 1 < nodes.length) {
      nodes[i].left = nodes[2 * i + 1]
    }
    if (nodes[i] !== null && 2 * i + 2 < nodes.length) {
      nodes[i].right = nodes[2 * i + 2]
    }
  }
  if (nodes.length === 0) {
    return null
  }
  return nodes[0]
}

function secondSmallestOf(values) {
  return secondSmallest(makeTree(values))
}
`,
          },
          explanation: 'The parent of the second smallest can only be the smallest, the root node, so its two children are enough to look at. A heap of one value has no children, and best stays null.',
          complexity: { time: 'O(1): two values are looked at.', space: 'O(1).' },
        },
        {
          title: 'Collect every value and sort them',
          code: {
            javascript: `function secondSmallest(top) {
  const values = []
  collect(top, values)
  if (values.length < 2) {
    return null
  }
  values.sort((a, b) => a - b)
  return values[1]
}

function collect(node, values) {
  if (node === null) {
    return
  }
  values.push(node.value)
  collect(node.left, values)
  collect(node.right, values)
}

// Helpers: do not change these.
function makeTree(values) {
  const nodes = []
  for (const value of values) {
    if (value === null) {
      nodes.push(null)
    } else {
      nodes.push({ value: value, left: null, right: null })
    }
  }
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] !== null && 2 * i + 1 < nodes.length) {
      nodes[i].left = nodes[2 * i + 1]
    }
    if (nodes[i] !== null && 2 * i + 2 < nodes.length) {
      nodes[i].right = nodes[2 * i + 2]
    }
  }
  if (nodes.length === 0) {
    return null
  }
  return nodes[0]
}

function secondSmallestOf(values) {
  return secondSmallest(makeTree(values))
}
`,
          },
          explanation: 'The brute force answer: a pre-order walk gathers every value, they are sorted, and index 1 is the second smallest. It works on any tree, but ignores what the heap property gives you for free.',
          complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the values.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'heap-insert',
    input: { values: [7, 3, 9, 1, 5], kind: 'min' },
    intro: 'The worked example: 7, 3, 9, 1 and 5 go into a min-heap one at a time. Watch each new value land at the bottom and swap with its parent while it is smaller. The heap is also drawn as an array, which the next lesson explains.',
  },

  experiment: {
    visualizer: 'heap-lab',
    input: { start: [7, 3, 9, 1, 5], operations: ['peek', 'insert', 'extract'], operation: 'peek' },
    intro: 'Your own min-heap, made from 7, 3, 9, 1 and 5. Each operation is counted beside an array in no order doing the same job.',
    tasks: [
      'Read the smallest. Predict which value comes back, and how many steps the heap and the array each need. Then run it.',
      'Insert 0. Predict how many swaps it makes on its way up, then check.',
      'Insert 50, bigger than everything. Predict how many comparisons and swaps it needs.',
      'Take the smallest three times, saying before each run which value comes out. Is it ever the value that went in first?',
    ],
  },

  quiz: [
    {
      id: 'heaps-intro-quiz-which',
      type: 'choice',
      question: 'Which of these trees is a min-heap?',
      options: [
        { text: '2 on top, with children 4 and 3; 4 has children 9 and 4.', correct: true, why: 'Every parent is no bigger than its children, and equal values are allowed.' },
        { text: '5 on top, with children 3 and 8.', why: '3 is smaller than its parent 5, so the smallest is not on top.' },
        { text: '1 on top, with children 6 and 2; 6 has children 4 and 9.', why: '4 is smaller than its parent 6. The rule must hold at every link, not only at the top.' },
        { text: '9 on top, with children 7 and 8; 7 has children 1 and 5.', why: 'Every parent here is bigger than its children: that is a max-heap.' },
      ],
    },
    {
      id: 'heaps-intro-quiz-certain',
      type: 'choice',
      question: 'A min-heap holds the values 1 to 7. Which of these can you be sure of without looking?',
      options: [
        { text: '1 is at the root node.', correct: true, why: 'The heap property puts the smallest value on top; nothing else is promised.' },
        { text: '2 is the left child of the root node.', why: '2 is a child of the root node, but it can be on either side.' },
        { text: '7 is in the rightmost leaf node.', why: '7 is in some leaf node, but the rule does not say which.' },
        { text: 'Each level holds bigger values than the level above it.', why: 'The rule only compares a parent with its own children, so 3 can sit lower than 6.' },
      ],
    },
    {
      id: 'heaps-intro-quiz-scan',
      type: 'output',
      question: 'This is the slow way to keep a priority queue: an array in no order. What does it print?',
      code: {
        javascript: `const waiting = [4, 2, 5, 2]
let next = 0
for (let i = 1; i < waiting.length; i++) {
  if (waiting[i] < waiting[next]) {
    next = i
  }
}
console.log(next + ' ' + waiting[next])
`,
      },
      answer: ['1 2'],
      why: 'The loop keeps the position of the smallest value. The 2 at position 1 is found first; the 2 at position 3 is only equal, not smaller, so next stays 1.',
    },
    {
      id: 'heaps-intro-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap with a whole number that makes this tree a min-heap, so that the program prints true.',
      code: {
        javascript: `function makeNode(value, left, right) {
  return { value: value, left: left, right: right }
}

function isMinHeap(node) {
  if (node === null) {
    return true
  }
  for (const child of [node.left, node.right]) {
    if (child !== null && child.value < node.value) {
      return false
    }
  }
  return isMinHeap(node.left) && isMinHeap(node.right)
}

const heap = makeNode(2, makeNode(___, makeNode(4, null, null), makeNode(6, null, null)), makeNode(8, null, null))
console.log(isMinHeap(heap))
`,
      },
      answers: ['2', '3', '4'],
      prints: ['true'],
      why: 'The gap is a child of 2, so it must be at least 2, and the parent of 4 and 6, so at most 4. Equal values are allowed, so 2, 3 and 4 all work.',
    },
    {
      id: 'heaps-intro-quiz-max',
      type: 'bug',
      question: 'This should check that the tree is a max-heap, and print true. It prints false. Which line is wrong?',
      code: {
        javascript: `function makeNode(value, left, right) {
  return { value: value, left: left, right: right }
}

function isMaxHeap(node) {
  if (node === null) {
    return true
  }
  for (const child of [node.left, node.right]) {
    if (child !== null && child.value < node.value) {
      return false
    }
  }
  return isMaxHeap(node.left) && isMaxHeap(node.right)
}

const heap = makeNode(9, makeNode(5, makeNode(1, null, null), makeNode(3, null, null)), makeNode(8, null, null))
console.log(isMaxHeap(heap))
`,
      },
      line: 10,
      fixed: {
        javascript: `function makeNode(value, left, right) {
  return { value: value, left: left, right: right }
}

function isMaxHeap(node) {
  if (node === null) {
    return true
  }
  for (const child of [node.left, node.right]) {
    if (child !== null && child.value > node.value) {
      return false
    }
  }
  return isMaxHeap(node.left) && isMaxHeap(node.right)
}

const heap = makeNode(9, makeNode(5, makeNode(1, null, null), makeNode(3, null, null)), makeNode(8, null, null))
console.log(isMaxHeap(heap))
`,
      },
      fixedPrints: ['true'],
      why: 'That line is the min-heap check. In a max-heap every child is smaller than its parent, so the first child fails. A max-heap is broken only by a child bigger than its parent.',
    },
    {
      id: 'heaps-intro-quiz-add',
      type: 'order',
      question: 'Put the steps of adding a value to a min-heap in order.',
      steps: [
        'Put the new value in the next free place at the bottom of the tree.',
        'Compare it with its parent.',
        'If it is smaller than its parent, swap the two.',
        'Repeat from its new place until it is not smaller than its parent, or it is on top.',
      ],
      why: 'The value must be in the tree before it has a parent to compare with, and each swap gives it a new parent to compare with.',
    },
  ],

  takeaways: [
    'A priority queue lets you add items in any order and always take out the most urgent next.',
    'A heap is a binary tree that keeps the heap property: every parent is above its children.',
    'A min-heap has its smallest value at the root node, a max-heap its largest; reading it takes one step.',
    'A heap is not sorted: only the top is certain.',
    'Adding a value or taking the top moves one value at most about log₂ n levels, which beats both an array in no order and a sorted array.',
  ],

  related: [
    { lesson: 'heap-as-an-array', why: 'The tidy shape of a heap, and how it lives in a plain array.' },
    { lesson: 'heap-insert-and-extract', why: 'Adding a value and taking the top, written as code.' },
    { lesson: 'queues', why: 'The first-in, first-out queue that a priority queue changes.' },
    { lesson: 'binary-trees', why: 'The trees a heap is made of.' },
  ],
}
