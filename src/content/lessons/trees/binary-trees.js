// Lesson 2 of "Trees and binary trees". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'binary-trees',
  module: 'trees',
  title: 'Binary trees: at most two children',
  summary:
    'A binary tree gives every node two named places for children, a left child and a right child, either of which may be empty; it can be written as a list in level order, with null for each empty place.',

  terms: [
    {
      term: 'binary tree',
      meaning: 'A tree in which every node has at most two child nodes, kept in two named places: left and right.',
    },
    {
      term: 'left child',
      meaning: 'The child node a node’s left pointer leads to, drawn below it on the left.',
    },
    {
      term: 'right child',
      meaning: 'The child node a node’s right pointer leads to, drawn below it on the right.',
    },
    {
      term: 'full binary tree',
      meaning: 'A binary tree in which every node has either no children or exactly two, never just one.',
    },
    {
      term: 'perfect binary tree',
      meaning: 'A binary tree in which every node above the bottom level has two children and every leaf node is on the bottom level, so every level is full.',
    },
  ],

  intro: [
    'In the last lesson a node could have any number of children, kept in an array. Most of the trees in the rest of this course are stricter: every node has at most two children, and the two places have names, left and right.',
    'This lesson is about that shape. You will build one by hand, count its leaf nodes, meet two tidy kinds of it, work out how many nodes they hold, and learn the way the visualizers and the exercises write a tree as a list of values.',
  ],

  why: [
    'With at most two children, a node does not need an array at all. Two pointers are enough, so every node has the same small shape, and code can say exactly which child it means: the one on the left or the one on the right.',
    'Many questions have two ways to go: yes or no, smaller or bigger, win or lose. A node with a left and a right place fits them exactly. Later topics use this shape to keep values arranged so that a search only ever walks one way down, which is far quicker than looking at every node.',
  ],

  analogy: [
    'Picture a family tree drawn on a printed form. Under every person there are exactly two boxes: “first child” on the left and “second child” on the right. Rosa’s two boxes hold Ben and Cara. Ben’s hold Dev and Eli. Cara has only one child, Finn, so Finn goes in her second box and her first box stays empty.',
    'Nobody on this form can have three children, because there are only two boxes. And the boxes are different: Finn in Cara’s right-hand box is not the same form as Finn in her left-hand box.',
    'If you read the form row by row, left to right, writing “empty” for every empty box, you get a list that describes the whole family, with nothing left out.',
  ],

  beginner: [
    'A **binary tree** is a tree in which every node has at most two child nodes, kept in two named places. Each node is an object with three properties: `value`, `left` and `right`. The node that `left` points to is the node’s **left child**, and the node that `right` points to is its **right child**. Either one may be null, meaning that place is empty.',
    'Here is the example tree built by hand. 8 is the root node. Its left child is 3 and its right child is 10. 3 has two children, 1 and 6. 10 has an empty left place and a right child, 14.',
    {
      type: 'code',
      code: {
        javascript: `const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
console.log(root.left.value)
console.log(root.right.right.value)
console.log(root.right.left)
`,
      },
      caption: 'Prints 3, then 14, then null.',
    },
    'Read `root.right.right.value` from left to right: start at the root node, go to its right child, 10, then to that node’s right child, 14, and read its value. Each `.left` or `.right` is one step down.',
    'A leaf node is a node whose `left` and `right` are both null. To count the leaf nodes, the same recursive idea as before works. An empty place has no leaf nodes. A leaf node is one leaf node. Any other node has as many leaf nodes as its left subtree and its right subtree together.',
    {
      type: 'code',
      code: {
        javascript: `function countLeaves(node) {
  if (node === null) {
    return 0
  }
  if (node.left === null && node.right === null) {
    return 1
  }
  return countLeaves(node.left) + countLeaves(node.right)
}

const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
console.log(countLeaves(root))
`,
      },
      caption: 'Prints 3.',
    },
    'Follow it on the example. 8 has children, so it asks its left subtree and its right subtree. 3 has children, so it asks 1 and 6, which are leaf nodes and answer 1 each: 3 answers 2. 10 asks its empty left place, which answers 0, and 14, a leaf node, which answers 1: 10 answers 1. 8 adds 2 + 1 = 3.',
    'The nodes on one row of the drawing make up a level: 8 alone on the top level, 3 and 10 on the next, and 1, 6 and 14 on the bottom level. Two shapes of binary tree have names. In a **full binary tree** every node has either no children or exactly two, never one. The example is not full, because 10 has one child. In a **perfect binary tree** every node above the bottom level has two children and all the leaf nodes are on the bottom level, so every level is completely filled.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the family form',
      text: 'The two boxes under each person are the left and right places. A family where everyone has either no children or two fills the form in a full way. A family where every row of the form is filled right up is perfect.',
    },
  ],

  technical: [
    'Exactly: a binary tree is either empty (null), or a node with a value, a left subtree and a right subtree, each of which is a binary tree. Left and right are different places. A node whose only child is on the left and a node whose only child is on the right make two different trees.',
    'A perfect binary tree doubles at every level: 1 node on the top level, 2 on the next, then 4, then 8. A perfect tree with L levels holds 1 + 2 + 4 + ... and in all that is 2 to the power L, minus 1: 1, 3, 7, 15, 31 nodes. Its bottom level alone has 2 to the power (L − 1) nodes, just over half of them. Turned round, a perfect tree of n nodes has about log₂ n levels, so even a million nodes fit in 20 levels.',
    {
      type: 'table',
      caption: 'Perfect binary trees, worked out from the formula',
      head: ['Levels', 'Nodes in all', 'Leaf nodes'],
      rows: [
        ['1', '1', '1'],
        ['2', '3', '2'],
        ['3', '7', '4'],
        ['4', '15', '8'],
        ['20', '1,048,575', '524,288'],
      ],
    },
    'A full binary tree always has one more leaf node than other nodes. A single node is one leaf node and nothing else. Each time a leaf node is given two children, it stops being a leaf node and two new ones appear: one more of each kind.',
    'A tree can be written as a list in level order: the root node, then the places on the level below from left to right, then the level below that, with null for an empty place. The example is `[8, 3, 10, 1, 6, null, 14]`. The places are numbered from 0, and the children of the node at place i are at places 2 × i + 1 and 2 × i + 2. 3 is at place 1, so its children are at places 3 and 4: 1 and 6.',
    'That rule only works if every place is written, so a place under an empty place is null too; nulls at the end can be left out. A tree where 1 has a right child 2, which has a right child 3, is `[1, null, 2, null, null, null, 3]`: places 3 and 4 sit under the empty place 1. The helper `makeTree` in the walkthrough turns such a list into nodes, and the visualizers take a tree typed the same way, with - for null.',
  ],

  figures: [
    {
      figure: 'tree-from-list',
      caption:
        'The list [8, 3, 10, 1, 6, null, 14], place by place, and the binary tree it describes. The children of place i are at places 2 × i + 1 and 2 × i + 2, so the null at place 5 is the empty left place of 10.',
    },
  ],

  walkthrough: {
    intro: 'makeTree, the helper the exercises and visualizers use, building the example tree from its list. Then four steps down from the root node.',
    code: {
      javascript: `function makeTree(values) {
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

const root = makeTree([8, 3, 10, 1, 6, null, 14])
console.log(root.value)
console.log(root.left.right.value)
console.log(root.right.left)
console.log(root.right.right.value)
`,
    },
    steps: [
      { lines: [24], text: 'Call makeTree with the example: seven places, place 5 empty.' },
      { lines: [1, 2], text: 'nodes will hold one entry for each place, in the same order.' },
      { lines: [3, 8], text: 'The first loop makes a node with both pointers null for every number, and keeps null for an empty place.' },
      { lines: [10], text: 'The second loop goes through the places by number, i.' },
      { lines: [11, 13], text: 'Place 2 × i + 1, if it exists, is the left child. For i = 0 that is place 1: 3.' },
      { lines: [14, 16], text: 'Place 2 × i + 2 is the right child: 10. For i = 1, 3 gets 1 and 6.' },
      { lines: [10, 16], text: 'For i = 2, 10 gets null from place 5 and 14 from place 6. From place 3 on, 2 × i + 1 is past the end, so those nodes stay leaf nodes.' },
      { lines: [18, 21], text: 'The list was not empty, so return the root node, at place 0.' },
      { lines: [25], text: 'The root node holds 8.' },
      { lines: [26], text: 'Left to 3, then right to 6.' },
      { lines: [27], text: 'Right to 10, then left: an empty place, so null is printed.' },
      { lines: [28], text: 'Right to 10, then right to 14.' },
    ],
    output: ['8', '6', 'null', '14'],
  },

  complexity: {
    time: {
      summary: 'Counting the leaf nodes makes one call for every node and one for every empty place below a node.',
      best: 'There is no lucky tree: every node must be reached to know whether it is a leaf node.',
      average: 'One call for each node, plus a quick call for each empty place beside a single child.',
      worst: 'At most 2n + 1 calls, whatever the shape: the work grows in step with n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each node is reached once, from its parent node.',
        'A binary tree of n nodes has n + 1 empty places. A call on one of them ends at once, so they add at most n + 1 quick calls.',
        'makeTree is the same: two loops over the places.',
      ],
    },
    space: {
      summary: 'The call stack holds one path down from the root node at a time: up to n calls for a long thin tree.',
      growth: 'linear',
      why: [
        'A perfect tree of n nodes has about log₂ n levels, so only about that many calls wait at once.',
        'A long thin tree, with one child per node, has n levels, so up to n calls wait at once.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Every node has the same small shape: a value and two pointers, with no array.',
      'Code can say exactly which child it means, which later topics use to search one way down.',
      'A bushy binary tree is shallow: a perfect one with a million nodes has only 20 levels.',
    ],
    cons: [
      'A node can never have more than two children, so a folder holding ten folders needs a different shape.',
      'The same values can make very different shapes, including a long thin one as deep as a linked list.',
      'Written in level order, a long thin tree needs a great many nulls for its empty places.',
    ],
  },

  mistakes: [
    {
      title: 'Leaving out the nulls under an empty place',
      text: 'In level order every place counts, even the places under an empty one. Writing `[1, null, 2, 3]` for “2 has a left child 3” puts 3 at place 3, which is under the empty place 1, so makeTree never links it. Write `[1, null, 2, null, null, 3]`.',
    },
    {
      title: 'Calling a node with one child a leaf node',
      text: 'A leaf node has no children at all, so both pointers must be null. Testing with `||` treats a node with one child as a leaf node and never looks below it.',
      wrong: {
        javascript: `const node = { value: 10, left: null, right: { value: 14, left: null, right: null } }
console.log(node.left === null || node.right === null)
`,
      },
      right: {
        javascript: `const node = { value: 10, left: null, right: { value: 14, left: null, right: null } }
console.log(node.left === null && node.right === null)
`,
      },
    },
    {
      title: 'Reading through an empty place',
      text: '`root.right.left.value` stops the program with a TypeError when `root.right.left` is null, because null has no value. Check that a child is not null before you step into it.',
    },
  ],

  applications: [
    {
      title: 'Knockout tournaments',
      text: 'A knockout draw is a binary tree. The final is the root node, each match has the two matches that sent it its players as children, and the players are the leaf nodes. A draw of 16 players is a perfect binary tree with 5 levels.',
    },
    {
      title: 'Formulas',
      text: 'Calculators and programs that read code store a formula such as (3 + 4) × 2 as a binary tree: × at the root node, its left child the tree for 3 + 4, and its right child 2. Working it out means working out each subtree first.',
    },
  ],

  interview: [
    {
      id: 'binary-trees-full-perfect',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between a full binary tree and a perfect binary tree, and how many nodes does a perfect binary tree with L levels hold?',
      expects:
        'Full: every node has 0 or 2 children. Perfect: every node above the bottom level has 2 children and every leaf node is on the bottom level. Every perfect tree is full, not the other way round. A perfect tree with L levels has 2 to the power L, minus 1, nodes.',
      approach: 'Give a tree that is full but not perfect, then count the nodes of a perfect tree level by level.',
      steps: [
        'Full means no node has exactly one child.',
        'Perfect adds that all the leaf nodes are on the same, bottom level.',
        'A root node with one leaf node on the left and a node with two leaf nodes on the right is full but not perfect.',
        'Rows of a perfect tree hold 1, 2, 4 and so on nodes, which add up to 2 to the power L, minus 1.',
      ],
      why: 'Each level of a perfect tree doubles the one above, and those levels add up to one less than 2 to the power L.',
      alternatives: [],
      hints: ['Can a full tree have leaf nodes on different levels?', 'Add up 1, 2, 4 and 8.'],
      followUps: ['How many leaf nodes does a perfect tree with L levels have?', 'In a full binary tree, how do the leaf nodes compare with the other nodes?'],
    },
    {
      id: 'binary-trees-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `function sumLeaves(node) {
  if (node === null) {
    return 0
  }
  if (node.left === null && node.right === null) {
    return node.value
  }
  return sumLeaves(node.left) + sumLeaves(node.right)
}

const root = {
  value: 5,
  left: { value: 2, left: null, right: { value: 9, left: null, right: null } },
  right: { value: 7, left: null, right: null },
}
console.log(sumLeaves(root))
`,
      },
      expects:
        'It adds the values of the leaf nodes, 9 and 7, and prints 16. 2 is not a leaf node, because it has a right child, so its value is not added.',
      approach: 'Draw the tree and mark the leaf nodes before following any calls.',
      steps: [
        '5 has two children, 2 and 7.',
        '2 has an empty left place and a right child, 9, so it is not a leaf node: it answers 0 + 9.',
        '7 is a leaf node and answers 7.',
        '5 answers 9 + 7 = 16.',
      ],
      why: 'Only nodes with both pointers null hand back their value; every other node only passes on the total of its subtrees.',
      alternatives: [],
      hints: ['Which nodes have both pointers null?', 'Is 2 a leaf node?'],
      followUps: ['What would it print if 9 were removed?', 'How would you add every value instead?'],
    },
    {
      id: 'binary-trees-mirror',
      level: 'intermediate',
      type: 'coding',
      question:
        'Write a function that mirrors a binary tree: it swaps the left child and the right child of every node. Write it as `mirror(node)`; the tests give the tree as its values in level order, with `null` for an empty place, and read the answer back the same way.',
      expects: 'A recursive function that mirrors both subtrees and then swaps them. O(n) time, and a call stack as deep as the tree.',
      approach: 'The mirror of a tree is its root node with the mirror of its right subtree on the left and the mirror of its left subtree on the right.',
      steps: [
        'An empty tree is its own mirror.',
        'Mirror the left subtree and the right subtree.',
        'Put the mirrored right subtree on the left and the mirrored left subtree on the right.',
        'Return the node.',
      ],
      code: {
        javascript: `function mirror(node) {
  if (node === null) {
    return null
  }
  const left = mirror(node.left)
  const right = mirror(node.right)
  node.left = right
  node.right = left
  return node
}

// Helpers: build the tree from its values, and read it back.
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

function toValues(node, i, values) {
  if (node === null) {
    return values
  }
  while (values.length <= i) {
    values.push(null)
  }
  values[i] = node.value
  toValues(node.left, 2 * i + 1, values)
  toValues(node.right, 2 * i + 2, values)
  return values
}

function mirrorOf(values) {
  return toValues(mirror(makeTree(values)), 0, [])
}

console.log(mirrorOf([8, 3, 10, null, null, null, 14]))
`,
      },
      why: 'Every node is visited once and has its two pointers swapped, so every left-right choice in the tree is turned round.',
      complexity: { time: 'O(n): one call for each node and each empty place.', space: 'O(n) in the worst case, for the call stack on a long thin tree.' },
      alternatives: ['Swap the two pointers first and then mirror both subtrees; the order does not matter here.'],
      hints: ['What is the mirror of an empty tree?', 'Each node only needs its own two pointers swapped.'],
      run: {
        kind: 'function',
        functionName: 'mirrorOf',
        starter: {
          javascript: `function mirror(node) {
  // Swap the left child and the right child of every node, and return node.
  return node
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

function toValues(node, i, values) {
  if (node === null) {
    return values
  }
  while (values.length <= i) {
    values.push(null)
  }
  values[i] = node.value
  toValues(node.left, 2 * i + 1, values)
  toValues(node.right, 2 * i + 2, values)
  return values
}

function mirrorOf(values) {
  return toValues(mirror(makeTree(values)), 0, [])
}
`,
        },
        tests: [
          { args: [[8, 3, 10, 1, 6, null, 14]], returns: [8, 10, 3, 14, null, 6, 1] },
          { args: [[]], returns: [] },
          { args: [[5]], returns: [5] },
          { args: [[1, 2, null, 3]], returns: [1, null, 2, null, null, null, 3] },
          { args: [[4, 2, 7, 1, 3, 6, 9]], returns: [4, 7, 2, 9, 6, 3, 1] },
        ],
      },
      followUps: ['How would you check whether a tree is the mirror of itself?', 'Can you do it without recursion?'],
    },
  ],

  exercises: [
    {
      id: 'binary-trees-leaves',
      title: 'Count the leaf nodes',
      level: 'beginner',
      kind: 'function',
      functionName: 'countLeavesOf',
      prompt: [
        'Write `countLeaves(node)`, which returns how many leaf nodes the binary tree under `node` has. An empty tree, null, has none.',
        'The tests call `countLeavesOf`, a helper that builds the tree from its values in level order, with null for an empty place, and passes the root node to your function. Only `countLeaves` needs writing; leave the helpers as they are.',
      ],
      examples: [
        { input: 'countLeavesOf([8, 3, 10, 1, 6, null, 14])', output: '3' },
        { input: 'countLeavesOf([])', output: '0', note: 'The tree is empty: makeTree gives back null.' },
      ],
      constraints: ['The tree has 0 to 15 places.', 'Values are whole numbers from 0 to 99.'],
      starter: {
        javascript: `function countLeaves(node) {
  if (node === null) {
    return 0
  }
  // Your code here
  return 1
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

function countLeavesOf(values) {
  return countLeaves(makeTree(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14]], returns: 3 },
        { args: [[]], returns: 0 },
        { args: [[5]], returns: 1 },
        { args: [[1, 2, null, 3]], returns: 1 },
        { args: [[8, 4, 12, 2, 6, 10, 14]], returns: 4 },
        { args: [[7, 7, 7, null, 7]], returns: 2 },
      ],
      hints: [
        'A leaf node has both pointers null.',
        'Any other node has as many leaf nodes as its two subtrees together.',
        'If node.left and node.right are both null, return 1; otherwise return countLeaves(node.left) + countLeaves(node.right).',
      ],
      solutions: [
        {
          title: 'Ask both subtrees',
          code: {
            javascript: `function countLeaves(node) {
  if (node === null) {
    return 0
  }
  if (node.left === null && node.right === null) {
    return 1
  }
  return countLeaves(node.left) + countLeaves(node.right)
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

function countLeavesOf(values) {
  return countLeaves(makeTree(values))
}
`,
          },
          explanation:
            'Two base cases: an empty place has no leaf nodes, and a leaf node is one. Every other node adds up what its two subtrees hand back.',
          complexity: { time: 'O(n).', space: 'O(n) frames in the worst case, for a long thin tree.' },
        },
        {
          title: 'A loop and your own stack',
          code: {
            javascript: `function countLeaves(node) {
  let leaves = 0
  const waiting = []
  if (node !== null) {
    waiting.push(node)
  }
  while (waiting.length > 0) {
    const current = waiting.pop()
    if (current.left === null && current.right === null) {
      leaves = leaves + 1
    }
    if (current.left !== null) {
      waiting.push(current.left)
    }
    if (current.right !== null) {
      waiting.push(current.right)
    }
  }
  return leaves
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

function countLeavesOf(values) {
  return countLeaves(makeTree(values))
}
`,
          },
          explanation:
            'Keep your own stack of nodes still to look at. Take one off, count it if both its pointers are null, and put on its children that exist. Only real nodes go on the stack, never null.',
          complexity: { time: 'O(n).', space: 'O(n) for the stack in the worst case.' },
        },
      ],
    },
    {
      id: 'binary-trees-full',
      title: 'Is it a full binary tree?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'isFullTree',
      prompt: [
        'Write `isFull(node)`, which returns true if the binary tree under `node` is a full binary tree, where no node has exactly one child, and false otherwise. Count the empty tree as full.',
        'The tests call `isFullTree`, which builds the tree from its values in level order first. Only `isFull` needs writing.',
      ],
      examples: [
        { input: 'isFullTree([8, 3, 10, 1, 6])', output: 'true' },
        { input: 'isFullTree([8, 3, 10, 1, 6, null, 14])', output: 'false', note: '10 has only a right child.' },
      ],
      constraints: ['The tree has 0 to 15 places.', 'Values are whole numbers from 0 to 99.'],
      starter: {
        javascript: `function isFull(node) {
  // Your code here
  return true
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

function isFullTree(values) {
  return isFull(makeTree(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14]], returns: false },
        { args: [[8, 3, 10, 1, 6]], returns: true },
        { args: [[5]], returns: true },
        { args: [[]], returns: true },
        { args: [[1, 2]], returns: false },
        { args: [[1, 2, 3, null, null, 4, 5]], returns: true },
      ],
      hints: [
        'A node breaks the rule when exactly one of its two pointers is null.',
        'An empty tree and a leaf node are both full. Any other node is full only if it has two children and both subtrees are full.',
        'If node.left === null and node.right === null, return true. If only one is null, return false. Otherwise return isFull(node.left) && isFull(node.right).',
      ],
      solutions: [
        {
          title: 'Check the node, then both subtrees',
          code: {
            javascript: `function isFull(node) {
  if (node === null) {
    return true
  }
  if (node.left === null && node.right === null) {
    return true
  }
  if (node.left === null || node.right === null) {
    return false
  }
  return isFull(node.left) && isFull(node.right)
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

function isFullTree(values) {
  return isFull(makeTree(values))
}
`,
          },
          explanation:
            'A leaf node is fine, and a node with exactly one child breaks the rule at once. A node with two children is full only if both of its subtrees are.',
          complexity: { time: 'O(n) at most.', space: 'O(n) frames in the worst case.' },
        },
        {
          title: 'Look at every node with your own stack',
          code: {
            javascript: `function isFull(node) {
  const waiting = []
  if (node !== null) {
    waiting.push(node)
  }
  while (waiting.length > 0) {
    const current = waiting.pop()
    const hasLeft = current.left !== null
    const hasRight = current.right !== null
    if (hasLeft !== hasRight) {
      return false
    }
    if (hasLeft) {
      waiting.push(current.left)
      waiting.push(current.right)
    }
  }
  return true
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

function isFullTree(values) {
  return isFull(makeTree(values))
}
`,
          },
          explanation:
            'Visit every node and stop at the first one whose two places disagree: one holds a node and the other is empty.',
          complexity: { time: 'O(n) at most.', space: 'O(n) for the stack in the worst case.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'tree-count',
    input: { tree: [8, 3, 10, 1, 6, null, 14], job: 'leaves' },
    intro: 'The leaf nodes of the example, counted by asking the left subtree and then the right subtree of each node. Watch the empty left place of 10 answer 0.',
  },

  experiment: {
    visualizer: 'tree-count',
    input: { tree: [8, 3, 10, 1, 6, null, 14], job: 'leaves' },
    intro: 'Type your own binary tree in level order, with - for an empty place, and count its leaf nodes.',
    tasks: [
      'Type the perfect binary tree 8 4 12 2 6 10 14. Predict how many leaf nodes it has, then count them.',
      'Choose the preset with 15 nodes. Use the table of perfect binary trees to predict its leaf nodes, then check.',
      'Type 1 2 - 3, a long thin tree. Predict how many leaf nodes it has, then check.',
      'Change the example so that it becomes a full binary tree, by adding or removing one node. Predict its leaf nodes first.',
    ],
  },

  quiz: [
    {
      id: 'binary-trees-quiz-perfect',
      type: 'choice',
      question: 'A perfect binary tree has 4 levels. How many nodes does it hold?',
      options: [
        { text: '15', correct: true, why: 'The levels hold 1, 2, 4 and 8 nodes: 15 in all, which is 2 to the power 4, minus 1.' },
        { text: '16', why: '2 to the power 4 is 16, but the levels add up to one less than that.' },
        { text: '8', why: 'That is only the bottom level. The three levels above it hold 7 more.' },
        { text: '4', why: 'One node per level is a long thin tree. In a perfect tree each level doubles.' },
      ],
    },
    {
      id: 'binary-trees-quiz-places',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function makeTree(values) {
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

const root = makeTree([1, 2, 3, null, 4])
console.log(root.left.right.value)
console.log(root.left.left)
console.log(root.right.value)
`,
      },
      answer: ['4', 'null', '3'],
      why: '2 is at place 1, so its children are at places 3 and 4: null and 4. 3 is at place 2, the right child of the root node.',
    },
    {
      id: 'binary-trees-quiz-full',
      type: 'choice',
      question: 'Which of these trees, written in level order, is a full binary tree?',
      options: [
        { text: '[1, 2, 3, 4, 5]', correct: true, why: '1 has children 2 and 3, 2 has children 4 and 5, and the rest have none.' },
        { text: '[1, 2, 3, 4]', why: '2 has a left child, 4, but its right place is empty: one child.' },
        { text: '[1, 2]', why: 'The root node has a left child and an empty right place: one child.' },
        { text: '[1, null, 2]', why: 'The root node has only a right child, which breaks the rule just as a left one does.' },
      ],
    },
    {
      id: 'binary-trees-quiz-leaf',
      type: 'bug',
      question: 'This should print 3, the number of leaf nodes: 3, 12 and 20. Which line is wrong?',
      code: {
        javascript: `function countLeaves(node) {
  if (node === null) {
    return 0
  }
  if (node.left === null || node.right === null) {
    return 1
  }
  return countLeaves(node.left) + countLeaves(node.right)
}

const root = {
  value: 8,
  left: { value: 3, left: null, right: null },
  right: {
    value: 10,
    left: null,
    right: { value: 14, left: { value: 12, left: null, right: null }, right: { value: 20, left: null, right: null } },
  },
}
console.log(countLeaves(root))
`,
      },
      line: 5,
      fixed: {
        javascript: `function countLeaves(node) {
  if (node === null) {
    return 0
  }
  if (node.left === null && node.right === null) {
    return 1
  }
  return countLeaves(node.left) + countLeaves(node.right)
}

const root = {
  value: 8,
  left: { value: 3, left: null, right: null },
  right: {
    value: 10,
    left: null,
    right: { value: 14, left: { value: 12, left: null, right: null }, right: { value: 20, left: null, right: null } },
  },
}
console.log(countLeaves(root))
`,
      },
      fixedPrints: ['3'],
      why: 'With `||`, 10 counts as a leaf node because its left place is empty, and the two leaf nodes under 14 are never reached. It prints 2. A leaf node needs both places empty.',
    },
    {
      id: 'binary-trees-quiz-right',
      type: 'blank',
      question: 'The list is the example tree in level order. Fill in the gap so that the second line prints the right child of the node holding 3.',
      code: {
        javascript: `const values = [8, 3, 10, 1, 6, null, 14]
const i = values.indexOf(3)
console.log(values[2 * i + 1])
console.log(values[___])
`,
      },
      answers: ['2 * i + 2', '2*i+2', 'i * 2 + 2', 'i*2+2'],
      prints: ['1', '6'],
      why: 'The children of place i are at 2 × i + 1 and 2 × i + 2. 3 is at place 1, so its right child is at place 4, which holds 6.',
    },
    {
      id: 'binary-trees-quiz-build',
      type: 'order',
      question: 'Put the steps of makeTree in order.',
      steps: [
        'Make a node for every number in the list, and keep null for every empty place.',
        'Go through the places by number, starting at 0.',
        'Point the left pointer of the node at place i at place 2 × i + 1.',
        'Point its right pointer at place 2 × i + 2.',
        'Give back the node at place 0, or null if the list was empty.',
      ],
      why: 'A node must exist before another can point at it, so all the nodes are made first, then linked, then the root node is handed back.',
    },
  ],

  takeaways: [
    'A binary tree gives every node at most two children, its left child and its right child, either of which may be empty.',
    'A node is an object { value, left, right }; a leaf node has both pointers null.',
    'In a full binary tree no node has exactly one child; in a perfect binary tree every level is completely filled.',
    'A perfect binary tree with L levels holds 2 to the power L, minus 1, nodes, so its levels grow only like log₂ n.',
    'In level order, the children of place i are at places 2 × i + 1 and 2 × i + 2, with null for every empty place.',
  ],

  related: [
    { lesson: 'trees-intro', why: 'The parts of any tree: root node, parent node, child node, leaf node, subtree.' },
    { lesson: 'tree-traversals-depth-first', why: 'Visiting every node of a binary tree in three useful orders.' },
    { lesson: 'tree-traversal-level-order', why: 'Visiting a tree level by level, the order makeTree reads its list in.' },
    { module: 'binary-search-trees', why: 'Binary trees that keep smaller values on the left and larger on the right.' },
  ],
}
