// Lesson 4 of "Binary search trees". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'balanced-trees',
  module: 'binary-search-trees',
  title: 'Balanced trees: why the shape matters',
  summary:
    'A binary search tree is only fast while it is short: a balanced tree keeps its height about log₂ n, and self-balancing trees use rotations, small changes of three links, to stay that way.',

  terms: [
    {
      term: 'balanced tree',
      meaning: 'A binary tree whose height is kept close to the smallest possible, about log₂ n for n nodes. A common exact rule: at every node, the heights of the two subtrees differ by at most 1.',
    },
    {
      term: 'rotation',
      meaning: 'A change of three links that lifts a child above its parent node and moves one subtree across, without changing the in-order of the values.',
    },
    {
      term: 'self-balancing tree',
      meaning: 'A binary search tree that checks its shape after every insert and delete, and does rotations where needed to stay balanced. AVL trees and red-black trees are the best-known kinds.',
    },
  ],

  intro: [
    'The last three lessons kept arriving at the same point: search, insert and delete each cost one look per level, so a binary search tree is exactly as fast as it is short. A bushy tree of a million values is about 20 levels tall; a degenerate one is a million levels tall.',
    'This lesson is about keeping trees short. You will see what "balanced" means exactly, the one small move that can shorten a tree without breaking its order, and how the trees inside real libraries make that move by themselves.',
  ],

  why: [
    'You rarely choose the order your data arrives in. Order numbers count up, dates move forward, and names are often typed in alphabetically. A plain binary search tree fed such data becomes a degenerate tree, and every search becomes a walk along a line.',
    'Rebuilding the whole tree after every change would cost n steps each time. What is needed is a cheap, local repair: a few links changed near the place where the tree has grown lopsided, done after each insert or delete.',
  ],

  analogy: [
    'On the hillside, the players arrived in the order 3, 2, 1. The 3 stands at the top, the 2 down its left path, and the 1 below the 2. Anyone walking down to the 1 passes two forks, and the whole right side of the hill stands empty.',
    'So the 2 steps up to the top fork, and the 3 steps down to the fork on the right below the 2. Nobody else moves, and smaller goes left, larger goes right still holds: the 1 is left of the 2, the 3 is right of it. The game is now one fork shorter. That step-up, step-down move is what a tree does to stay short.',
  ],

  beginner: [
    'A **balanced tree** is a binary tree whose height stays close to the smallest it can be, about log₂ n for n nodes. A common exact rule is that at every node, the heights of the left and right subtrees differ by at most 1. A degenerate tree is as far from balanced as a tree can get.',
    'You cannot fix a lopsided tree by moving values around freely, because the order rule must hold everywhere. The move that is allowed is a **rotation**: a child is lifted above its parent node, and the parent node goes down on the other side. It changes three links and leaves the in-order exactly as it was.',
    'Take the tree built from 3, 2, 1: 3 at the top, 2 as its left child, and 1 as the left child of 2. It has height 2, all on the left. Rotate right at the top:',
    {
      type: 'list',
      ordered: true,
      items: [
        '`newTop` is 2, the left child of 3: it will come up.',
        'The right subtree of 2, empty here, becomes the left subtree of 3.',
        '3 becomes the right child of 2.',
        'Whatever pointed at 3, here `root`, now points at 2.',
      ],
    },
    'Now 2 is at the top, with 1 on its left and 3 on its right. The height is 1, and the in-order is still 1 2 3. A rotation left is the mirror image: the right child comes up.',
    {
      type: 'code',
      code: {
        javascript: `function rotateRight(top) {
  const newTop = top.left
  top.left = newTop.right
  newTop.right = top
  return newTop
}

function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

let root = { value: 3, left: { value: 2, left: { value: 1, left: null, right: null }, right: null }, right: null }
console.log(inOrder(root, []).join(' ') + ', height ' + height(root))
root = rotateRight(root)
console.log(inOrder(root, []).join(' ') + ', height ' + height(root))
`,
      },
      caption: 'Prints 1 2 3, height 2, then 1 2 3, height 1.',
    },
    'A **self-balancing tree** is a binary search tree that does this for itself. After every insert and delete it checks the nodes on the path it has just changed, and wherever one side has grown too tall, it does one or two rotations. The best-known kinds are AVL trees and red-black trees. You do not need to write one; what matters is the idea: a few rotations per change keep the height near log₂ n, whatever order the data comes in.',
  ],

  technical: [
    'Search, insert and delete take O(h) for a tree of height h. A tree of height h holds at most 1 + 2 + 4 + … nodes, doubling at each level, so h is at least about log₂ n. A balanced tree keeps h within a small constant factor of log₂ n, which makes every operation O(log n) in the worst case, not just on lucky input.',
    'A rotation right at node t, whose left child is l: `t.left = l.right`, then `l.right = t`, then the link that pointed at t points at l. The in-order before is: l’s left subtree, l, l’s right subtree, t, t’s right subtree. After, it is the same sequence, because l’s right subtree, whose values all lie between l and t, moves from the right of l to the left of t: still between them. Three links change, so a rotation costs O(1) whatever the size of the tree.',
    'With a subtree to move, as in the figure: in the tree built from 8, 5, 10, 3, 6, 1, rotating right at 8 lifts 5 to the top, moves 6 across to be the left child of 8, and the height drops from 3 to 2. The in-order stays 1 3 5 6 8 10.',
    'AVL trees store each node’s height and keep the two subtrees of every node within 1 of each other. After an insert they walk back up the path; at a node out of balance, one rotation fixes a straight lean, and two fix a zig-zag, such as a left child that leans right. Their height stays below about 1.44 log₂ n.',
    'Red-black trees mark each node red or black and keep two rules: a red node never has a red child, and every path from a node down to an empty place passes the same number of black nodes. So no path is more than twice as long as another, and the height is at most 2 log₂(n + 1). One insert or delete needs at most three rotations; the rest of the repair is changing colours.',
    'If all the values are known at the start and sorted, no rotations are needed: make the middle value the root node, and build the left half into its left subtree and the right half into its right subtree, the same way. That gives the smallest possible height in O(n) time. The walkthrough builds one.',
  ],

  figures: [
    {
      figure: 'rotate-right',
      caption: 'A rotation right at the top of the tree built from 8, 5, 10, 3, 6, 1. 5 comes up, 8 goes down to its right, and 6 moves across to become the left child of 8. Three links change, the height drops from 3 to 2, and the values in order are the same.',
    },
  ],

  walkthrough: {
    intro: 'Building a balanced tree from sorted values by always picking the middle. Each call prints the range it is given and the value it puts on top.',
    code: {
      javascript: `function build(values, low, high) {
  if (low > high) {
    return null
  }
  const middle = Math.floor((low + high) / 2)
  console.log('top of ' + values.slice(low, high + 1).join(' ') + ': ' + values[middle])
  const node = { value: values[middle], left: null, right: null }
  node.left = build(values, low, middle - 1)
  node.right = build(values, middle + 1, high)
  return node
}

function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

const sorted = [1, 2, 3, 4, 5, 6, 7]
const root = build(sorted, 0, sorted.length - 1)
console.log('height ' + height(root))
`,
    },
    steps: [
      { lines: [20], text: 'Seven values, already sorted.' },
      { lines: [21], text: 'Build the whole range, positions 0 to 6.' },
      { lines: [1, 5], text: 'The range is not empty, so take its middle position: (0 + 6) / 2 is 3.' },
      { lines: [6, 7], text: 'Print the range and its middle value, 4, and make a node for it. It will be the root node.' },
      { lines: [8], text: 'Build positions 0 to 2, the values 1 2 3, into the left subtree: 2 goes on top, then the one-value ranges 1 and 3 below it.' },
      { lines: [2, 3], text: 'A one-value range makes a leaf node: both its halves are empty ranges, where low is bigger than high, so they return null.' },
      { lines: [9], text: 'Then the right half, 5 6 7, the same way: 6 on top, 5 and 7 below it.' },
      { lines: [10], text: 'Each call returns its node to the call above, which links it in. The first call returns 4, the root node.' },
      { lines: [22], text: 'Work out the height and print it.' },
      { lines: [13, 17], text: '`height` counts links on the longest path down, -1 for an empty place, so a leaf node has height 0 and this tree has height 2, the smallest possible for 7 nodes.' },
    ],
    output: ['top of 1 2 3 4 5 6 7: 4', 'top of 1 2 3: 2', 'top of 1: 1', 'top of 3: 3', 'top of 5 6 7: 6', 'top of 5: 5', 'top of 7: 7', 'height 2'],
  },

  complexity: {
    time: {
      summary: 'In a balanced tree, search, insert and delete each follow one path of about log₂ n nodes.',
      best: 'The value is at the root node: one look, whatever the size.',
      average: 'Most values sit on the lowest levels, about log₂ n looks down.',
      worst: 'The value is on the bottom level or missing: still only about log₂ n looks, because the height is kept near log₂ n.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Each look moves one level down, so the cost is at most the height plus one.',
        'A balanced tree keeps its height within a small factor of log₂ n, whatever order the values arrived in.',
        'A self-balancing tree adds rotations along the path it changed, each a fixed three links, so the repairs keep the cost at about log₂ n.',
      ],
    },
    space: {
      summary: 'A search needs one variable and a rotation two, however big the tree is.',
      growth: 'constant',
      why: ['A search walks with one variable, the node it is at.', 'A rotation keeps the old top and the new top: two variables, whatever the size of the tree.'],
    },
  },

  prosCons: {
    pros: [
      'Search, insert and delete stay about log₂ n in the worst case, whatever order the data arrives in.',
      'A rotation is cheap: three links, the same work for any size of tree.',
      'Rotations never change the in-order, so the tree is a valid binary search tree at every moment.',
    ],
    cons: [
      'Self-balancing trees are long and fiddly to write correctly, so most programmers use a library.',
      'Every insert and delete pays a little extra to check heights or colours and to rotate.',
      'Each node stores something extra, such as its height or its colour.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the third link',
      text: '`rotateRight` returns the new top of the subtree. If the caller does not store it in the parent node’s link, or in `root`, the old top is still what the tree starts from and the new top is lost above it.',
      wrong: {
        javascript: `let root = { value: 3, left: { value: 2, left: { value: 1, left: null, right: null }, right: null }, right: null }
rotateRight(root)
console.log(root.value)

function rotateRight(top) {
  const newTop = top.left
  top.left = newTop.right
  newTop.right = top
  return newTop
}
`,
      },
      right: {
        javascript: `let root = { value: 3, left: { value: 2, left: { value: 1, left: null, right: null }, right: null }, right: null }
root = rotateRight(root)
console.log(root.value)

function rotateRight(top) {
  const newTop = top.left
  top.left = newTop.right
  newTop.right = top
  return newTop
}
`,
      },
    },
    {
      title: 'Changing the links in the wrong order',
      text: 'If `newTop.right = top` runs before `top.left = newTop.right`, the subtree that should move across has already been overwritten, and `top.left` ends up pointing back at `top` itself. Save the new top, move the middle subtree, then hang the old top.',
    },
    {
      title: 'Thinking balanced means perfect',
      text: 'A balanced tree does not need every level full. Its height only has to stay close to log₂ n: AVL trees allow a difference of 1 at every node, and red-black trees allow one path to be up to twice as long as another.',
    },
  ],

  applications: [
    {
      title: 'Sorted maps in standard libraries',
      text: 'Java’s `TreeMap` and `TreeSet` are red-black trees, and C++’s `std::map` and `std::set` are usually red-black trees too. They give O(log n) search, insert and delete in the worst case, with the keys always in order.',
    },
    {
      title: 'Inside operating systems',
      text: 'The Linux kernel has its own red-black tree code, used in many parts of the system to keep items in sorted order and find them quickly.',
    },
    {
      title: 'Databases',
      text: 'Databases keep their indexes in B-trees: balanced trees whose nodes hold many values and have many children, so that the tree is very short and each node fills one block read from disk.',
    },
  ],

  interview: [
    {
      id: 'balanced-trees-why',
      level: 'beginner',
      type: 'concept',
      question: 'Why does a binary search tree need to be balanced, and what does "balanced" mean?',
      expects: 'Every operation costs O(h). Without balancing, sorted input gives h = n − 1 and O(n) operations. Balanced means h stays O(log n); a common exact rule is that at every node the subtree heights differ by at most 1. Self-balancing trees keep it so with rotations.',
      approach: 'Start from the cost of a search, then ask what makes the height large.',
      steps: [
        'Search, insert and delete walk one path, so they cost O(h).',
        'Sorted input makes a degenerate tree with h = n − 1.',
        'A balanced tree keeps h close to log₂ n, for example by keeping the subtrees of every node within 1 in height.',
        'AVL and red-black trees keep themselves balanced with rotations after each change.',
      ],
      why: 'Balancing turns a best-case promise into a worst-case one: O(log n) whatever the order of the data.',
      alternatives: [],
      hints: ['What does a search cost in terms of the height?', 'What happens to the height if you insert 1, 2, 3, …?'],
      followUps: ['What is a rotation?', 'How do AVL trees and red-black trees differ?'],
    },
    {
      id: 'balanced-trees-build',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given an array of values sorted from smallest to largest, build a binary search tree of the smallest possible height. Write it as `fromSorted(values)`, returning the root node; the tests check the values the tree holds, in order, and its height.',
      expects: 'Recursion on index ranges: the middle value becomes the node, the left half its left subtree and the right half its right subtree. O(n) time, and O(log n) waiting calls besides the n new nodes.',
      approach: 'The root node should split the values into two halves of equal size, and each half is the same problem again.',
      steps: [
        'An empty range gives null.',
        'Take the middle position of the range and make a node for its value.',
        'Build the left half into node.left and the right half into node.right.',
        'Return the node.',
      ],
      code: {
        javascript: `function build(values, low, high) {
  if (low > high) {
    return null
  }
  const middle = Math.floor((low + high) / 2)
  const node = { value: values[middle], left: null, right: null }
  node.left = build(values, low, middle - 1)
  node.right = build(values, middle + 1, high)
  return node
}

function fromSorted(values) {
  return build(values, 0, values.length - 1)
}

// Helpers: read the tree back.
function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

function shapeOf(values) {
  const root = fromSorted(values)
  return { values: inOrder(root, []), height: height(root) }
}

console.log(shapeOf([1, 2, 3, 4, 5]))
`,
      },
      why: 'Each node has as many values below it on the left as on the right, give or take one, so every level fills before the next one starts, and the height is the smallest possible.',
      complexity: { time: 'O(n): one call per value, plus one per empty place.', space: 'O(log n) waiting calls, plus the n nodes of the tree.' },
      alternatives: ['Slice the array into halves instead of passing indexes: simpler to read, but copying makes it O(n log n).'],
      hints: ['Which value should be the root node?', 'What are the left and right halves?', 'Pass the range low to high instead of copying the array.'],
      run: {
        kind: 'function',
        functionName: 'shapeOf',
        starter: {
          javascript: `function fromSorted(values) {
  // Return the root node of a binary search tree of the smallest height holding values.
  return null
}

// Helpers: do not change these.
function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

function shapeOf(values) {
  const root = fromSorted(values)
  return { values: inOrder(root, []), height: height(root) }
}
`,
        },
        tests: [
          { args: [[1, 2, 3, 4, 5, 6, 7]], returns: { values: [1, 2, 3, 4, 5, 6, 7], height: 2 } },
          { args: [[]], returns: { values: [], height: -1 } },
          { args: [[4]], returns: { values: [4], height: 0 } },
          { args: [[1, 2, 3, 4, 5]], returns: { values: [1, 2, 3, 4, 5], height: 2 } },
          { args: [[1, 2, 3, 4, 5, 6, 7, 8]], returns: { values: [1, 2, 3, 4, 5, 6, 7, 8], height: 3 } },
          { args: [[-3, 0, 2, 9]], returns: { values: [-3, 0, 2, 9], height: 2 } },
        ],
      },
      followUps: ['How would you do it from a sorted linked list?', 'What is the height for n values?'],
    },
    {
      id: 'balanced-trees-rotate',
      level: 'intermediate',
      type: 'concept',
      question: 'Describe a right rotation at a node, and explain why it keeps the tree a binary search tree.',
      expects: 'With t the node and l its left child: t.left = l.right, l.right = t, and the link that pointed at t points at l. The in-order is unchanged: l’s right subtree, all values between l and t, moves from right of l to left of t.',
      approach: 'Write the in-order before and after as a sequence of subtrees and nodes, and compare.',
      steps: [
        'Let l be the left child of t.',
        'Move l’s right subtree across to become t’s left subtree.',
        'Make t the right child of l.',
        'Point the parent node’s link, or root, at l.',
        'In-order before and after: l’s left subtree, l, the moved subtree, t, t’s right subtree.',
      ],
      why: 'Every value keeps the same neighbours in sorted order, so the rule holds at every node, and only three links changed.',
      alternatives: ['A left rotation is the mirror image: the right child comes up.'],
      hints: ['Which subtree has to change parent?', 'Where do its values lie compared with l and t?'],
      followUps: ['When does a single rotation not fix a lean?', 'How many links change in a double rotation?'],
    },
  ],

  exercises: [
    {
      id: 'balanced-trees-check',
      title: 'Is it balanced?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'isBalancedOf',
      prompt: [
        'Write `isBalanced(node)`, which returns true when, at every node of the tree, the heights of the left and right subtrees differ by at most 1. An empty tree is balanced. A `height` helper is given: -1 for an empty place, 0 for a leaf node.',
        'The tests call `isBalancedOf`, a helper that builds a binary search tree from the values in the order given. Only `isBalanced` needs writing.',
      ],
      examples: [
        { input: 'isBalancedOf([2, 1, 3])', output: 'true' },
        { input: 'isBalancedOf([8, 4, 12, 2, 14, 1, 15])', output: 'false', note: 'The top is fine, but at 4 the left side is 2 taller.' },
      ],
      constraints: ['0 to 15 values, whole numbers from 0 to 99.', 'Check every node, not just the top one.'],
      starter: {
        javascript: `function isBalanced(node) {
  if (node === null) {
    return true
  }
  // Your code here: this only checks the top node.
  return Math.abs(height(node.left) - height(node.right)) <= 1
}

// Helpers: do not change these.
function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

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

function isBalancedOf(values) {
  return isBalanced(makeBST(values))
}
`,
      },
      tests: [
        { args: [[2, 1, 3]], returns: true },
        { args: [[1, 2, 3]], returns: false },
        { args: [[]], returns: true },
        { args: [[5]], returns: true },
        { args: [[8, 4, 12, 2, 14, 1, 15]], returns: false },
        { args: [[4, 2, 6, 1, 3, 5, 7]], returns: true },
      ],
      hints: ['The starter checks only the top node. Which other nodes need checking?', 'A tree is balanced when its top node is, and its left subtree is, and its right subtree is.', 'Add `&& isBalanced(node.left) && isBalanced(node.right)`.'],
      solutions: [
        {
          title: 'Check the top, then both subtrees',
          code: {
            javascript: `function isBalanced(node) {
  if (node === null) {
    return true
  }
  if (Math.abs(height(node.left) - height(node.right)) > 1) {
    return false
  }
  return isBalanced(node.left) && isBalanced(node.right)
}

// Helpers: do not change these.
function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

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

function isBalancedOf(values) {
  return isBalanced(makeBST(values))
}
`,
          },
          explanation: 'The rule must hold at every node, so check it at the top and ask the same of each subtree. It is short, but height is worked out again for every node, so the same nodes are counted many times.',
          complexity: { time: 'O(n log n) for a balanced tree, O(n²) for a degenerate one.', space: 'O(h) waiting calls.' },
        },
        {
          title: 'One pass: hand back the height, or -2 for "not balanced"',
          code: {
            javascript: `function isBalanced(node) {
  return checked(node) !== -2
}

function checked(node) {
  if (node === null) {
    return -1
  }
  const left = checked(node.left)
  const right = checked(node.right)
  if (left === -2 || right === -2 || Math.abs(left - right) > 1) {
    return -2
  }
  return 1 + Math.max(left, right)
}

// Helpers: do not change these.
function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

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

function isBalancedOf(values) {
  return isBalanced(makeBST(values))
}
`,
          },
          explanation: 'Work out each height once, from the bottom up, and use -2, which no real height can be, to mean "a subtree below is not balanced". Each node is visited once.',
          complexity: { time: 'O(n).', space: 'O(h) waiting calls.' },
        },
      ],
    },
    {
      id: 'balanced-trees-from-sorted',
      title: 'Build a balanced tree',
      level: 'intermediate',
      kind: 'function',
      functionName: 'shapeOf',
      prompt: [
        'Write `buildBalanced(values)`, which takes values sorted from smallest to largest and returns the root node of a binary search tree holding them all, with the smallest possible height. An empty array gives `null`.',
        'The tests call `shapeOf`, a helper that runs your function and returns the tree’s values in order and its height, so any shortest tree passes. Only `buildBalanced` needs writing.',
      ],
      examples: [
        { input: 'shapeOf([1, 2, 3, 4, 5, 6, 7])', output: '{ values: [1, 2, 3, 4, 5, 6, 7], height: 2 }' },
        { input: 'shapeOf([])', output: '{ values: [], height: -1 }' },
      ],
      constraints: ['0 to 31 values, sorted, each once.', 'Do not insert the values one at a time in order: that makes a line.'],
      starter: {
        javascript: `function buildBalanced(values) {
  // Your code here
  return null
}

// Helpers: do not change these.
function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

function shapeOf(values) {
  const root = buildBalanced(values)
  return { values: inOrder(root, []), height: height(root) }
}
`,
      },
      tests: [
        { args: [[1, 2, 3, 4, 5, 6, 7]], returns: { values: [1, 2, 3, 4, 5, 6, 7], height: 2 } },
        { args: [[]], returns: { values: [], height: -1 } },
        { args: [[5]], returns: { values: [5], height: 0 } },
        { args: [[1, 2]], returns: { values: [1, 2], height: 1 } },
        { args: [[-3, -1, 0, 2]], returns: { values: [-3, -1, 0, 2], height: 2 } },
        { args: [[1, 2, 3, 4, 5, 6, 7, 8]], returns: { values: [1, 2, 3, 4, 5, 6, 7, 8], height: 3 } },
      ],
      hints: ['Which value should be at the top so that both sides get the same number of values?', 'The values left of the middle form the left subtree, built the same way.', 'Write a helper build(values, low, high) that returns null when low > high.'],
      solutions: [
        {
          title: 'The middle on top, with index ranges',
          code: {
            javascript: `function buildBalanced(values) {
  return build(values, 0, values.length - 1)
}

function build(values, low, high) {
  if (low > high) {
    return null
  }
  const middle = Math.floor((low + high) / 2)
  const node = { value: values[middle], left: null, right: null }
  node.left = build(values, low, middle - 1)
  node.right = build(values, middle + 1, high)
  return node
}

// Helpers: do not change these.
function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

function shapeOf(values) {
  const root = buildBalanced(values)
  return { values: inOrder(root, []), height: height(root) }
}
`,
          },
          explanation: 'The middle value splits the rest into two halves whose sizes differ by at most one, and each half is built the same way, so every level fills before the next begins. Passing positions instead of copying keeps it to one step per value.',
          complexity: { time: 'O(n).', space: 'O(log n) waiting calls, plus the tree.' },
        },
        {
          title: 'The middle on top, with slices',
          code: {
            javascript: `function buildBalanced(values) {
  if (values.length === 0) {
    return null
  }
  const middle = Math.floor(values.length / 2)
  const node = { value: values[middle], left: null, right: null }
  node.left = buildBalanced(values.slice(0, middle))
  node.right = buildBalanced(values.slice(middle + 1))
  return node
}

// Helpers: do not change these.
function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

function shapeOf(values) {
  const root = buildBalanced(values)
  return { values: inOrder(root, []), height: height(root) }
}
`,
          },
          explanation: 'The same idea, easier to read: copy the two halves with slice and build each. The copying costs about n steps on every level, so it is slower than passing positions.',
          complexity: { time: 'O(n log n).', space: 'O(n) for the copies.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'tree-rotation',
    input: { values: [3, 2, 1], direction: 'right' },
    intro: 'The worked example: the tree built from 3, 2, 1 leans left, and a rotation right at the top lifts 2. Watch the three links change, and the values printed in the same order before and after.',
  },

  experiment: {
    visualizer: 'bst-lab',
    input: { start: [1, 2, 3, 4, 5, 6, 7, 8], operation: 'search' },
    intro: 'The tree builder, starting from eight values inserted in sorted order, so you begin with a degenerate tree. Search it, build it again in other orders, and compare the counts with a sorted array.',
    tasks: [
      'Search for 8. Predict how many nodes are looked at, and how many steps the sorted array needs.',
      'Make your tree from 5, 3, 7, 2, 4, 6, 8, 1, middle values first. Predict the height, then search for 8 again.',
      'In that tree, remove 5, the root node. Predict which value comes to the top, and whether the height changes.',
      'Predict whether some order of the same eight values can put 1 at the top and still give height 3, then try to find one.',
    ],
  },

  quiz: [
    {
      id: 'balanced-trees-quiz-left',
      type: 'output',
      question: 'This tree leans right: 1, with right child 2, with right child 3. What does it print after a rotation left at the top?',
      code: {
        javascript: `function rotateLeft(top) {
  const newTop = top.right
  top.right = newTop.left
  newTop.left = top
  return newTop
}

let root = { value: 1, left: null, right: { value: 2, left: null, right: { value: 3, left: null, right: null } } }
root = rotateLeft(root)
console.log(root.value + ' ' + root.left.value + ' ' + root.right.value)
`,
      },
      answer: ['2 1 3'],
      why: 'A rotation left lifts the right child, 2, to the top. 1 goes down to its left, and 3 stays the right child of 2.',
    },
    {
      id: 'balanced-trees-quiz-height',
      type: 'choice',
      question: 'A binary search tree holds 1,000 values and is as short as it can be. What is its height, counted in links?',
      options: [
        { text: '9', correct: true, why: 'A tree of height 9 has 10 levels, with room for 1 + 2 + … + 512 = 1,023 nodes. Height 8 has room for only 511.' },
        { text: '10', why: 'That counts levels, not links. 10 levels is height 9.' },
        { text: '999', why: 'That is a degenerate tree, the tallest possible, not the shortest.' },
        { text: '500', why: 'Halving does not stop after one step: each level doubles the room, so the height grows like log₂ n.' },
      ],
    },
    {
      id: 'balanced-trees-quiz-link',
      type: 'bug',
      question: 'After the rotation this should print 3 5 6 8 10, the same in-order as before. Which line is wrong?',
      code: {
        javascript: `function rotateRight(top) {
  const newTop = top.left
  top.left = newTop.left
  newTop.right = top
  return newTop
}

function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

let root = { value: 8, left: { value: 5, left: leaf(3), right: leaf(6) }, right: leaf(10) }
root = rotateRight(root)
console.log(inOrder(root, []).join(' '))
`,
      },
      line: 3,
      fixed: {
        javascript: `function rotateRight(top) {
  const newTop = top.left
  top.left = newTop.right
  newTop.right = top
  return newTop
}

function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

let root = { value: 8, left: { value: 5, left: leaf(3), right: leaf(6) }, right: leaf(10) }
root = rotateRight(root)
console.log(inOrder(root, []).join(' '))
`,
      },
      fixedPrints: ['3 5 6 8 10'],
      why: 'The subtree that moves across is the right subtree of the new top: its values, here 6, lie between 5 and 8. Taking the left one instead links 3 twice and loses 6.',
    },
    {
      id: 'balanced-trees-quiz-middle',
      type: 'blank',
      question: 'Fill in the gap so that the left half becomes the left subtree, and the program prints 30 10 40.',
      code: {
        javascript: `function build(values, low, high) {
  if (low > high) {
    return null
  }
  const middle = Math.floor((low + high) / 2)
  const node = { value: values[middle], left: null, right: null }
  node.left = build(values, low, ___)
  node.right = build(values, middle + 1, high)
  return node
}

const root = build([10, 20, 30, 40, 50], 0, 4)
console.log(root.value + ' ' + root.left.value + ' ' + root.right.value)
`,
      },
      answers: ['middle - 1', 'middle-1'],
      prints: ['30 10 40'],
      why: 'The left half is every position before the middle, so it ends at middle - 1. The middle of 0 to 4 is 2, holding 30; the left half 0 to 1 has middle 0, holding 10; the right half 3 to 4 has middle 3, holding 40.',
    },
    {
      id: 'balanced-trees-quiz-steps',
      type: 'order',
      question: 'Put the steps of a rotation right at a node `top` in order.',
      steps: [
        'Save the left child of top as newTop.',
        'Make the right subtree of newTop the left subtree of top.',
        'Make top the right child of newTop.',
        'Point the link that led to top at newTop instead.',
      ],
      why: 'newTop must be saved before any link changes, and its right subtree must be moved before that link is overwritten with top.',
    },
    {
      id: 'balanced-trees-quiz-self',
      type: 'choice',
      question: 'What does a self-balancing tree do after an insert?',
      options: [
        { text: 'It checks the nodes on the path it changed and does rotations where one side has grown too tall.', correct: true, why: 'The repair is local: only the path of the insert can have changed height, and each rotation costs three links.' },
        { text: 'It rebuilds the whole tree from its values in order.', why: 'That would cost n steps on every insert. Rotations fix the shape with a few links instead.' },
        { text: 'It sorts the values it holds.', why: 'A binary search tree is always in order. The problem is its shape, not its order.' },
        { text: 'Nothing, until a search turns out to be slow.', why: 'It repairs as it goes, so no search is ever slow in the first place.' },
      ],
    },
  ],

  takeaways: [
    'The cost of search, insert and delete is the height of the tree, so short trees are fast trees.',
    'A balanced tree keeps its height about log₂ n; a common rule is that the subtrees of every node differ in height by at most 1.',
    'A rotation lifts a child above its parent node by changing three links, and never changes the in-order.',
    'Self-balancing trees, such as AVL and red-black trees, rotate after each insert and delete, so every operation stays about log₂ n.',
    'Sorted values can be built into a balanced tree directly: the middle value on top, each half built the same way below.',
  ],

  related: [
    { lesson: 'bst-insert-and-search', why: 'Why the order of insertion can make a degenerate tree.' },
    { lesson: 'tree-height-and-depth', why: 'Height, the number this lesson keeps small.' },
    { lesson: 'binary-search', why: 'Picking the middle of a sorted range, the same move that builds a balanced tree.' },
    { lesson: 'lowest-common-ancestor', why: 'Next: where the paths to two values split.' },
  ],
}
