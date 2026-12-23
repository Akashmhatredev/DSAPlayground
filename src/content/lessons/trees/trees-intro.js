// Lesson 1 of "Trees and binary trees". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'trees-intro',
  module: 'trees',
  title: 'Trees: one node at the top, branching down',
  summary:
    'A tree keeps information that branches: one root node at the top, every other node joined to exactly one parent node above it, and every node the top of a smaller tree of its own.',

  terms: [
    {
      term: 'root node',
      meaning: 'The one node at the very top of a tree. It is the only node with no parent node, and every walk down the tree starts there.',
    },
    {
      term: 'parent node',
      meaning: 'The node directly above another node, joined to it by a link. Every node except the root node has exactly one.',
    },
    {
      term: 'child node',
      meaning: 'A node directly below another node, joined to it by a link. A node can have any number of child nodes, or none.',
    },
    {
      term: 'leaf node',
      meaning: 'A node with no child nodes. The leaf nodes are where a tree stops branching.',
    },
    {
      term: 'subtree',
      meaning: 'A node together with everything below it: its children, their children, and so on. It is a tree in its own right, with that node as its root node.',
    },
  ],

  intro: [
    'You have met trees twice already. In the recursion lessons, a tree was a drawing of every call a function makes, each call joined to the call that made it. In the linked list lessons, a node was an object holding a value and a pointer to the next node. This topic puts the two together: a tree built from nodes, where one node can point to several nodes below it instead of just one.',
    'This lesson names the parts of a tree, shows how to build one in JavaScript, and counts its nodes with a function that calls itself. Almost every tree method in the lessons that follow has the same shape as that count.',
  ],

  why: [
    'A list puts things in a line: first, second, third. A lot of information is not a line. A folder holds files and other folders, which hold more files and folders. A company has a boss, the managers who report to the boss, and the people who report to each manager. A web page has sections inside sections inside the page.',
    'Squeezing that kind of information into a list loses the most important fact about it: what is inside what, or who is under whom. A tree keeps that fact. And because every part of a tree is itself a smaller tree, a short recursive function can visit, count or search the whole thing, however many branches it has.',
  ],

  analogy: [
    'Think of a family tree that starts from one grandmother, Rosa. Her name is at the top of the page. Under her, joined to her by lines, are her two children, Ben and Cara. Under Ben are his children, Dev and Eli, and under Cara is her son, Finn. Dev, Eli and Finn have no children yet, so nothing hangs below them.',
    'Everyone on the page except Rosa has exactly one line going up, to their mother or father. Rosa has none: she is where this family tree starts. Some people have lines going down to several children, and some have none at all.',
    'Now cover up everything except Ben and the people below him. What is left is still a family tree, just a smaller one, starting from Ben. The same is true for every person on the page. A family tree is one person with smaller family trees hanging below them.',
  ],

  beginner: [
    'A tree in programming is drawn the same way as the family tree: upside down compared with a tree in a garden. It starts at the top and branches downwards. Each item in it is a node, and the line between two nodes is a link.',
    'The node at the very top is the **root node**. It is the only node with nothing above it, like Rosa. Every tree that has any nodes at all has exactly one root node.',
    'When a link joins two nodes, the upper one is the **parent node** and the lower one is a **child node**. Ben is Rosa’s child and Dev’s parent: one node can be both. Every node except the root node has exactly one parent node. A node can have any number of child nodes, or none.',
    'A node with no children is a **leaf node**. Dev, Eli and Finn are leaf nodes. The leaf nodes are where the tree stops branching.',
    'Pick any node and take it together with everything below it: its children, their children, and so on down to the leaf nodes. That is a **subtree**, and the node you picked is its root node. Ben, Dev and Eli form the subtree under Ben. A leaf node on its own is a subtree too, with just one node in it.',
    'Here is the same shape of tree with numbers instead of names. Each node is an object with a `value` and an array called `children`, which holds its child nodes. A leaf node has an empty array.',
    {
      type: 'code',
      code: {
        javascript: `const tree = {
  value: 8,
  children: [
    { value: 3, children: [{ value: 1, children: [] }, { value: 6, children: [] }] },
    { value: 10, children: [{ value: 14, children: [] }] },
  ],
}

function countNodes(node) {
  let total = 1
  for (const child of node.children) {
    total = total + countNodes(child)
  }
  return total
}

console.log(countNodes(tree))
`,
      },
      caption: 'Prints 6.',
    },
    'To count the nodes, a node does not need to see the whole tree. It counts itself, 1, then asks each child, “how many nodes are in your subtree?”, and adds up the answers. Each child does the same with its own children. A leaf node has no children to ask, so its loop runs zero times and it answers 1. That is the base case, and no `if` is needed for it.',
    {
      type: 'list',
      ordered: true,
      items: [
        '8 counts itself, 1, and asks its first child, 3.',
        '3 counts itself and asks 1, then 6. Both are leaf nodes and answer 1, so 3 answers 3.',
        '8 now has 1 + 3 = 4. It asks 10, which counts itself and asks 14. 14 answers 1, so 10 answers 2.',
        '8 adds that too: 4 + 2 = 6.',
      ],
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the family tree',
      text: 'To count Rosa’s family, Rosa does not need to know everyone. She asks Ben how many people are in his part of the family, asks Cara the same, and adds 1 for herself. Ben asks Dev and Eli, who each answer 1, because nobody is below them.',
    },
  ],

  technical: [
    'Exactly, a tree is a set of nodes joined by links, where one node, the root node, has no parent node; every other node has exactly one parent node; and following parent nodes upwards from any node always ends at the root node. So there is exactly one way down from the root node to each node, and no link ever leads back to a node already passed. A tree with n nodes has exactly n − 1 links: one going up from every node except the root node.',
    'The same rules can be said with recursion: a tree is either empty, or a root node whose children are the root nodes of smaller trees. That is why recursion fits trees so well. The subtrees of a node never share a node, so a function that deals with a node and then calls itself on each child reaches every node exactly once.',
    'In JavaScript a node is an object, and its children are pointers to other objects, just as `next` was in a linked list. A linked list is in fact a tree in which every node has at most one child. When a node can have at most two children, it is common to name the two places `left` and `right`, with null for an empty place. The demonstration uses that shape, and the next lesson is about it. Counting works the same way, but the base case becomes the empty place, which counts 0.',
    {
      type: 'code',
      code: {
        javascript: `function countNodes(node) {
  if (node === null) {
    return 0
  }
  return 1 + countNodes(node.left) + countNodes(node.right)
}

const root = {
  value: 8,
  left: { value: 3, left: { value: 1, left: null, right: null }, right: { value: 6, left: null, right: null } },
  right: { value: 10, left: null, right: { value: 14, left: null, right: null } },
}
console.log(countNodes(root))
console.log(countNodes(null))
`,
      },
      caption: 'Prints 6, then 0.',
    },
    'Here a leaf node is a node whose `left` and `right` both hold null. The empty tree, with no nodes at all, is written as null, like an empty linked list, and it has 0 nodes.',
    'A structure only counts as a tree if the rules hold. If a node could be reached from two parent nodes, or a link led back up to a node above, a count like this one would count some nodes twice, or never stop. A family tree showing both parents of everyone would break the rule, which is why the picture follows only the family below Rosa.',
  ],

  figures: [
    {
      figure: 'tree-parts',
      caption:
        'The example tree. 8 is the root node. 10 is the parent node of 14, and 14 is a child node of 10. The shaded nodes, 1, 6 and 14, are leaf nodes. The dashed box is the subtree under 3.',
    },
  ],

  walkthrough: {
    intro: 'Rosa’s family tree built from objects, then counted by a function that prints each person’s count as their call finishes. Watch who prints first.',
    code: {
      javascript: `function person(name, children) {
  return { name: name, children: children }
}

const family = person('Rosa', [
  person('Ben', [person('Dev', []), person('Eli', [])]),
  person('Cara', [person('Finn', [])]),
])

function countPeople(node) {
  let total = 1
  for (const child of node.children) {
    total = total + countPeople(child)
  }
  console.log(node.name + ': ' + total)
  return total
}

console.log('In all: ' + countPeople(family))
`,
    },
    steps: [
      { lines: [1, 2], text: 'A helper that makes one node: a name and an array of child nodes.' },
      { lines: [5, 7], text: 'Build the family tree. The inner calls run first, so the children are made before their parents. family points at the root node, Rosa.' },
      { lines: [19], text: 'Call countPeople on the root node.' },
      { lines: [10, 11], text: 'The call for Rosa starts its total at 1, for Rosa herself.' },
      { lines: [12, 13], text: 'Her first child is Ben, so she calls countPeople on Ben and waits. Ben starts at 1 and calls it on Dev.' },
      { lines: [11, 16], text: 'Dev is a leaf node: his array is empty, so the loop does not run. He prints “Dev: 1” and returns 1. Eli does the same.' },
      { lines: [15, 16], text: 'Ben has 1 + 1 + 1 = 3. He prints “Ben: 3” and returns 3 to Rosa.' },
      { lines: [12, 16], text: 'Rosa asks Cara, who asks Finn. Finn prints “Finn: 1”, then Cara prints “Cara: 2”.' },
      { lines: [15, 16], text: 'Rosa has 1 + 3 + 2 = 6. She prints “Rosa: 6” and returns 6.' },
      { lines: [19], text: 'The program prints the 6 it got back.' },
    ],
    output: ['Dev: 1', 'Eli: 1', 'Ben: 3', 'Finn: 1', 'Cara: 2', 'Rosa: 6', 'In all: 6'],
  },

  complexity: {
    time: {
      summary: 'One call for each node, and the loops follow each link once.',
      best: 'There is no lucky tree: every node must be counted, so n nodes always take n calls.',
      average: 'n calls, and the loops follow the n − 1 links between them.',
      worst: 'The same n calls, whatever shape the tree has.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each node is reached through the one link from its parent node, so there is exactly one call for each node.',
        'The loops run once for each child, which over all the calls is once for each link: n − 1 times.',
      ],
    },
    space: {
      summary: 'The waiting calls on the call stack: one for each node on the longest way down.',
      growth: 'linear',
      why: [
        'A call waits on the call stack until all its children have answered, so the call stack holds one path down from the root node.',
        'In a bushy tree that path is short: about log₂ n nodes when most nodes have two children. In a long thin tree it is all n nodes.',
      ],
    },
  },

  prosCons: {
    pros: [
      'A tree keeps the fact that a list loses: what is inside what.',
      'Every subtree is a tree, so one short recursive function handles a tree of any size and shape.',
      'A new child node is added by changing one pointer, with nothing shifted along.',
    ],
    cons: [
      'There is no index: to find a value you may have to look at every node.',
      'Every node holds pointers as well as its value, so a tree takes more memory than an array.',
      'Recursion on a long thin tree goes as deep as the tree has nodes, which can overflow the call stack.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting to count the node itself',
      text: 'Starting the total at 0 means no node ever counts itself. Leaf nodes answer 0, so every answer above them is 0 too.',
      wrong: {
        javascript: `function countNodes(node) {
  let total = 0
  for (const child of node.children) {
    total = total + countNodes(child)
  }
  return total
}

console.log(countNodes({ value: 1, children: [{ value: 2, children: [] }] }))
`,
      },
      right: {
        javascript: `function countNodes(node) {
  let total = 1
  for (const child of node.children) {
    total = total + countNodes(child)
  }
  return total
}

console.log(countNodes({ value: 1, children: [{ value: 2, children: [] }] }))
`,
      },
    },
    {
      title: 'Giving a leaf node null instead of an empty array',
      text: 'If a node with no children holds `children: null`, the loop `for (const child of node.children)` stops the program with a TypeError, because null cannot be looped over. Give every leaf node an empty array, so that the loop simply runs zero times.',
      wrong: {
        javascript: `const tree = { value: 1, children: [{ value: 2, children: null }] }
let total = 0
for (const child of tree.children[0].children) {
  total = total + 1
}
console.log(total)
`,
      },
      right: {
        javascript: `const tree = { value: 1, children: [{ value: 2, children: [] }] }
let total = 0
for (const child of tree.children[0].children) {
  total = total + 1
}
console.log(total)
`,
      },
    },
    {
      title: 'Linking a node to two parent nodes',
      text: 'If two nodes both list the same object as a child, the structure is no longer a tree, and a count reaches that node twice. If a link points back up, the calls go round until the call stack overflows. Every node must have exactly one parent node.',
    },
  ],

  applications: [
    {
      title: 'Folders and files',
      text: 'The files on a computer are kept in folders inside folders. The top folder is the root node, everything sits inside exactly one folder, and files are leaf nodes. Working out how much space a folder takes is this lesson’s count, adding sizes instead of 1.',
    },
    {
      title: 'Web pages',
      text: 'A browser reads a web page into a tree of its parts: the page holds a body, the body holds sections, and sections hold headings and paragraphs. Scripts change a page by finding nodes in that tree.',
    },
  ],

  interview: [
    {
      id: 'trees-intro-parts',
      level: 'beginner',
      type: 'concept',
      question: 'What is a tree, and what are its root node, its leaf nodes and its subtrees?',
      expects:
        'Nodes joined by links, with one root node that has no parent node and every other node having exactly one, so there are no loops. A leaf node has no child nodes. A subtree is a node with everything below it, a tree in its own right, which is why recursion fits.',
      approach: 'Start from one node and its children, then say what must be true of the links for the whole to be a tree.',
      steps: [
        'Each link goes from a parent node down to a child node.',
        'The root node is the one node with no parent node; every other node has exactly one.',
        'A leaf node has no child nodes.',
        'A subtree is any node with everything below it, a tree with that node as its root node.',
      ],
      why: 'The one-parent rule gives exactly one way down from the root node to each node, so a walk down never meets a node twice.',
      alternatives: [],
      hints: ['How many parent nodes can a node have?', 'What do you get if you take one node and everything below it?'],
      followUps: ['How many links does a tree with n nodes have?', 'Is a linked list a tree?'],
    },
    {
      id: 'trees-intro-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print, and what is it counting?',
      snippet: {
        javascript: `function countLeaves(node) {
  if (node.children.length === 0) {
    return 1
  }
  let total = 0
  for (const child of node.children) {
    total = total + countLeaves(child)
  }
  return total
}

const tree = {
  value: 'A',
  children: [
    { value: 'B', children: [] },
    { value: 'C', children: [{ value: 'D', children: [] }, { value: 'E', children: [] }, { value: 'F', children: [] }] },
  ],
}
console.log(countLeaves(tree))
`,
      },
      expects:
        'It counts the leaf nodes and prints 4. B answers 1. C asks D, E and F, which each answer 1, so C answers 3. A adds 1 + 3. A and C add nothing for themselves.',
      approach: 'Draw the tree first, then work out the answer of each call from the bottom up.',
      steps: [
        'A has children B and C; C has children D, E and F.',
        'A node with no children answers 1; any other node answers the total of its children’s answers.',
        'C answers 3 and B answers 1, so A answers 4, which is printed.',
      ],
      why: 'Only leaf nodes ever add 1, and each is reached exactly once, so the total is the number of leaf nodes.',
      alternatives: [],
      hints: ['Which nodes have an empty children array?', 'Does a node with children count itself?'],
      followUps: ['How would you count only the nodes that are not leaf nodes?', 'What would it print for a tree of one node?'],
    },
    {
      id: 'trees-intro-largest',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that returns the largest value in a tree whose nodes keep their children in an array. Write it as `largest(node)`, where each node is `{ value, children }`.',
      expects:
        'A recursive function that starts from the node’s own value and asks each child’s subtree for its largest, keeping the bigger. O(n) time, and a call stack as deep as the tree.',
      approach: 'The largest value in a subtree is the largest of the node’s own value and the largest under each child.',
      steps: [
        'Start with best as the node’s own value.',
        'For each child, call the function on it and keep the larger of best and its answer.',
        'Return best. A leaf node returns its own value.',
      ],
      code: {
        javascript: `function largest(node) {
  let best = node.value
  for (const child of node.children) {
    best = Math.max(best, largest(child))
  }
  return best
}

const tree = {
  value: 8,
  children: [
    { value: 3, children: [{ value: 21, children: [] }] },
    { value: 10, children: [] },
  ],
}
console.log(largest(tree))
`,
      },
      why: 'The subtrees of a node cover every node below it without overlapping, so nothing is missed and nothing is looked at twice.',
      complexity: { time: 'O(n): one call for each node.', space: 'O(n) in the worst case: one frame for each node on the longest way down.' },
      alternatives: ['A loop with your own stack of nodes still to look at: take one off, compare its value, put its children on.'],
      hints: ['What is the largest value in a tree of one node?', 'Ask each child’s subtree, and keep the bigger answer.'],
      run: {
        kind: 'function',
        functionName: 'largest',
        starter: {
          javascript: `function largest(node) {
  // Return the largest value in node and every node below it.
  return node.value
}
`,
        },
        tests: [
          { args: [{ value: 8, children: [{ value: 3, children: [{ value: 21, children: [] }] }, { value: 10, children: [] }] }], returns: 21 },
          { args: [{ value: 5, children: [] }], returns: 5 },
          { args: [{ value: -4, children: [{ value: -9, children: [] }, { value: -2, children: [] }] }], returns: -2 },
          { args: [{ value: 30, children: [{ value: 7, children: [] }, { value: 12, children: [{ value: 1, children: [] }] }] }], returns: 30 },
          { args: [{ value: 1, children: [{ value: 1, children: [] }, { value: 1, children: [{ value: 1, children: [] }] }] }], returns: 1 },
        ],
      },
      followUps: ['What should the function do with an empty tree?', 'How would you return the node holding the largest value instead?'],
    },
  ],

  exercises: [
    {
      id: 'trees-intro-folder-size',
      title: 'How big is the folder?',
      level: 'beginner',
      kind: 'function',
      functionName: 'totalSize',
      prompt: [
        'A folder is an object `{ size, children }`: `size` is the space its own files take, and `children` is an array of the folders inside it. A folder with nothing inside has an empty array.',
        'Write `totalSize(folder)`, which returns the space the folder takes together with every folder inside it, however deep.',
      ],
      examples: [
        { input: 'totalSize({ size: 2, children: [{ size: 3, children: [] }, { size: 4, children: [] }] })', output: '9' },
        { input: 'totalSize({ size: 5, children: [] })', output: '5', note: 'A folder with nothing inside is a leaf node.' },
      ],
      constraints: ['There is always at least one folder, the one you are given.', 'Sizes are whole numbers from 0 to 1000.', 'A folder can hold any number of folders.'],
      starter: {
        javascript: `function totalSize(folder) {
  // Your code here
  return folder.size
}
`,
      },
      tests: [
        { args: [{ size: 5, children: [] }], returns: 5 },
        { args: [{ size: 2, children: [{ size: 3, children: [] }, { size: 4, children: [] }] }], returns: 9 },
        {
          args: [
            {
              size: 8,
              children: [
                { size: 3, children: [{ size: 1, children: [] }, { size: 6, children: [] }] },
                { size: 10, children: [{ size: 14, children: [] }] },
              ],
            },
          ],
          returns: 42,
        },
        { args: [{ size: 1, children: [{ size: 1, children: [{ size: 1, children: [{ size: 1, children: [] }] }] }] }], returns: 4 },
        { args: [{ size: 0, children: [{ size: 0, children: [] }, { size: 7, children: [] }] }], returns: 7 },
        {
          args: [{ size: 1, children: [{ size: 2, children: [] }, { size: 3, children: [] }, { size: 4, children: [] }, { size: 5, children: [] }] }],
          returns: 15,
        },
      ],
      hints: [
        'A folder with nothing inside takes just its own size.',
        'The total for a folder is its own size plus the total of each folder inside it.',
        'Start a total at folder.size, then loop over folder.children, adding totalSize(child) each time.',
      ],
      solutions: [
        {
          title: 'Its own size, plus each subtree',
          code: {
            javascript: `function totalSize(folder) {
  let total = folder.size
  for (const child of folder.children) {
    total = total + totalSize(child)
  }
  return total
}
`,
          },
          explanation:
            'The same shape as counting nodes, with each node adding its size instead of 1. A folder with nothing inside never enters the loop, so it gives back its own size: that is the base case.',
          complexity: { time: 'O(n) for n folders: one call each.', space: 'O(n) frames in the worst case, one for each folder on the deepest way down.' },
        },
        {
          title: 'A loop and your own stack',
          code: {
            javascript: `function totalSize(folder) {
  let total = 0
  const waiting = [folder]
  while (waiting.length > 0) {
    const current = waiting.pop()
    total = total + current.size
    for (const child of current.children) {
      waiting.push(child)
    }
  }
  return total
}
`,
          },
          explanation:
            'Keep your own stack of folders still to open. Take one off, add its size, and put the folders inside it on. When the stack is empty, every folder has been added once.',
          complexity: { time: 'O(n).', space: 'O(n) for the stack in the worst case.' },
        },
      ],
    },
    {
      id: 'trees-intro-most-children',
      title: 'The biggest family',
      level: 'intermediate',
      kind: 'function',
      functionName: 'mostChildren',
      prompt: [
        'Each node is an object `{ value, children }`. Write `mostChildren(node)`, which returns the largest number of child nodes that any one node in the tree has.',
        'A tree of one node returns 0, because that node is a leaf node.',
      ],
      examples: [
        { input: 'mostChildren({ value: 1, children: [{ value: 2, children: [] }, { value: 3, children: [] }] })', output: '2' },
        { input: 'mostChildren({ value: 1, children: [] })', output: '0' },
      ],
      constraints: ['There is always at least one node.', 'A node can have from 0 to 10 children.'],
      starter: {
        javascript: `function mostChildren(node) {
  // Your code here
  return node.children.length
}
`,
      },
      tests: [
        { args: [{ value: 1, children: [] }], returns: 0 },
        { args: [{ value: 1, children: [{ value: 2, children: [] }, { value: 3, children: [] }] }], returns: 2 },
        {
          args: [{ value: 1, children: [{ value: 2, children: [{ value: 3, children: [] }, { value: 4, children: [] }, { value: 5, children: [] }, { value: 6, children: [] }] }] }],
          returns: 4,
        },
        { args: [{ value: 1, children: [{ value: 2, children: [{ value: 3, children: [] }] }] }], returns: 1 },
        {
          args: [
            {
              value: 8,
              children: [
                { value: 3, children: [{ value: 1, children: [] }, { value: 6, children: [] }] },
                { value: 10, children: [{ value: 14, children: [] }] },
              ],
            },
          ],
          returns: 2,
        },
        {
          args: [
            {
              value: 0,
              children: [
                { value: 1, children: [] },
                { value: 2, children: [] },
                { value: 3, children: [{ value: 4, children: [{ value: 5, children: [] }, { value: 6, children: [] }, { value: 7, children: [] }] }] },
              ],
            },
          ],
          returns: 3,
        },
      ],
      hints: [
        'The answer for a subtree is the largest of the root node’s own number of children and the answer for each child’s subtree.',
        'node.children.length is how many children a node has.',
        'Start best at node.children.length, then loop over the children and keep Math.max(best, mostChildren(child)).',
      ],
      solutions: [
        {
          title: 'Its own count, or more further down',
          code: {
            javascript: `function mostChildren(node) {
  let best = node.children.length
  for (const child of node.children) {
    best = Math.max(best, mostChildren(child))
  }
  return best
}
`,
          },
          explanation:
            'Each node starts with its own number of children and asks each child’s subtree for its biggest number, keeping the larger. A leaf node starts at 0 and has nobody to ask, so it answers 0.',
          complexity: { time: 'O(n): one call for each node.', space: 'O(n) frames in the worst case.' },
        },
        {
          title: 'A loop and your own stack',
          code: {
            javascript: `function mostChildren(node) {
  let best = 0
  const waiting = [node]
  while (waiting.length > 0) {
    const current = waiting.pop()
    best = Math.max(best, current.children.length)
    for (const child of current.children) {
      waiting.push(child)
    }
  }
  return best
}
`,
          },
          explanation:
            'Visit every node once with your own stack, keeping the largest number of children seen. The order of the visits does not matter.',
          complexity: { time: 'O(n).', space: 'O(n) for the stack in the worst case.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'tree-count',
    input: { tree: [8, 3, 10, 1, 6, null, 14], job: 'nodes' },
    intro: 'The example tree, counted by calling the function on each child. Each node here keeps two places for children, and an empty place answers 0. Watch each call wait for its subtrees.',
  },

  experiment: {
    visualizer: 'tree-count',
    intro: 'Type your own tree, level by level from the root node, with - for an empty place, and count it again.',
    tasks: [
      'Empty the tree. Predict the count and how many calls are made, then run it.',
      'Use a single node, such as 5. Predict the count, and how many calls are on empty places, then check.',
      'Fill the empty place in the example: 8 3 10 1 6 12 14. Predict the new count before you run it.',
      'Switch to counting only the leaf nodes on the example. Predict the answer, then find the step where 14 says it is a leaf node.',
    ],
  },

  quiz: [
    {
      id: 'trees-intro-quiz-root',
      type: 'choice',
      question: 'Which node of a tree has no parent node?',
      options: [
        { text: 'The root node', correct: true, why: 'The root node is at the very top, so there is nothing above it.' },
        { text: 'Every leaf node', why: 'Leaf nodes have no children, but each one hangs below a parent node.' },
        { text: 'The node with the most children', why: 'How many children a node has says nothing about what is above it.' },
        { text: 'No node: every node has a parent node', why: 'Following parent nodes upwards must stop somewhere: at the root node, which has none.' },
      ],
    },
    {
      id: 'trees-intro-quiz-leaves',
      type: 'choice',
      question: 'Rosa has two children, Ben and Cara. Ben has two children, Dev and Eli. Cara has one son, Finn. How many leaf nodes does this family tree have?',
      options: [
        { text: '3', correct: true, why: 'Dev, Eli and Finn have no children, so they are the leaf nodes.' },
        { text: '2', why: 'Ben and Cara have children below them, the opposite of a leaf node.' },
        { text: '1', why: 'Finn is a leaf node, but so are Dev and Eli. What matters is having no children.' },
        { text: '6', why: 'That is every person. Rosa, Ben and Cara have children, so they are not leaf nodes.' },
      ],
    },
    {
      id: 'trees-intro-quiz-sizes',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function count(node) {
  let total = 1
  for (const child of node.children) {
    total = total + count(child)
  }
  console.log(node.value + ' has ' + total)
  return total
}

const tree = {
  value: 'a',
  children: [
    { value: 'b', children: [] },
    { value: 'c', children: [{ value: 'd', children: [] }] },
  ],
}
count(tree)
`,
      },
      answer: ['b has 1', 'd has 1', 'c has 2', 'a has 4'],
      why: 'Each call prints after all its children have answered. b prints first. c must wait for d, so d prints before c. a waits for everything and prints last.',
    },
    {
      id: 'trees-intro-quiz-ask',
      type: 'blank',
      question: 'Fill in the gap so that the function counts every node in the tree. It should print 6.',
      code: {
        javascript: `function countNodes(node) {
  let total = 1
  for (const child of node.children) {
    total = total + ___
  }
  return total
}

const tree = {
  value: 8,
  children: [
    { value: 3, children: [{ value: 1, children: [] }, { value: 6, children: [] }] },
    { value: 10, children: [{ value: 14, children: [] }] },
  ],
}
console.log(countNodes(tree))
`,
      },
      answers: ['countNodes(child)'],
      prints: ['6'],
      why: 'Each child is the root node of a subtree, and the same function counts that subtree. Adding 1 instead would count only the children, not their children.',
    },
    {
      id: 'trees-intro-quiz-itself',
      type: 'bug',
      question: 'This should print 6, the number of nodes in the tree. Which line is wrong?',
      code: {
        javascript: `function countNodes(node) {
  let total = 0
  for (const child of node.children) {
    total = total + countNodes(child)
  }
  return total
}

const tree = {
  value: 8,
  children: [
    { value: 3, children: [{ value: 1, children: [] }, { value: 6, children: [] }] },
    { value: 10, children: [{ value: 14, children: [] }] },
  ],
}
console.log(countNodes(tree))
`,
      },
      line: 2,
      fixed: {
        javascript: `function countNodes(node) {
  let total = 1
  for (const child of node.children) {
    total = total + countNodes(child)
  }
  return total
}

const tree = {
  value: 8,
  children: [
    { value: 3, children: [{ value: 1, children: [] }, { value: 6, children: [] }] },
    { value: 10, children: [{ value: 14, children: [] }] },
  ],
}
console.log(countNodes(tree))
`,
      },
      fixedPrints: ['6'],
      why: 'No node counts itself, so every leaf node answers 0, and adding up zeros gives 0. Each node must start its total at 1.',
    },
    {
      id: 'trees-intro-quiz-steps',
      type: 'order',
      question: 'Put the steps one call takes to count the nodes of its subtree in order.',
      steps: [
        'Start the total at 1, for the node itself.',
        'Ask the first child to count the nodes of its own subtree.',
        'Add that child’s answer to the total.',
        'Ask each of the other children in the same way, adding each answer.',
        'Hand the total back to the parent node that asked.',
      ],
      why: 'A node counts itself first, then waits for each child’s answer in turn. Only when every child has answered does it know its own total and can hand it up.',
    },
  ],

  takeaways: [
    'A tree is nodes joined by links: one root node at the top, and every other node with exactly one parent node above it.',
    'The nodes linked below a node are its child nodes; a leaf node has none.',
    'Any node together with everything below it is a subtree, a tree in its own right.',
    'Because every subtree is a tree, a recursive function can deal with a node and then call itself on each child.',
    'Counting the nodes is 1 for the node plus the count of each child’s subtree, and it reaches every node exactly once.',
  ],

  related: [
    { lesson: 'binary-trees', why: 'Trees whose nodes have at most two children, kept as left and right.' },
    { lesson: 'recursion-trees', why: 'The first trees you met: the calls a recursive function makes.' },
    { lesson: 'linked-lists-intro', why: 'Nodes and pointers, which every tree is built from.' },
    { lesson: 'tree-traversals-depth-first', why: 'Visiting every node of a tree in a fixed order.' },
  ],
}
