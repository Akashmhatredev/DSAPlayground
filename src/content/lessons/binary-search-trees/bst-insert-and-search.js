// Lesson 2 of "Binary search trees". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'bst-insert-and-search',
  module: 'binary-search-trees',
  title: 'Searching and inserting in a binary search tree',
  summary:
    'To insert a value, follow the path a search for it would take and link a new node into the empty place where it ends; the order the values arrive in decides the shape of the tree, and so its speed.',

  terms: [
    {
      term: 'degenerate tree',
      meaning: 'A tree in which every node has at most one child, so it is one long line, as tall as it has nodes. Searching it is no faster than walking a linked list.',
    },
  ],

  intro: [
    'The first lesson searched a binary search tree that was already built. This one builds it. To insert a value, you search for it: follow the path the search would take, and where that path runs into an empty place, link a new node there. Nothing else moves.',
    'That simple rule has a catch. The same values, put in in a different order, make trees of very different shapes, and the shape decides how fast every later search will be.',
  ],

  why: [
    'A binary search tree is only useful if it can grow. Names are added to a contact list and times to a calendar, and each new value must land exactly where a later search will look for it.',
    'A sorted array pays for every insert by shifting the items after the new one. A binary search tree changes one link, at the bottom of a path. So the cost of an insert is the length of that path, and the real question becomes how long paths get: the question of the tree’s shape.',
  ],

  analogy: [
    'Back on the hillside, a new player arrives with a card. They play the game exactly as a searcher would, from the top: smaller goes left, larger goes right. When they reach a fork where nobody is standing, they stay there, and from then on everyone who passes that way compares with them. A player whose number is already taken meets its holder on the way down and goes home.',
    'Now imagine the players arrive in the order of their cards: 1, then 2, then 3, and so on. Each newcomer is larger than everyone already there, so each walks right at every fork, past all the others, to the far end. The game turns into one long line down the hill, and the last player had to pass every other player to find a place.',
  ],

  beginner: [
    'To insert a value, start at the root node and do what a search would do: go left if the new value is smaller, right if it is bigger. When the way you want to go is empty, put a new node there. It becomes a leaf node, and no other node moves.',
    'Take the tree built from 8, 3, 10, 1, 6 and 14, and insert 7:',
    {
      type: 'list',
      ordered: true,
      items: ['7 is smaller than 8: go left, to 3.', '7 is bigger than 3: go right, to 6.', '7 is bigger than 6, and 6 has no right child. The new node 7 becomes the right child of 6.'],
    },
    'Three looks and one new link. If the value is already in the tree, the walk finds it and nothing changes, because this module keeps each value once. A whole tree is built the same way: the first value goes into an empty tree and becomes the root node, and every later value walks down to its own empty place.',
    'Now the catch. Build a tree from 4, 2, 6, 1, 3, 5, 7. 4 is the root node, 2 and 6 go below it, and 1, 3, 5 and 7 fill the next level: height 2, every level full. Build it from the same values sorted, 1, 2, 3, 4, 5, 6, 7. Each value is bigger than all before it, so each goes right at every node, and the result is one long line of height 6. A tree like that, where every node has at most one child, is a **degenerate tree**.',
    {
      type: 'code',
      code: {
        javascript: `function looks(root, target) {
  let count = 0
  let node = root
  while (node !== null) {
    count = count + 1
    if (target === node.value) {
      return count
    }
    if (target < node.value) {
      node = node.left
    } else {
      node = node.right
    }
  }
  return count
}

const bushy = makeBST([4, 2, 6, 1, 3, 5, 7])
const line = makeBST([1, 2, 3, 4, 5, 6, 7])
console.log(looks(bushy, 7))
console.log(looks(line, 7))

// Helper: build a binary search tree by putting each value in its place.
function makeBST(values) {
  let root = null
  for (const value of values) {
    root = place(root, value)
  }
  return root
}

function place(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = place(node.left, value)
  } else if (value > node.value) {
    node.right = place(node.right, value)
  }
  return node
}
`,
      },
      caption: 'Prints 3, then 7.',
    },
    'Finding 7 takes 3 looks in the bushy tree and 7 in the degenerate one, which is exactly as slow as walking a linked list from its head node. The helper at the bottom inserts each value in turn; the precise version below explains how it works.',
    {
      type: 'callout',
      kind: 'warning',
      title: 'Sorted input is common',
      text: 'Order numbers that count up, and times that only move forward, arrive already sorted. Inserted one by one into a plain binary search tree, they build a degenerate tree.',
    },
  ],

  technical: [
    'Insert, exactly: if the tree is empty, the new node is the whole tree. Otherwise walk from the root node and compare at each node. Equal means the value is already there: stop. Smaller means go left and bigger means go right; if that child is `null`, link the new node there and stop. Exactly one link changes, from `null` to the new node, and the tree is still a binary search tree, because the new value sits where every comparison on its path sent it.',
    'Insert can also be written recursively, and the shape is worth learning because deleting uses it too. `place(node, value)` in the helper returns the subtree with the value added. An empty subtree returns a new node. Otherwise the call stores its answer back into the side it went to, `node.left = place(node.left, value)`, and returns the node. On every level but the bottom one, that rewrites a link with the node it already held; at the bottom, `null` becomes the new node.',
    'Search and insert cost one look per level of their path, so at most the height plus 1. Each full level holds twice as many nodes as the one above, 1, 2, 4, 8 and so on, so n nodes need a height of at least about log₂ n: 1,000 values fit in 10 levels (height 9, room for 1,023), and a million in 20. A degenerate tree has height n − 1.',
    'The shape depends only on the order the values arrive in. Values in a random order usually give a bushy tree whose height is a small multiple of log₂ n. Values sorted forwards or backwards give a degenerate tree, and so do orders that zig-zag inwards, such as 5, 1, 4, 2, 3, where each new value lands between the last two.',
    'Repeats need a rule. This module ignores a value that is already there. A tree that must keep them can store a count in each node, or always send equal values to the same side.',
    'In JavaScript the tree is reached only through its root node. An insert into an empty tree creates the root node, so insert returns the root node and the caller must store it: `root = insert(root, 7)`. Forgetting that assignment leaves the tree empty for ever.',
  ],

  figures: [
    {
      figure: 'insert-order',
      caption:
        'The same seven values inserted in two orders. 4, 2, 6, 1, 3, 5, 7 make a bushy tree of height 2, where 7 is 3 looks from the top. 1, 2, 3, 4, 5, 6, 7 make a degenerate tree of height 6, where 7 is 7 looks from the top.',
    },
  ],

  walkthrough: {
    intro: 'A tree built by inserting values one at a time. Each insert prints where its new node goes, so you can watch the tree take shape; the last value is one that is already there.',
    code: {
      javascript: `function insert(root, value) {
  const node = { value: value, left: null, right: null }
  if (root === null) {
    return node
  }
  let current = root
  while (true) {
    if (value === current.value) {
      console.log(value + ' is already there')
      return root
    }
    if (value < current.value) {
      if (current.left === null) {
        current.left = node
        console.log(value + ' goes left of ' + current.value)
        return root
      }
      current = current.left
    } else {
      if (current.right === null) {
        current.right = node
        console.log(value + ' goes right of ' + current.value)
        return root
      }
      current = current.right
    }
  }
}

let root = null
for (const value of [8, 3, 10, 1, 6, 14, 7, 3]) {
  root = insert(root, value)
}
console.log('top: ' + root.value)
`,
    },
    steps: [
      { lines: [30], text: '`root` starts as null: an empty tree.' },
      { lines: [31, 32], text: 'The loop inserts the values one at a time. Each call returns the root node, which is stored back in `root`.' },
      { lines: [1, 4], text: 'The first value, 8, makes a new node and meets an empty tree, so that node is returned and becomes the root node. Nothing is printed.' },
      { lines: [6, 7], text: 'For 3, `current` starts at the root node. `while (true)` never stops by itself; every way out of it is a `return`.' },
      { lines: [12, 16], text: '3 is smaller than 8 and 8 has no left child, so the new node is linked in there: 3 goes left of 8. 10 goes right of 8 the same way.' },
      { lines: [18], text: 'For 1: 8 now has a left child, so `current` moves down to 3. At 3 the left place is empty: 1 goes left of 3.' },
      { lines: [19, 25], text: '6 goes left at 8 and lands right of 3. 14 moves right at 8 down to 10 and lands right of 10.' },
      { lines: [12, 25], text: 'For 7, the worked example: left at 8, right at 3 down to 6, and the right place of 6 is empty, so 7 goes right of 6.' },
      { lines: [8, 10], text: 'The last 3 goes left at 8 and meets the 3 already there. It prints that and returns without changing anything.' },
      { lines: [34], text: 'The root node is still 8, the first value inserted: inserting never moves a node that is already there.' },
    ],
    output: ['3 goes left of 8', '10 goes right of 8', '1 goes left of 3', '6 goes right of 3', '14 goes right of 10', '7 goes right of 6', '3 is already there', 'top: 8'],
  },

  complexity: {
    time: {
      summary: 'An insert follows one path down to an empty place, one look per level, then changes one link.',
      best: 'The new value belongs right under the root node, or is the root node’s value: one look, whatever the size.',
      average: 'Values that arrived in a mixed-up order make a bushy tree, and the path is about log₂ n nodes long.',
      worst: 'The tree is degenerate and the new value belongs at the far end: all n nodes are passed.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'linear' },
      why: [
        'Each look moves one level down, and at the bottom one link changes.',
        'So the number of looks is at most the height plus one.',
        'A bushy tree of n nodes has a height of about log₂ n; a degenerate tree has height n − 1.',
      ],
    },
    space: {
      summary: 'One new node, and one variable to walk with.',
      growth: 'constant',
      why: ['The loop keeps only `current`, however tall the tree is.', 'The recursive version keeps one waiting call per level instead: up to n for a degenerate tree.'],
    },
  },

  prosCons: {
    pros: [
      'An insert changes one link; no values shift, unlike inserting into a sorted array.',
      'Insert and search share the same walk, so the code is short and easy to check.',
      'The tree is a binary search tree after every insert, always ready to search or to list in order.',
    ],
    cons: [
      'The shape depends on the order of the values, which you often do not control.',
      'Sorted or nearly sorted input makes a degenerate tree, where every operation is as slow as a linked list.',
      'Repeated values need a rule of their own: ignore them, count them, or send them to one side.',
    ],
  },

  mistakes: [
    {
      title: 'Not storing the root node that insert returns',
      text: 'When the tree is empty, insert makes a new root node and returns it. If the caller ignores the returned value, the tree stays empty for ever. Always write `root = insert(root, value)`.',
      wrong: {
        javascript: `let root = null
insert(root, 5)
insert(root, 3)
console.log(root)

function insert(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = insert(node.left, value)
  } else if (value > node.value) {
    node.right = insert(node.right, value)
  }
  return node
}
`,
      },
      right: {
        javascript: `let root = null
root = insert(root, 5)
root = insert(root, 3)
console.log(root.value + ' ' + root.left.value)

function insert(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = insert(node.left, value)
  } else if (value > node.value) {
    node.right = insert(node.right, value)
  }
  return node
}
`,
      },
    },
    {
      title: 'Inserting values that are already sorted',
      text: 'Sorted values build a degenerate tree, and every later search walks the whole line. If you have all the values at the start, mix up their order first, or build the tree from the middle value outwards, as a later lesson in this module shows.',
    },
  ],

  applications: [
    {
      title: 'Keeping values in order as they arrive',
      text: 'A program that receives values one at a time, such as scores during a game, can insert each into a binary search tree and list them in order at any moment with an in-order traversal, without sorting again.',
    },
    {
      title: 'Why the trees used in practice fix their own shape',
      text: 'Real data often arrives sorted, so the binary search trees inside real libraries add a small repair step after each insert that keeps the tree bushy. That step is the subject of a later lesson in this module.',
    },
  ],

  interview: [
    {
      id: 'bst-insert-and-search-insert',
      level: 'beginner',
      type: 'coding',
      question:
        'Insert a value into a binary search tree and return the root node. Ignore a value that is already there. Write it as `insert(root, value)`; the tests insert a list of values one by one into an empty tree and read the tree back in pre-order.',
      expects: 'Walk from the root node as a search would, and link a new node into the first empty place on the path. Handle the empty tree by returning the new node. O(h) time for height h.',
      approach: 'Inserting is searching until you fall off the tree. Where the search would find null, the new node goes.',
      steps: [
        'Make the new node. If the tree is empty, return it.',
        'Start at the root node. If the value equals the node’s, return the root node unchanged.',
        'If it is smaller and there is no left child, link the new node there; otherwise move left. The same on the right for bigger.',
        'Return the root node.',
      ],
      code: {
        javascript: `function insert(root, value) {
  const node = { value: value, left: null, right: null }
  if (root === null) {
    return node
  }
  let current = root
  while (current.value !== value) {
    if (value < current.value) {
      if (current.left === null) {
        current.left = node
      }
      current = current.left
    } else {
      if (current.right === null) {
        current.right = node
      }
      current = current.right
    }
  }
  return root
}

// Helpers: insert values one by one, and read the tree back.
function preOrder(node, values) {
  if (node === null) {
    return values
  }
  values.push(node.value)
  preOrder(node.left, values)
  preOrder(node.right, values)
  return values
}

function insertAll(values) {
  let root = null
  for (const value of values) {
    root = insert(root, value)
  }
  return preOrder(root, [])
}

console.log(insertAll([5, 3, 8, 3]))
`,
      },
      why: 'The new value is placed where every comparison on its path sends it, so a later search for it takes the same turns and finds it. No other link changes, so the rest of the tree keeps the rule.',
      complexity: { time: 'O(h) for a tree of height h: O(log n) when bushy, O(n) when degenerate.', space: 'O(1).' },
      alternatives: ['The recursive version: return a new node for null, otherwise set node.left or node.right to the recursive call and return node. It uses O(h) waiting calls.'],
      hints: ['What would a search for the value do?', 'Where does the search end when the value is missing?', 'Link the new node at the place where the search would reach null.'],
      run: {
        kind: 'function',
        functionName: 'insertAll',
        starter: {
          javascript: `function insert(root, value) {
  // Return the root node, with value linked in where a search for it ends.
  return root
}

// Helpers: do not change these.
function preOrder(node, values) {
  if (node === null) {
    return values
  }
  values.push(node.value)
  preOrder(node.left, values)
  preOrder(node.right, values)
  return values
}

function insertAll(values) {
  let root = null
  for (const value of values) {
    root = insert(root, value)
  }
  return preOrder(root, [])
}
`,
        },
        tests: [
          { args: [[8, 3, 10, 1, 6, 14, 7]], returns: [8, 3, 1, 6, 7, 10, 14] },
          { args: [[]], returns: [] },
          { args: [[5, 5, 5]], returns: [5] },
          { args: [[1, 2, 3]], returns: [1, 2, 3] },
          { args: [[3, 1, 3, 2, 1]], returns: [3, 1, 2] },
          { args: [[5, 3, 8, 3]], returns: [5, 3, 8] },
        ],
      },
      followUps: ['What tree do you get from sorted input?', 'How would you keep a count of repeated values?'],
    },
    {
      id: 'bst-insert-and-search-sorted',
      level: 'intermediate',
      type: 'concept',
      question: 'You insert the numbers 1 to 1,000 in increasing order into an empty binary search tree. What does the tree look like, and how long does a search take?',
      expects: 'Each number is bigger than all before it, so each goes right at every node: a degenerate tree, one line of height 999. A search for 1,000 looks at all 1,000 nodes. Fixes: insert in a mixed-up order, build from the middle outwards, or use a tree that repairs its shape after each insert.',
      approach: 'Follow the first few inserts by hand and look for the pattern.',
      steps: [
        '1 is the root node. 2 is bigger, so it is the right child of 1; 3 goes right twice, and so on.',
        'Every node has only a right child: a degenerate tree of height 999.',
        'A search for 1,000 makes 1,000 comparisons, as a linked list would.',
        'A bushy tree of 1,000 values would need at most 10.',
      ],
      why: 'The cost of a search is the height of the tree, and sorted input makes the height as large as it can be.',
      alternatives: [],
      hints: ['Where does 2 go? And 3?', 'How many children does each node have?'],
      followUps: ['What order of the same values gives the shortest tree?', 'How could a tree repair its shape as values arrive?'],
    },
    {
      id: 'bst-insert-and-search-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `function insert(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = insert(node.left, value)
  } else if (value > node.value) {
    node.right = insert(node.right, value)
  }
  return node
}

