// Lesson 1 of "Binary search trees". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'binary-search-trees-intro',
  module: 'binary-search-trees',
  title: 'Binary search trees: smaller left, bigger right',
  summary:
    'A binary search tree is a binary tree that keeps smaller values to the left of every node and bigger ones to the right, so finding a value means following one path down from the top.',

  terms: [
    {
      term: 'binary search tree',
      meaning: 'A binary tree in which, at every node, every value in the left subtree is smaller than the node’s value and every value in the right subtree is bigger.',
    },
    {
      term: 'BST',
      meaning: 'The usual short name for a binary search tree.',
    },
  ],

  intro: [
    'You already know two ways to keep values quick to find. A sorted array lets you use binary search: look at the middle and rule out the half that cannot hold your value. A binary tree keeps values in nodes, each with at most a left child and a right child.',
    'This lesson puts the two together: a binary tree that keeps smaller values to the left of every node and bigger ones to the right. Finding a value becomes a walk down from the root node, turning left or right at each node. That is binary search, built into the shape of a tree.',
  ],

  why: [
    'Picture a list of names that grows all day while people keep searching it. A sorted array finds a name fast, but each new name must be squeezed into its place, and everything after that place shifts along by one.',
    'A linked list links a new node in by changing a pointer or two, but it cannot jump to its middle: finding a name means walking from the head node, one node at a time.',
    'A tree kept in order aims for the best of both. Each comparison rules out a whole part of the values, as binary search does, and a new value can be linked in without moving anything else.',
  ],

  analogy: [
    'Picture a game played on a hillside of forking paths. At the top stands a player holding a numbered card, and at every fork further down stands another. The rule of the game: smaller goes left, larger goes right.',
    'You arrive at the top with a 7 and want to know whether anyone holds one. The top player holds 8: yours is smaller, so you go left. The next player holds 3: yours is larger, so you go right. One comparison at each fork, and you never walk down the other path.',
    'Every player joined by walking down from the top with the same rule. So everyone down the left path from the 8 holds a number smaller than 8, however far down they stand, and you can forget the whole right side after one comparison. A binary search tree is this game in code: the players are nodes, and the paths at each fork are its left and right links.',
  ],

  beginner: [
    'A **binary search tree** is a binary tree with one rule, kept at every node: every value in its left subtree is smaller than the node’s value, and every value in its right subtree is bigger. Its short name is **BST**. In this module each value appears once.',
    'Here is one holding 8, 3, 10, 1, 6, 14, 4 and 7. The root node is 8, with children 3 and 10. 3 has children 1 and 6, 6 has children 4 and 7, and 10 has a right child, 14. At 8, the left subtree holds 3, 1, 6, 4 and 7, all smaller, and the right subtree holds 10 and 14, both bigger. At 3, 1 is smaller and 6, 4 and 7 are bigger. Every node passes.',
    'To search for 7, start at the root node and compare:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Look at 8. 7 is smaller, so it can only be in the left subtree. Go left.',
        'Look at 3. 7 is bigger. Go right.',
        'Look at 6. 7 is bigger. Go right.',
        'Look at 7. Found, after four looks.',
      ],
    },
    'Four looks, one on each level of a single path. A search for 5 goes 8, 3, 6, 4, then finds that 4 has no right child: the path ends at an empty place, so 5 is not there. Each comparison rules out a whole subtree, the way binary search rules out half an array. Here the halves are built into the tree in advance, as links.',
    'An in-order traversal visits the left subtree, then the node, then the right subtree. Everything on the left of a node is smaller and everything on the right is bigger, so the values come out sorted.',
    {
      type: 'code',
      code: {
        javascript: `function inOrder(node, values) {
  if (node === null) {
    return
  }
  inOrder(node.left, values)
  values.push(node.value)
  inOrder(node.right, values)
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const six = { value: 6, left: leaf(4), right: leaf(7) }
const three = { value: 3, left: leaf(1), right: six }
const ten = { value: 10, left: null, right: leaf(14) }
const tree = { value: 8, left: three, right: ten }

const values = []
inOrder(tree, values)
console.log(values.join(' '))
`,
      },
      caption: 'Prints 1 3 4 6 7 8 10 14.',
    },
    '`leaf` makes a node with no children, and the bigger nodes are built by hand around them. The next lesson builds a tree by inserting values one at a time.',
    {
      type: 'callout',
      kind: 'warning',
      title: 'Whole subtrees, not just children',
      text: 'Take 8 with a left child 3, and give 3 a right child 9. 9 is on the correct side of its parent node, but it is in the left subtree of 8 and bigger than 8. A search for 9 goes right at 8 and never finds it, so this is not a binary search tree.',
    },
  ],

  technical: [
    'Exactly: a binary tree is a binary search tree when, for every node v, every value in the left subtree of v is less than v.value and every value in its right subtree is greater. The empty tree and a single node both qualify, and every subtree of a binary search tree is one too, which is why recursive code fits it so well.',
    'The values only need to be comparable with `<` and `>`: numbers, or strings, which JavaScript compares character by character. Equal values need a decision. This module keeps each value once; other trees keep a count in the node, or always send equal values to the same side.',
    'A binary tree is a binary search tree exactly when its in-order traversal is strictly increasing: the left subtree comes out sorted and smaller, then the node, then the right subtree, sorted and bigger.',
    'A search stops when it finds the value or reaches `null`. It looks at one node per level, so at most the tree height plus 1 nodes, with height counted in links (a lone node has height 0). That is about log₂ n for a bushy tree and n for a tree that is one long line. The next lesson shows what decides the shape.',
    'To check a tree, carry a range down from the root node. The root node may hold anything, from `-Infinity` to `Infinity`, JavaScript’s numbers below and above every other. Going left, the node’s value becomes the new upper limit; going right, the new lower limit.',
    {
      type: 'code',
      code: {
        javascript: `function isBST(node, low, high) {
  if (node === null) {
    return true
  }
  if (node.value <= low || node.value >= high) {
    return false
  }
  return isBST(node.left, low, node.value) && isBST(node.right, node.value, high)
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const good = { value: 8, left: { value: 3, left: leaf(1), right: leaf(6) }, right: leaf(10) }
const bad = { value: 8, left: { value: 3, left: leaf(1), right: leaf(9) }, right: leaf(10) }
console.log(isBST(good, -Infinity, Infinity))
console.log(isBST(bad, -Infinity, Infinity))
`,
      },
      caption: 'Prints true, then false.',
    },
    'In the bad tree, 9 must be between 3 and 8, and it is not. `<=` and `>=` refuse equal values, and `&&` skips the right subtree once the left one has failed. The check visits each node at most once, O(n) time, and keeps one waiting call for each level it is down.',
    'JavaScript has no binary search tree built in. The nodes here are plain objects, `{ value, left, right }`, with `null` for an empty place. `Map` and `Set` keep their keys in the order they were added, not in sorted order.',
  ],

  figures: [
    {
      figure: 'bst-path',
      caption:
        'The binary search tree holding 8, 3, 10, 1, 6, 14, 4 and 7. The search for 7 follows one path, 8, 3, 6, 7, and reading the nodes from left to right gives them sorted.',
    },
  ],

  walkthrough: {
    intro: 'The example tree built by hand, then searched for 7 and for 5. The search prints each node it looks at, so you can see it follow a single path.',
    code: {
      javascript: `function leaf(value) {
  return { value: value, left: null, right: null }
}

const six = { value: 6, left: leaf(4), right: leaf(7) }
const three = { value: 3, left: leaf(1), right: six }
const ten = { value: 10, left: null, right: leaf(14) }
const tree = { value: 8, left: three, right: ten }

function search(root, target) {
  let node = root
  while (node !== null) {
    console.log('look at ' + node.value)
    if (target === node.value) {
      return true
    }
    if (target < node.value) {
      node = node.left
    } else {
      node = node.right
    }
  }
  return false
}

console.log(search(tree, 7))
console.log(search(tree, 5))
`,
    },
    steps: [
      { lines: [1, 3], text: '`leaf` makes a node with no children, for the four leaf nodes.' },
      { lines: [5, 8], text: 'Build the tree from the bottom up, so each child exists before its parent node points at it. `tree` is the root node, 8.' },
      { lines: [26], text: 'Search for 7, starting from the root node.' },
      { lines: [10, 13], text: '`node` starts at the root node. It is not null, so the loop body prints look at 8.' },
      { lines: [14, 18], text: '7 is smaller than 8, so `node` moves to the left child, 3. The right subtree of 8 is never visited.' },
      { lines: [12, 21], text: 'At 3 and then at 6 it prints a look, finds 7 bigger, and the `else` moves `node` right.' },
      { lines: [12, 15], text: 'At 7 it prints look at 7. The target equals the value, so `return true` ends the search.' },
      { lines: [26], text: 'The first `console.log` prints true.' },
      { lines: [27], text: 'Search for 5. It looks at 8, 3 and 6 as before, and goes left from 6 to 4, because 5 is smaller.' },
      { lines: [19, 20], text: 'At 4 it prints look at 4. 5 is bigger, so `node` becomes the right child of 4: null.' },
      { lines: [12], text: '`node` is null, so the loop stops: the path has run out.' },
      { lines: [23], text: 'Return false: 5 is not in the tree.' },
      { lines: [27], text: 'The second `console.log` prints false.' },
    ],
    output: ['look at 8', 'look at 3', 'look at 6', 'look at 7', 'true', 'look at 8', 'look at 3', 'look at 6', 'look at 4', 'false'],
  },

  complexity: {
    time: {
      summary: 'A search looks at one node on each level of its path: at most the height of the tree plus one.',
      best: 'The value is at the root node: one look, however many nodes the tree has.',
      average: 'In a bushy tree, such as one built from values in a mixed-up order, the path is about log₂ n nodes long.',
      worst: 'The tree is one long line and the value is at the bottom or missing: all n nodes are looked at.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'linear' },
      why: [
        'Each look either finds the value or moves one level down, and the search never climbs back up.',
        'So the number of looks is at most the number of levels.',
        'A tree with every level full doubles its room with each new level, so n nodes fit in about log₂ n levels. A tree whose nodes each have one child needs n levels.',
      ],
    },
    space: {
      summary: 'One variable, node, however big the tree is.',
      growth: 'constant',
      why: ['The loop only remembers where it is: one variable holding a node.', 'The tree is the input, so it is not counted.'],
    },
  },

  prosCons: {
    pros: [
      'Finding a value follows one path down, ruling out a whole subtree with each comparison.',
      'The values are always in order: an in-order traversal lists them sorted, with no sorting step.',
      'Values live in nodes joined by pointers, so a new one can be linked in without shifting anything.',
    ],
    cons: [
      'The speed depends on the shape. A tree that is one long line is no faster than a linked list.',
      'Every node carries two pointers as well as its value, so it takes more memory than a sorted array.',
      'The rule must hold for whole subtrees, which is easy to break by hand and easy to check wrongly.',
    ],
  },

  mistakes: [
    {
      title: 'Checking each node only against its children',
      text: 'A node can be bigger than its left child and smaller than its right child and still be in the wrong place, because every value must respect every node above it. Pass a range down from the root node.',
      wrong: {
        javascript: `function isBST(node) {
  if (node === null) {
    return true
  }
  if (node.left !== null && node.left.value >= node.value) {
    return false
  }
  if (node.right !== null && node.right.value <= node.value) {
    return false
  }
  return isBST(node.left) && isBST(node.right)
}
`,
      },
      right: {
        javascript: `function isBST(node, low, high) {
  if (node === null) {
    return true
  }
  if (node.value <= low || node.value >= high) {
    return false
  }
  return isBST(node.left, low, node.value) && isBST(node.right, node.value, high)
}

const bad = { value: 8, left: { value: 3, left: null, right: { value: 9, left: null, right: null } }, right: null }
console.log(isBST(bad, -Infinity, Infinity))
`,
      },
    },
    {
      title: 'Searching both sides',
      text: 'A search that looks in the left subtree and then in the right one gets the right answer, but it visits every node and throws away the point of the tree. Compare first, then go to one side only.',
      wrong: {
        javascript: `function contains(node, target) {
  if (node === null) {
    return false
  }
  if (node.value === target) {
    return true
  }
  return contains(node.left, target) || contains(node.right, target)
}
`,
      },
      right: {
        javascript: `function contains(node, target) {
  if (node === null) {
    return false
  }
  if (node.value === target) {
    return true
  }
  if (target < node.value) {
    return contains(node.left, target)
  }
  return contains(node.right, target)
}

const tree = { value: 8, left: { value: 3, left: null, right: null }, right: { value: 10, left: null, right: null } }
console.log(contains(tree, 10))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Sorted maps and sets in other languages',
      text: 'Many languages offer a map or a set that keeps its keys sorted, such as `TreeMap` in Java, and `std::map` in C++ is usually built the same way. Underneath they are binary search trees, of a kind that keeps its own shape in check, which a later lesson explains.',
    },
    {
      title: 'Questions about order',
      text: 'A binary search tree can answer questions a hash table cannot answer quickly: the smallest value, the largest, the next value after a given one, or every value between two limits. "What is my next appointment after 3 pm?" is that kind of question.',
    },
  ],

  interview: [
    {
      id: 'binary-search-trees-intro-rule',
      level: 'beginner',
      type: 'concept',
      question: 'What makes a binary tree a binary search tree, and why is comparing each node with its two children not enough?',
      expects:
        'At every node, all values in the left subtree are smaller and all values in the right subtree are bigger. A good answer gives a tree that passes the children-only check but breaks the rule, such as 8 with left child 3 whose right child is 9.',
      approach: 'State the rule over whole subtrees, then try to build a small tree where each node looks fine next to its children but the rule still breaks.',
      steps: [
        'At every node, the left subtree holds only smaller values and the right subtree only bigger ones.',
        'Build 8 → left 3 → right 9. Each child is on the correct side of its own parent node.',
        'But 9 is in the left subtree of 8, so a search for 9 goes right at 8 and misses it.',
      ],
      why: 'A search throws away a whole subtree at each comparison, which is only safe if the whole subtree obeys the rule.',
      alternatives: ['Through in-order: a binary tree is a binary search tree exactly when its in-order traversal is strictly increasing.'],
      hints: ['Where would a search for the misplaced value go?', 'Try a value deep in the left subtree that is bigger than the root node.'],
      followUps: ['How would you check a tree in code?'],
    },
    {
      id: 'binary-search-trees-intro-validate',
      level: 'intermediate',
      type: 'coding',
      question:
        'Write a function that says whether a binary tree is a valid binary search tree. Each node is an object `{ value, left, right }`. Write it as `isValid(root)`, with equal values counting as not valid; the tests give the tree as its values in level order, with `null` for an empty place.',
      expects: 'A recursive check that carries the allowed range down, refuses equal values, and runs in O(n) time.',
      approach: 'Ask which values a node may hold, given everything above it. That is a lower and an upper limit, and one of them changes at each step down.',
      steps: [
        'Start at the root node with the range -Infinity to Infinity.',
        'An empty place is fine: return true.',
        'If the value is not strictly inside its range, return false.',
        'Check the left subtree with the upper limit set to the node’s value, and the right subtree with the lower limit set to it.',
      ],
      code: {
        javascript: `function isBST(node, low, high) {
  if (node === null) {
    return true
  }
  if (node.value <= low || node.value >= high) {
    return false
  }
  return isBST(node.left, low, node.value) && isBST(node.right, node.value, high)
}

function isValid(root) {
  return isBST(root, -Infinity, Infinity)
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

function isValidOf(values) {
  return isValid(makeTree(values))
}

console.log(isValidOf([8, 3, 10, 1, 9]))
`,
      },
      why: 'Each node above sent the search left, which sets an upper limit, or right, which sets a lower one. A node passes exactly when it is where a search would look for it.',
      complexity: { time: 'O(n): each node is checked once.', space: 'O(h) waiting calls for height h: up to O(n) for one long line.' },
      alternatives: ['An in-order traversal that checks each value is bigger than the one before. Also O(n) time.'],
      hints: ['What range of values may the root node hold?', 'Going left from 8, what is the most the child may hold?', 'Pass low and high into the recursive call, and change one of them.'],
      run: {
        kind: 'function',
        functionName: 'isValidOf',
        starter: {
          javascript: `function isValid(root) {
  // Return true if the tree under root is a binary search tree, false if not.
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

function isValidOf(values) {
  return isValid(makeTree(values))
}
`,
        },
        tests: [
          { args: [[5, 2, 8]], returns: true },
          { args: [[8, 3, 10, 1, 9]], returns: false },
          { args: [[]], returns: true },
          { args: [[7]], returns: true },
          { args: [[5, 5]], returns: false },
          { args: [[10, 5, 15, null, null, 6, 20]], returns: false },
          { args: [[8, 3, 10, 1, 6, null, 14]], returns: true },
        ],
      },
      followUps: ['How would you allow equal values on the right?', 'Can you do it without recursion?'],
    },
    {
      id: 'binary-search-trees-intro-trace',
      level: 'beginner',
      type: 'output',
      question: 'Which nodes does this search look at, and what does it print?',
      snippet: {
        javascript: `function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: { value: 3, left: leaf(1), right: leaf(6) }, right: { value: 10, left: null, right: leaf(14) } }

function search(node, target) {
  while (node !== null) {
    console.log('look at ' + node.value)
    if (target === node.value) {
      return true
    }
    if (target < node.value) {
      node = node.left
    } else {
      node = node.right
    }
  }
  return false
}

console.log(search(tree, 13))
`,
      },
      expects: 'It looks at 8, 10 and 14. 13 is bigger than 8 and 10, so it goes right twice; it is smaller than 14, but 14 has no left child, so it prints false.',
      approach: 'Draw the tree from the object, then follow the comparisons from the root node.',
      steps: ['look at 8: 13 is bigger, go right.', 'look at 10: 13 is bigger, go right.', 'look at 14: 13 is smaller, go left, but there is no left child.', 'The loop ends and false is printed.'],
      why: 'Each comparison picks one side, so the search follows one path and stops when it reaches null.',
      alternatives: [],
      hints: ['Is 13 smaller or bigger than 8?', 'What is the left child of 14?'],
      followUps: ['Where would 13 go if it were inserted?', 'How many looks would a search for 1 take?'],
    },
  ],

  exercises: [
    {
      id: 'binary-search-trees-intro-valid',
      title: 'Is it a binary search tree?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'checkTree',
      prompt: [
        'Write `isSearchTree(root)`, which returns true when the binary tree is a binary search tree and false when it is not. Equal values make it false. An empty tree, `null`, is a binary search tree.',
        'The tests call `checkTree`, a helper that builds the tree from its values in level order, with `null` for an empty place: `[8, 3, 10, null, 6]` is 8 with children 3 and 10, where 3 has only a right child, 6. Only `isSearchTree` needs writing.',
      ],
      examples: [
        { input: 'checkTree([8, 3, 10, 1, 6, null, 14])', output: 'true' },
        { input: 'checkTree([8, 3, 10, 1, 9])', output: 'false', note: '9 is in the left subtree of 8 but bigger than 8.' },
      ],
      constraints: ['The tree has 0 to 15 nodes.', 'Values are whole numbers from -100 to 100.'],
      starter: {
        javascript: `function isSearchTree(root) {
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

function checkTree(values) {
  return isSearchTree(makeTree(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14]], returns: true },
        { args: [[]], returns: true },
        { args: [[5]], returns: true },
        { args: [[8, 3, 10, 1, 9]], returns: false },
        { args: [[5, 5]], returns: false },
        { args: [[0, -4, 7, -9, -1]], returns: true },
      ],
      hints: [
        'Write a second function that takes a node and the lowest and highest values it may hold.',
        'Start with -Infinity and Infinity. Going left, the node’s value becomes the highest; going right, the lowest. Use <= and >= so that equal values fail.',
      ],
      solutions: [
        {
          title: 'A range for every node',
          code: {
            javascript: `function isSearchTree(root) {
  return within(root, -Infinity, Infinity)
}

function within(node, low, high) {
  if (node === null) {
    return true
  }
  if (node.value <= low || node.value >= high) {
    return false
  }
  return within(node.left, low, node.value) && within(node.right, node.value, high)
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

function checkTree(values) {
  return isSearchTree(makeTree(values))
}
`,
          },
          explanation: 'Each node is checked against the tightest limits set by the nodes above it. In [8, 3, 10, 1, 9], the 9 must be above 3 and below 8, so the answer is false.',
          complexity: { time: 'O(n).', space: 'O(h) waiting calls for a tree of height h.' },
        },
        {
          title: 'In-order, then check that it keeps increasing',
          code: {
            javascript: `function isSearchTree(root) {
  const values = []
  collect(root, values)
  for (let i = 1; i < values.length; i++) {
    if (values[i] <= values[i - 1]) {
      return false
    }
  }
  return true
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

function checkTree(values) {
  return isSearchTree(makeTree(values))
}
`,
          },
          explanation: 'A binary tree is a binary search tree exactly when its in-order traversal is strictly increasing. List the values in in-order, then check that each is bigger than the one before. Simple, but it builds an array of all n values.',
          complexity: { time: 'O(n).', space: 'O(n) for the array.' },
        },
      ],
    },
    {
      id: 'binary-search-trees-intro-largest',
      title: 'The largest value',
      level: 'beginner',
      kind: 'function',
      functionName: 'largestOf',
      prompt: [
        'Write `largest(root)`, which returns the largest value in a binary search tree, or `null` if the tree is empty. Use the rule of the tree: you should not need to look at every node.',
        'The tests call `largestOf`, a helper that builds a binary search tree from the values, in the order given, and passes its root node to your function. Only `largest` needs writing.',
      ],
      examples: [
        { input: 'largestOf([8, 3, 10, 1, 6, 14, 4, 7])', output: '14' },
        { input: 'largestOf([])', output: 'null' },
      ],
      constraints: ['The tree has 0 to 20 nodes.', 'Values are whole numbers from -100 to 100.'],
      starter: {
        javascript: `function largest(root) {
  if (root === null) {
    return null
  }
  // Your code here
  return root.value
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

function largestOf(values) {
  return largest(makeBST(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, 14, 4, 7]], returns: 14 },
        { args: [[]], returns: null },
        { args: [[5]], returns: 5 },
        { args: [[1, 2, 3, 4]], returns: 4 },
        { args: [[4, 3, 2, 1]], returns: 4 },
        { args: [[-3, -8, -1, -5]], returns: -1 },
      ],
      hints: ['Where do bigger values go?', 'If a node has no right child, nothing in its subtree is bigger.', 'Keep moving to the right child while there is one.'],
      solutions: [
        {
          title: 'Keep going right',
          code: {
            javascript: `function largest(root) {
  if (root === null) {
    return null
  }
  let node = root
  while (node.right !== null) {
    node = node.right
  }
  return node.value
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

function largestOf(values) {
  return largest(makeBST(values))
}
`,
          },
          explanation: 'Every value bigger than a node is in its right subtree, so the largest is the node reached by going right until there is no right child. In [4, 3, 2, 1] the root node has no right child, so it is the largest.',
          complexity: { time: 'O(h) for height h: up to O(n).', space: 'O(1).' },
        },
        {
          title: 'Recursion: the largest of the right subtree',
          code: {
            javascript: `function largest(root) {
  if (root === null) {
    return null
  }
  if (root.right === null) {
    return root.value
  }
  return largest(root.right)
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

function largestOf(values) {
  return largest(makeBST(values))
}
`,
          },
          explanation: 'The right subtree is a binary search tree too, so ask it the same question. A node with no right child is the answer: that is the base case.',
          complexity: { time: 'O(h).', space: 'O(h) waiting calls.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bst-search',
    input: { values: [8, 3, 10, 1, 6, 14, 4, 7], target: 7 },
    intro: 'The search for 7 in the tree holding 8, 3, 10, 1, 6, 14, 4 and 7, the worked example above. Watch the path being marked: nothing on the other side of a turn is ever looked at.',
  },

  experiment: {
    visualizer: 'bst-validate',
    intro: 'Type a binary tree level by level, with - for an empty place, and run the check. Under each node it writes the range that node is allowed to hold.',
    tasks: [
      'Run the first example. Before the check reaches 6 and 14, predict the range written under each, then step on to see.',
      'Type 8, 3, 10, 1, 9. Predict whether the answer is true or false, and which node the check stops at.',
      'Type 5, 5. Predict the answer, then read the note that explains it.',
      'Make the tree empty. Predict how many calls of isBST are made and what is printed.',
    ],
  },

  quiz: [
    {
      id: 'binary-search-trees-intro-quiz-which',
      type: 'choice',
      question: 'Which of these binary trees is a binary search tree?',
      options: [
        { text: '5 at the top, with left child 2 and right child 8; 8 has a left child, 6.', correct: true, why: '2 is smaller than 5; 8 and 6 are bigger than 5; and 6 is smaller than 8, so it belongs on the left of 8.' },
        { text: '5 at the top, with left child 2 and right child 8; 2 has a right child, 7.', why: '7 is fine next to its parent 2, but it is in the left subtree of 5 and bigger than 5.' },
        { text: '5 at the top, with left child 8 and right child 2.', why: 'This is the rule the wrong way round: the bigger value is on the left.' },
        { text: '5 at the top, with left child 5 and right child 8.', why: 'The left subtree must hold only values smaller than 5, and 5 is not smaller than 5.' },
      ],
    },
    {
      id: 'binary-search-trees-intro-quiz-backwards',
      type: 'output',
      question: 'This traversal visits the right subtree first, then the node, then the left subtree. What does it print?',
      code: {
        javascript: `function backwards(node, values) {
  if (node === null) {
    return
  }
  backwards(node.right, values)
  values.push(node.value)
  backwards(node.left, values)
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 50, left: { value: 20, left: leaf(10), right: leaf(30) }, right: { value: 70, left: leaf(60), right: null } }
const values = []
backwards(tree, values)
console.log(values.join(' '))
`,
      },
      answer: ['70 60 50 30 20 10'],
      why: 'In-order lists a binary search tree from smallest to largest. Doing the right subtree first turns that round: everything bigger, then the node, then everything smaller.',
    },
    {
      id: 'binary-search-trees-intro-quiz-range',
      type: 'bug',
      question: 'This check should print false for this tree, but it prints true. Which line is wrong?',
      code: {
        javascript: `function isBST(node, low, high) {
  if (node === null) {
    return true
  }
  if (node.value <= low || node.value >= high) {
    return false
  }
  return isBST(node.left, low, node.value) && isBST(node.right, low, high)
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: leaf(3), right: { value: 10, left: leaf(5), right: null } }
console.log(isBST(tree, -Infinity, Infinity))
`,
      },
      line: 8,
      fixed: {
        javascript: `function isBST(node, low, high) {
  if (node === null) {
    return true
  }
  if (node.value <= low || node.value >= high) {
    return false
  }
  return isBST(node.left, low, node.value) && isBST(node.right, node.value, high)
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: leaf(3), right: { value: 10, left: leaf(5), right: null } }
console.log(isBST(tree, -Infinity, Infinity))
`,
      },
      fixedPrints: ['false'],
      why: 'Going right from a node must raise the lower limit to the node’s value. Passing the old `low` lets 5 into the right subtree of 8, where only values bigger than 8 belong.',
    },
    {
      id: 'binary-search-trees-intro-quiz-left',
      type: 'blank',
      question: 'This search counts the nodes it looks at. Fill in the gap so that the search for 1 looks at 8, 3 and 1, and prints 3.',
      code: {
        javascript: `function looks(node, target) {
  let count = 0
  while (node !== null) {
    count = count + 1
    if (target === node.value) {
      return count
    }
    if (target < node.value) {
      node = ___
    } else {
      node = node.right
    }
  }
  return count
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: { value: 3, left: leaf(1), right: leaf(6) }, right: { value: 10, left: null, right: leaf(14) } }
console.log(looks(tree, 1))
`,
      },
      answers: ['node.left'],
      prints: ['3'],
      why: 'A target smaller than the node can only be in the left subtree. 1 is smaller than 8 and than 3, so the search goes left twice and finds 1 on the third look.',
    },
    {
      id: 'binary-search-trees-intro-quiz-path',
      type: 'order',
      question: 'Put the steps of a search for 5 in the example tree in order.',
      steps: [
        'Compare 5 with 8: it is smaller, so go left.',
        'Compare 5 with 3: it is bigger, so go right.',
        'Compare 5 with 6: it is smaller, so go left.',
        'Compare 5 with 4: it is bigger, so go right.',
        'The right child of 4 is empty: 5 is not in the tree.',
      ],
      why: 'A search starts at the root node and makes one comparison per level, always moving down, until it reaches the value or an empty place.',
    },
    {
      id: 'binary-search-trees-intro-quiz-looks',
      type: 'choice',
      question: 'A binary search tree holds 15 values with every level full: 1 node at the top, then 2, then 4, then 8. At most how many nodes does one search look at?',
      options: [
        { text: '4: one on each level.', correct: true, why: 'Each look moves one level down and never comes back up, so there are at most as many looks as levels.' },
        { text: '15: every node.', why: 'That would be a linear search. Each comparison rules out a whole subtree, which is never visited.' },
        { text: '8: the nodes on the bottom level.', why: 'Only one node on each level is looked at, so at most one of the 8 at the bottom.' },
        { text: '1: it goes straight to the value.', why: 'A tree has no positions to jump to. The search must start at the top and walk down.' },
      ],
    },
  ],

  takeaways: [
    'A binary search tree keeps, at every node, smaller values in the left subtree and bigger values in the right subtree.',
    'The rule covers whole subtrees, not just children, so check it with a range passed down from the root node.',
    'An in-order traversal of a binary search tree lists its values sorted.',
    'A search follows one path down, ruling out a subtree with each comparison: about log₂ n looks when the tree is bushy, n when it is one long line.',
  ],

  related: [
    { lesson: 'binary-search', why: 'The same idea on a sorted array: each comparison rules out half of what is left.' },
    { lesson: 'tree-traversals-depth-first', why: 'In-order traversal, which lists a binary search tree sorted.' },
    { lesson: 'tree-height-and-depth', why: 'Height, which decides how many looks a search can take.' },
    { lesson: 'bst-insert-and-search', why: 'Next: how values get into the tree, and why the order they arrive in shapes it.' },
  ],
}
