// Lesson 4 of "Trees and binary trees". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'tree-traversal-level-order',
  module: 'trees',
  title: 'Level-order traversal: one level at a time',
  summary:
    'A level-order traversal visits a tree one level at a time, from the root node down, by keeping a queue of nodes waiting their turn: each node taken from the front puts its children at the back.',

  terms: [
    {
      term: 'level-order traversal',
      meaning: 'Visiting the nodes of a tree one level at a time: the root node, then every node one link below it from left to right, then every node two links below, and so on.',
    },
  ],

  intro: [
    'The traversals of the last lesson go deep first: they finish a whole branch before they look at the next. Sometimes you want the opposite: the nodes nearest the root node first, a whole level at a time, the way you read the drawing of a tree, row by row.',
    'This lesson shows how to do that. Recursion cannot do it on its own, because recursion always goes deep. The tool that can is one you already know: a queue.',
  ],

  why: [
    'Many questions about a tree are about levels. Print the tree row by row. Find the widest level. Find the leaf node nearest the top. List everyone in a company by how many managers are above them.',
    'Going deep first answers these badly. It might walk all the way down the left side, through hundreds of nodes, before it ever looks at the right child of the root node. Visiting level by level reaches every node one link down before any node two links down, so the nearest nodes always come first.',
  ],

  analogy: [
    'A photographer is taking a picture of Rosa’s family, one generation to each row: Rosa at the back, her children Ben and Cara in the middle, the grandchildren Dev, Eli and Finn at the front. To call everyone up in the right order, she keeps a line of people waiting, and she starts it with Rosa.',
    'Each time the person at the front of the line steps up to their place, their children join the end of the line. Rosa steps up, so Ben and Cara join. Ben steps up, and Dev and Eli join behind Cara. Cara steps up, and Finn joins behind Eli.',
    'Because everyone joins at the end, a whole generation of the family is called before anyone from the next. Nobody had to work out which generation they belong to.',
  ],

  beginner: [
    'A **level-order traversal** visits a tree one level at a time: the root node, then every node one link below it from left to right, then every node two links below, and so on. On the example tree it gives 8, 3, 10, 1, 6, 14, the same order as the list that describes the tree, without the nulls.',
    'Keep a queue of nodes waiting their turn. Put the root node in. Then, as long as the queue is not empty, take the node at the front, visit it, and put its left child and then its right child at the back. The queue is an array with a front position, as in the queues lesson, so taking from the front moves nothing.',
    {
      type: 'code',
      code: {
        javascript: `const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}

const queue = [root]
let front = 0
const order = []
while (front < queue.length) {
  const node = queue[front]
  front++
  order.push(node.value)
  if (node.left !== null) {
    queue.push(node.left)
  }
  if (node.right !== null) {
    queue.push(node.right)
  }
}
console.log(order.join(' '))
`,
      },
      caption: 'Prints 8 3 10 1 6 14.',
    },
    'Here is the queue after each visit. Watch the children of one level line up behind the rest of that level.',
    {
      type: 'table',
      caption: 'The queue during a level-order traversal of the example',
      head: ['Visit', 'Joins the back', 'Waiting afterwards'],
      rows: [
        ['8', '3, then 10', '3 10'],
        ['3', '1, then 6', '10 1 6'],
        ['10', '14', '1 6 14'],
        ['1', 'nothing', '6 14'],
        ['6', 'nothing', '14'],
        ['14', 'nothing', 'nobody: the traversal ends'],
      ],
    },
    'Why a queue and not a stack? A queue gives back the node that has waited longest. Every node of one level joined before any of their children, so the whole level is visited first. A stack gives back the newest node instead, so it would dive straight down: after 8 it would take 10, then 14, and only then come back for 3. That is a depth-first order again.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the family photo',
      text: 'The line of people is the queue. Stepping up is a visit, and children join at the end of the line. If the photographer called the newest arrival first instead, Finn would be called before Ben, and the rows would be mixed up.',
    },
  ],

  technical: [
    'Each node joins the queue once and leaves it once, so a tree of n nodes costs n visits, and the empty places are never put in the queue at all. With a front position each visit is one step; `queue.shift()` would also work, but it moves every waiting node along each time, which adds up on a big tree.',
    'To print the tree level by level, notice that when one level starts, the queue holds exactly that level’s nodes and nothing else. So count them first, `queue.length - front`, and visit exactly that many before ending the line. Their children join behind them and wait for the next round. The walkthrough does this.',
    'The memory is the queue: the nodes waiting at once. At most that is about one whole level, plus the children of that level already added. So the widest level decides the memory. In a perfect binary tree the bottom level holds just over half of the nodes, so about n / 2 nodes wait together. In a long thin tree only one ever waits.',
    {
      type: 'table',
      caption: 'The most memory each traversal needs, for two shapes of 15 nodes',
      head: ['Shape', 'Depth-first: a path down', 'Level order: nodes waiting'],
      rows: [
        ['Perfect, 4 levels', '4 nodes', '8 nodes'],
        ['Long thin, 15 levels', '15 nodes', '1 node'],
      ],
    },
    'So the two kinds of traversal are opposites. A depth-first traversal holds one path, which is short in a bushy tree and long in a thin one. A level-order traversal holds one level, which is wide in a bushy tree and narrow in a thin one.',
    'Because the nodes come nearest first, a level-order traversal can stop early. Looking for the leaf node nearest the root node, the first leaf node it visits is the answer, however deep the rest of the tree goes.',
  ],

  figures: [
    {
      figure: 'level-queue',
      caption:
        'A level-order traversal of the example, part way through: 8 and 3 have been visited, and 10, 1 and 6 wait in the queue. The children of 3 joined behind 10, so the whole of level 1 comes before level 2.',
    },
  ],

  walkthrough: {
    intro: 'A level-order traversal that prints one line for each level, by counting how many nodes the queue holds when each level starts.',
    code: {
      javascript: `function make(value, left, right) {
  return { value: value, left: left, right: right }
}

const root = make(8, make(3, make(1, null, null), make(6, null, null)), make(10, null, make(14, null, null)))

const queue = [root]
let front = 0
while (front < queue.length) {
  const size = queue.length - front
  const values = []
  for (let i = 0; i < size; i++) {
    const node = queue[front]
    front++
    values.push(node.value)
    if (node.left !== null) {
      queue.push(node.left)
    }
    if (node.right !== null) {
      queue.push(node.right)
    }
  }
  console.log(values.join(' '))
}
`,
    },
    steps: [
      { lines: [1, 2], text: 'A helper that makes one node from a value and two subtrees.' },
      { lines: [5], text: 'Build the example tree.' },
      { lines: [7, 8], text: 'The queue starts with the root node, and front is the position of the node at its front.' },
      { lines: [9], text: 'While any node is waiting, there is another level to visit.' },
      { lines: [10, 11], text: 'Count the nodes waiting now: they are exactly this level. For the first level, size is 1. values will collect this level’s values.' },
      { lines: [12, 15], text: 'Take that many nodes from the front, one at a time, and keep each value.' },
      { lines: [16, 21], text: 'Each node puts its children at the back of the queue. 8 puts 3 and 10 there.' },
      { lines: [23], text: 'The level is done: print “8”. 3 and 10 are waiting.' },
      { lines: [9, 23], text: 'Next round, size is 2: visit 3 and 10, which add 1, 6 and 14, and print “3 10”.' },
      { lines: [9, 23], text: 'Then size is 3: visit 1, 6 and 14, which add nothing, and print “1 6 14”. The queue is empty, so the loop stops.' },
    ],
    output: ['8', '3 10', '1 6 14'],
  },

  complexity: {
    time: {
      summary: 'Each node joins the queue once and leaves it once.',
      best: 'There is no lucky tree: every node is visited, so n nodes always take n visits.',
      average: 'n visits, each looking at two child places.',
      worst: 'The same n visits: the work grows in step with n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'A node joins the queue only when its parent node is visited, and each node has one parent node, so it joins once.',
        'Each visit does a fixed amount of work: take one node, keep its value, look at two places.',
      ],
    },
    space: {
      summary: 'The nodes waiting in the queue, at most about one level and a bit.',
      growth: 'linear',
      why: [
        'The queue holds one level plus the children of it added so far, so the widest level decides the memory.',
        'A perfect tree’s bottom level holds about n / 2 nodes, so the memory grows in step with n. A long thin tree needs only one place.',
      ],
    },
  },

  prosCons: {
    pros: [
      'It visits the nodes nearest the root node first, so it can stop at the nearest answer.',
      'It gives each level as a group, ready to print row by row or to count.',
      'It uses a loop, not recursion, so a long thin tree cannot overflow the call stack.',
    ],
    cons: [
      'A wide tree needs a lot of memory: about half of a perfect tree waits in the queue at once.',
      'It cannot give pre-order, in-order or post-order, which many jobs need.',
      'It needs a queue of its own, where a depth-first traversal can lean on the call stack.',
    ],
  },

  mistakes: [
    {
      title: 'Taking the newest node instead of the oldest',
      text: 'Using `pop` takes the node that joined last, which turns the queue into a stack, and the traversal goes deep first: 8 10 14 3 6 1 on the example. Take from the front.',
      wrong: {
        javascript: `const root = { value: 8, left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } }, right: { value: 10, left: null, right: { value: 14, left: null, right: null } } }
const queue = [root]
const order = []
while (queue.length > 0) {
  const node = queue.pop()
  order.push(node.value)
  if (node.left !== null) {
    queue.push(node.left)
  }
  if (node.right !== null) {
    queue.push(node.right)
  }
}
console.log(order.join(' '))
`,
      },
      right: {
        javascript: `const root = { value: 8, left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } }, right: { value: 10, left: null, right: { value: 14, left: null, right: null } } }
const queue = [root]
const order = []
while (queue.length > 0) {
  const node = queue.shift()
  order.push(node.value)
  if (node.left !== null) {
    queue.push(node.left)
  }
  if (node.right !== null) {
    queue.push(node.right)
  }
}
console.log(order.join(' '))
`,
      },
    },
    {
      title: 'Counting the level while it grows',
      text: 'Writing `i < queue.length - front` as the condition of the inner loop reads the count again after each child joins, so the loop runs on into the next level and the lines are wrong. Count the level once, into `size`, before the loop starts.',
    },
    {
      title: 'Putting empty places in the queue',
      text: 'Pushing `node.left` without checking it puts null in the queue, and the next visit reads `null.value`, which stops the program with a TypeError. Only real nodes join the queue.',
    },
  ],

  applications: [
    {
      title: 'The nearest answer first',
      text: 'A program solving a puzzle can treat the positions it can reach as a tree of moves. Looking at every position one move away before any position two moves away means that the first solution it finds uses the fewest moves.',
    },
    {
      title: 'Writing a tree as a list',
      text: 'Many coding practice websites write a binary tree as its values level by level, with null for empty places, much as the visualizers in this course do. Reading or writing that list is a level-order traversal.',
    },
  ],

  interview: [
    {
      id: 'tree-traversal-level-order-queue',
      level: 'beginner',
      type: 'concept',
      question: 'Why does a level-order traversal use a queue and not a stack?',
      expects:
        'A queue gives back the node that has waited longest. All the nodes of one level join before any of their children, so the level is finished first. A stack gives back the newest node, so the traversal dives down one branch: a depth-first order.',
      approach: 'Follow both on a small tree of three levels and compare which node is taken second.',
      steps: [
        'The root node goes in first; when it is visited its two children join.',
        'With a queue, its left child leaves next, and its children join behind the right child.',
        'So both children of the root node are visited before any grandchild: level by level.',
        'With a stack, the right child leaves next and its children go on top, so the walk goes down before it goes across.',
      ],
      why: 'First in, first out keeps the nodes in the order they were found, and nodes are found level by level.',
      alternatives: ['Keep one array for the current level and build the next level’s array from its children, which needs no front position at all.'],
      hints: ['Which node does each one give back: the oldest or the newest?', 'Which nodes join before the grandchildren?'],
      followUps: ['How much memory does the queue need for a perfect tree?', 'How would you print each level on its own line?'],
    },
    {
      id: 'tree-traversal-level-order-right-side',
      level: 'intermediate',
      type: 'coding',
      question:
        'Return the value of the last node on each level, from the top down: what you would see looking at the tree from its right side. Write it as `rightSide(root)`; the tests give the tree as its values in level order, with `null` for an empty place.',
      expects: 'A level-by-level traversal that keeps the value of the last node of each level. O(n) time, and memory for the widest level.',
      approach: 'Count each level as it starts, and remember the value of the node visited last in it.',
      steps: [
        'Start a queue with the root node, unless the tree is empty.',
        'For each level, count the nodes waiting and visit exactly that many.',
        'When the count reaches the last of them, keep its value.',
        'Return the kept values.',
      ],
      code: {
        javascript: `function rightSide(root) {
  const seen = []
  if (root === null) {
    return seen
  }
  const queue = [root]
  let front = 0
  while (front < queue.length) {
    const size = queue.length - front
    for (let i = 0; i < size; i++) {
      const node = queue[front]
      front++
      if (i === size - 1) {
        seen.push(node.value)
      }
      if (node.left !== null) {
        queue.push(node.left)
      }
      if (node.right !== null) {
        queue.push(node.right)
      }
    }
  }
  return seen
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

function rightSideOf(values) {
  return rightSide(makeTree(values))
}

console.log(rightSideOf([8, 3, 10, 1, 6]).join(' '))
`,
      },
      why: 'The nodes of a level leave the queue from left to right, so the last one of each level is the one furthest right, even when it is in the left subtree of the root node, like 6 here.',
      complexity: { time: 'O(n): every node joins and leaves the queue once.', space: 'O(n) in the worst case, for the widest level.' },
      alternatives: ['A pre-order walk that visits the right child first and records the first value it meets at each new level.'],
      hints: ['How do you know where one level ends?', 'Is the last node of a level always a right child?'],
      run: {
        kind: 'function',
        functionName: 'rightSideOf',
        starter: {
          javascript: `function rightSide(root) {
  const seen = []
  // Return the value of the last node on each level, from the top down.
  return seen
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

function rightSideOf(values) {
  return rightSide(makeTree(values))
}
`,
        },
        tests: [
          { args: [[8, 3, 10, 1, 6]], returns: [8, 10, 6] },
          { args: [[]], returns: [] },
          { args: [[7]], returns: [7] },
          { args: [[1, 2, null, 4]], returns: [1, 2, 4] },
          { args: [[1, 2, 3, null, 5, null, 4]], returns: [1, 3, 4] },
          { args: [[1, 2, 3, 4]], returns: [1, 3, 4] },
        ],
      },
      followUps: ['How would you see the tree from the left side?', 'How would you give the largest value on each level?'],
    },
    {
      id: 'tree-traversal-level-order-nearest',
      level: 'intermediate',
      type: 'scenario',
      question: 'Describe how to find how many links separate the root node from its nearest leaf node.',
      expects: 'A level-order traversal that counts levels and stops at the first leaf node it meets. It never needs to look below that level.',
      approach: 'Nodes come out of a queue nearest first, so the first leaf node out is a nearest one.',
      steps: [
        'If the tree is empty there is no leaf node; say so.',
        'Go level by level with a queue, counting the levels from 0 at the root node.',
        'For each node visited, check whether both of its places are empty.',
        'The first such node is a nearest leaf node: return the number of the level it is on.',
      ],
      why: 'Every node of a level is visited before any node of the next level, so no leaf node nearer the top can be visited later.',
      complexity: {
        time: 'O(n) in the worst case, when every leaf node is on the bottom level. It often stops much sooner, at the first level that holds a leaf node.',
        space: 'O(n) in the worst case: the queue holds up to one whole level.',
      },
      alternatives: ['A recursive function that takes the smaller answer of the two subtrees, taking care with a node that has only one child, which is not a leaf node.'],
      hints: ['Which traversal reaches the nodes nearest the root node first?', 'When can you stop?'],
      followUps: ['Why can a depth-first traversal not stop at its first leaf node?', 'What does a node with one child mean for the answer?'],
    },
  ],

  exercises: [
    {
      id: 'tree-traversal-level-order-levels',
      title: 'The values, level by level',
      level: 'beginner',
      kind: 'function',
      functionName: 'levelsOf',
      prompt: [
        'Write `levels(root)`, which returns an array with one array for each level of the binary tree, from the top: each holding the values of that level from left to right. An empty tree gives an empty array.',
        'The tests call `levelsOf`, a helper that builds the tree from its values in level order, with null for an empty place. Only `levels` needs writing.',
      ],
      examples: [
        { input: 'levelsOf([8, 3, 10, 1, 6, null, 14])', output: '[[8], [3, 10], [1, 6, 14]]' },
        { input: 'levelsOf([])', output: '[]' },
      ],
      constraints: ['The tree has 0 to 15 places.', 'Values are whole numbers from 0 to 99, and may repeat.'],
      starter: {
        javascript: `function levels(root) {
  const result = []
  // Your code here
  return result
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

function levelsOf(values) {
  return levels(makeTree(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14]], returns: [[8], [3, 10], [1, 6, 14]] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [[5]] },
        { args: [[1, 2, null, 3]], returns: [[1], [2], [3]] },
        { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]], returns: [[8], [4, 12], [2, 6, 10, 14], [1, 3, 5, 7, 9, 11, 13, 15]] },
        { args: [[7, 7, 7]], returns: [[7], [7, 7]] },
      ],
      hints: [
        'Use a queue that starts with the root node, unless the tree is empty.',
        'At the start of each level, the number of nodes waiting is the size of that level.',
        'For each level: size = queue.length - front, then take size nodes, putting their values in a new array and their children at the back. Push the array into result.',
      ],
      solutions: [
        {
          title: 'A queue, one level per round',
          code: {
            javascript: `function levels(root) {
  const result = []
  if (root === null) {
    return result
  }
  const queue = [root]
  let front = 0
  while (front < queue.length) {
    const size = queue.length - front
    const level = []
    for (let i = 0; i < size; i++) {
      const node = queue[front]
      front++
      level.push(node.value)
      if (node.left !== null) {
        queue.push(node.left)
      }
      if (node.right !== null) {
        queue.push(node.right)
      }
    }
    result.push(level)
  }
  return result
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

function levelsOf(values) {
  return levels(makeTree(values))
}
`,
          },
          explanation:
            'When a round starts, the queue holds exactly one level. Taking that many nodes visits the level from left to right, and their children wait behind for the next round.',
          complexity: { time: 'O(n).', space: 'O(n): the queue holds up to one level, and the answer holds every value.' },
        },
        {
          title: 'Recursion that knows its level',
          code: {
            javascript: `function levels(root) {
  const result = []
  collect(root, 0, result)
  return result
}

function collect(node, level, result) {
  if (node === null) {
    return
  }
  if (result.length === level) {
    result.push([])
  }
  result[level].push(node.value)
  collect(node.left, level + 1, result)
  collect(node.right, level + 1, result)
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

function levelsOf(values) {
  return levels(makeTree(values))
}
`,
          },
          explanation:
            'A pre-order walk that passes down the number of the level, starting at 0. Each value goes into the array for its level. The left subtree is always walked before the right, so within each level the values still come left to right.',
          complexity: { time: 'O(n).', space: 'O(n): the call stack and the answer.' },
        },
      ],
    },
    {
      id: 'tree-traversal-level-order-widest',
      title: 'The widest level',
      level: 'intermediate',
      kind: 'function',
      functionName: 'widestOf',
      prompt: [
        'Write `widest(root)`, which returns the largest number of nodes on any one level of the binary tree. An empty tree gives 0.',
        'The tests call `widestOf`, which builds the tree first. Only `widest` needs writing.',
      ],
      examples: [
        { input: 'widestOf([8, 3, 10, 1, 6, null, 14])', output: '3' },
        { input: 'widestOf([1, 2, 3, null, 4, 5, 6, null, null, 7])', output: '3', note: 'The widest level is not the bottom one.' },
      ],
      constraints: ['The tree has 0 to 15 places.', 'Values are whole numbers from 0 to 99.'],
      starter: {
        javascript: `function widest(root) {
  if (root === null) {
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

function widestOf(values) {
  return widest(makeTree(values))
}
`,
      },
      tests: [
        { args: [[8, 3, 10, 1, 6, null, 14]], returns: 3 },
        { args: [[]], returns: 0 },
        { args: [[5]], returns: 1 },
        { args: [[1, 2, null, 3]], returns: 1 },
        { args: [[8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]], returns: 8 },
        { args: [[1, 2, 3, null, 4, 5, 6, null, null, 7]], returns: 3 },
      ],
      hints: [
        'Go level by level with a queue, as in the walkthrough.',
        'At the start of each level, queue.length - front is how many nodes it has.',
        'Keep the largest of those counts with Math.max, and return it at the end.',
      ],
      solutions: [
        {
          title: 'Count each level with a queue',
          code: {
            javascript: `function widest(root) {
  if (root === null) {
    return 0
  }
  let best = 0
  const queue = [root]
  let front = 0
  while (front < queue.length) {
    const size = queue.length - front
    best = Math.max(best, size)
    for (let i = 0; i < size; i++) {
      const node = queue[front]
      front++
      if (node.left !== null) {
        queue.push(node.left)
      }
      if (node.right !== null) {
        queue.push(node.right)
      }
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

function widestOf(values) {
  return widest(makeTree(values))
}
`,
          },
          explanation:
            'When each level starts, the number of nodes waiting is its size. Keep the largest. That number is also the most memory the queue needed at the start of a level.',
          complexity: { time: 'O(n).', space: 'O(n) in the worst case, for the widest level.' },
        },
        {
          title: 'Recursion with a count for each level',
          code: {
            javascript: `function widest(root) {
  const counts = []
  count(root, 0, counts)
  let best = 0
  for (const size of counts) {
    best = Math.max(best, size)
  }
  return best
}

function count(node, level, counts) {
  if (node === null) {
    return
  }
  if (counts.length === level) {
    counts.push(0)
  }
  counts[level] = counts[level] + 1
  count(node.left, level + 1, counts)
  count(node.right, level + 1, counts)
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

function widestOf(values) {
  return widest(makeTree(values))
}
`,
          },
          explanation:
            'Any traversal works if each node knows its level: add 1 to the count for that level, then find the largest count. The order of the visits does not matter for counting.',
          complexity: { time: 'O(n).', space: 'O(n) in the worst case, for the call stack and the counts.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'level-order',
    input: { tree: [8, 3, 10, 1, 6, null, 14] },
    intro: 'A level-order traversal of the example tree. Watch each visited node put its children at the back of the queue, behind the rest of its level.',
  },

  experiment: {
    visualizer: 'level-order',
    intro: 'Type your own tree in level order, with - for an empty place, and visit it level by level. Keep an eye on the queue.',
    tasks: [
      'On the example, predict the order in which the six nodes join the queue. Is it the same as the order in which they leave? Check.',
      'Choose the preset with 15 nodes. Predict the most nodes waiting in the queue at once, then watch the queue.',
      'Choose the long thin tree. Predict how many nodes ever wait in the queue together, then check.',
      'Empty the tree. Predict what the traversal does, and how many nodes it visits, then run it.',
    ],
  },

  quiz: [
    {
      id: 'tree-traversal-level-order-quiz-next',
      type: 'choice',
      question: 'In a level-order traversal of the example tree, [8, 3, 10, 1, 6, null, 14], which node is visited straight after 10?',
      options: [
        { text: '1', correct: true, why: '10 is the last node of its level, so the next level starts, from the left: 1.' },
        { text: '14', why: '14 is 10’s child, but it joined the queue behind 1 and 6, which were added when 3 was visited.' },
        { text: '3', why: '3 was visited before 10: they are on the same level, and 3 is on the left.' },
        { text: '6', why: '6 is on the next level, but 1 is to its left and joined the queue first.' },
      ],
    },
    {
      id: 'tree-traversal-level-order-quiz-print',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const root = {
  value: 5,
  left: { value: 2, left: { value: 1, left: null, right: null }, right: { value: 4, left: null, right: null } },
  right: { value: 9, left: null, right: { value: 7, left: null, right: null } },
}

const queue = [root]
let front = 0
const order = []
while (front < queue.length) {
  const node = queue[front]
  front++
  order.push(node.value)
  if (node.left !== null) {
    queue.push(node.left)
  }
  if (node.right !== null) {
    queue.push(node.right)
  }
}
console.log(order.join(' '))
`,
      },
      answer: ['5 2 9 1 4 7'],
      why: 'The root node first, then its level: 2 and 9. Then the next level, left to right: 1 and 4 from 2, then 7 from 9.',
    },
    {
      id: 'tree-traversal-level-order-quiz-stack',
      type: 'choice',
      question: 'The traversal of the example is changed to take the newest node each time, as a stack does, still adding the left child and then the right. What order does it visit?',
      options: [
        { text: '8 10 14 3 6 1', correct: true, why: 'After 8, the newest node is 10, the right child. 10 adds 14, which is newest next. Only then does 3 come back, and its newest child is 6.' },
        { text: '8 3 10 1 6 14', why: 'That is the level order a queue gives. A stack takes the newest node, not the oldest.' },
        { text: '8 3 1 6 10 14', why: 'That is pre-order, which a stack gives when the right child is added first. Here the left is added first, so the right comes off first.' },
        { text: '14 6 1 10 3 8', why: 'The root node is still the first node taken; a stack does not turn the whole order round.' },
      ],
    },
    {
      id: 'tree-traversal-level-order-quiz-pop',
      type: 'bug',
      question: 'This should print the level order, 8 3 10 1 6 14. Which line is wrong?',
      code: {
        javascript: `const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
const queue = [root]
const order = []
while (queue.length > 0) {
  const node = queue.pop()
  order.push(node.value)
  if (node.left !== null) {
    queue.push(node.left)
  }
  if (node.right !== null) {
    queue.push(node.right)
  }
}
console.log(order.join(' '))
`,
      },
      line: 9,
      fixed: {
        javascript: `const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
const queue = [root]
const order = []
while (queue.length > 0) {
  const node = queue.shift()
  order.push(node.value)
  if (node.left !== null) {
    queue.push(node.left)
  }
  if (node.right !== null) {
    queue.push(node.right)
  }
}
console.log(order.join(' '))
`,
      },
      fixedPrints: ['8 3 10 1 6 14'],
      why: '`pop` takes the node added last, so the array works as a stack and the walk dives down the right side: 8 10 14 3 6 1. `shift` takes the oldest node, from the front.',
    },
    {
      id: 'tree-traversal-level-order-quiz-size',
      type: 'blank',
      question: 'Fill in the gap so that each level is printed on its own line: 8, then 3 10, then 1 6 14.',
      code: {
        javascript: `const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
const queue = [root]
let front = 0
while (front < queue.length) {
  const size = ___
  const values = []
  for (let i = 0; i < size; i++) {
    const node = queue[front]
    front++
    values.push(node.value)
    if (node.left !== null) {
      queue.push(node.left)
    }
    if (node.right !== null) {
      queue.push(node.right)
    }
  }
  console.log(values.join(' '))
}
`,
      },
      answers: ['queue.length - front', 'queue.length-front'],
      prints: ['8', '3 10', '1 6 14'],
      why: 'When a level starts, the nodes waiting are exactly that level: everything from front to the end of the array.',
    },
    {
      id: 'tree-traversal-level-order-quiz-steps',
      type: 'order',
      question: 'Put the steps of a level-order traversal in order.',
      steps: [
        'Put the root node in the queue.',
        'Take the node at the front of the queue.',
        'Visit that node.',
        'Put its left child and then its right child at the back of the queue, if they exist.',
        'Go back to taking the front node, until the queue is empty.',
      ],
      why: 'The queue starts with the root node. Each round takes the oldest node, visits it, and lines its children up behind everything already waiting.',
    },
  ],

  takeaways: [
    'A level-order traversal visits a tree one level at a time, each level from left to right.',
    'A queue does it: take the node at the front, visit it, and put its children at the back.',
    'A queue keeps nodes in the order they were found, which is level by level; a stack would go deep first.',
    'Counting the queue at the start of a level, queue.length - front, gives that level’s size, so levels can be printed one per line.',
    'Its memory is the widest level, about half the nodes of a perfect tree, and it can stop at the nearest answer.',
  ],

  related: [
    { lesson: 'queues', why: 'The queue, kept as an array and a front position.' },
    { lesson: 'tree-traversals-depth-first', why: 'The other way to visit a tree: deep first, with recursion or a stack.' },
    { lesson: 'tree-height-and-depth', why: 'How many levels a tree has, and how far down each node is.' },
    { lesson: 'binary-trees', why: 'The list in level order that describes a binary tree.' },
  ],
}
