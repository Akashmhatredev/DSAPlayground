// Lesson 2 of "Heaps and priority queues". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'heap-as-an-array',
  module: 'heaps',
  title: 'A heap is an array',
  summary:
    'A heap always has the shape of a complete binary tree, so its values fit in an array level by level with no gaps, and a little arithmetic on a position finds its parent and its children without a single pointer.',

  terms: [
    {
      term: 'complete binary tree',
      meaning: 'A binary tree whose levels are all full except perhaps the last, and whose last level is filled from the left with no gaps.',
    },
  ],

  intro: [
    'The last lesson drew a heap as a tree of nodes, each with pointers to its children. Yet the demonstration also drew it as a plain array, and its code worked on the array alone, with no nodes at all.',
    'This lesson explains how a tree can be an array, and why it always works for a heap. It rests on the shape every heap keeps. Once you see it, you can find the parent and the children of any value with a little arithmetic on its position.',
  ],

  why: [
    'Nodes with pointers cost memory: every node holds two pointers as well as its value, and each node is a separate object. A heap follows those pointers all the time, because every insert and every take moves along a line of parents and children.',
    'An array has none of that. Its values sit side by side, any position can be read in one step, and adding at the end is a push. If a tree can live in an array without losing track of who is whose parent, it is smaller and simpler. For a heap it can.',
  ],

  analogy: [
    'Go back to the hospital waiting room, and number the chairs 0, 1, 2 and so on. Patients always fill them in order, so there is never an empty chair between two full ones. The most urgent patient sits in chair 0.',
    'The nurse’s chart is a heap, and it is drawn on the chairs themselves. The two patients who come right under chair 0 sit in chairs 1 and 2. Under chair 1 come chairs 3 and 4, under chair 2 come 5 and 6, and so on. Nobody needs a note saying who is under whom: the chair number alone tells the nurse, with a little arithmetic.',
  ],

  beginner: [
    'A **complete binary tree** is a binary tree whose levels are all full, except perhaps the last one, and whose last level is filled from the left with no gaps. Every heap has this shape, because of where values go: a new value always takes the next free place on the bottom level, from the left, and a new level starts only when one is full. Taking the top, in the next lesson, always removes the last place.',
    'A perfect binary tree, with every level full, is complete. A full binary tree, where every node has 0 or 2 children, need not be: its last level can have gaps.',
    'Now number the places level by level, left to right, starting from 0: the root node is 0, the next level is 1 and 2, the one after is 3, 4, 5 and 6. That is the order of a level-order traversal. In a complete tree the numbers 0 to n − 1 are all used, with no gaps, so each value can sit at that index of an array.',
    'Two rules then connect the places:',
    {
      type: 'list',
      items: [
        'The children of position i are at 2 × i + 1 (the left child) and 2 × i + 2 (the right child).',
        'The parent of position i is at Math.floor((i − 1) / 2), for every position except 0.',
      ],
    },
    'Take the heap [1, 3, 2, 7, 5, 9]:',
    {
      type: 'list',
      items: [
        'Position 0 holds 1, the root node. Its children are at 1 and 2: 3 and 2.',
        'Position 1 holds 3. Its children are at 3 and 4: 7 and 5.',
        'Position 2 holds 2. Its children would be at 5 and 6, but 6 is past the end, so 2 has one child: 9, a left child.',
        'Positions 3, 4 and 5 have children only at 7 or beyond, past the end: they are leaf nodes.',
        'Going up, the parent of position 4 is Math.floor(3 / 2) = Math.floor(1.5) = 1, and the parent of position 5 is Math.floor(4 / 2) = 2.',
      ],
    },
    'Checking the heap property is now one loop. Every link joins a position to its parent, so visit each position from 1 to the end once and compare it with its parent: 3 and 2 against 1, 7 and 5 against 3, 9 against 2. None is smaller than its parent, so this is a min-heap.',
    {
      type: 'code',
      code: {
        javascript: `const heap = [1, 3, 2, 7, 5, 9]

for (let i = 0; i < heap.length; i++) {
  const left = 2 * i + 1
  const right = 2 * i + 2
  if (right < heap.length) {
    console.log(heap[i] + ' over ' + heap[left] + ' and ' + heap[right])
  } else if (left < heap.length) {
    console.log(heap[i] + ' over ' + heap[left])
  }
}
`,
      },
      caption: 'Prints 1 over 3 and 2, then 3 over 7 and 5, then 2 over 9.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the waiting room',
      text: 'The chairs are the array and the chair numbers are the positions. Because no chair is ever left empty in the middle, the patient in chair i always has the patients in chairs 2i + 1 and 2i + 2 under them.',
    },
  ],

  technical: [
    'Why 2i + 1? The places are numbered in level order, and children are numbered in the same order as their parents. Before the children of position i come the root node, position 0, which is nobody’s child, and the two children of each of positions 0 to i − 1: 2i places. So the left child of i is place 2i + 1, and the right child is the next one, 2i + 2.',
    'Going back, both children give the same parent: (2i + 1 − 1) / 2 is exactly i, and (2i + 2 − 1) / 2 is i + 0.5, which Math.floor turns into i. In JavaScript `/` always divides exactly, so without Math.floor, position 4 would look for its parent at 1.5, and `items[1.5]` is undefined. Position 0 has no parent: Math.floor(-1 / 2) is -1, which is why a check starts at position 1.',
    'Many books number from 1 instead. Then the children of i are 2i and 2i + 1, and the parent is Math.floor(i / 2). It is the same tree; the formulas shift by one.',
    'Height: a complete binary tree with n nodes has a height of Math.floor(log₂ n) links: 0 for one node, 1 for 2 or 3 nodes, 2 for 4 to 7, 3 for 8 to 15. Each new level doubles the room, so a million values need a height of only 19. Some books count the levels instead, which gives one more. Every line from the top to a leaf node is that short, which keeps heap operations quick.',
    'Any array, read this way, is a complete binary tree. What makes it a heap is the heap property on top of the shape. Checking takes at most n − 1 comparisons, one per position after the first, and can stop at the first broken pair. An empty array and an array of one value are heaps. A sorted array, smallest first, is always a min-heap, because each parent comes before its children; most min-heaps are not sorted.',
    'Python’s `heapq` works on an ordinary list in exactly this way, and Java’s `PriorityQueue` keeps its heap in an array with the children of position n at 2n + 1 and 2n + 2.',
  ],

  figures: [
    {
      figure: 'heap-positions',
      caption:
        'The min-heap [1, 3, 2, 7, 5, 9] drawn twice: as a tree with each position beside its node, and as an array. The children of position i are at 2i + 1 and 2i + 2, so the children of position 1 are at 3 and 4.',
    },
  ],

  walkthrough: {
    intro: 'The heap property checked on an array in one pass: each position after the first is compared with its parent. It runs on the worked example, on an array with one broken pair, and on an empty array.',
    code: {
      javascript: `function isMinHeap(items) {
  for (let i = 1; i < items.length; i++) {
    const parent = Math.floor((i - 1) / 2)
    if (items[parent] > items[i]) {
      return false
    }
  }
  return true
}

console.log(isMinHeap([1, 3, 2, 7, 5, 9]))
console.log(isMinHeap([1, 3, 2, 7, 0, 9]))
console.log(isMinHeap([]))
`,
    },
    steps: [
      { lines: [11], text: 'Check the worked example first.' },
      { lines: [1, 2], text: 'The loop starts at position 1: position 0, the root node, has no parent.' },
      { lines: [3], text: 'Position 1 holds 3. Its parent is Math.floor(0 / 2) = 0, holding 1.' },
      { lines: [4, 6], text: '1 is not bigger than 3, so this pair keeps the rule and line 5 does not run.' },
      { lines: [2, 6], text: 'Positions 2 to 5 are checked the same way: 2 against 1, 7 and 5 against 3, 9 against 2. All keep the rule.' },
      { lines: [8], text: 'The loop ends without a broken pair, so the function returns true, and line 11 prints it.' },
      { lines: [12], text: 'The second array has 0 at position 4.' },
      { lines: [2, 5], text: 'Positions 1 to 3 pass. At position 4 the parent is Math.floor(3 / 2) = 1, holding 3, which is bigger than 0: return false at once. Position 5 is never looked at, and line 12 prints false.' },
      { lines: [13], text: 'Now check an empty array.' },
      { lines: [2, 8], text: 'The loop condition 1 < 0 is false straight away, so the function returns true: an empty heap breaks no rule. Line 13 prints true.' },
    ],
    output: ['true', 'false', 'true'],
  },

  complexity: {
    time: {
      summary: 'One comparison for each position after the first, stopping early at a broken pair.',
      best: 'The value at position 1 is already smaller than the root node: one comparison settles it.',
      average: 'When a pair is broken, it is somewhere in the middle on average, so about half the positions are checked.',
      worst: 'The array is a heap, so every one of the n − 1 positions after the first is compared with its parent.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Every link of the tree joins one position to its parent, and there are n − 1 links in a tree of n nodes.',
        'Finding a parent is one subtraction, one division and one Math.floor: a fixed amount of work.',
        'So the check does a fixed amount of work for each position, at most n − 1 times.',
      ],
    },
    space: {
      summary: 'Two positions, i and parent, however long the array is.',
      growth: 'constant',
      why: ['No pointers and no copy are needed: parents and children are worked out from positions. The array itself is the input.'],
    },
  },

  prosCons: {
    pros: [
      'No pointers: a heap of n values is n places in an array, and nothing else.',
      'The parent and the children of any position are found with a little arithmetic, in one step.',
      'Adding at the end and removing from the end are a push and a pop, which keep the tree complete.',
    ],
    cons: [
      'It only works because the shape is complete. A tree with gaps would leave empty places in the array.',
      'Finding any value other than the top still means looking through the array.',
      'The formulas are easy to get wrong by one, especially when mixing books that count from 0 and from 1.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting Math.floor',
      text: 'Without Math.floor, half the positions look for a parent at a place like 1.5. `items[1.5]` is undefined, every comparison with it is false, and those positions are never really checked.',
      wrong: {
        javascript: `function isMinHeap(items) {
  for (let i = 1; i < items.length; i++) {
    const parent = (i - 1) / 2
    if (items[parent] > items[i]) {
      return false
    }
  }
  return true
}

console.log(isMinHeap([1, 3, 2, 7, 0, 9]))
`,
      },
      right: {
        javascript: `function isMinHeap(items) {
  for (let i = 1; i < items.length; i++) {
    const parent = Math.floor((i - 1) / 2)
    if (items[parent] > items[i]) {
      return false
    }
  }
  return true
}

console.log(isMinHeap([1, 3, 2, 7, 0, 9]))
`,
      },
    },
    {
      title: 'Using the formulas for numbering from 1',
      text: 'With positions from 0, the children of i are at 2i + 1 and 2i + 2. Writing 2i and 2i + 1 makes position 0 its own child, and every other position points at the wrong values.',
    },
    {
      title: 'Thinking any tree fits in an array this way',
      text: 'The formulas need a complete binary tree. A long thin tree of 4 nodes that only ever go right would sit at positions 0, 2, 6 and 14: 15 places for 4 values.',
    },
  ],

  applications: [
    {
      title: 'Heaps in standard libraries',
      text: 'Python’s heapq module keeps a heap in an ordinary list, and Java’s PriorityQueue keeps its heap in an array, both with these formulas. Nothing but the values is stored.',
    },
    {
      title: 'Building trees from a list of values',
      text: 'The makeTree helper in the trees lessons reads its level-order values with these same formulas: the children of the value at position i are at 2i + 1 and 2i + 2.',
    },
  ],

  interview: [
    {
      id: 'heap-as-an-array-why',
      level: 'beginner',
      type: 'concept',
      question: 'Why can a heap be stored in an array without pointers, when a binary search tree usually cannot?',
      expects:
        'A heap is always a complete binary tree, so level-order numbering uses positions 0 to n − 1 with no gaps, and children and parents are found by arithmetic. A binary search tree can have any shape, and its gaps would leave empty places, up to 2^h for a height of h.',
      approach: 'Start from the shape each one keeps, and what a gap would do.',
      steps: [
        'Number the places of a tree level by level from 0.',
        'In a complete tree every number up to n − 1 is used, so the array has no holes.',
        'The children of i are at 2i + 1 and 2i + 2, the parent at Math.floor((i − 1) / 2).',
        'A binary search tree takes its shape from the order of inserts and can be long and thin.',
      ],
      why: 'The array works exactly when the tree has no gaps, and a heap guarantees that.',
      alternatives: [],
      hints: ['What shape does every heap have?', 'What would a missing node in the middle do to the array?'],
      followUps: ['How would you find the last position that has a child?'],
    },
    {
      id: 'heap-as-an-array-family',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const heap = [2, 4, 3, 8, 5, 6, 7, 9]
const i = 3
console.log(heap[Math.floor((i - 1) / 2)])
console.log(heap[2 * i + 1])
console.log(heap[2 * i + 2])
`,
      },
      expects: 'Position 3 holds 8. Its parent is position 1, holding 4. Its left child is position 7, holding 9. Its right child would be position 8, past the end, so it prints undefined.',
      approach: 'Work out the three positions first, then read the array.',
      steps: ['Parent: Math.floor(2 / 2) = 1, which holds 4.', 'Left child: 2 × 3 + 1 = 7, which holds 9.', 'Right child: 2 × 3 + 2 = 8, but the array ends at 7: undefined.'],
      why: 'Reading past the end of an array gives undefined, which is why real code checks a child position against the length first.',
      alternatives: [],
      hints: ['How many values does the array hold?', 'The array holds 8 values, at positions 0 to 7. What does reading position 8 give?'],
      followUps: ['Which positions of this heap are leaf nodes?'],
    },
    {
      id: 'heap-as-an-array-level',
      level: 'intermediate',
      type: 'coding',
      question: 'A heap is stored in an array. Write `levelOf(heap, d)`, which returns the values on level d, where the root node is level 0, as an array.',
      expects: 'Level d starts at position 2^d − 1 and holds up to 2^d values. Work out the start with a loop, then slice. The last level may be shorter, and a level past the end gives an empty array.',
      approach: 'List the first position of each level: 0, 1, 3, 7, 15. How does each come from the one before?',
      steps: [
        'Start with start = 0 and width = 1 for level 0.',
        'For each level down, add width to start and double width.',
        'Return `heap.slice(start, start + width)`; slice stops at the end of the array by itself.',
      ],
      code: {
        javascript: `function levelOf(heap, d) {
  let start = 0
  let width = 1
  for (let level = 0; level < d; level++) {
    start = start + width
    width = width * 2
  }
  return heap.slice(start, start + width)
}

console.log(levelOf([1, 3, 2, 7, 5, 9], 1))
console.log(levelOf([1, 3, 2, 7, 5, 9], 2))
`,
      },
      why: 'Each level of a complete tree holds twice as many places as the one above it, and the levels follow one another in the array.',
      complexity: { time: 'O(d + w) for a level of w values.', space: 'O(w) for the values returned.' },
      alternatives: ['Walk down the left children from position 0, d times, to find the start: 2i + 1 each time.'],
      hints: [
        'How many places do levels 0 to d − 1 hold together?',
        'Level d starts after 1 + 2 + 4 + … places, and holds twice as many places as the level above it. `slice` stops at the end of the array for you.',
      ],
      run: {
        kind: 'function',
        functionName: 'levelOf',
        starter: {
          javascript: `function levelOf(heap, d) {
  // Return the values on level d as an array; the root node is level 0.
  return []
}
`,
        },
        tests: [
          { args: [[1, 3, 2, 7, 5, 9], 0], returns: [1] },
          { args: [[1, 3, 2, 7, 5, 9], 1], returns: [3, 2] },
          { args: [[1, 3, 2, 7, 5, 9], 2], returns: [7, 5, 9] },
          { args: [[1, 3, 2, 7, 5, 9], 3], returns: [] },
          { args: [[], 0], returns: [] },
          { args: [[1, 2, 3, 4, 5, 6, 7, 8], 3], returns: [8] },
        ],
      },
      followUps: ['Which level is position 100 on?'],
    },
  ],

  exercises: [
    {
      id: 'heap-as-an-array-max',
      title: 'Is it a max-heap?',
      level: 'beginner',
      kind: 'function',
      functionName: 'isMaxHeap',
      prompt: ['Write `isMaxHeap(items)`, which returns true if the array is a max-heap, every parent no smaller than its children, and false if not. Use the positions: no pointers.'],
      examples: [
        { input: 'isMaxHeap([9, 5, 8, 1, 3])', output: 'true' },
        { input: 'isMaxHeap([9, 5, 8, 1, 7, 2])', output: 'false', note: '7, at position 4, is bigger than its parent 5, at position 1.' },
      ],
      constraints: ['items holds 0 to 50 whole numbers, which may repeat.'],
      starter: {
        javascript: `function isMaxHeap(items) {
  // Your code here
  return true
}
`,
      },
      tests: [
        { args: [[9, 5, 8, 1, 3]], returns: true },
        { args: [[]], returns: true },
        { args: [[4]], returns: true },
        { args: [[5, 5, 5]], returns: true },
        { args: [[1, 2, 3]], returns: false },
        { args: [[9, 5, 8, 1, 3, 9]], returns: false },
      ],
      hints: [
        'Every position except 0 has exactly one parent.',
        'Loop i from 1 to the end, and compare items[i] with items[Math.floor((i - 1) / 2)].',
        'Return false as soon as a child is bigger than its parent; return true after the loop.',
      ],
      solutions: [
        {
          title: 'Each position against its parent',
          code: {
            javascript: `function isMaxHeap(items) {
  for (let i = 1; i < items.length; i++) {
    const parent = Math.floor((i - 1) / 2)
    if (items[i] > items[parent]) {
      return false
    }
  }
  return true
}
`,
          },
          explanation: 'Every link joins a position to its parent, so comparing each position after the first with its parent checks every link once. The last test breaks the rule at the very last position, which this loop reaches.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Each parent against its children',
          code: {
            javascript: `function isMaxHeap(items) {
  for (let i = 0; i < items.length; i++) {
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < items.length && items[child] > items[i]) {
        return false
      }
    }
  }
  return true
}
`,
          },
          explanation: 'The same links, looked at from the other end: each position checks the children that exist. It reads every link once too, but must check that each child position is inside the array.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'heap-as-an-array-height',
      title: 'How tall is a heap?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'heapHeight',
      prompt: [
        'Write `heapHeight(n)`, which returns the height of a complete binary tree with n nodes, counted in links: 0 for a single node, -1 for an empty tree.',
        'The last level is filled from the left, so the deepest place is always down the left side: positions 0, 1, 3, 7 and so on.',
      ],
      examples: [
        { input: 'heapHeight(6)', output: '2' },
        { input: 'heapHeight(0)', output: '-1' },
      ],
      constraints: ['n is a whole number from 0 to 1000000.'],
      starter: {
        javascript: `function heapHeight(n) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [0], returns: -1 },
        { args: [1], returns: 0 },
        { args: [3], returns: 1 },
        { args: [4], returns: 2 },
        { args: [8], returns: 3 },
        { args: [1000000], returns: 19 },
      ],
      hints: [
        'Walk down the left side: start at position 0 and go to 2 × i + 1 while that position is less than n.',
        'Count the steps. An empty tree has no position 0 at all, so handle n = 0 first.',
      ],
      solutions: [
        {
          title: 'Walk down the left side',
          code: {
            javascript: `function heapHeight(n) {
  if (n === 0) {
    return -1
  }
  let i = 0
  let height = 0
  while (2 * i + 1 < n) {
    i = 2 * i + 1
    height = height + 1
  }
  return height
}
`,
          },
          explanation: 'The last level is filled from the left, so the deepest place is always on the left side. Each step to a left child goes down one link.',
          complexity: { time: 'O(log n).', space: 'O(1).' },
        },
        {
          title: 'Halve until one is left',
          code: {
            javascript: `function heapHeight(n) {
  let height = -1
  while (n > 0) {
    n = Math.floor(n / 2)
    height = height + 1
  }
  return height
}
`,
          },
          explanation: 'Each level holds twice as many places as the one above, so halving n, rounding down, removes one level each time. Counting the halvings until nothing is left gives Math.floor(log₂ n).',
          complexity: { time: 'O(log n).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'heap-check',
    input: { items: [1, 3, 2, 7, 5, 9], kind: 'min' },
    intro: 'The worked example: each position from 1 onwards is compared with its parent at Math.floor((i − 1) / 2). Watch the tree and the array mark the same two values at every step.',
  },

  experiment: {
    visualizer: 'heap-check',
    intro: 'Type your own array and check whether it is a heap, with the smallest or the largest on top. Each position is compared with its parent once.',
    tasks: [
      'Change the 5 at position 4 to 0. Predict at which position the check stops, and how many comparisons it makes. Then run it.',
      'Use the preset where a sorted array is checked as a min-heap. Predict the answer, then switch to the largest on top and predict again.',
      'Check an empty array and an array of one value. Predict how many comparisons each needs.',
      'Type eight values that you think form a max-heap, and choose the largest on top. Predict which pair the check looks at last, then run it.',
    ],
  },

  quiz: [
    {
      id: 'heap-as-an-array-quiz-complete',
      type: 'choice',
      question: 'Which of these trees is a complete binary tree?',
      options: [
        { text: 'Three full levels, then two nodes at the far left of the fourth.', correct: true, why: 'Every level but the last is full, and the last is filled from the left.' },
        { text: 'Three full levels, then two nodes at the far right of the fourth.', why: 'The last level has gaps on its left, so the array would have empty places.' },
        { text: 'A root node with only a right child.', why: 'The left place of the second level is empty while the right one is filled.' },
        { text: 'Two full levels, then a third whose first place is empty and the other three filled.', why: 'The last level must be filled from the left without gaps.' },
      ],
    },
    {
      id: 'heap-as-an-array-quiz-family',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const heap = [5, 8, 6, 9, 12, 7]
const i = 2
console.log(heap[2 * i + 1])
console.log(heap[Math.floor((i - 1) / 2)])
`,
      },
      answer: ['7', '5'],
      why: 'Position 2 holds 6. Its left child is at 2 × 2 + 1 = 5, holding 7. Its parent is at Math.floor(1 / 2) = 0, holding 5.',
    },
    {
      id: 'heap-as-an-array-quiz-left',
      type: 'blank',
      question: 'Fill in the gap with the position of the left child of i, so that the program walks down the left side of the heap and prints 1, then 3, then 7.',
      code: {
        javascript: `const heap = [1, 3, 2, 7, 5, 9]
let i = 0
while (i < heap.length) {
  console.log(heap[i])
  i = ___
}
`,
      },
      answers: ['2 * i + 1', '2*i+1', '2 * i+1', '2*i + 1', 'i * 2 + 1', 'i*2+1', '1 + 2 * i'],
      prints: ['1', '3', '7'],
      why: 'Following left children goes 0, 1, 3, then 7, which is past the end. So it prints 1, 3 and 7, the left side of the tree.',
    },
    {
      id: 'heap-as-an-array-quiz-last',
      type: 'bug',
      question: 'This should print false: the 0 at the end is smaller than its parent. It prints true. Which line is wrong?',
      code: {
        javascript: `function isMinHeap(items) {
  for (let i = 1; i < items.length - 1; i++) {
    const parent = Math.floor((i - 1) / 2)
    if (items[parent] > items[i]) {
      return false
    }
  }
  return true
}

console.log(isMinHeap([1, 3, 2, 7, 5, 0]))
`,
      },
      line: 2,
      fixed: {
        javascript: `function isMinHeap(items) {
  for (let i = 1; i < items.length; i++) {
    const parent = Math.floor((i - 1) / 2)
    if (items[parent] > items[i]) {
      return false
    }
  }
  return true
}

console.log(isMinHeap([1, 3, 2, 7, 5, 0]))
`,
      },
      fixedPrints: ['false'],
      why: 'The loop stops one position early, so the last value is never compared with its parent. Every position from 1 to the end has a parent and must be checked.',
    },
    {
      id: 'heap-as-an-array-quiz-parent',
      type: 'order',
      question: 'Put the steps of finding the parent of position 6 in order.',
      steps: ['Take one away: 6 − 1 = 5.', 'Divide by 2: 2.5.', 'Round down with Math.floor: 2.', 'Read the value at position 2.'],
      why: 'Math.floor((i − 1) / 2) works from the inside out: subtract, divide, round down, and only then is there a position to read.',
    },
    {
      id: 'heap-as-an-array-quiz-height',
      type: 'choice',
      question: 'A complete binary tree has 20 nodes. What is its height, counted in links?',
      options: [
        { text: '4', correct: true, why: 'Levels 0 to 3 hold 15 nodes, so nodes 16 to 20 start level 4. Math.floor(log₂ 20) is 4.' },
        { text: '5', why: 'That counts the levels, the nodes on the longest line, not the links between them.' },
        { text: '3', why: 'A height of 3 holds at most 15 nodes, and there are 20.' },
        { text: '19', why: 'That is the height of a tree that is one long line. A complete tree fills each level before starting the next.' },
      ],
    },
  ],

  takeaways: [
    'A complete binary tree has every level full except perhaps the last, which is filled from the left.',
    'Every heap is a complete binary tree, so its values fit in an array level by level with no gaps.',
    'The children of position i are at 2i + 1 and 2i + 2; its parent is at Math.floor((i − 1) / 2).',
    'Checking the heap property is one pass: compare each position after the first with its parent.',
    'A complete tree of n nodes has a height of Math.floor(log₂ n) links, about 19 for a million values.',
  ],

  related: [
    { lesson: 'heap-insert-and-extract', why: 'Adding and taking the top, using these formulas.' },
    { lesson: 'binary-trees', why: 'Full and perfect binary trees, next to the complete one.' },
    { lesson: 'tree-traversal-level-order', why: 'The level-order numbering the array follows.' },
    { lesson: 'arrays-intro', why: 'Positions counted from 0, read in one step.' },
  ],
}
