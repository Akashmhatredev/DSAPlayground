// Lesson 3 of "Binary search trees". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'bst-delete',
  module: 'binary-search-trees',
  title: 'Deleting from a binary search tree',
  summary:
    'Deleting from a binary search tree has three cases: a node with no children just goes, a node with one child is replaced by it, and a node with two children takes the next bigger value in the tree.',

  terms: [
    {
      term: 'in-order successor',
      meaning: 'The node that comes straight after a given node in an in-order traversal: the one holding the next bigger value. When a node has a right subtree, it is the smallest value in that subtree.',
    },
  ],

  intro: [
    'Searching and inserting only ever add to a binary search tree, but real data also leaves: a contact is removed, a booking is cancelled. Deleting is the one operation on a binary search tree that needs real thought, because the node being removed may have children, and they must stay in the tree, in the right places.',
    'The answer comes in three cases, one for each number of children. Two of them are a single step. The third uses a neat trick: instead of removing the node, it gives the node a new value taken from further down.',
  ],

  why: [
    'In an array, deleting shifts every later item one place left. In a linked list you change one pointer to step over the node. A node in a binary search tree can have two subtrees hanging below it, but its parent node has only one link that can point at a replacement.',
    'Whatever you do, the rule must still hold afterwards at every node, or later searches will miss values. So the real question is which node can fill the gap without breaking the order.',
  ],

  analogy: [
    'On the hillside, a player leaves the game. If nobody stands below them, they just walk away and their fork is empty again. If players stand down one path below them and the other path is empty, the first of those players steps up into the empty place, and everyone behind follows along. They were all on the correct side already, so smaller goes left, larger goes right still holds.',
    'If players stand down both paths, nobody can step up from one side without leaving the other side wrong. So the game looks for the player with the next larger card: go down the right path once, then keep left as far as you can. That player walks up and takes the empty place. Their card is bigger than everyone on the left and smaller than everyone else on the right, so the rule still holds for every player.',
  ],

  beginner: [
    'To delete a value, first find it, exactly as a search would. Then count the children of its node:',
    {
      type: 'list',
      items: [
        'No children: the node is a leaf node. Set its parent node’s link to null, and it is gone. Deleting 4 from the example tree empties the left place of 6.',
        'One child: the child takes the node’s place and brings its whole subtree along. Deleting 10, which has only a right child, makes 14 the right child of 8.',
        'Two children: the hard case, worked through below.',
      ],
    },
    'Take the tree built from 8, 3, 10, 1, 6, 14, 4 and 7, and delete 3. Node 3 has two children, 1 and 6, and both must stay. Whatever ends up in that place must be bigger than everything on its left (1) and smaller than everything on its right (6, 4 and 7). The value that fits is the next bigger one in the whole tree: the **in-order successor** of 3. It is the smallest value in the right subtree of 3, found by going right once and then left as far as possible.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Go right from 3, to 6.',
        'Go left from 6, to 4. 4 has no left child, so it is the smallest on the right: the in-order successor.',
        'Copy 4 into the node that held 3.',
        'Delete the old 4 from the right subtree. It is a leaf node, so that is the easy case.',
      ],
    },
    'The tree now reads 1 4 6 7 8 10 14 in order. 3 is gone, and nothing moved except the value 4. The in-order successor never has a left child, because a left child would be smaller still, so deleting it is always one of the two easy cases.',
    {
      type: 'code',
      code: {
        javascript: `function successor(node) {
  let current = node.right
  while (current.left !== null) {
    current = current.left
  }
  return current.value
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const six = { value: 6, left: leaf(4), right: leaf(7) }
const three = { value: 3, left: leaf(1), right: six }
const tree = { value: 8, left: three, right: { value: 10, left: null, right: leaf(14) } }
console.log(successor(three))
console.log(successor(tree))
`,
      },
      caption: 'Prints 4, then 10.',
    },
    'The in-order successor of 8 is 10: one step right, and 10 has no left child, so the walk stops at once.',
  ],

  technical: [
    'Precisely, to delete v from the subtree whose top is `node`: if `node` is null, v is not there, so return null. If v is smaller than `node.value`, delete it from the left subtree; if bigger, from the right. Otherwise `node` holds v. With no left child, return `node.right`; with no right child, return `node.left`. Those two lines cover both the leaf node and the one-child case. With two children, find the in-order successor s, the leftmost node of the right subtree, copy its value into `node`, and delete s’s value from the right subtree.',
    'The recursive version returns the top of the subtree after the delete, and every caller stores it: `node.left = remove(node.left, value)`. A parent node never needs to know which case happened below it; it just keeps what it is handed back. The root node is no exception: `root = remove(root, value)` may change the root node, or make the tree empty.',
    'Why the copy keeps the rule: s lies in the right subtree of `node`, so it is bigger than `node.value` and than everything in the left subtree. s is the smallest value in the right subtree, so it is smaller than everything that stays there. The mirror image works too: copy the in-order predecessor, the largest value in the left subtree, and delete that instead. Either choice is correct; this module uses the successor.',
    'Cost: one walk down to the node and, with two children, a second walk on down to its successor, which continues below it. Together they never go deeper than the tree, so a delete takes O(h) for height h: about log₂ n for a bushy tree, n for a degenerate tree. The recursive version also keeps one waiting call per level.',
    'In JavaScript nothing is freed by hand. Once no link points at the removed node, nothing can reach it, and garbage collection takes it away, as with a node removed from a linked list.',
  ],

  figures: [
    {
      figure: 'successor-copy',
      caption: 'Deleting 3, which has two children. Its in-order successor, 4, is found by going right once and then left. 4 is copied up into the place of 3, and the old 4, a leaf node, is removed. The values in order lose the 3 and nothing else.',
    },
  ],

  walkthrough: {
    intro: 'The recursive remove, deleting 3 (two children) and then 10 (one child) from the example tree. After each delete the tree is printed in order.',
    code: {
      javascript: `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  if (node.left === null) {
    return node.right
  }
  if (node.right === null) {
    return node.left
  }
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  console.log('successor of ' + value + ' is ' + successor.value)
  node.value = successor.value
  node.right = remove(node.right, successor.value)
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

let root = makeBST([8, 3, 10, 1, 6, 14, 4, 7])
root = remove(root, 3)
console.log(inOrder(root, []).join(' '))
root = remove(root, 10)
console.log(inOrder(root, []).join(' '))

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
    steps: [
      { lines: [38], text: 'Build the example tree with the helper.' },
      { lines: [44, 63], text: 'The helper inserts each value in turn, as the last lesson showed: 8 at the top, 3 and 10 below it, and so on.' },
      { lines: [39], text: 'Delete 3. Whatever `remove` returns becomes the root node.' },
      { lines: [1, 6], text: 'At 8: not null, and 3 is smaller, so the left subtree is asked to remove 3. Its answer will be stored as the left child of 8.' },
      { lines: [9, 18], text: 'At 3: neither smaller nor bigger, so this is the node. It has a left child and a right child, so neither early return applies.' },
      { lines: [19, 22], text: 'Find the in-order successor: start at the right child, 6, and go left while there is a left child, to 4.' },
      { lines: [23, 24], text: 'Print the successor, then copy 4 into the node that held 3.' },
      { lines: [25], text: 'Delete the old 4 from the right subtree. At 6, 4 is smaller, so line 6 calls on its left child, the old 4.' },
      { lines: [13, 14], text: 'The old 4 has no left child, so it returns its right child, null.' },
      { lines: [7], text: '6 stores null as its left child, so the old 4 is gone, and returns itself.' },
      { lines: [26], text: 'The node now holding 4 stores 6 as its right child again and returns itself.' },
      { lines: [7], text: '8 stores it as its left child and returns itself, so `root` is still 8.' },
      { lines: [40], text: 'List the tree in in-order and print it.' },
      { lines: [29, 35], text: '`inOrder` adds the left subtree, the node, then the right subtree, so line 40 prints 1 4 6 7 8 10 14.' },
      { lines: [41], text: 'Delete 10. It is bigger than 8, so the right subtree is asked.' },
      { lines: [9, 11], text: 'At 8, `node.right = remove(node.right, 10)` moves to 10, and will store whatever comes back.' },
      { lines: [13, 14], text: '10 has no left child: the one-child case. It returns its right child, 14, which 8 stores as its new right child.' },
      { lines: [42], text: 'Print again: 1 4 6 7 8 14.' },
    ],
    output: ['successor of 3 is 4', '1 4 6 7 8 10 14', '1 4 6 7 8 14'],
  },

  complexity: {
    time: {
      summary: 'A delete walks down to the value and, with two children, on down to its in-order successor: at most one path from the top.',
      best: 'The value is at the root node and has at most one child: a few steps, whatever the size.',
      average: 'In a bushy tree, the walks together are at most about log₂ n long.',
      worst: 'In a degenerate tree the value can be at the far end: n steps.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'linear' },
      why: [
        'Finding the node costs one look per level.',
        'The successor is below the node, so the second walk continues the first, and together they never go deeper than the tree.',
        'Copying a value and changing a link take the same few steps whatever the size.',
      ],
    },
    space: {
      summary: 'The recursive remove keeps one waiting call for each level it goes down.',
      growth: 'linear',
      why: ['At the deepest point, one call per level is waiting: about log₂ n for a bushy tree, n for a degenerate one.', 'A loop that keeps a pointer to the parent node instead needs only a few variables.'],
    },
  },

  prosCons: {
    pros: [
      'Only a link or two change, and at most one value is copied; no other node moves.',
      'Three cases cover every node, and two of them are a single return.',
      'The recursive form handles the root node, an empty tree and a missing value with no extra code.',
    ],
    cons: [
      'The two-children case needs a second walk and a second delete, which is easy to get wrong.',
      'Copying a value moves it to another node, which surprises code that kept a pointer to a node and expects its value to stay.',
      'Deleting does nothing to improve a lopsided shape; many inserts and deletes can leave the tree tall.',
    ],
  },

  mistakes: [
    {
      title: 'Lifting one child of a node that has two',
      text: 'If a node with two children is replaced by its left child, its right subtree has nowhere to go, or ends up where the rule is broken. A node with two children takes its in-order successor’s value instead.',
    },
    {
      title: 'Copying the successor but not deleting it',
      text: 'After the successor’s value is copied up, the old node still holds the same value, so the tree has it twice. Delete the successor’s value from the right subtree, the one place it can be.',
      wrong: {
        javascript: `function removeTwo(node) {
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  node.value = successor.value
  return node
}
`,
      },
      right: {
        javascript: `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  if (node.left === null) {
    return node.right
  }
  if (node.right === null) {
    return node.left
  }
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  node.value = successor.value
  node.right = remove(node.right, successor.value)
  return node
}

const tree = { value: 5, left: { value: 2, left: null, right: null }, right: { value: 8, left: null, right: null } }
const top = remove(tree, 5)
console.log(top.value + ' ' + top.right)
`,
      },
    },
    {
      title: 'Not storing what remove returns',
      text: '`remove` may hand back a different node, or null. A call written as `remove(node.left, value)`, without `node.left =` in front, throws that answer away, and a deleted leaf node stays linked in.',
    },
  ],

  applications: [
    {
      title: 'Removing keys from sorted maps',
      text: 'Sorted maps and sets, such as Java’s `TreeMap`, let you remove a key. Underneath it is this delete, including copying the in-order successor, with extra steps that keep the tree’s shape in check.',
    },
    {
      title: 'Cancelling bookings',
      text: 'A booking system that keeps time slots in order must remove a slot when it is cancelled, and keep the rest in order, so that "the next free slot after 3 pm" can still be found by one walk down.',
    },
  ],

  interview: [
    {
      id: 'bst-delete-cases',
      level: 'intermediate',
      type: 'concept',
      question: 'Describe how to delete a value from a binary search tree.',
      expects: 'Find the node; then the three cases. No children: remove it. One child: the child takes its place. Two children: copy in the in-order successor (the smallest value in the right subtree) and delete the successor from the right subtree. O(h) time.',
      approach: 'Sort the cases by the number of children, and ask for each one what can fill the gap without breaking the rule.',
      steps: [
        'Search for the value; if it is not there, nothing changes.',
        'No children: the parent node’s link becomes null.',
        'One child: the parent node’s link points at that child instead.',
        'Two children: go right once and then left to the end to find the in-order successor.',
        'Copy its value into the node and delete it from the right subtree, where it has at most one child.',
      ],
      why: 'The successor is bigger than everything on the left and smaller than everything else on the right, so it fits the place exactly, and removing it is always one of the easy cases.',
      alternatives: ['Use the in-order predecessor, the largest value in the left subtree, instead.'],
      hints: ['What are the possible numbers of children?', 'Which value in the tree is closest to the one being deleted, but bigger?'],
      followUps: ['Why can the successor not have a left child?', 'How much does a delete cost in a degenerate tree?'],
    },
    {
      id: 'bst-delete-code',
      level: 'advanced',
      type: 'coding',
      question:
        'Write `remove(node, value)`, which deletes a value from a binary search tree and returns the top of the resulting tree. The tests build the tree by inserting a list of values, remove one, and read the values back with an in-order traversal.',
      expects: 'A recursive function that returns the new subtree at every level, so that parent nodes store it. It handles null, both directions, the two easy cases with `return node.right` and `return node.left`, and the successor copy.',
      approach: 'Let each call return the subtree after the delete; then the parent node never needs to know which case happened.',
      steps: [
        'null: return null.',
        'Smaller or bigger: recurse into that side, store the result, return the node.',
        'Found, no left child: return the right child. No right child: return the left child.',
        'Two children: find the successor, copy its value, delete it from the right subtree, return the node.',
      ],
      code: {
        javascript: `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  if (node.left === null) {
    return node.right
  }
  if (node.right === null) {
    return node.left
  }
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  node.value = successor.value
  node.right = remove(node.right, successor.value)
  return node
}