let root = null
for (const value of [5, 8, 2, 9, 2, 1, 6]) {
  root = insert(root, value)
}
console.log(root.left.value + ' ' + root.right.value)
console.log(root.left.left.value + ' ' + root.right.left.value + ' ' + root.right.right.value)
`,
      },
      expects: 'It prints 2 8, then 1 6 9. 5 is the root node; 8 goes right and 2 left; 9 goes right of 8; the second 2 is ignored; 1 goes left of 2; 6 goes right at 5, then left of 8.',
      approach: 'Insert the values one at a time on paper, drawing the tree as it grows.',
      steps: ['5 is the root node.', '8 is its right child, 2 its left child.', '9 goes right at 5 and right at 8. The second 2 meets the first and is ignored.', '1 goes left of 2; 6 goes right at 5, then left of 8.', 'So the children of 5 are 2 and 8, and below them are 1, 6 and 9.'],
      why: 'Each value follows the comparisons from the root node down to the first empty place on its path.',
      alternatives: [],
      hints: ['Draw the tree after each insert.', 'What happens to the second 2?'],
      followUps: ['What is the height of this tree?', 'Which insertion order of the same values gives the tallest tree?'],
    },
  ],

  exercises: [
    {
      id: 'bst-insert-and-search-add',
      title: 'Insert a value',
      level: 'beginner',
      kind: 'function',
      functionName: 'buildPreOrder',
      prompt: [
        'Write `insert(root, value)`, which inserts `value` into the binary search tree and returns its root node. A value that is already there is ignored. Inserting into an empty tree, `null`, returns the new node.',
        'The tests call `buildPreOrder`, a helper that inserts the values one at a time into an empty tree with your function, then lists the tree in pre-order (each node before its subtrees), which shows its shape. Only `insert` needs writing.',
      ],
      examples: [
        { input: 'buildPreOrder([8, 3, 10, 1, 6, 14, 7])', output: '[8, 3, 1, 6, 7, 10, 14]' },
        { input: 'buildPreOrder([3, 3, 3])', output: '[3]', note: 'Repeats are ignored.' },
      ],
      constraints: ['0 to 20 values, whole numbers from -100 to 100.', 'Do not rebuild the tree; link in one new node.'],
      starter: {
        javascript: `function insert(root, value) {
  const node = { value: value, left: null, right: null }
  if (root === null) {
    return node
  }
  // Your code here: walk down and link node into the first empty place.
  return root
}

