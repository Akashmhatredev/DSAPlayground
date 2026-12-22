// Lesson 3 of "Trees and binary trees". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'tree-traversals-depth-first',
  module: 'trees',
  title: 'Depth-first traversals: pre-order, in-order, post-order',
  summary:
    'A depth-first traversal walks all the way down one branch before the next; visiting the node before, between or after its two subtrees gives pre-order, in-order and post-order.',

  terms: [
    {
      term: 'depth-first traversal',
      meaning: 'Visiting every node of a tree by going as far down one branch as possible before coming back up to try the next.',
    },
    {
      term: 'pre-order',
      meaning: 'A depth-first order that visits a node first, then its left subtree, then its right subtree.',
    },
    {
      term: 'in-order',
      meaning: 'A depth-first order that visits a node’s left subtree, then the node, then its right subtree.',
    },
    {
      term: 'post-order',
      meaning: 'A depth-first order that visits a node’s left subtree, then its right subtree, then the node last.',
    },
  ],

  intro: [
    'Counting the nodes of a tree visited every node, but the order did not matter: 1 + 2 is the same as 2 + 1. Printing the values, copying a tree, or adding up sizes from the bottom does care about order. A list has one natural order, first to last. A tree has several.',
    'This lesson shows the three orders that go deep first. They all come from one short recursive function, and the only difference between them is where one line sits.',
  ],

  why: [
    'Different jobs need a node at different moments. To list folders, a folder’s name must come before what is inside it. To work out a folder’s total size, everything inside must be added up before the folder itself. To read values in the left-to-right order of the drawing, a node must come between its two sides.',
    'Knowing the three orders, and which job each suits, turns most tree problems into choosing an order and writing one line in the right place.',
  ],

  analogy: [
    'Imagine making a list of every folder on a memory stick. You open the top folder and look inside. You open the first folder in it, then the first folder in that one, and so on, as deep as the folders go. Only when a folder has nothing more inside do you close it and move on to the folder beside it.',
    'There are different moments to write something down. Write a folder’s name the moment you open it, and every folder comes before what is inside it. Write how much space a folder takes when you close it, and every folder comes after what is inside it, because only then can you know its total.',
    'The walk through the folders is the same both times. Only the moment you write something down changes.',
  ],

  beginner: [
    'A **depth-first traversal** visits every node of a tree by going as far down one branch as it can before it comes back up to try the next one. Recursion does this by itself: the call on a node finishes its whole left subtree before it starts on its right subtree.',
    'For a binary tree, a call has three jobs: visit the node itself, walk its left subtree, and walk its right subtree. The left subtree is always walked before the right one. Where the visit goes gives three orders:',
    {
      type: 'list',
      items: [
        '**pre-order**: the node, then its left subtree, then its right subtree. Each node comes before everything under it.',
        '**in-order**: the left subtree, then the node, then the right subtree. Each node comes between its two sides.',
        '**post-order**: the left subtree, then the right subtree, then the node. Each node comes after everything under it.',
      ],
    },
    'Here is pre-order on the example tree. Visiting a node means adding its value to a list; the list is printed at the end.',
    {
      type: 'code',
      code: {
        javascript: `const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}

function preOrder(node, values) {
  if (node === null) {
    return
  }
  values.push(node.value)
  preOrder(node.left, values)
  preOrder(node.right, values)
}

const values = []
preOrder(root, values)
console.log(values.join(' '))
`,
      },
      caption: 'Prints 8 3 1 6 10 14.',
    },
    'Follow it. The call on 8 visits 8, then walks the whole left subtree: it visits 3, then 3’s left subtree, which is just 1, then 3’s right subtree, 6. Only then does it walk 8’s right subtree: it visits 10, finds 10’s left place empty, and visits 14.',
    'Move the line `values.push(node.value)` and the same walk gives a different list:',
    {
      type: 'table',
      caption: 'The three orders on the example tree',
      head: ['Order', 'Rule', 'The example'],
      rows: [
        ['pre-order', 'node, left, right', '8 3 1 6 10 14'],
        ['in-order', 'left, node, right', '1 3 6 8 10 14'],
        ['post-order', 'left, right, node', '1 6 3 14 10 8'],
      ],
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the folders',
      text: 'Pre-order is writing a folder’s name when you open it. Post-order is writing its size when you close it. The walk is the same; only the moment of writing moves.',
    },
  ],

  technical: [
    'All three make the same calls in the same order: one for each node and one for each empty place, 2n + 1 calls for n nodes. Each node is visited exactly once. The names say where the node goes: pre means before its subtrees, in means between them, post means after them. The left subtree always comes before the right.',
    'What each one is for:',
    {
      type: 'list',
      items: [
        'Pre-order puts every node before its children, so it is the order for copying or saving a tree: when the copy is rebuilt, each node already exists before its children are hung on it.',
        'In-order gives the values in the left-to-right order of the drawing. A later topic keeps every smaller value to the left of a node and every larger one to the right; then in-order gives the values smallest first, as it does for the example.',
        'Post-order puts every node after its children, so it is the order for jobs that need the answers from below first: totals, sizes, and throwing a tree away, where a node must not be removed while its children still need reaching.',
      ],
    },
    'While the traversal walks down, the call stack holds one frame for each node on the path from the root node to the node being visited. When pre-order visits 1, the frames are for 8, 3 and 1. So the memory is as many frames as the tree is tall: about log₂ n for a bushy tree, and up to n for a long thin one, which can overflow the call stack.',
    'A loop with your own stack does the same walk without recursion. For pre-order: put the root node on the stack; then, until the stack is empty, take the top node off, visit it, and put on its right child and then its left child. The left child goes on last, so it comes off first.',
    {
      type: 'code',
      code: {
        javascript: `const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}

const values = []
const stack = [root]
while (stack.length > 0) {
  const node = stack.pop()
  values.push(node.value)
  if (node.right !== null) {
    stack.push(node.right)
  }
  if (node.left !== null) {
    stack.push(node.left)
  }
}
console.log(values.join(' '))
`,
      },
      caption: 'Prints 8 3 1 6 10 14.',
    },
    'In-order and post-order can be done with your own stack too, but the loop is harder, because a node has to wait on the stack until its left subtree is finished. The interview questions below show in-order.',
  ],

  figures: [
    {
      figure: 'three-orders',
      caption:
        'The example tree and the three depth-first orders. The same walk visits the node before its subtrees (pre-order), between them (in-order) or after them (post-order).',
    },
  ],

  walkthrough: {
    intro: 'One walk of the example tree that records all three orders at once, by visiting each node at all three moments into three lists.',
    code: {
      javascript: `function make(value, left, right) {
  return { value: value, left: left, right: right }
}

const root = make(8, make(3, make(1, null, null), make(6, null, null)), make(10, null, make(14, null, null)))

function walk(node, pre, inside, post) {
  if (node === null) {
    return
  }
  pre.push(node.value)
  walk(node.left, pre, inside, post)
  inside.push(node.value)
  walk(node.right, pre, inside, post)
  post.push(node.value)
}

const pre = []
const inside = []
const post = []
walk(root, pre, inside, post)
console.log('pre-order: ' + pre.join(' '))
console.log('in-order: ' + inside.join(' '))
console.log('post-order: ' + post.join(' '))
`,
    },
    steps: [
      { lines: [1, 2], text: 'A helper that makes one node from a value and two subtrees.' },
      { lines: [5], text: 'Build the example tree. The inner calls run first, so every child exists before its parent node.' },
      { lines: [18, 20], text: 'Three empty lists, one for each order.' },
      { lines: [21], text: 'Start the walk at the root node.' },
      { lines: [7, 10], text: 'A call on an empty place returns at once. 8 is a node, so it carries on.' },
      { lines: [11], text: 'Before either subtree: 8 goes into the pre-order list.' },
      { lines: [12], text: 'Walk the whole left subtree. The call on 3 does the same three things, and so do the calls on 1 and 6.' },
      { lines: [13], text: 'Back at 8, the left subtree is finished: 8 goes into the in-order list, after 1, 3 and 6.' },
      { lines: [14], text: 'Walk the right subtree: 10, its empty left place, then 14.' },
      { lines: [15], text: 'Both subtrees are finished: 8 goes into the post-order list, last of all.' },
      { lines: [22, 24], text: 'Print the three lists.' },
    ],
    output: ['pre-order: 8 3 1 6 10 14', 'in-order: 1 3 6 8 10 14', 'post-order: 1 6 3 14 10 8'],
  },

  complexity: {
    time: {
      summary: 'One call for each node and one for each empty place: 2n + 1 calls.',
      best: 'There is no lucky tree: every node is visited, whatever the shape.',
      average: '2n + 1 calls, each doing a fixed amount of work.',
      worst: 'The same 2n + 1 calls: the work grows in step with n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each node is reached once, from its parent node, and visited once.',
        'A binary tree of n nodes has n + 1 empty places, and each costs one call that returns at once.',
      ],
    },
    space: {
      summary: 'The call stack holds the path from the root node to the node being visited.',
      growth: 'linear',
      why: [
        'A call waits on the call stack until both of its subtrees are finished.',
        'That is about log₂ n frames for a bushy tree, and up to n frames for a long thin tree, before counting the list of values.',
      ],
    },
  },

  prosCons: {
    pros: [
      'One short function gives all three orders: only the place of one line changes.',
      'Each order has a clear use: copying from the top, reading left to right, totals from the bottom up.',
      'It only needs memory for the path being walked, not for the whole tree.',
    ],
    cons: [
      'Recursion on a long thin tree can overflow the call stack; a loop with your own stack avoids that.',
      'It goes deep before wide, so a node near the top on the right is reached late.',
      'In-order needs two sides: a node with many children has no single place “between” them.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the empty place',
      text: 'Without the check for null, the calls reach a leaf node’s empty places and read `null.value`, which stops the program with a TypeError. Every recursive walk needs the empty place as its base case.',
      wrong: {
        javascript: `function preOrder(node) {
  console.log(node.value)
  preOrder(node.left)
  preOrder(node.right)
}

preOrder({ value: 1, left: null, right: null })
`,
      },
      right: {
        javascript: `function preOrder(node) {
  if (node === null) {
    return
  }
  console.log(node.value)
  preOrder(node.left)
  preOrder(node.right)
}

preOrder({ value: 1, left: null, right: null })
`,
      },
    },
    {
      title: 'Putting the left child on the stack first',
      text: 'A stack gives back the last thing put on. If the left child goes on first, the right child comes off first, and the loop visits node, right, left: a mirror of pre-order. Put the right child on first.',
    },
    {
      title: 'Mixing up the names',
      text: 'The names are about the node, not about left and right: pre-order visits it before its subtrees, in-order in between, post-order after. In all three the left subtree comes before the right.',
    },
  ],

  applications: [
    {
      title: 'Listing a folder',
      text: 'Tools that print every folder inside a folder print each folder’s name and then what is inside it, going deep first: a pre-order traversal of the tree of folders.',
    },
    {
      title: 'How much space each folder takes',
      text: 'A tool that reports the size of every folder must add up everything inside a folder before it can report that folder, so it reports folders in post-order, the deepest first.',
    },
    {
      title: 'Working out a formula',
      text: 'A formula kept as a tree, such as (3 + 4) × 2, is worked out in post-order: both sides of each sign are found before the sign is used. Printing it in-order gives back 3 + 4 × 2, as it is written, apart from the brackets.',
    },
  ],

  interview: [
    {
      id: 'tree-traversals-depth-first-uses',
      level: 'beginner',
      type: 'concept',
      question: 'What are pre-order, in-order and post-order, and when would you use each?',
      expects:
        'All three walk the left subtree before the right and differ in when the node is visited: before (pre), between (in) or after (post) its subtrees. Pre-order for copying or saving a tree, in-order for values left to right, post-order for totals and freeing a tree.',
      approach: 'Write the one recursive function, then show where the visit can go and what each place means.',
      steps: [
        'The function returns at an empty place; otherwise it visits the node and walks both subtrees, left first.',
        'Visit first: pre-order, so each node comes before its children.',
        'Visit in the middle: in-order, so values come in the left-to-right order of the drawing.',
        'Visit last: post-order, so each node comes after everything below it.',
      ],
      why: 'Each job needs a node either before or after the work on its children, and the place of the visit decides which.',
      alternatives: [],
      hints: ['What do the words pre and post mean?', 'Which order would you use to add up sizes from the bottom?'],
      followUps: ['Which order is used to copy a tree?', 'Can you do them without recursion?'],
    },
    {
      id: 'tree-traversals-depth-first-loop',
      level: 'intermediate',
      type: 'coding',
      question:
        'Write an in-order traversal of a binary tree with a loop and your own stack, without recursion. Write it as `inOrder(root)`, returning the values in an array; the tests give the tree as its values in level order, with `null` for an empty place.',
      expects:
        'Go left as far as possible, putting each node on the stack. Then take the top node off, visit it, and move to its right child, repeating until the node is null and the stack is empty. O(n) time, O(height) memory.',
      approach: 'Copy what the call stack does: every node waits until its whole left subtree is finished.',
      steps: [
        'Start with node at the root node and an empty stack.',
        'While node is not null, put it on the stack and move to its left child.',
        'Take the top node off the stack and visit it: its left subtree is done.',
        'Move to its right child and repeat until node is null and the stack is empty.',
      ],
      code: {
        javascript: `function inOrder(root) {
  const values = []
  const stack = []
  let node = root
  while (node !== null || stack.length > 0) {
    while (node !== null) {
      stack.push(node)
      node = node.left
    }
    node = stack.pop()
    values.push(node.value)
    node = node.right
  }
  return values
}

// Helpers: build the tree from its values.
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

function inOrderOf(values) {
  return inOrder(makeTree(values))
}

console.log(inOrderOf([8, 3, 10, 1, 6, null, 14]).join(' '))
`,
      },
      why: 'The stack holds exactly the nodes whose left subtree is being walked, the same nodes the call stack would hold, so each is visited just after its left subtree.',
      complexity: { time: 'O(n): every node goes on the stack once and comes off once.', space: 'O(n) in the worst case: the stack holds one path down.' },
      alternatives: ['Pre-order with a stack is simpler: take a node off, visit it, put on its right child and then its left child.'],
      hints: ['Which node is visited first in in-order?', 'When can a node on the stack be visited?'],
      run: {
        kind: 'function',
        functionName: 'inOrderOf',
        starter: {
          javascript: `function inOrder(root) {
  const values = []
  const stack = []
  // Return the values in in-order, using a loop and stack instead of recursion.
  return values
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

function inOrderOf(values) {
  return inOrder(makeTree(values))
}
`,
        },
        tests: [
          { args: [[8, 3, 10, 1, 6, null, 14]], returns: [1, 3, 6, 8, 10, 14] },
          { args: [[]], returns: [] },
          { args: [[5]], returns: [5] },
          { args: [[3, 2, null, 1]], returns: [1, 2, 3] },
          { args: [[1, null, 2, null, null, null, 3]], returns: [1, 2, 3] },
          { args: [[4, 2, 6, 1, 3, 5, 7]], returns: [1, 2, 3, 4, 5, 6, 7] },
        ],
      },
      followUps: ['How would you do post-order with a stack?', 'Why might a loop be better than recursion here?'],
    },
    {
      id: 'tree-traversals-depth-first-brackets',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `function show(node) {
  if (node === null) {
    return ''
  }
  return '(' + show(node.left) + node.value + show(node.right) + ')'
}

const root = {
  value: 2,
  left: { value: 1, left: null, right: null },
  right: { value: 3, left: null, right: { value: 4, left: null, right: null } },
}
console.log(show(root))
`,
      },
      expects: 'It prints ((1)2(3(4))). Each node writes its left side, its value, then its right side, inside brackets: an in-order traversal with brackets round every subtree.',
      approach: 'Work out what each leaf node returns, then build the answer up one subtree at a time.',
      steps: [
        'Empty places return an empty string.',
        '1 and 4 are leaf nodes: they return (1) and (4).',
        '3 returns ( + nothing + 3 + (4) + ) = (3(4)).',
        '2 returns ( + (1) + 2 + (3(4)) + ) = ((1)2(3(4))).',
      ],
      why: 'The value sits between the two recursive calls, so values come out in-order, and every subtree adds one pair of brackets round its own text.',
      alternatives: [],
      hints: ['What does a call on an empty place give back?', 'Start with the leaf nodes.'],
      followUps: ['What would it print with the value before show(node.left)?', 'How many pairs of brackets are there for n nodes?'],
    },
  ],

  exercises: [
    {
      id: 'tree-traversals-depth-first-preorder',
      title: 'Pre-order values',
      level: 'beginner',
      kind: 'function',
      functionName: 'preOrderOf',
      prompt: [
        'Write `preOrder(root)`, which returns an array of the values of a binary tree in pre-order. An empty tree gives an empty array.',
        'The tests call `preOrderOf`, a helper that builds the tree from its values in level order, with null for an empty place. Only `preOrder` needs writing.',
      ],
      examples: [
        { input: 'preOrderOf([8, 3, 10, 1, 6, null, 14])', output: '[8, 3, 1, 6, 10, 14]' },
        { input: 'preOrderOf([])', output: '[]' },
      ],
      constraints: ['The tree has 0 to 15 places.', 'Values are whole numbers from 0 to 99, and may repeat.'],
      starter: {
        javascript: `function preOrder(root) {
  const values = []
  // Your code here
  return values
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

function preOrderOf(values) {
  return preOrder(makeTree(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14]], returns: [8, 3, 1, 6, 10, 14] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [5] },
        { args: [[4, 3, null, 2, null, null, null, 1]], returns: [4, 3, 2, 1] },
        { args: [[1, null, 2, null, null, null, 3]], returns: [1, 2, 3] },
        { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]], returns: [8, 4, 2, 1, 3, 6, 5, 7, 12, 10, 9, 11, 14, 13, 15] },
      ],
      hints: [
        'A helper function that takes a node and the array can push the node’s value and then call itself on both children.',
        'The helper returns at once for an empty place, null.',
        'Order inside the helper: values.push(node.value), then the left child, then the right child.',
      ],
      solutions: [
        {
          title: 'Recursion with a helper',
          code: {
            javascript: `function preOrder(root) {
  const values = []
  visit(root, values)
  return values
}

function visit(node, values) {
  if (node === null) {
    return
  }
  values.push(node.value)
  visit(node.left, values)
  visit(node.right, values)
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

function preOrderOf(values) {
  return preOrder(makeTree(values))
}
`,
          },
          explanation:
            'The helper visits the node before both of its subtrees, and every call adds to the same array, so the values end up in pre-order.',
          complexity: { time: 'O(n).', space: 'O(n) frames in the worst case, plus the array of values.' },
        },
        {
          title: 'A loop and your own stack',
          code: {
            javascript: `function preOrder(root) {
  const values = []
  const stack = []
  if (root !== null) {
    stack.push(root)
  }
  while (stack.length > 0) {
    const node = stack.pop()
    values.push(node.value)
    if (node.right !== null) {
      stack.push(node.right)
    }
    if (node.left !== null) {
      stack.push(node.left)
    }
  }
  return values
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

function preOrderOf(values) {
  return preOrder(makeTree(values))
}
`,
          },
          explanation:
            'Take a node off the stack and visit it, then put on its right child and then its left child, so the left comes off first. No call stack is used, so a long thin tree cannot overflow it.',
          complexity: { time: 'O(n).', space: 'O(n) for the stack in the worst case.' },
        },
      ],
    },
    {
      id: 'tree-traversals-depth-first-sizes',
      title: 'The size of every subtree',
      level: 'intermediate',
      kind: 'function',
      functionName: 'subtreeSizesOf',
      prompt: [
        'Write `subtreeSizes(root)`, which returns an array with one number for each node: how many nodes are in the subtree under it, the node itself included. List the numbers in post-order.',
        'For the example tree the post-order is 1, 6, 3, 14, 10, 8, so the answer is [1, 1, 3, 1, 2, 6]. The tests call `subtreeSizesOf`, which builds the tree first. Only `subtreeSizes` needs writing.',
      ],
      examples: [
        { input: 'subtreeSizesOf([8, 3, 10, 1, 6, null, 14])', output: '[1, 1, 3, 1, 2, 6]' },
        { input: 'subtreeSizesOf([5])', output: '[1]' },
      ],
      constraints: ['The tree has 0 to 15 places.', 'Values are whole numbers from 0 to 99.'],
      starter: {
        javascript: `function subtreeSizes(root) {
  const sizes = []
  // Your code here
  return sizes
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

function subtreeSizesOf(values) {
  return subtreeSizes(makeTree(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14]], returns: [1, 1, 3, 1, 2, 6] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [1] },
        { args: [[1, 2, null, 3]], returns: [1, 2, 3] },
        { args: [[8, 4, 12, 2, 6, 10, 14]], returns: [1, 1, 3, 1, 1, 3, 7] },
        { args: [[1, null, 2]], returns: [1, 2] },
      ],
      hints: [
        'A node’s size is 1 plus the sizes of its two subtrees, so both subtrees must be finished first: post-order.',
        'Write a helper size(node, sizes) that returns the size of the subtree, and pushes it into sizes just before returning.',
        'In the helper: an empty place returns 0 and pushes nothing; otherwise left = size(node.left, sizes), right = size(node.right, sizes), then push 1 + left + right and return it.',
      ],
      solutions: [
        {
          title: 'Post-order: both sides first, then the node',
          code: {
            javascript: `function subtreeSizes(root) {
  const sizes = []
  size(root, sizes)
  return sizes
}

function size(node, sizes) {
  if (node === null) {
    return 0
  }
  const left = size(node.left, sizes)
  const right = size(node.right, sizes)
  const total = 1 + left + right
  sizes.push(total)
  return total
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

function subtreeSizesOf(values) {
  return subtreeSizes(makeTree(values))
}
`,
          },
          explanation:
            'Each call needs the sizes of both subtrees before it knows its own, which is exactly post-order. Pushing the total just before returning lists the sizes in post-order, and every node is counted once.',
          complexity: { time: 'O(n).', space: 'O(n) frames in the worst case, plus the array of sizes.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'tree-traversal',
    input: { tree: [8, 3, 10, 1, 6, null, 14], order: 'pre' },
    intro: 'Pre-order on the example tree. Watch each node print the moment its call starts, and the whole left subtree finish before the right one begins.',
  },

  experiment: {
    visualizer: 'tree-traversal',
    intro: 'Choose an order and a tree, and walk it again. The calls are the same in every order; only the moment of the visit moves.',
    tasks: [
      'Switch to in-order on the example. Write down all six values in the order you expect, then run it.',
      'Switch to post-order. Predict which node is visited last, and which first, then check.',
      'Choose the preset Leaning left. Predict its pre-order and its post-order before you run them. Why is one the other turned round?',
      'On the example, predict how many calls are made in all, counting the calls on empty places, then read the count after the run.',
    ],
  },

  quiz: [
    {
      id: 'tree-traversals-depth-first-quiz-post',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function postOrder(node) {
  if (node === null) {
    return
  }
  postOrder(node.left)
  postOrder(node.right)
  console.log(node.value)
}

const root = {
  value: 5,
  left: { value: 2, left: { value: 1, left: null, right: null }, right: { value: 4, left: null, right: null } },
  right: { value: 9, left: null, right: null },
}
postOrder(root)
`,
      },
      answer: ['1', '4', '2', '9', '5'],
      why: 'Every node prints after both of its subtrees. 2 waits for 1 and 4; 5 waits for the whole left subtree and for 9, so it prints last.',
    },
    {
      id: 'tree-traversals-depth-first-quiz-last',
      type: 'choice',
      question: 'Which order visits the root node of a tree with several nodes last?',
      options: [
        { text: 'Post-order', correct: true, why: 'Post-order visits each node after both of its subtrees, and the root node is above everything.' },
        { text: 'Pre-order', why: 'Pre-order visits each node before its subtrees, so the root node is the very first.' },
        { text: 'In-order', why: 'In-order visits the root node after its left subtree but before its right subtree, so it comes in the middle unless the right subtree is empty.' },
        { text: 'All three: the root node is always last', why: 'The three orders differ exactly in where each node, the root node included, is visited.' },
      ],
    },
    {
      id: 'tree-traversals-depth-first-quiz-in',
      type: 'choice',
      question: 'The example tree is [8, 3, 10, 1, 6, null, 14] in level order. What is its in-order?',
      options: [
        { text: '1 3 6 8 10 14', correct: true, why: 'Left subtree 1 3 6, then 8, then the right subtree 10 14.' },
        { text: '8 3 1 6 10 14', why: 'That is pre-order: each node before its subtrees.' },
        { text: '1 6 3 14 10 8', why: 'That is post-order: each node after its subtrees.' },
        { text: '8 3 10 1 6 14', why: 'That is the list in level order, read top to bottom, not a depth-first order at all.' },
      ],
    },
    {
      id: 'tree-traversals-depth-first-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that the function collects the values in-order. It should print 1 3 6 8 10 14.',
      code: {
        javascript: `function inOrder(node, values) {
  if (node === null) {
    return
  }
  inOrder(node.left, values)
  ___
  inOrder(node.right, values)
}

const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
const values = []
inOrder(root, values)
console.log(values.join(' '))
`,
      },
      answers: ['values.push(node.value)'],
      prints: ['1 3 6 8 10 14'],
      why: 'In-order visits the node between its two subtrees, so the push goes after the call on the left and before the call on the right.',
    },
    {
      id: 'tree-traversals-depth-first-quiz-twice',
      type: 'bug',
      question: 'This should print the post-order, 1 6 3 14 10 8. Which line is wrong?',
      code: {
        javascript: `function postOrder(node, values) {
  if (node === null) {
    return
  }
  postOrder(node.left, values)
  postOrder(node.left, values)
  values.push(node.value)
}

const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
const values = []
postOrder(root, values)
console.log(values.join(' '))
`,
      },
      line: 6,
      fixed: {
        javascript: `function postOrder(node, values) {
  if (node === null) {
    return
  }
  postOrder(node.left, values)
  postOrder(node.right, values)
  values.push(node.value)
}

const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
const values = []
postOrder(root, values)
console.log(values.join(' '))
`,
      },
      fixedPrints: ['1 6 3 14 10 8'],
      why: 'The left subtree is walked twice and the right subtree never, so values on the left appear twice and 6, 10 and 14 are missing. The second call must go right.',
    },
    {
      id: 'tree-traversals-depth-first-quiz-stack',
      type: 'order',
      question: 'Put the steps of a pre-order traversal with your own stack in order.',
      steps: [
        'Put the root node on the stack.',
        'Take the top node off the stack and visit it.',
        'Put its right child on the stack, if it has one.',
        'Put its left child on the stack, if it has one.',
        'Go back to taking the top node off, until the stack is empty.',
      ],
      why: 'A node is visited as soon as it comes off. Its right child goes on before its left child, so the left child is on top and comes off next.',
    },
  ],

  takeaways: [
    'A depth-first traversal goes as far down one branch as it can before coming back up to try the next.',
    'One recursive function gives three orders: pre-order (node, left, right), in-order (left, node, right) and post-order (left, right, node).',
    'Pre-order suits copying a tree, in-order gives values left to right, post-order suits totals and anything that needs the children first.',
    'Every order visits each node once: 2n + 1 calls, with a call stack as deep as the path being walked.',
    'A loop with your own stack does the same walk without recursion; for pre-order, put the right child on before the left.',
  ],

  related: [
    { lesson: 'tree-traversal-level-order', why: 'The other way to visit a tree: level by level, with a queue.' },
    { lesson: 'the-call-stack', why: 'Why the frames of a traversal follow the path from the root node down.' },
    { lesson: 'stacks', why: 'The stack that a loop uses in place of recursion.' },
    { module: 'binary-search-trees', why: 'Trees whose in-order gives their values smallest first.' },
  ],
}