// Helpers: build the tree, and read it back.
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

function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function removeFrom(values, value) {
  return inOrder(remove(makeBST(values), value), [])
}

console.log(removeFrom([8, 3, 10, 1, 6, 14, 4, 7], 3))
`,
      },
      why: 'Returning the subtree means the same code works at every depth, including the root node: the caller always writes the answer back into the link it came from.',
      complexity: { time: 'O(h): one path down, plus the walk to the successor.', space: 'O(h) waiting calls.' },
      alternatives: ['A loop that keeps a pointer to the parent node and rewires its left or right link by hand. O(1) memory, but more cases to write.'],
      hints: ['What should remove(null, value) return?', 'If a node has no left child, what can replace it?', 'For two children, which node’s value can you copy in?'],
      run: {
        kind: 'function',
        functionName: 'removeFrom',
        starter: {
          javascript: `function remove(node, value) {
  // Return the top of the tree under node once value has been deleted from it.
  return node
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

function inOrder(node, values) {
  if (node !== null) {
    inOrder(node.left, values)
    values.push(node.value)
    inOrder(node.right, values)
  }
  return values
}

function removeFrom(values, value) {
  return inOrder(remove(makeBST(values), value), [])
}
`,
        },
        tests: [
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 4], returns: [1, 3, 6, 7, 8, 10, 14] },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 10], returns: [1, 3, 4, 6, 7, 8, 14] },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 3], returns: [1, 4, 6, 7, 8, 10, 14] },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 8], returns: [1, 3, 4, 6, 7, 10, 14] },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 5], returns: [1, 3, 4, 6, 7, 8, 10, 14] },
          { args: [[5], 5], returns: [] },
          { args: [[5, 3], 5], returns: [3] },
        ],
      },
      followUps: ['Rewrite it with a loop and a parent pointer.', 'What happens when the value is in the tree twice?'],
    },
    {
      id: 'bst-delete-successor',
      level: 'intermediate',
      type: 'concept',
      question: 'Why is the in-order successor of a node with two children guaranteed to have no left child, and why may it replace that node?',
      expects: 'It is the leftmost node of the right subtree, found by going left until there is no left child, so by definition it has none. It is bigger than the node and everything on the left, and smaller than everything else on the right, so it satisfies the rule in the node’s place.',
      approach: 'Recall how the successor is found, then compare it with the two sides of the node.',
      steps: [
        'The walk to the successor stops exactly when there is no left child.',
        'So removing it is a no-children or one-child delete.',
        'It is in the right subtree, so it is bigger than the node and than all of the left subtree.',
        'It is the smallest in the right subtree, so it is smaller than everything that stays there.',
      ],
      why: 'Both sides of the rule hold for the successor at the node’s place, and removing it can never itself need the two-children case.',
      alternatives: [],
      hints: ['Where does the walk to the successor stop?', 'Compare it with the left subtree, then with the right.'],
      followUps: ['Does the same hold for the in-order predecessor?', 'Where is the successor of a node with no right subtree?'],
    },
  ],

  exercises: [
    {
      id: 'bst-delete-next',
      title: 'The next bigger value',
      level: 'intermediate',
      kind: 'function',
      functionName: 'nextIn',
      prompt: [
        'Write `nextBigger(root, value)`, which returns the smallest value in the binary search tree that is bigger than `value`, or `null` if there is none. `value` itself may or may not be in the tree. When it is, the answer is its in-order successor.',
        'The tests call `nextIn`, a helper that builds a binary search tree from the values in the order given. Only `nextBigger` needs writing.',
      ],
      examples: [
        { input: 'nextIn([8, 3, 10, 1, 6, 14, 4, 7], 3)', output: '4' },
        { input: 'nextIn([8, 3, 10, 1, 6, 14, 4, 7], 7)', output: '8', note: '7 has no right subtree, so the answer is higher up.' },
        { input: 'nextIn([8, 3, 10, 1, 6, 14, 4, 7], 14)', output: 'null' },
      ],
      constraints: ['0 to 20 values, whole numbers from 0 to 99.', 'Try to follow one path down.'],
      starter: {
        javascript: `function nextBigger(root, value) {
  // Your code here
  return null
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

function nextIn(values, value) {
  return nextBigger(makeBST(values), value)
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 3], returns: 4 },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 7], returns: 8 },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 14], returns: null },
        { args: [[], 5], returns: null },
        { args: [[5], 5], returns: null },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 5], returns: 6 },
      ],
      hints: [
        'Walk down from the root node as if searching for value.',
        'Every node where the walk turns left is bigger than value, so it is a possible answer.',
        'Keep the last node where you turned left; when the walk falls off the tree, that is the answer.',
      ],
      solutions: [
        {
          title: 'One walk, remembering the last left turn',
          code: {
            javascript: `function nextBigger(root, value) {
  let best = null
  let node = root
  while (node !== null) {
    if (value < node.value) {
      best = node.value
      node = node.left
    } else {
      node = node.right
    }
  }
  return best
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

function nextIn(values, value) {
  return nextBigger(makeBST(values), value)
}
`,
          },
          explanation: 'A node bigger than value is a candidate, and anything smaller than it but still bigger than value is in its left subtree, so go left looking for a closer one. A node not bigger than value cannot be the answer, so go right. The last candidate seen is the closest. For 7, the walk turns left only at 8.',
          complexity: { time: 'O(h).', space: 'O(1).' },
        },
        {
          title: 'List the tree in order, then look',
          code: {
            javascript: `function nextBigger(root, value) {
  const values = []
  collect(root, values)
  for (const candidate of values) {
    if (candidate > value) {
      return candidate
    }
  }
  return null
}

function collect(node, values) {
  if (node === null) {
    return
  }
  collect(node.left, values)
  values.push(node.value)
  collect(node.right, values)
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

function nextIn(values, value) {
  return nextBigger(makeBST(values), value)
}
`,
          },
          explanation: 'The in-order traversal is sorted, so the first value bigger than value is the answer. It is easy to trust, but it visits every node and builds an array of them all.',
          complexity: { time: 'O(n).', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'bst-delete-remove',
      title: 'Delete a value',
      level: 'advanced',
      kind: 'function',
      functionName: 'removeFrom',
      prompt: [
        'Finish `remove(node, value)`, which deletes `value` from the binary search tree and returns the top of the tree that is left. The search part is written; you write the three cases. For two children, use the in-order successor. A value that is not there changes nothing.',
        'The tests call `removeFrom`, a helper that builds the tree, deletes the value with your function, and lists what is left in pre-order (each node before its subtrees), which shows the shape. Only `remove` needs finishing.',
      ],
      examples: [
        { input: 'removeFrom([8, 3, 10, 1, 6, 14, 4, 7], 3)', output: '[8, 4, 1, 6, 7, 10, 14]' },
        { input: 'removeFrom([5], 5)', output: '[]', note: 'Deleting the only node leaves an empty tree.' },
      ],
      constraints: ['0 to 15 values, whole numbers from 0 to 99.'],
      starter: {
        javascript: `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  // Found it. Your code here: the three cases.
  return node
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

function preOrder(node, values) {
  if (node !== null) {
    values.push(node.value)
    preOrder(node.left, values)
    preOrder(node.right, values)
  }
  return values
}

function removeFrom(values, value) {
  return preOrder(remove(makeBST(values), value), [])
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 4], returns: [8, 3, 1, 6, 7, 10, 14] },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 10], returns: [8, 3, 1, 6, 4, 7, 14] },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 3], returns: [8, 4, 1, 6, 7, 10, 14] },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 8], returns: [10, 3, 1, 6, 4, 7, 14] },
        { args: [[8, 3, 10], 5], returns: [8, 3, 10] },
        { args: [[5], 5], returns: [] },
      ],
      hints: [
        'If the node has no left child, what should take its place? And if it has no right child?',
        'Those two checks also cover a node with no children at all.',
        'For two children: walk right once, then left to the end; copy that value in, then remove it from node.right.',
      ],
      solutions: [
        {
          title: 'The three cases',
          code: {
            javascript: `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  if (node.left === null) {
    return node.right
  }
  if (node.right === null) {
    return node.left
  }
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  node.value = successor.value
  node.right = remove(node.right, successor.value)
  return node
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

function preOrder(node, values) {
  if (node !== null) {
    values.push(node.value)
    preOrder(node.left, values)
    preOrder(node.right, values)
  }
  return values
}

function removeFrom(values, value) {
  return preOrder(remove(makeBST(values), value), [])
}
`,
          },
          explanation: 'With no left child, the right child (or null) takes the node’s place; with no right child, the left child does. With two children, the in-order successor’s value is copied in and the successor is deleted from the right subtree. Deleting 8 copies up 10, and the old 10’s only child, 14, takes its place.',
          complexity: { time: 'O(h).', space: 'O(h) waiting calls.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bst-delete',
    input: { values: [8, 3, 10, 1, 6, 14, 4, 7], value: 3 },
    intro: 'Deleting 3, which has two children, from the example tree. Watch the walk to the in-order successor, the copy, and the second, easy delete further down.',
  },

  experiment: {
    visualizer: 'bst-delete',
    intro: 'Choose a tree and a value to delete, and follow the calls. Each call hands back what its subtree has become, and its parent node stores it.',
    tasks: [
      'In the example tree, delete 4. Predict which case it is and which link changes, then step through.',
      'Delete 10. Predict which node takes its place, and what is printed in order.',
      'Delete 8, the root node. Predict its in-order successor and the new value at the top.',
      'Delete a value that is not in the tree. Predict how many calls of remove are made before it gives up.',
    ],
  },

  quiz: [
    {
      id: 'bst-delete-quiz-successor',
      type: 'choice',
      question: 'In the tree built from 8, 3, 10, 1, 6, 14, 4, 7, which value is the in-order successor of 8?',
      options: [
        { text: '10', correct: true, why: 'Go right once, to 10. It has no left child, so it is the smallest value in the right subtree: the next bigger value.' },
        { text: '14', why: '14 is the largest value on the right. The successor is the smallest one there.' },
        { text: '7', why: '7 is the largest value on the left of 8: the one just before 8, not just after.' },
        { text: '1', why: '1 is the smallest value in the whole tree. It comes before 8 in order, not after.' },
      ],
    },
    {
      id: 'bst-delete-quiz-top',
      type: 'output',
      question: 'This deletes the root node of the example tree. What does it print?',
      code: {
        javascript: `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  if (node.left === null) {
    return node.right
  }
  if (node.right === null) {
    return node.left
  }
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  node.value = successor.value
  node.right = remove(node.right, successor.value)
  return node
}

let root = makeBST([8, 3, 10, 1, 6, 14, 4, 7])
root = remove(root, 8)
console.log(root.value)
console.log(root.right.value)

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
      answer: ['10', '14'],
      why: '8 has two children. Its in-order successor is 10, which is copied to the top. The old 10 has only a right child, 14, which takes its place as the right child of the top.',
    },
    {
      id: 'bst-delete-quiz-twice',
      type: 'bug',
      question: 'Deleting 3 should leave 1 4 6 7 8 10 14, but this prints a value twice. Which line is wrong?',
      code: {
        javascript: `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  if (node.left === null) {
    return node.right
  }
  if (node.right === null) {
    return node.left
  }
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  node.value = successor.value
  node.right = remove(node.right, value)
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

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: { value: 3, left: leaf(1), right: { value: 6, left: leaf(4), right: leaf(7) } }, right: { value: 10, left: null, right: leaf(14) } }
console.log(inOrder(remove(tree, 3), []).join(' '))
`,
      },
      line: 24,
      fixed: {
        javascript: `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  if (node.left === null) {
    return node.right
  }
  if (node.right === null) {
    return node.left
  }
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  node.value = successor.value
  node.right = remove(node.right, successor.value)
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

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: { value: 3, left: leaf(1), right: { value: 6, left: leaf(4), right: leaf(7) } }, right: { value: 10, left: null, right: leaf(14) } }
console.log(inOrder(remove(tree, 3), []).join(' '))
`,
      },
      fixedPrints: ['1 4 6 7 8 10 14'],
      why: 'After copying 4 up, the old 4 must be deleted. Deleting `value`, 3, from the right subtree finds nothing, because 3 was never there, so the old 4 stays and 4 appears twice.',
    },
    {
      id: 'bst-delete-quiz-walk',
      type: 'blank',
      question: 'Fill in the gap so that this finds the in-order successor of 8 in the tree built from 8, 3, 12, 10, 14, 9 and prints 9.',
      code: {
        javascript: `function successorOf(node) {
  let successor = node.right
  while (successor.left !== null) {
    successor = ___
  }
  return successor.value
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: leaf(3), right: { value: 12, left: { value: 10, left: leaf(9), right: null }, right: leaf(14) } }
console.log(successorOf(tree))
`,
      },
      answers: ['successor.left'],
      prints: ['9'],
      why: 'The successor is the smallest value in the right subtree, and smaller values are always to the left. From 12 the walk goes left to 10, then to 9, which has no left child.',
    },
    {
      id: 'bst-delete-quiz-steps',
      type: 'order',
      question: 'Put the steps of deleting 3 from the example tree in order.',
      steps: [
        'Find 3 by searching from the root node.',
        'Step to its right child, 6.',
        'Go left from 6 to 4, which has no left child.',
        'Copy 4 into the node that held 3.',
        'Delete the old 4, a leaf node, from the right subtree.',
      ],
      why: 'With two children the node keeps its place and takes a new value: first find the node, then its in-order successor, then copy, then remove the successor.',
    },
    {
      id: 'bst-delete-quiz-case',
      type: 'choice',
      question: 'You delete 10 from the example tree, where 10 has only a right child, 14. What happens?',
      options: [
        { text: '14 takes its place as the right child of 8.', correct: true, why: 'One child: the child moves up into the empty place, bringing anything below it along.' },
        { text: 'The in-order successor, 14, is copied into it, and the old 14 is deleted.', why: 'That is the two-children case. 10 has no left child, so returning its right child is enough.' },
        { text: '10 is removed and 14 goes with it.', why: 'That would lose 14. Only the node holding the value is removed.' },
        { text: 'Nothing can happen until 8 is deleted first.', why: 'A delete only removes the one node; the node above it just has its link changed.' },
      ],
    },
  ],

  takeaways: [
    'To delete, find the node, then count its children.',
    'No children: it simply goes. One child: the child takes its place, with its whole subtree.',
    'Two children: copy in the in-order successor, the smallest value in the right subtree, then delete that, which is always an easy case.',
    'A recursive remove returns the new top of each subtree, and every parent node stores what it gets back.',
    'Deleting costs one path down: about log₂ n for a bushy tree, n for a degenerate one.',
  ],

  related: [
    { lesson: 'bst-insert-and-search', why: 'The walk down that delete starts with, and the recursive shape it shares.' },
    { lesson: 'tree-traversals-depth-first', why: 'In-order traversal, which defines the successor.' },
    { lesson: 'singly-linked-list-operations', why: 'Deleting from a linked list, where one pointer steps over the node.' },
    { lesson: 'balanced-trees', why: 'Next: keeping the tree short while values come and go.' },
  ],
}
