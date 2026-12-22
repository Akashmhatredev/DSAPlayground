// Lesson 5 of "Binary search trees". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'lowest-common-ancestor',
  module: 'binary-search-trees',
  title: 'The lowest common ancestor',
  summary:
    'The lowest common ancestor of two nodes is the deepest node that has both of them below it; in a binary search tree you find it by walking down until the two values split.',

  terms: [
    {
      term: 'ancestor',
      meaning: 'Any node on the path from the root node down to a given node: its parent node, that node’s parent, and so on up to the root node. In this lesson a node also counts as an ancestor of itself.',
    },
    {
      term: 'descendant',
      meaning: 'Any node below a given node: its children, their children, and so on down. A node is a descendant of each of its ancestors.',
    },
    {
      term: 'lowest common ancestor',
      meaning: 'The deepest node that is an ancestor of both of two given nodes. If one of the two is above the other, it is the answer itself.',
    },
  ],

  intro: [
    'In a family tree, two cousins share a pair of grandparents, and any two people share some relative further back. The closest such relative is where their two lines meet. Trees in code ask the same question: given two nodes, where do their paths from the root node meet?',
    'That meeting place is called the lowest common ancestor. This lesson finds it in a binary search tree with one walk down, using the order of the values, and then in any binary tree with a recursive search.',
  ],

  why: [
    'Many questions about two things in a hierarchy come down to this one. Which folder holds both of these files? Which manager is in charge of both of these people? In which round of a knockout tournament would these two players meet?',
    'Writing out both paths from the top and comparing them works, but it stores both paths. In a binary search tree the values tell you, at every node, whether the two go the same way, so a single walk down is enough.',
  ],

  analogy: [
    'Two friends arrive on the hillside together, one holding a 4 and one holding a 7. They walk down from the top side by side, each playing the game: smaller goes left, larger goes right. At the 8, both are smaller, so both go left. At the 3, both are larger, so both go right.',
    'At the 6 they must part: the 4 is smaller and goes left, the 7 is larger and goes right. The 6 is the last fork they passed together, the lowest place on the hill that both their paths go through. In the language of trees, that fork is their lowest common ancestor.',
  ],

  beginner: [
    'Start at any node and go up: its parent node, then that node’s parent, and so on up to the root node. Each node you pass is an **ancestor** of the node you started from. Going the other way, every node below a node, its children, their children and so on, is a **descendant** of it. In this lesson a node also counts as an ancestor, and a descendant, of itself.',
    'The **lowest common ancestor** of two nodes is the deepest node that is an ancestor of both: the last node their two paths from the root node share. Lowest means furthest from the root node, because the root node is drawn at the top.',
    'In the tree built from 8, 3, 10, 1, 6, 14, 4 and 7, the path to 4 is 8, 3, 6, 4, and the path to 7 is 8, 3, 6, 7. They share 8, 3 and 6, so the lowest common ancestor of 4 and 7 is 6.',
    {
      type: 'code',
      code: {
        javascript: `function pathTo(node, target) {
  const path = []
  while (node !== null) {
    path.push(node.value)
    if (target === node.value) {
      return path
    }
    if (target < node.value) {
      node = node.left
    } else {
      node = node.right
    }
  }
  return path
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: { value: 3, left: leaf(1), right: { value: 6, left: leaf(4), right: leaf(7) } }, right: { value: 10, left: null, right: leaf(14) } }
console.log(pathTo(tree, 4).join(' '))
console.log(pathTo(tree, 7).join(' '))
`,
      },
      caption: 'Prints 8 3 6 4, then 8 3 6 7.',
    },
    'In a binary search tree you do not need to store the paths. Walk down from the root node and compare both values with each node:',
    {
      type: 'list',
      items: [
        'Both smaller than the node: both are in its left subtree, so a lower common ancestor is there. Go left.',
        'Both bigger: go right.',
        'Otherwise they split here, one on each side, or one of them is this node. Stop: this node is the answer.',
      ],
    },
    'For 4 and 7: both are smaller than 8, so go left; both are bigger than 3, so go right; at 6, 4 is smaller and 7 is bigger, so they split. The answer is 6, after three looks. For 3 and 7, the walk goes left at 8 and stops at 3, because 3 is one of the two values: 3 is an ancestor of 7 and of itself.',
  ],

  technical: [
    'Exactly: the ancestors of a node are the nodes on its path from the root node, the node itself included, and the lowest common ancestor of a and b is the deepest node on both lists. The root node is a common ancestor of every pair, so there is always an answer when both are in the tree.',
    'In a binary search tree, with both values in the tree: if both are smaller than `node.value`, every common ancestor below `node` is in the left subtree; if both are bigger, in the right. Otherwise the node’s value lies between them or equals one of them, so a and b are on different sides, or one of them is `node`, and no node further down has both below it. The walk follows one path: O(h) time and O(1) memory.',
    'The walk trusts that both values are there. If one is missing, it still stops somewhere and returns a node, which is wrong. Check first with two searches, as the code in the demonstration does.',
    'In a binary tree whose values are in no particular order, the values cannot say which way to go, so search both sides. A recursive function returns `null` for an empty place and the node itself if it holds a or b. Otherwise it asks both subtrees. If both answers are not null, one value was found on each side, so this node is where they meet. If only one is not null, it passes that one up.',
    {
      type: 'code',
      code: {
        javascript: `function commonAncestor(node, a, b) {
  if (node === null) {
    return null
  }
  if (node.value === a || node.value === b) {
    return node
  }
  const left = commonAncestor(node.left, a, b)
  const right = commonAncestor(node.right, a, b)
  if (left !== null && right !== null) {
    return node
  }
  if (left !== null) {
    return left
  }
  return right
}

function person(name, left, right) {
  return { value: name, left: left, right: right }
}

const family = person('Ana', person('Ben', person('Dev', null, null), person('Eli', null, null)), person('Cara', person('Fay', null, null), null))
console.log(commonAncestor(family, 'Dev', 'Eli').value)
console.log(commonAncestor(family, 'Eli', 'Fay').value)
console.log(commonAncestor(family, 'Ben', 'Eli').value)
`,
      },
      caption: 'Prints Ben, then Ana, then Ben.',
    },
    'This tree is a small family tree, and its values are names in no useful order. Ben is the answer for Ben and Eli because the search stops at a node holding one of the values, without looking below it. Each node is visited at most once: O(n) time and O(h) waiting calls. It too trusts that both values are in the tree.',
  ],

  figures: [
    {
      figure: 'split-point',
      caption: 'Finding the lowest common ancestor of 4 and 7. Both are smaller than 8, so the walk goes left; both are bigger than 3, so it goes right; at 6 they split, one to each side, so 6 is the answer.',
    },
  ],

  walkthrough: {
    intro: 'The walk down a binary search tree, printing each turn, asked about 4 and 7 and then about 3 and 7.',
    code: {
      javascript: `function lowestCommonAncestor(root, a, b) {
  let node = root
  while (node !== null) {
    if (a < node.value && b < node.value) {
      console.log('both smaller than ' + node.value + ': go left')
      node = node.left
    } else if (a > node.value && b > node.value) {
      console.log('both bigger than ' + node.value + ': go right')
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

const root = makeBST([8, 3, 10, 1, 6, 14, 4, 7])
console.log(lowestCommonAncestor(root, 4, 7))
console.log(lowestCommonAncestor(root, 3, 7))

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
      { lines: [17], text: 'Build the example tree with the helper.' },
      { lines: [21, 40], text: 'The helper inserts the values in turn: 8 at the top, 3 and 10 below it, and so on.' },
      { lines: [18], text: 'Ask for the lowest common ancestor of 4 and 7.' },
      { lines: [1, 3], text: '`node` starts at the root node, 8, and the loop runs while there is a node.' },
      { lines: [4, 6], text: '4 and 7 are both smaller than 8: print that, and go left to 3.' },
      { lines: [7, 9], text: 'At 3, 4 and 7 are both bigger: print that, and go right to 6.' },
      { lines: [10, 11], text: 'At 6, 4 is smaller and 7 is bigger, so neither test holds: they split here. Return 6.' },
      { lines: [18], text: 'The first `console.log` prints 6.' },
      { lines: [19], text: 'Now ask about 3 and 7.' },
      { lines: [4, 6], text: 'Both are smaller than 8: go left to 3.' },
      { lines: [10, 11], text: 'At 3, a equals the node’s value, so it is neither smaller nor bigger: return 3. A node can be the answer for itself and a node below it.' },
      { lines: [19], text: 'The second `console.log` prints 3.' },
      { lines: [14], text: '`return null` is reached only if the walk falls off the tree, which cannot happen while both values are in it.' },
    ],
    output: ['both smaller than 8: go left', 'both bigger than 3: go right', '6', 'both smaller than 8: go left', '3'],
  },

  complexity: {
    time: {
      summary: 'One walk down from the root node, one look per level, stopping where the two values split.',
      best: 'The two values are on opposite sides of the root node, or one of them is the root node: one look.',
      average: 'In a bushy tree the walk is at most about log₂ n looks long.',
      worst: 'In a degenerate tree the split can be at the far end: n looks.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'linear' },
      why: [
        'Each look either stops or moves one level down.',
        'So there are at most as many looks as levels.',
        'The height is about log₂ n for a bushy tree and n − 1 for a degenerate one.',
      ],
    },
    space: {
      summary: 'One variable, node, however big the tree is.',
      growth: 'constant',
      why: ['The walk keeps only the node it is at.', 'The recursive search for any binary tree is different: it keeps one waiting call per level, and may visit every node.'],
    },
  },

  prosCons: {
    pros: [
      'In a binary search tree, one walk down answers the question, with no paths stored.',
      'The recursive version works on any binary tree, whether its values are in order or not.',
      'Both versions are short and need nothing extra stored in the nodes.',
    ],
    cons: [
      'The quick walk relies on the order rule; on an ordinary binary tree it gives wrong answers.',
      'Both versions trust that the two values are in the tree, so a missing one needs a separate check.',
      'On an ordinary binary tree each question costs O(n), which adds up when many questions are asked.',
    ],
  },

  mistakes: [
    {
      title: 'Using the walk on a tree that is not a binary search tree',
      text: 'The walk chooses a side by comparing values. In a family tree or a folder tree the values are not in order, so it turns the wrong way. Use the recursive search there.',
    },
    {
      title: 'Forgetting that one value can be above the other',
      text: 'If one of the two nodes is an ancestor of the other, it is the answer itself. Code that stops only when the values go to different sides walks straight past it.',
      wrong: {
        javascript: `function lca(node, a, b) {
  while (node !== null) {
    if (a < node.value && b > node.value) {
      return node.value
    }
    if (a < node.value) {
      node = node.left
    } else {
      node = node.right
    }
  }
  return null
}
`,
      },
      right: {
        javascript: `function lca(node, a, b) {
  while (node !== null) {
    if (a < node.value && b < node.value) {
      node = node.left
    } else if (a > node.value && b > node.value) {
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

const tree = { value: 8, left: { value: 3, left: null, right: { value: 6, left: null, right: null } }, right: null }
console.log(lca(tree, 3, 6))
`,
      },
    },
    {
      title: 'Not checking that both values are there',
      text: 'If one value is missing, the walk still stops at some node and returns it as if it were the answer. Search for both values first, or make sure the caller only asks about values in the tree.',
    },
  ],

  applications: [
    {
      title: 'Folders on a computer',
      text: 'The deepest folder that holds two files is their lowest common ancestor in the folder tree. A relative path from one folder to another, such as ../../photos, climbs up to that meeting folder and then goes down.',
    },
    {
      title: 'Web pages',
      text: 'A web page is a tree of elements inside elements. When you select text that starts in one paragraph and ends in another, the browser works out the smallest element holding both ends, which JavaScript gives as the `commonAncestorContainer` of the selection’s range.',
    },
    {
      title: 'Knockout tournaments',
      text: 'A knockout draw is a tree with the final at the top and the players at the bottom. The round in which two players would meet, if both kept winning, is their lowest common ancestor.',
    },
  ],

  interview: [
    {
      id: 'lowest-common-ancestor-bst',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given a binary search tree and two values that are both in it, return their lowest common ancestor. Write it as `lowestCommonAncestor(root, a, b)`, returning the ancestor’s value; the tests build the tree by inserting a list of values in turn.',
      expects: 'A walk from the root node: go left while both values are smaller, right while both are bigger, and return the first node where that fails. O(h) time and O(1) memory, using the order rule rather than searching both sides.',
      approach: 'Compare both values with the root node. Ask what it means when they go the same way, and when they do not.',
      steps: [
        'Start at the root node.',
        'If both values are smaller than the node, go left; if both are bigger, go right.',
        'Otherwise the values split here or one of them is this node: return it.',
      ],
      code: {
        javascript: `function lowestCommonAncestor(root, a, b) {
  let node = root
  while (node !== null) {
    if (a < node.value && b < node.value) {
      node = node.left
    } else if (a > node.value && b > node.value) {
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

// Helpers: build the tree by inserting the values in turn.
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

function ancestorIn(values, a, b) {
  return lowestCommonAncestor(makeBST(values), a, b)
}

console.log(ancestorIn([8, 3, 10, 1, 6, 14, 4, 7], 4, 7))
`,
      },
      why: 'While both values are on one side, every common ancestor below the node is on that side too. Once they split, no deeper node has both below it.',
      complexity: { time: 'O(h): one path down.', space: 'O(1).' },
      alternatives: ['Store the path to each value and return the last value the two paths share. Also O(h) time, but O(h) memory.'],
      hints: ['Where is a common ancestor if both values are smaller than the node?', 'What does it mean when one value is smaller and the other bigger?'],
      run: {
        kind: 'function',
        functionName: 'ancestorIn',
        starter: {
          javascript: `function lowestCommonAncestor(root, a, b) {
  // Return the value of the lowest node that has both a and b at or below it.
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

function ancestorIn(values, a, b) {
  return lowestCommonAncestor(makeBST(values), a, b)
}
`,
        },
        tests: [
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 4, 7], returns: 6 },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 1, 14], returns: 8 },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 3, 7], returns: 3 },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 6, 6], returns: 6 },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 14, 10], returns: 10 },
          { args: [[8, 3, 10, 1, 6, 14, 4, 7], 1, 4], returns: 3 },
          { args: [[5], 5, 5], returns: 5 },
        ],
      },
      followUps: ['What if one value might be missing?', 'How would you do it in a binary tree that is not sorted?'],
    },
    {
      id: 'lowest-common-ancestor-any',
      level: 'advanced',
      type: 'scenario',
      question: 'How would you find the lowest common ancestor of two values in a binary tree that is not a binary search tree?',
      expects: 'A recursive search that returns the node holding a or b, or null. A node whose two subtrees both return something is the answer; otherwise it passes up whichever side found something. O(n) time, O(h) waiting calls.',
      approach: 'Without an order rule you cannot choose a side, so ask both subtrees what they found.',
      steps: [
        'An empty place returns null.',
        'A node holding a or b returns itself.',
        'Otherwise search the left and the right subtrees.',
        'If both found something, this node is where the paths meet: return it.',
        'Otherwise return whichever side found something, or null.',
      ],
      why: 'The first node, on the way back up, that hears from both sides is the deepest node with a and b below it on different sides. If one value is above the other, it returns itself and is passed all the way up.',
      complexity: { time: 'O(n): in the worst case every node is visited once.', space: 'O(h) waiting calls for a tree of height h: up to O(n) for a long thin tree.' },
      alternatives: ['Find the path from the root node to each value, then compare the two paths from the start; the last value they share is the answer.'],
      hints: ['What should a node return if it holds one of the values?', 'What does it mean when both subtrees return something?'],
      followUps: ['What does the code return if only one value is in the tree?', 'How would it change if each node stored its parent node?'],
    },
    {
      id: 'lowest-common-ancestor-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `function lca(node, a, b) {
  while (node !== null) {
    console.log('at ' + node.value)
    if (a < node.value && b < node.value) {
      node = node.left
    } else if (a > node.value && b > node.value) {
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 20, left: { value: 10, left: leaf(5), right: { value: 15, left: leaf(12), right: null } }, right: leaf(30) }
console.log(lca(tree, 12, 5))
`,
      },
      expects: 'It prints at 20, at 10, then 10. Both 12 and 5 are smaller than 20, so it goes left; at 10, 12 is bigger and 5 is smaller, so they split and 10 is returned.',
      approach: 'Compare both values with each node from the root node down.',
      steps: ['at 20: 12 and 5 are both smaller, go left.', 'at 10: 12 is bigger and 5 is smaller, so they split.', 'Return 10, which is printed.'],
      why: 'The order of a and b does not matter: the tests ask whether both are smaller or both bigger.',
      alternatives: [],
      hints: ['Is 12 smaller than 20? Is 5?', 'At 10, do they go the same way?'],
      followUps: ['What would lca(tree, 12, 15) print?', 'How many looks does it take in the worst case?'],
    },
    {
      id: 'lowest-common-ancestor-cost',
      level: 'intermediate',
      type: 'complexity',
      question:
        'This tree is built from sorted values with the middle value at every root, so its height is as small as it can be. How do the time and the memory of one call to `lowestCommonAncestor` grow with n, the number of values, in the worst case?',
      snippet: {
        javascript: `function fromSorted(values, low, high) {
  if (low > high) {
    return null
  }
  const middle = Math.floor((low + high) / 2)
  return { value: values[middle], left: fromSorted(values, low, middle - 1), right: fromSorted(values, middle + 1, high) }
}

function lowestCommonAncestor(root, a, b) {
  let node = root
  while (node !== null) {
    if (a < node.value && b < node.value) {
      node = node.left
    } else if (a > node.value && b > node.value) {
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

const values = []
for (let i = 1; i <= 15; i++) {
  values.push(i)
}
const root = fromSorted(values, 0, values.length - 1)
console.log(lowestCommonAncestor(root, 13, 15))
`,
      },
      expects:
        'Logarithmic time and constant memory. The walk moves one level down at each step and never goes back up, so it takes at most one step per level. A tree built with the middle value at every root has a height of about log₂ n, so one call is O(log n). It keeps one variable, so its memory is O(1). Building the tree is a separate O(n) cost, paid once.',
      approach: 'Count the rounds of the loop: ask how far down the walk can go, then how tall this tree is.',
      steps: [
        'Each round of the loop either moves `node` one level down or returns.',
        'So one call takes at most h + 1 rounds, for a tree of height h.',
        'Taking the middle value as the root halves the values at every level, so h is about log₂ n: these 15 values give a tree of height 3.',
        'The time is O(log n) in the worst case. The best case is O(1), when the two values split at the root node.',
        'The only extra memory is the variable `node`: O(1).',
      ],
      why: 'The cost of the walk is the height of the tree, not the number of values. A tree that is as short as possible has a height that grows like log n, so doubling the values adds only one more step.',
      complexity: { time: 'O(log n) in the worst case, one step per level; O(1) when the values split at the root node.', space: 'O(1): one variable.' },
      answer: { time: 'logarithmic', space: 'constant' },
      alternatives: ['The recursive version of the same walk takes the same O(log n) time, but keeps one waiting call per level, so it needs O(log n) memory.'],
      hints: ['How far down can the walk go, at most?', 'What is the height of a tree built with the middle value at every root?', 'That height is about log₂ n.'],
      followUps: ['What would the time be if the tree had been built by inserting 1 to n in increasing order?', 'If you answer many questions on the same tree, how much does building it add to each one?'],
    },
  ],

  exercises: [
    {
      id: 'lowest-common-ancestor-walk',
      title: 'Where the paths split',
      level: 'beginner',
      kind: 'function',
      functionName: 'ancestorIn',
      prompt: [
        'Write `lowestCommonAncestor(root, a, b)`, which returns the value of the lowest common ancestor of `a` and `b` in a binary search tree. Both values are in the tree, and they may be equal.',
        'The tests call `ancestorIn`, a helper that builds a binary search tree from the values in the order given. Only `lowestCommonAncestor` needs writing.',
      ],
      examples: [
        { input: 'ancestorIn([8, 3, 10, 1, 6, 14, 4, 7], 4, 7)', output: '6' },
        { input: 'ancestorIn([8, 3, 10, 1, 6, 14, 4, 7], 3, 7)', output: '3', note: '3 is an ancestor of 7, and of itself.' },
      ],
      constraints: ['1 to 20 values, whole numbers from 0 to 99.', 'a and b are both in the tree.', 'Follow one path down.'],
      starter: {
        javascript: `function lowestCommonAncestor(root, a, b) {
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

function ancestorIn(values, a, b) {
  return lowestCommonAncestor(makeBST(values), a, b)
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 4, 7], returns: 6 },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 1, 14], returns: 8 },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 3, 7], returns: 3 },
        { args: [[8, 3, 10, 1, 6, 14, 4, 7], 7, 3], returns: 3 },
        { args: [[5], 5, 5], returns: 5 },
        { args: [[20, 10, 30, 5, 15, 12], 12, 5], returns: 10 },
      ],
      hints: ['Compare both values with the node you are at.', 'If both are smaller, the answer is in the left subtree; if both are bigger, in the right.', 'As soon as they are not on the same side, the node you are at is the answer.'],
      solutions: [
        {
          title: 'Walk down while they agree',
          code: {
            javascript: `function lowestCommonAncestor(root, a, b) {
  let node = root
  while (node !== null) {
    if (a < node.value && b < node.value) {
      node = node.left
    } else if (a > node.value && b > node.value) {
      node = node.right
    } else {
      return node.value
    }
  }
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

function ancestorIn(values, a, b) {
  return lowestCommonAncestor(makeBST(values), a, b)
}
`,
          },
          explanation: 'While both values are on the same side, the answer is on that side. The first node where they are not, because they split or one of them is the node, is the answer. Swapping a and b changes nothing, and equal values stop at their own node.',
          complexity: { time: 'O(h).', space: 'O(1).' },
        },
        {
          title: 'The same walk, as recursion',
          code: {
            javascript: `function lowestCommonAncestor(root, a, b) {
  if (a < root.value && b < root.value) {
    return lowestCommonAncestor(root.left, a, b)
  }
  if (a > root.value && b > root.value) {
    return lowestCommonAncestor(root.right, a, b)
  }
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

function ancestorIn(values, a, b) {
  return lowestCommonAncestor(makeBST(values), a, b)
}
`,
          },
          explanation: 'Each subtree is a binary search tree, so if both values are on one side, ask that side the same question. Because both values are in the tree, the calls never reach null.',
          complexity: { time: 'O(h).', space: 'O(h) waiting calls.' },
        },
      ],
    },
    {
      id: 'lowest-common-ancestor-any-tree',
      title: 'In any binary tree',
      level: 'advanced',
      kind: 'function',
      functionName: 'meetIn',
      prompt: [
        'Write `commonAncestor(node, a, b)` for a binary tree whose values are in no particular order. It returns the node that is the lowest common ancestor of the nodes holding `a` and `b`. Both values are in the tree, each value appears once, and a and b may be equal.',
        'The tests call `meetIn`, a helper that builds the tree from its values in level order, with `null` for an empty place, and returns the value of the node you hand back. Only `commonAncestor` needs writing.',
      ],
      examples: [
        { input: 'meetIn([10, 4, 7, 2, 9, 1, 5, null, null, 3, 8], 3, 8)', output: '9' },
        { input: 'meetIn([10, 4, 7, 2, 9, 1, 5, null, null, 3, 8], 3, 5)', output: '10' },
      ],
      constraints: ['1 to 15 nodes, values from 0 to 99, each once.', 'a and b are both in the tree.'],
      starter: {
        javascript: `function commonAncestor(node, a, b) {
  // Your code here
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

function meetIn(values, a, b) {
  const node = commonAncestor(makeTree(values), a, b)
  if (node === null) {
    return null
  }
  return node.value
}
`,
      },
      tests: [
        { args: [[10, 4, 7, 2, 9, 1, 5, null, null, 3, 8], 3, 8], returns: 9 },
        { args: [[10, 4, 7, 2, 9, 1, 5, null, null, 3, 8], 2, 8], returns: 4 },
        { args: [[10, 4, 7, 2, 9, 1, 5, null, null, 3, 8], 3, 5], returns: 10 },
        { args: [[10, 4, 7, 2, 9, 1, 5, null, null, 3, 8], 4, 8], returns: 4 },
        { args: [[1, 2], 1, 2], returns: 1 },
        { args: [[6], 6, 6], returns: 6 },
      ],
      hints: [
        'The values do not tell you which way to go, so look on both sides.',
        'Return null for an empty place, and the node itself if it holds a or b.',
        'If both subtrees return a node, the current node is the answer; otherwise return whichever one is not null.',
      ],
      solutions: [
        {
          title: 'Ask both sides',
          code: {
            javascript: `function commonAncestor(node, a, b) {
  if (node === null) {
    return null
  }
  if (node.value === a || node.value === b) {
    return node
  }
  const left = commonAncestor(node.left, a, b)
  const right = commonAncestor(node.right, a, b)
  if (left !== null && right !== null) {
    return node
  }
  if (left !== null) {
    return left
  }
  return right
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

function meetIn(values, a, b) {
  const node = commonAncestor(makeTree(values), a, b)
  if (node === null) {
    return null
  }
  return node.value
}
`,
          },
          explanation: 'A node holding a or b answers for its whole subtree. A node that hears back from both sides has a below it on one side and b on the other: the paths meet there. For 4 and 8, the search stops at 4 and never looks below it, and 4 is passed up to the top.',
          complexity: { time: 'O(n).', space: 'O(h) waiting calls.' },
        },
        {
          title: 'Two paths, compared from the top',
          code: {
            javascript: `function commonAncestor(node, a, b) {
  const toA = []
  const toB = []
  findPath(node, a, toA)
  findPath(node, b, toB)
  let answer = null
  for (let i = 0; i < toA.length && i < toB.length; i++) {
    if (toA[i] !== toB[i]) {
      break
    }
    answer = toA[i]
  }
  return answer
}

function findPath(node, target, path) {
  if (node === null) {
    return false
  }
  path.push(node)
  if (node.value === target) {
    return true
  }
  if (findPath(node.left, target, path) || findPath(node.right, target, path)) {
    return true
  }
  path.pop()
  return false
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

function meetIn(values, a, b) {
  const node = commonAncestor(makeTree(values), a, b)
  if (node === null) {
    return null
  }
  return node.value
}
`,
          },
          explanation: 'findPath collects the nodes from the root node down to the target, taking a node back off when its subtree does not hold the target. The two paths agree from the top until they part; the last node they share is the answer. Easy to check, but it stores both paths.',
          complexity: { time: 'O(n).', space: 'O(h) for the paths and the waiting calls.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bst-lca',
    input: { values: [8, 3, 10, 1, 6, 14, 4, 7], a: 4, b: 7 },
    intro: 'The worked example: the lowest common ancestor of 4 and 7, which are shaded. Watch the walk go left at 8, right at 3, and stop at 6, where the two values split.',
  },

  experiment: {
    visualizer: 'bst-lca',
    intro: 'Choose a tree and two values, and follow the walk down. It goes left or right while both values agree, and stops where they split.',
    tasks: [
      'In the example tree, ask about 1 and 14. Predict where the walk stops and how many nodes it looks at.',
      'Ask about 3 and 7. Predict the answer before you run it: can one of the two values be the answer?',
      'Ask about two values where one is not in the tree. Predict what is printed.',
      'Build a tree from 1, 2, 3, 4, 5, 6, 7, 8 and ask about 7 and 8. Predict the number of looks, then compare with the example tree.',
    ],
  },

  quiz: [
    {
      id: 'lowest-common-ancestor-quiz-which',
      type: 'choice',
      question: 'In the example tree (8 at the top; 3 and 10 below it; 1 and 6 below 3; 4 and 7 below 6; 14 below 10), what is the lowest common ancestor of 1 and 7?',
      options: [
        { text: '3', correct: true, why: '1 is in the left subtree of 3 and 7 in its right subtree, so their paths part at 3.' },
        { text: '8', why: '8 is a common ancestor, but not the lowest: both values are on its left, so a deeper one exists.' },
        { text: '6', why: '6 is an ancestor of 7, but 1 is not below 6.' },
        { text: '1', why: '1 is a leaf node, so 7 cannot be below it.' },
      ],
    },
    {
      id: 'lowest-common-ancestor-quiz-walk',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function lca(node, a, b) {
  while (node !== null) {
    if (a < node.value && b < node.value) {
      console.log('left at ' + node.value)
      node = node.left
    } else if (a > node.value && b > node.value) {
      console.log('right at ' + node.value)
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 50, left: { value: 30, left: leaf(20), right: leaf(40) }, right: { value: 70, left: leaf(60), right: leaf(80) } }
console.log(lca(tree, 60, 80))
`,
      },
      answer: ['right at 50', '70'],
      why: '60 and 80 are both bigger than 50, so the walk goes right. At 70, 60 is smaller and 80 is bigger: they split, and 70 is returned and printed.',
    },
    {
      id: 'lowest-common-ancestor-quiz-and',
      type: 'bug',
      question: 'This should print 6, the lowest common ancestor of 4 and 7. It prints something else. Which line is wrong?',
      code: {
        javascript: `function lca(node, a, b) {
  while (node !== null) {
    if (a < node.value || b < node.value) {
      node = node.left
    } else if (a > node.value && b > node.value) {
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: { value: 3, left: leaf(1), right: { value: 6, left: leaf(4), right: leaf(7) } }, right: { value: 10, left: null, right: leaf(14) } }
console.log(lca(tree, 4, 7))
`,
      },
      line: 3,
      fixed: {
        javascript: `function lca(node, a, b) {
  while (node !== null) {
    if (a < node.value && b < node.value) {
      node = node.left
    } else if (a > node.value && b > node.value) {
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

function leaf(value) {
  return { value: value, left: null, right: null }
}

const tree = { value: 8, left: { value: 3, left: leaf(1), right: { value: 6, left: leaf(4), right: leaf(7) } }, right: { value: 10, left: null, right: leaf(14) } }
console.log(lca(tree, 4, 7))
`,
      },
      fixedPrints: ['6'],
      why: 'The walk may go left only when both values are smaller. With `||` it goes left at 6 because 4 is smaller, even though 7 is bigger, and leaves the split behind.',
    },
    {
      id: 'lowest-common-ancestor-quiz-both',
      type: 'blank',
      question: 'In this search for any binary tree, fill in what is returned when both sides found a value, so that the program prints Ben.',
      code: {
        javascript: `function commonAncestor(node, a, b) {
  if (node === null) {
    return null
  }
  if (node.value === a || node.value === b) {
    return node
  }
  const left = commonAncestor(node.left, a, b)
  const right = commonAncestor(node.right, a, b)
  if (left !== null && right !== null) {
    return ___
  }
  if (left !== null) {
    return left
  }
  return right
}

function person(name, left, right) {
  return { value: name, left: left, right: right }
}

const family = person('Ana', person('Ben', person('Dev', null, null), person('Eli', null, null)), person('Cara', null, null))
console.log(commonAncestor(family, 'Dev', 'Eli').value)
`,
      },
      answers: ['node'],
      prints: ['Ben'],
      why: 'Dev was found on the left of Ben and Eli on the right, so Ben is the deepest node with both below it, and Ben’s node is what is handed up.',
    },
    {
      id: 'lowest-common-ancestor-quiz-steps',
      type: 'order',
      question: 'Put the steps of finding the lowest common ancestor of 4 and 7 in the example tree in order.',
      steps: [
        'Look at 8: both values are smaller, so go left.',
        'Look at 3: both values are bigger, so go right.',
        'Look at 6: 4 is smaller and 7 is bigger.',
        'They split at 6, so 6 is the answer.',
      ],
      why: 'The walk starts at the root node and moves down while both values go the same way. The first node where they part is the answer.',
    },
    {
      id: 'lowest-common-ancestor-quiz-self',
      type: 'choice',
      question: 'In the example tree, what is the lowest common ancestor of 6 and 7?',
      options: [
        { text: '6', correct: true, why: '7 is below 6, and a node counts as an ancestor of itself, so 6 is the deepest node with both at or below it.' },
        { text: '3', why: '3 is a common ancestor, but 6 is lower and has both 6 and 7 at or below it.' },
        { text: '8', why: '8 is the root node, a common ancestor of every pair, but rarely the lowest.' },
        { text: '7', why: '7 is below 6, so it cannot have 6 below it.' },
      ],
    },
  ],

  takeaways: [
    'The ancestors of a node are the nodes on its path from the root node; its descendants are all the nodes below it.',
    'The lowest common ancestor of two nodes is the deepest node that has both at or below it, which can be one of the two.',
    'In a binary search tree, walk down while both values are on the same side; the node where they split is the answer.',
    'In any binary tree, search both subtrees recursively: the node whose two sides each found one value is the answer.',
    'Folders, web pages, tournaments and family trees all ask this question.',
  ],

  related: [
    { lesson: 'binary-search-trees-intro', why: 'The order rule that lets one walk find the answer.' },
    { lesson: 'tree-height-and-depth', why: 'Depth, which "lowest" refers to.' },
    { lesson: 'balanced-trees', why: 'Keeping the walk down short.' },
    { module: 'heaps', why: 'Next: a tree that always keeps the most urgent item at the top.' },
  ],
}
