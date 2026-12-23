// Lesson 5 of "Trees and binary trees". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'tree-height-and-depth',
  module: 'trees',
  title: 'Height and depth: how tall a tree is',
  summary:
    'A node’s depth counts the links down to it from the root node; the tree height counts the links on the longest way down. Many tree jobs take time and memory in step with the height.',

  terms: [
    {
      term: 'node depth',
      meaning: 'The number of links from the root node down to a node. The root node has depth 0, its children depth 1, and so on.',
    },
    {
      term: 'tree height',
      meaning: 'The number of links on the longest path from the root node down to a leaf node. A tree of one node has height 0, and the empty tree has height -1.',
    },
  ],

  intro: [
    'So far you have asked how many nodes a tree has and in which order to visit them. This lesson asks how far down they go: how far each node is from the top, and how tall the whole tree is.',
    'Two trees with the same number of nodes can have very different shapes: one short and bushy, one long and thin. The difference decides how fast many tree jobs are and how much memory recursion needs, so it is worth measuring.',
  ],

  why: [
    'Lots of tree jobs only walk one path down from the root node. Following the links to one node, or adding one new node at the bottom, never visits the rest of the tree. A later topic arranges values so that a search works this way. The cost of all these jobs is set by how long the path down can be, not by how many nodes there are.',
    'The same goes for memory. A recursive function on a tree keeps one frame for each node on the path it is walking. A tree that is tall can overflow the call stack where a short tree with the same nodes never would.',
  ],

  analogy: [
    'Rosa’s family has grown: Eli now has two children of his own, Gia and Hal. You can ask two different questions about anyone on the family tree.',
    'First: how many generations is this person below Rosa? Rosa is 0, her children Ben and Cara are 1, her grandchildren Dev, Eli and Finn are 2, and Gia and Hal are 3. This question looks up, towards the top.',
    'Second: how many generations hang below this person, at most? Gia, Hal, Dev and Finn have no children: 0. Eli has children: 1. Ben has grandchildren through Eli: 2. Rosa has great-grandchildren: 3. This question looks down, and its answer for Rosa is how tall the whole family tree is.',
  ],

  beginner: [
    'The **node depth** of a node is the number of links from the root node down to it. The root node has depth 0, its children depth 1, their children depth 2. All the nodes on one level have the same depth, so the depth is also the number of the level.',
    'The height of a node looks the other way: it is the number of links on the longest path from that node down to a leaf node. A leaf node has height 0. The **tree height** is the height of its root node: the number of links on the longest path from the root node down to a leaf node. It is also the depth of the deepest node.',
    'Here is the example tree for this lesson, `[8, 3, 10, 1, 6, null, 14, null, null, 4, 7]`: the tree from earlier lessons, with two children, 4 and 7, added under 6.',
    {
      type: 'table',
      caption: 'Depth and height of every node in the example',
      head: ['Node', 'Depth: links from the top', 'Height: longest way down'],
      rows: [
        ['8', '0', '3, by 8, 3, 6, 4'],
        ['3', '1', '2, by 3, 6, 4'],
        ['10', '1', '1, by 10, 14'],
        ['1', '2', '0: a leaf node'],
        ['6', '2', '1, by 6, 4'],
        ['14', '2', '0: a leaf node'],
        ['4', '3', '0: a leaf node'],
        ['7', '3', '0: a leaf node'],
      ],
    },
    'The longest path down from the root node is 8, 3, 6, 4 (or 8, 3, 6, 7): 3 links. So the tree height is 3, and the deepest nodes, 4 and 7, have depth 3.',
    'Height is easy to work out with recursion. The height of a node is 1 more than the height of its taller subtree: one link down to it, then the longest way down from there. An empty place has height -1, so that a leaf node comes out as 1 + (-1) = 0.',
    {
      type: 'code',
      code: {
        javascript: `function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

const root = {
  value: 8,
  left: {
    value: 3,
    left: { value: 1, left: null, right: null },
    right: { value: 6, left: { value: 4, left: null, right: null }, right: { value: 7, left: null, right: null } },
  },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
console.log(height(root))
console.log(height(null))
`,
      },
      caption: 'Prints 3, then -1.',
    },
    'Some books count nodes instead of links. Then a single node has height 1, the empty tree 0, and the root node depth 1: every answer is 1 more. Neither way is wrong, but always check which one a question means. This course counts links, as the visualizers do.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the family tree',
      text: 'Node depth is how many generations someone is below Rosa. The height of a person is how many generations hang below them. The tree height is Rosa’s height: how many generations the whole family tree spans below her.',
    },
  ],

  technical: [
    'The exact rules: the root node has depth 0, and every other node has the depth of its parent node plus 1. The empty place has height -1, and every node has height 1 + the larger of its two subtrees’ heights. Depth is passed down from the top, in pre-order. Height is built up from the bottom, in post-order, because a node needs the heights of both subtrees first.',
    {
      type: 'code',
      code: {
        javascript: `function printDepths(node, depth) {
  if (node === null) {
    return
  }
  console.log(node.value + ' at depth ' + depth)
  printDepths(node.left, depth + 1)
  printDepths(node.right, depth + 1)
}

const root = { value: 8, left: { value: 3, left: null, right: null }, right: { value: 10, left: null, right: null } }
printDepths(root, 0)
`,
      },
      caption: 'Prints 8 at depth 0, then 3 at depth 1, then 10 at depth 1.',
    },
    'With n nodes, how tall can a binary tree be? The tallest shape is long and thin, one node per level: height n − 1. The shortest packs every level full, as a perfect tree does: a tree of height h holds at most 2 to the power (h + 1), minus 1, nodes, so its height is at least about log₂ n.',
    {
      type: 'table',
      caption: 'The shortest and tallest a binary tree of n nodes can be, worked out from the formulas',
      head: ['Nodes', 'Shortest height', 'Tallest height'],
      rows: [
        ['7', '2', '6'],
        ['15', '3', '14'],
        ['1,000,000', '19', '999,999'],
      ],
    },
    'That gap is why height matters. A job that walks one path down from the root node visits at most height + 1 nodes, and recursion on a tree keeps at most height + 2 frames, counting the call on an empty place. In a bushy, balanced shape, where the two subtrees of every node are about as tall as each other, that is about log₂ n: 20 steps for a million nodes. In a long thin shape it is n: as slow as a linked list, and deep enough to overflow the call stack.',
  ],

  figures: [
    {
      figure: 'height-depth',
      caption:
        'The example tree with each level marked by its depth, 0 to 3. The longest path down from the root node, 8, 3, 6, 4, has 3 links, so the tree height is 3.',
    },
  ],

  walkthrough: {
    intro: 'The height of every node in the example, printed as each call finishes. Watch the leaf nodes answer first and the root node last.',
    code: {
      javascript: `function make(value, left, right) {
  return { value: value, left: left, right: right }
}

const root = make(8,
  make(3, make(1, null, null), make(6, make(4, null, null), make(7, null, null))),
  make(10, null, make(14, null, null)))

function height(node) {
  if (node === null) {
    return -1
  }
  const left = height(node.left)
  const right = height(node.right)
  const result = 1 + Math.max(left, right)
  console.log(node.value + ': height ' + result)
  return result
}

console.log('tree height: ' + height(root))
`,
    },
    steps: [
      { lines: [1, 2], text: 'A helper that makes one node from a value and two subtrees.' },
      { lines: [5, 7], text: 'Build the example: 8 at the top, 3 and 10 below, and 4 and 7 under 6.' },
      { lines: [20], text: 'Ask for the height of the root node.' },
      { lines: [9, 13], text: 'The call on 8 first asks for the height of its left subtree, 3, which asks for 1, which asks for its empty left place.' },
      { lines: [10, 11], text: 'An empty place hands back -1.' },
      { lines: [13, 17], text: '1 gets -1 from both sides: 1 + (-1) = 0. It prints “1: height 0”.' },
      { lines: [13, 17], text: '3 now asks 6, which asks 4 and 7. Both are leaf nodes with height 0, so 6 has 1 + 0 = 1.' },
      { lines: [14, 17], text: '3 has heights 0 and 1 below it, so it has 1 + 1 = 2.' },
      { lines: [14, 17], text: 'On the right, 14 has height 0, and 10 has 1 + max(-1, 0) = 1.' },
      { lines: [14, 17], text: '8 has heights 2 and 1 below it: 1 + 2 = 3. It prints “8: height 3”, last of all.' },
      { lines: [20], text: 'The program prints the tree height, 3.' },
    ],
    output: ['1: height 0', '4: height 0', '7: height 0', '6: height 1', '3: height 2', '14: height 0', '10: height 1', '8: height 3', 'tree height: 3'],
  },

  complexity: {
    time: {
      summary: 'Working out the tree height makes one call for each node and each empty place.',
      best: 'There is no lucky tree: the longest path could be anywhere, so every node is looked at.',
      average: '2n + 1 calls, each a comparison and an addition.',
      worst: 'The same 2n + 1 calls: the work grows in step with n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each node is reached once from its parent node, and each of the n + 1 empty places once.',
        'A node only finds its height after both subtrees answer, but that is waiting, not extra work.',
      ],
    },
    space: {
      summary: 'The call stack holds one path down: tree height + 2 frames at most.',
      growth: 'linear',
      why: [
        'A call waits on the call stack while its subtrees are measured, so the frames follow one path from the root node down.',
        'That is about log₂ n frames for a bushy tree, and n + 1 for a long thin one.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Two small numbers, depth and height, describe where a node is and how tall a tree is.',
      'The tree height tells you the cost of every job that walks one path down, before you run it.',
      'Height is one short recursive function: 1 + the taller subtree.',
    ],
    cons: [
      'Books disagree on whether to count links or nodes, so answers can differ by 1.',
      'Finding the tree height means looking at every node, even though the answer is one path.',
      'The height of a tree changes as nodes are added, so it must be worked out again or kept up to date.',
    ],
  },

  mistakes: [
    {
      title: 'Mixing up depth and height',
      text: 'Depth looks up, counting links from the root node down to the node; height looks down, counting links from the node to its deepest leaf node. The root node has depth 0 and the largest height; a leaf node has height 0 and may have a large depth.',
    },
    {
      title: 'Counting nodes when the question counts links',
      text: 'Returning 0 for an empty place counts the nodes on the longest path instead of the links, so every height comes out 1 too big. Return -1 when counting links.',
      wrong: {
        javascript: `function height(node) {
  if (node === null) {
    return 0
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

console.log(height({ value: 5, left: null, right: null }))
`,
      },
      right: {
        javascript: `function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

console.log(height({ value: 5, left: null, right: null }))
`,
      },
    },
    {
      title: 'Taking the shorter side',
      text: 'Using `Math.min` follows the lower side instead of the taller one, and it treats an empty place as a way down, so a node with one child gets height 0. The tree height needs the longest path: `Math.max`.',
    },
  ],

  applications: [
    {
      title: 'Knockout tournaments',
      text: 'The number of rounds in a knockout tournament is the height of its tree. With 16 players the tree is perfect, 16 leaf nodes and the final at the root node, so its height is 4: four rounds.',
    },
    {
      title: 'Folders shown indented',
      text: 'File managers that show folders inside folders indent each name by its depth: the number of folders it sits inside. A folder nested very deep is shown far to the right.',
    },
    {
      title: 'Estimating the cost of a search',
      text: 'Before trusting a tree to make searches fast, programmers check its height: a search that walks one path down visits at most height + 1 nodes.',
    },
  ],

  interview: [
    {
      id: 'tree-height-and-depth-difference',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between the depth of a node and its height, and what is the height of a tree with one node, and of an empty tree?',
      expects:
        'Depth counts links from the root node down to the node; height counts links on the longest path from the node down to a leaf node. Counting links, one node has height 0 and the empty tree -1; counting nodes, they are 1 and 0. The candidate should say which convention they use.',
      approach: 'Point at one node in a drawing and count up to the root node, then down to its deepest leaf node.',
      steps: [
        'Depth looks up: the root node is 0 and each level down adds 1.',
        'Height looks down: a leaf node is 0, and each node is 1 more than its taller child.',
        'The tree height is the root node’s height, which is also the largest depth.',
        'Counting links, a single node is 0 and an empty tree -1; counting nodes adds 1 to both.',
      ],
      why: 'Both numbers count links on one path; they just start from opposite ends.',
      alternatives: [],
      hints: ['Which direction does each one count in?', 'How many links are in a tree of one node?'],
      followUps: ['How do you work out the depth of every node?', 'Why is -1 a useful height for the empty tree?'],
    },
    {
      id: 'tree-height-and-depth-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print, and how does it differ from the tree height?',
      snippet: {
        javascript: `function deepest(node) {
  if (node === null) {
    return 0
  }
  return 1 + Math.max(deepest(node.left), deepest(node.right))
}

const root = {
  value: 8,
  left: { value: 3, left: null, right: { value: 6, left: { value: 4, left: null, right: null }, right: null } },
  right: { value: 10, left: null, right: null },
}
console.log(deepest(root))
`,
      },
      expects: 'It prints 4. With 0 for an empty place, it counts the nodes on the longest path, 8, 3, 6 and 4, not the links between them. The tree height in links is 3.',
      approach: 'Work out the answers from the bottom: start with the leaf nodes and the empty places.',
      steps: [
        'Empty places give 0, so the leaf nodes 4 and 10 give 1.',
        '6 gives 1 + max(1, 0) = 2, and 3 gives 1 + max(0, 2) = 3.',
        '8 gives 1 + max(3, 1) = 4, which is printed.',
        'That is the number of nodes on the longest path; the links are one fewer.',
      ],
      why: 'The base case decides what is counted: 0 for nothing counts nodes, -1 for nothing counts links.',
      alternatives: [],
      hints: ['What does a leaf node give back?', 'How many nodes are on the path 8, 3, 6, 4?'],
      followUps: ['Change one line so that it gives the tree height in links.', 'What does it give for an empty tree?'],
    },
    {
      id: 'tree-height-and-depth-same-depth',
      level: 'intermediate',
      type: 'coding',
      question:
        'Write a function that returns true if every leaf node of a binary tree has the same depth. Write it as `leavesLevel(root)`; the tests give the tree as its values in level order, with `null` for an empty place.',
      expects: 'A traversal that passes the depth down, remembers the depth of the first leaf node it meets, and compares every other leaf node with it. O(n) time and a call stack as deep as the tree.',
      approach: 'Depth is passed down from the top, so a pre-order walk knows each node’s depth when it reaches it.',
      steps: [
        'Walk the tree, passing the depth down: the root node is 0, each child is 1 more.',
        'At a leaf node, if no leaf depth is known yet, remember this one.',
        'Otherwise, if this depth is different, the answer is false.',
        'If the walk finishes without a difference, the answer is true.',
      ],
      code: {
        javascript: `function leavesLevel(root) {
  const found = { depth: -1, same: true }
  check(root, 0, found)
  return found.same
}

function check(node, depth, found) {
  if (node === null) {
    return
  }
  if (node.left === null && node.right === null) {
    if (found.depth === -1) {
      found.depth = depth
    } else if (found.depth !== depth) {
      found.same = false
    }
    return
  }
  check(node.left, depth + 1, found)
  check(node.right, depth + 1, found)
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

function leavesLevelOf(values) {
  return leavesLevel(makeTree(values))
}

console.log(leavesLevelOf([2, 1, 3]))
console.log(leavesLevelOf([2, 1, 3, 0]))
`,
      },
      why: 'Every leaf node is reached with its true depth, and one difference is enough to answer false.',
      complexity: { time: 'O(n): every node is visited once.', space: 'O(n) in the worst case, for the call stack on a long thin tree.' },
      alternatives: ['A level-order traversal: the leaf nodes all have the same depth exactly when every leaf node is on the last level visited.'],
      hints: ['How does a node know its depth?', 'What do you compare each leaf node’s depth with?'],
      run: {
        kind: 'function',
        functionName: 'leavesLevelOf',
        starter: {
          javascript: `function leavesLevel(root) {
  // Return true if every leaf node has the same depth, and false if not.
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

function leavesLevelOf(values) {
  return leavesLevel(makeTree(values))
}
`,
        },
        tests: [
          { args: [[2, 1, 3]], returns: true },
          { args: [[2, 1, 3, 0]], returns: false },
          { args: [[5]], returns: true },
          { args: [[]], returns: true },
          { args: [[1, 2, 3, 4, null, null, 5]], returns: true },
          { args: [[1, 2, 3, null, 4]], returns: false },
          { args: [[1, 2, null, 3]], returns: true },
        ],
      },
      followUps: ['Is a tree whose leaf nodes all have the same depth always a perfect binary tree?', 'Can you stop the walk as soon as the answer is false?'],
    },
    {
      id: 'tree-height-and-depth-all-heights',
      level: 'advanced',
      type: 'complexity',
      question:
        'This function adds up the height of every node in a binary tree by calling `height` on each node in turn. How do its time and its memory grow with n, the number of nodes, in the worst case? How would you make it faster?',
      snippet: {
        javascript: `function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

function sumOfHeights(node) {
  if (node === null) {
    return 0
  }
  return height(node) + sumOfHeights(node.left) + sumOfHeights(node.right)
}

const line = { value: 1, left: { value: 2, left: { value: 3, left: null, right: null }, right: null }, right: null }
console.log(sumOfHeights(line))
`,
      },
      expects:
        'Quadratic time in the worst case, a long thin tree: the call of `height` on each node walks that node’s whole subtree, so the work is n + (n − 1) + … + 1, about n²/2 steps. Linear memory, for the waiting calls on that same tree. A strong answer also gives the fix: one post-order walk in which each call returns its node’s height and adds it to a total, which is O(n).',
      approach: 'Work out what one call of `height` costs, then add that up over every node, for the worst shape of tree.',
      steps: [
        'A call of `height(node)` visits every node of the subtree under node, so it costs the size of that subtree.',
        '`sumOfHeights` calls `height` once for each node, so the total work is the sizes of all the subtrees added up.',
        'On a long thin tree the subtrees hold n, n − 1, …, 2, 1 nodes. Those add up to about n²/2: quadratic.',
        'On a perfect binary tree each level of subtrees adds up to about n nodes, and there are about log n levels, so it is O(n log n). The long thin tree is the worst case.',
        'Memory: one waiting `sumOfHeights` call and at most one waiting `height` call for each level of the tree. On a long thin tree that is O(n).',
        'The fix: a post-order walk where each call gets the heights of its two children, works out its own height from them, adds it to a total and returns it. Each node is visited once, so the time is O(n).',
      ],
      why: 'The slow version repeats work: the height of a node near the bottom is worked out again inside the call on every node above it. Working each height out once, from the children up, removes the repeats.',
      complexity: {
        time: 'O(n²) in the worst case, a long thin tree; O(n log n) on a perfect binary tree. The one-walk version is O(n) on every tree.',
        space: 'O(n) in the worst case, for the waiting calls on a long thin tree.',
      },
      answer: { time: 'quadratic', space: 'linear' },
      alternatives: ['Store each height in its node during one post-order walk, then add up the stored heights in a second walk. That is still O(n).'],
      hints: [
        'What does one call of `height(node)` cost?',
        'Which shape of tree makes the subtrees as big as they can be?',
        'On a long thin tree the subtrees hold n, n − 1, …, 1 nodes. What do those add up to?',
      ],
      followUps: ['Write the one-walk version that returns each height and adds it to a total.', 'How does the time change on a perfect binary tree, and why?'],
    },
  ],

  exercises: [
    {
      id: 'tree-height-and-depth-height',
      title: 'How tall is it?',
      level: 'beginner',
      kind: 'function',
      functionName: 'heightOf',
      prompt: [
        'Write `height(node)`, which returns the tree height of the binary tree under `node`, counting links: 0 for a single node and -1 for the empty tree.',
        'The tests call `heightOf`, a helper that builds the tree from its values in level order, with null for an empty place. Only `height` needs writing.',
      ],
      examples: [
        { input: 'heightOf([8, 3, 10, 1, 6, null, 14, null, null, 4, 7])', output: '3' },
        { input: 'heightOf([])', output: '-1' },
      ],
      constraints: ['The tree has 0 to 15 places.', 'Values are whole numbers from 0 to 99.'],
      starter: {
        javascript: `function height(node) {
  if (node === null) {
    return 0
  }
  // Your code here
  return 0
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

function heightOf(values) {
  return height(makeTree(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7]], returns: 3 },
        { args: [[]], returns: -1 },
        { args: [[5]], returns: 0 },
        { args: [[1, null, 2, null, null, null, 3, null, null, null, null, null, null, null, 4]], returns: 3 },
        { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]], returns: 3 },
        { args: [[1, 2]], returns: 1 },
      ],
      hints: [
        'Check the starter’s base case: what is the height of the empty tree when counting links?',
        'A node’s height is 1 more than the height of its taller subtree.',
        'Return -1 for null, and 1 + Math.max(height(node.left), height(node.right)) otherwise.',
      ],
      solutions: [
        {
          title: 'One more than the taller subtree',
          code: {
            javascript: `function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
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

function heightOf(values) {
  return height(makeTree(values))
}
`,
          },
          explanation:
            'The empty place is -1, so a leaf node is 1 + (-1) = 0. Every other node is one link above its taller subtree. Each subtree is measured once, in post-order.',
          complexity: { time: 'O(n).', space: 'O(n) frames in the worst case, for a long thin tree.' },
        },
        {
          title: 'Count the levels with a queue',
          code: {
            javascript: `function height(node) {
  if (node === null) {
    return -1
  }
  let levels = 0
  const queue = [node]
  let front = 0
  while (front < queue.length) {
    const size = queue.length - front
    for (let i = 0; i < size; i++) {
      const current = queue[front]
      front++
      if (current.left !== null) {
        queue.push(current.left)
      }
      if (current.right !== null) {
        queue.push(current.right)
      }
    }
    levels = levels + 1
  }
  return levels - 1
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

function heightOf(values) {
  return height(makeTree(values))
}
`,
          },
          explanation:
            'A level-order traversal, one level per round, counting the rounds. A tree with L levels has height L − 1. No recursion, so a long thin tree cannot overflow the call stack.',
          complexity: { time: 'O(n).', space: 'O(n) in the worst case, for the widest level.' },
        },
      ],
    },
    {
      id: 'tree-height-and-depth-depth',
      title: 'How deep is that value?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'depthIn',
      prompt: [
        'Write `depthOf(root, target)`, which returns the node depth of a node holding `target`. If several nodes hold it, return the smallest of their depths. If no node holds it, return -1.',
        'The tests call `depthIn(values, target)`, which builds the tree first. Only `depthOf` needs writing.',
      ],
      examples: [
        { input: 'depthIn([8, 3, 10, 1, 6, null, 14, null, null, 4, 7], 4)', output: '3' },
        { input: 'depthIn([8, 3, 10, 1, 6, null, 14, null, null, 4, 7], 99)', output: '-1' },
      ],
      constraints: ['The tree has 0 to 15 places.', 'Values and the target are whole numbers from 0 to 99, and values may repeat.'],
      starter: {
        javascript: `function depthOf(root, target) {
  // Your code here
  return -1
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

function depthIn(values, target) {
  return depthOf(makeTree(values), target)
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7], 4], returns: 3 },
        { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7], 8], returns: 0 },
        { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7], 99], returns: -1 },
        { args: [[], 5], returns: -1 },
        { args: [[1, 2, 3, 4, 5, 6, 7], 6], returns: 2 },
        { args: [[5, 1, 9, 9], 9], returns: 1 },
      ],
      hints: [
        'Visiting level by level meets the nodes nearest the root node first, so the first match is the smallest depth.',
        'Count the levels as you go, starting at 0 for the root node.',
        'With a queue, one level per round: if a node in this round holds the target, return the round’s number. After the loop, return -1.',
      ],
      solutions: [
        {
          title: 'Level by level, nearest first',
          code: {
            javascript: `function depthOf(root, target) {
  if (root === null) {
    return -1
  }
  const queue = [root]
  let front = 0
  let depth = 0
  while (front < queue.length) {
    const size = queue.length - front
    for (let i = 0; i < size; i++) {
      const node = queue[front]
      front++
      if (node.value === target) {
        return depth
      }
      if (node.left !== null) {
        queue.push(node.left)
      }
      if (node.right !== null) {
        queue.push(node.right)
      }
    }
    depth = depth + 1
  }
  return -1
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

function depthIn(values, target) {
  return depthOf(makeTree(values), target)
}
`,
          },
          explanation:
            'Every node of one level is checked before any node of the next, so the first match is at the smallest depth, and the search can stop there.',
          complexity: { time: 'O(n) at most.', space: 'O(n) in the worst case, for the widest level.' },
        },
        {
          title: 'Pass the depth down',
          code: {
            javascript: `function depthOf(root, target) {
  return search(root, target, 0)
}

function search(node, target, depth) {
  if (node === null) {
    return -1
  }
  if (node.value === target) {
    return depth
  }
  const left = search(node.left, target, depth + 1)
  const right = search(node.right, target, depth + 1)
  if (left === -1) {
    return right
  }
  if (right === -1) {
    return left
  }
  return Math.min(left, right)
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

function depthIn(values, target) {
  return depthOf(makeTree(values), target)
}
`,
          },
          explanation:
            'Each call knows its own depth, passed down from its parent node. A node holding the target answers at once, since nothing below it can be shallower. Otherwise it keeps the smaller answer of its two subtrees, ignoring a side that answered -1.',
          complexity: { time: 'O(n) at most.', space: 'O(n) frames in the worst case.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'tree-height',
    input: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7] },
    intro: 'The height of the example tree, worked out from the bottom up. Each node shows its depth from the start, and its height once its call finishes. Watch the empty places hand back -1.',
  },

  experiment: {
    visualizer: 'tree-height',
    intro: 'Type your own tree in level order, with - for an empty place, and measure it again.',
    tasks: [
      'Empty the tree, then use a single node. Predict the height of each before you run it.',
      'Choose the long thin tree, then the full tree with 15 nodes. Predict both heights. Which has more nodes for its height?',
      'Give 14 a child: type 8 3 10 1 6 - 14 - - 4 7 - - 20. Predict the new tree height and the depth of 20, then check.',
      'On the example, find the node with the largest depth and the node with the largest height. Predict both, then check.',
    ],
  },

  quiz: [
    {
      id: 'tree-height-and-depth-quiz-depth',
      type: 'choice',
      question: 'In the example tree, [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], what is the node depth of 6?',
      options: [
        { text: '2', correct: true, why: 'Two links from the root node: 8 to 3, then 3 to 6.' },
        { text: '1', why: 'That is the height of 6: one link down to 4 or 7. Depth counts up to the root node.' },
        { text: '3', why: 'That counts the nodes 8, 3 and 6 instead of the links between them.' },
        { text: '4', why: '4 is the value of a child of 6, not a count of links.' },
      ],
    },
    {
      id: 'tree-height-and-depth-quiz-single',
      type: 'choice',
      question: 'Counting links, as this course does, what is the tree height of a tree with exactly one node?',
      options: [
        { text: '0', correct: true, why: 'The root node is also a leaf node, and there are no links below it.' },
        { text: '1', why: 'That is the answer when counting nodes instead of links, as some books do.' },
        { text: '-1', why: '-1 is the height of the empty tree, which has no nodes at all.' },
        { text: '2', why: 'There is nothing below the single node, so no path can be 2 links long.' },
      ],
    },
    {
      id: 'tree-height-and-depth-quiz-depths',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function printDepths(node, depth) {
  if (node === null) {
    return
  }
  console.log(node.value + ': ' + depth)
  printDepths(node.left, depth + 1)
  printDepths(node.right, depth + 1)
}

const root = {
  value: 5,
  left: null,
  right: { value: 9, left: { value: 7, left: null, right: null }, right: null },
}
printDepths(root, 0)
`,
      },
      answer: ['5: 0', '9: 1', '7: 2'],
      why: 'The depth starts at 0 at the root node and each call passes 1 more to its children. The empty left place of 5 prints nothing.',
    },
    {
      id: 'tree-height-and-depth-quiz-zero',
      type: 'bug',
      question: 'This should print 3, the tree height in links. Which line is wrong?',
      code: {
        javascript: `function height(node) {
  if (node === null) {
    return 0
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

const root = {
  value: 8,
  left: {
    value: 3,
    left: { value: 1, left: null, right: null },
    right: { value: 6, left: { value: 4, left: null, right: null }, right: null },
  },
  right: { value: 10, left: null, right: null },
}
console.log(height(root))
`,
      },
      line: 3,
      fixed: {
        javascript: `function height(node) {
  if (node === null) {
    return -1
  }
  return 1 + Math.max(height(node.left), height(node.right))
}

const root = {
  value: 8,
  left: {
    value: 3,
    left: { value: 1, left: null, right: null },
    right: { value: 6, left: { value: 4, left: null, right: null }, right: null },
  },
  right: { value: 10, left: null, right: null },
}
console.log(height(root))
`,
      },
      fixedPrints: ['3'],
      why: 'With 0 for an empty place, a leaf node gets height 1, so every height counts nodes and comes out 1 too big: it prints 4. Counting links, the empty place is -1.',
    },
    {
      id: 'tree-height-and-depth-quiz-max',
      type: 'blank',
      question: 'Fill in the gap so that the function gives the tree height. It should print 2.',
      code: {
        javascript: `function height(node) {
  if (node === null) {
    return -1
  }
  const left = height(node.left)
  const right = height(node.right)
  return 1 + ___
}

const root = {
  value: 8,
  left: { value: 3, left: null, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: null },
}
console.log(height(root))
`,
      },
      answers: ['Math.max(left, right)', 'Math.max(right, left)'],
      prints: ['2'],
      why: 'The height follows the longest way down, so a node is one link above its taller subtree. Math.min would follow the shorter side and give 1.',
    },
    {
      id: 'tree-height-and-depth-quiz-steps',
      type: 'order',
      question: 'Put the steps the height function takes for one node in order.',
      steps: [
        'If the node is an empty place, hand back -1.',
        'Find the height of its left subtree.',
        'Find the height of its right subtree.',
        'Take the larger of the two heights.',
        'Add 1, for the link down to that subtree, and hand it back.',
      ],
      why: 'The empty place is checked first. A node cannot know its own height until both subtrees have answered, then it adds one link to the taller.',
    },
  ],

  takeaways: [
    'Node depth counts the links from the root node down to a node: the root node is 0.',
    'The tree height counts the links on the longest path from the root node to a leaf node: one node is 0, the empty tree -1.',
    'Some books count nodes instead of links, which adds 1 to every answer; check which a question means.',
    'Height is 1 + the taller subtree, worked out from the bottom; depth is passed down from the top.',
    'A tree of n nodes is between about log₂ n and n − 1 tall, and jobs that walk one path down cost as much as its height.',
  ],

  related: [
    { lesson: 'tree-traversals-depth-first', why: 'Depth is passed down in pre-order; height is built up in post-order.' },
    { lesson: 'tree-traversal-level-order', why: 'Counting levels with a queue, another way to find the height.' },
    { lesson: 'binary-trees', why: 'Perfect binary trees, the shortest shape for their number of nodes.' },
    { module: 'binary-search-trees', why: 'Trees where a search walks one path down, so its cost is the height.' },
  ],
}