// Helpers: do not change these.
function preOrder(node, values) {
  if (node === null) {
    return values
  }
  values.push(node.value)
  preOrder(node.left, values)
  preOrder(node.right, values)
  return values
}

function buildPreOrder(values) {
  let root = null
  for (const value of values) {
    root = insert(root, value)
  }
  return preOrder(root, [])
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, 14, 7]], returns: [8, 3, 1, 6, 7, 10, 14] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [5] },
        { args: [[1, 2, 3]], returns: [1, 2, 3] },
        { args: [[3, 3, 3]], returns: [3] },
        { args: [[0, -5, 5, -5, 2]], returns: [0, -5, 5, 2] },
      ],
      hints: ['Start at the root node and compare, as a search would.', 'Before moving to a child, check whether it is null: if so, that is the place.', 'Stop when you link the node in, or when you meet the same value.'],
      solutions: [
        {
          title: 'A loop down the path',
          code: {
            javascript: `function insert(root, value) {
  const node = { value: value, left: null, right: null }
  if (root === null) {
    return node
  }
  let current = root
  while (current.value !== value) {
    if (value < current.value) {
      if (current.left === null) {
        current.left = node
      }
      current = current.left
    } else {
      if (current.right === null) {
        current.right = node
      }
      current = current.right
    }
  }
  return root
}

// Helpers: do not change these.
function preOrder(node, values) {
  if (node === null) {
    return values
  }
  values.push(node.value)
  preOrder(node.left, values)
  preOrder(node.right, values)
  return values
}

function buildPreOrder(values) {
  let root = null
  for (const value of values) {
    root = insert(root, value)
  }
  return preOrder(root, [])
}
`,
          },
          explanation: 'The loop walks down until it stands on a node holding the value. If that value was missing, the walk links the new node in and then steps onto it, so the loop stops there; if it was already there, it stops at the old node and nothing changes.',
          complexity: { time: 'O(h) per insert.', space: 'O(1).' },
        },
        {
          title: 'Recursion that returns the subtree',
          code: {
            javascript: `function insert(root, value) {
  if (root === null) {
    return { value: value, left: null, right: null }
  }
  if (value < root.value) {
    root.left = insert(root.left, value)
  } else if (value > root.value) {
    root.right = insert(root.right, value)
  }
  return root
}

// Helpers: do not change these.
function preOrder(node, values) {
  if (node === null) {
    return values
  }
  values.push(node.value)
  preOrder(node.left, values)
  preOrder(node.right, values)
  return values
}

function buildPreOrder(values) {
  let root = null
  for (const value of values) {
    root = insert(root, value)
  }
  return preOrder(root, [])
}
`,
          },
          explanation: 'Each subtree is a binary search tree too, so insert into the correct side and store what comes back. An empty subtree becomes the new node: that is the base case. An equal value goes neither way, so it is ignored.',
          complexity: { time: 'O(h) per insert.', space: 'O(h) waiting calls.' },
        },
      ],
    },
    {
      id: 'bst-insert-and-search-line',
      title: 'Is it one long line?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'isLineOf',
      prompt: [
        'Write `isLine(root)`, which returns true when the tree is a degenerate tree, every node having at most one child, and false when some node has two. An empty tree and a single node count as true.',
        'The tests call `isLineOf`, a helper that builds a binary search tree from the values in the order given. Only `isLine` needs writing.',
      ],
      examples: [
        { input: 'isLineOf([1, 2, 3, 4])', output: 'true' },
        { input: 'isLineOf([5, 1, 4, 2, 3])', output: 'true', note: 'It zig-zags, but every node still has one child.' },
        { input: 'isLineOf([4, 2, 6])', output: 'false' },
      ],
      constraints: ['0 to 20 values, whole numbers from 0 to 99.'],
      starter: {
        javascript: `function isLine(root) {
  // Your code here
  return true
}

// Helpers: do not change these.
function makeBST(values) {
  let root = null
  for (const value of values) {
    root = place(root, value)
  }
  return root
}

function place(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = place(node.left, value)
  } else if (value > node.value) {
    node.right = place(node.right, value)
  }
  return node
}

function isLineOf(values) {
  return isLine(makeBST(values))
}
`,
      },
      tests: [
        { args: [[1, 2, 3, 4]], returns: true },
        { args: [[4, 2, 6]], returns: false },
        { args: [[]], returns: true },
        { args: [[5]], returns: true },
        { args: [[5, 1, 4, 2, 3]], returns: true },
        { args: [[3, 1, 2, 5]], returns: false },
      ],
      hints: ['In a line, there is only ever one way down.', 'Walk down: at each node, if both children exist, the answer is false.', 'Otherwise move to whichever child exists, until there is none.'],
      solutions: [
        {
          title: 'Walk the only way down',
          code: {
            javascript: `function isLine(root) {
  let node = root
  while (node !== null) {
    if (node.left !== null && node.right !== null) {
      return false
    }
    if (node.left !== null) {
      node = node.left
    } else {
      node = node.right
    }
  }
  return true
}

// Helpers: do not change these.
function makeBST(values) {
  let root = null
  for (const value of values) {
    root = place(root, value)
  }
  return root
}

function place(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = place(node.left, value)
  } else if (value > node.value) {
    node.right = place(node.right, value)
  }
  return node
}

function isLineOf(values) {
  return isLine(makeBST(values))
}
`,
          },
          explanation: 'If no node has two children, the tree has exactly one path, so walking down the only child at each node visits every node. The first node with two children ends the walk with false.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Compare the height with the number of nodes',
          code: {
            javascript: `function isLine(root) {
  return height(root) === count(root) - 1
}

function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

function count(node) {
  if (node === null) {
    return 0
  }
  return 1 + count(node.left) + count(node.right)
}

// Helpers: do not change these.
function makeBST(values) {
  let root = null
  for (const value of values) {
    root = place(root, value)
  }
  return root
}

function place(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = place(node.left, value)
  } else if (value > node.value) {
    node.right = place(node.right, value)
  }
  return node
}

function isLineOf(values) {
  return isLine(makeBST(values))
}
`,
          },
          explanation: 'A tree of n nodes has height n − 1 exactly when it is one line: any node with two children uses up a node without adding a level. The empty tree has height -1 and 0 nodes, which also fits.',
          complexity: { time: 'O(n).', space: 'O(h) waiting calls.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bst-insert',
    input: { values: [8, 3, 10, 1, 6, 14], value: 7 },
    intro: 'Inserting 7 into the tree built from 8, 3, 10, 1, 6 and 14, the worked example above. Watch the walk go left, right, right, and the one link that changes at the bottom.',
  },

  experiment: {
    visualizer: 'bst-lab',
    input: { start: [8, 3, 10, 1, 6, 14], operations: ['insert', 'search'], operation: 'insert' },
    intro: 'Your own binary search tree, with insert and search run for real. Beside each count is the work a sorted array needs for the same job, and the tree’s height is shown as it changes.',
    tasks: [
      'Insert 7, then insert 7 again. Predict how many nodes each looks at, and what the second one does.',
      'Make your tree from 1, 2, 3, 4, 5, 6, 7. Predict its height, then search for 7 and count the looks.',
      'Make it from 4, 2, 6, 1, 3, 5, 7 instead. Predict the height and the looks for the same search, then compare.',
      'In the tree made from 1 to 7, insert 8. Predict which does less work, the tree or the sorted array, then check.',
    ],
  },

  quiz: [
    {
      id: 'bst-insert-and-search-quiz-path',
      type: 'output',
      question: 'This insert prints each turn it takes. What does it print when 12 is inserted into the tree built from 8, 3, 10, 1, 6, 14?',
      code: {
        javascript: `function insertLoud(root, value) {
  let current = root
  while (true) {
    if (value < current.value) {
      if (current.left === null) {
        current.left = { value: value, left: null, right: null }
        console.log('new node left of ' + current.value)
        return
      }
      console.log('left at ' + current.value)
      current = current.left
    } else {
      if (current.right === null) {
        current.right = { value: value, left: null, right: null }
        console.log('new node right of ' + current.value)
        return
      }
      console.log('right at ' + current.value)
      current = current.right
    }
  }
}

const root = makeBST([8, 3, 10, 1, 6, 14])
insertLoud(root, 12)

// Helper: build a binary search tree by putting each value in its place.
function makeBST(values) {
  let root = null
  for (const value of values) {
    root = place(root, value)
  }
  return root
}

function place(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = place(node.left, value)
  } else if (value > node.value) {
    node.right = place(node.right, value)
  }
  return node
}
`,
      },
      answer: ['right at 8', 'right at 10', 'new node left of 14'],
      why: '12 is bigger than 8 and than 10, so it goes right twice. It is smaller than 14, and 14 has no left child, so the new node goes there.',
    },
    {
      id: 'bst-insert-and-search-quiz-tallest',
      type: 'choice',
      question: 'The values 1 to 7 are inserted into an empty binary search tree. Which order makes the tallest tree?',
      options: [
        { text: '7, 6, 5, 4, 3, 2, 1', correct: true, why: 'Each value is smaller than all before it, so each goes left at every node: a degenerate tree of height 6.' },
        { text: '4, 2, 6, 1, 3, 5, 7', why: 'The middle comes first, then the middle of each half, so every level fills up: height 2, the shortest possible.' },
        { text: '4, 1, 7, 2, 6, 3, 5', why: 'The values alternate sides, so two arms of three nodes grow under 4: height 3. Neither arm is as long as one single line.' },
        { text: '2, 1, 4, 3, 6, 5, 7', why: 'Each pair adds one level on the right, giving height 3: tall, but a line of all seven is taller.' },
      ],
    },
    {
      id: 'bst-insert-and-search-quiz-link',
      type: 'blank',
      question: 'Fill in the gap in this recursive insert so that the program prints 1 4.',
      code: {
        javascript: `function insert(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = ___
  } else if (value > node.value) {
    node.right = insert(node.right, value)
  }
  return node
}

let root = null
for (const value of [5, 3, 8, 1, 4]) {
  root = insert(root, value)
}
console.log(root.left.left.value + ' ' + root.left.right.value)
`,
      },
      answers: ['insert(node.left, value)'],
      prints: ['1 4'],
      why: 'A smaller value goes into the left subtree, and the subtree that comes back, with the value in it, is stored as the new left child. 1 and 4 both go left at 5, then left and right of 3.',
    },
    {
      id: 'bst-insert-and-search-quiz-side',
      type: 'bug',
      question: 'This should print 3 5 8 9, the values in order. Which line is wrong?',
      code: {
        javascript: `function insert(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = insert(node.left, value)
  } else if (value > node.value) {
    node.right = insert(node.left, value)
  }
  return node
}

function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

let root = null
for (const value of [5, 3, 8, 9]) {
  root = insert(root, value)
}
console.log(inOrder(root, []).join(' '))
`,
      },
      line: 8,
      fixed: {
        javascript: `function insert(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = insert(node.left, value)
  } else if (value > node.value) {
    node.right = insert(node.right, value)
  }
  return node
}

function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

let root = null
for (const value of [5, 3, 8, 9]) {
  root = insert(root, value)
}
console.log(inOrder(root, []).join(' '))
`,
      },
      fixedPrints: ['3 5 8 9'],
      why: 'A bigger value must go into the right subtree. Passing `node.left` inserts it into the left subtree instead and then hangs that subtree on the right too, so nodes are shared and lost.',
    },
    {
      id: 'bst-insert-and-search-quiz-steps',
      type: 'order',
      question: 'Put the steps of inserting 7 into the tree built from 8, 3, 10, 1, 6, 14 in order.',
      steps: ['Compare 7 with 8: smaller, go left to 3.', 'Compare 7 with 3: bigger, go right to 6.', 'Compare 7 with 6: bigger, and 6 has no right child.', 'Link a new node holding 7 as the right child of 6.'],
      why: 'An insert is a search that runs until it reaches an empty place, then links the new node there.',
    },
    {
      id: 'bst-insert-and-search-quiz-thousand',
      type: 'choice',
      question: 'A degenerate tree holds 1,000 values. At most how many nodes does a search look at?',
      options: [
        { text: '1,000', correct: true, why: 'A degenerate tree has one node per level, so the path to the far end passes all 1,000.' },
        { text: '10', why: 'That is for a bushy tree, about log₂ 1,000. A degenerate tree rules out only one node per look.' },
        { text: '500', why: 'No halving happens: each node has one child, so each look rules out just that node.' },
        { text: '1', why: 'Only if the value is at the root node. The question asks for the most.' },
      ],
    },
  ],

  takeaways: [
    'To insert, follow the path a search would take and link a new node into the empty place where it ends; nothing else moves.',
    'A value already in the tree is met on the way down, and this module leaves the tree as it is.',
    'The order of insertion decides the shape: the same values can make a bushy tree or one long line.',
    'Sorted input makes a degenerate tree, where every node has at most one child and searching is as slow as a linked list.',
    'Search and insert cost one look per level: about log₂ n for a bushy tree, n for a degenerate one.',
  ],

  related: [
    { lesson: 'binary-search-trees-intro', why: 'The rule every insert keeps, and the search it follows.' },
    { lesson: 'array-insert-and-delete', why: 'Inserting into an array shifts items; a tree changes one link.' },
    { lesson: 'bst-delete', why: 'Next: taking a value out without breaking the rule.' },
    { lesson: 'balanced-trees', why: 'How to stop a tree from turning into one long line.' },
  ],
}
