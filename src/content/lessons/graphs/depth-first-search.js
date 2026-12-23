// Lesson 4 of "Graphs and graph traversal". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'depth-first-search',
  module: 'graphs',
  title: 'Depth-first search: as deep as you can go',
  summary:
    'Depth-first search follows one way through a graph as deep as it can, backing up to try another way only when it is stuck, with the call stack, or a stack of its own, remembering the way back.',

  terms: [
    {
      term: 'depth-first search',
      meaning: 'A way to visit every node that can be reached from a start by always going on to an unvisited neighbour, and backing up only when a node has none left.',
    },
    {
      term: 'DFS',
      meaning: 'Short for depth-first search.',
    },
  ],

  intro: [
    'Breadth-first search spread out from the start in rings. This lesson does the opposite. It picks one way and follows it as deep as it can, and only when it is stuck does it back up and try another way.',
    'It is how you would explore a maze with nothing but a stick of chalk: keep going, and turn back at dead ends. It needs only a short function that calls itself, and many of the graph methods in the next lessons are built on it.',
  ],

  why: [
    'Often nearest first does not matter. You want to know whether you can get from here to there at all, or to reach every node once, or to follow one way to its end before trying another, as in a maze or a puzzle.',
    'Going deep first does those jobs with very little code: one recursive function and a Set, with the call stack remembering the way back. The calls it leaves waiting also show the way from the start to wherever it is, which later lessons use to find loops in a graph.',
  ],

  analogy: [
    'You are exploring the old part of a city, a tangle of roads you have never walked, with a stick of chalk. At every crossing you reach, you chalk a mark. Then you take a road you have not walked and keep going, crossing after crossing, as deep into the tangle as you can.',
    'When you reach a crossing where every road leads somewhere already chalked, you are stuck. You walk back the way you came to the last crossing that still has a road you have not tried, and take that one.',
    'When you are back at the start and it has no untried roads either, you have seen every crossing you can reach.',
  ],

  beginner: [
    'A **depth-first search**, or **DFS**, visits the nodes of a graph by always going deeper. From the node it is at, it moves on to a neighbour it has not visited, then to one of that node’s unvisited neighbours, and so on. When it reaches a node with no unvisited neighbours, it backs up to the node it came from and tries that node’s next neighbour. That is backtracking, as in the maze lessons.',
    'Written as a function that calls itself, it is short. To search from a node, mark it visited, then search from each of its neighbours that is not visited yet.',
    {
      type: 'code',
      code: {
        javascript: `const graph = new Map([
  ['A', ['B', 'C']],
  ['B', ['A', 'D']],
  ['C', ['A', 'D']],
  ['D', ['B', 'C', 'E']],
  ['E', ['D', 'F']],
  ['F', ['E']],
])

const visited = new Set()
const order = []

function dfs(node) {
  visited.add(node)
  order.push(node)
  for (const next of graph.get(node)) {
    if (!visited.has(next)) {
      dfs(next)
    }
  }
}

dfs('A')
console.log(order.join(' '))
`,
      },
      caption: 'Prints A B D C E F.',
    },
    'Follow it on the example graph from the last lesson, starting at A.',
    {
      type: 'list',
      ordered: true,
      items: [
        'dfs(A) marks A and takes its first neighbour, B, which is new.',
        'dfs(B) marks B. A is visited, but D is new: go deeper, to D.',
        'dfs(D) marks D. B is visited; the next neighbour, C, is new: go to C.',
        'dfs(C) marks C. Both its neighbours, A and D, are visited. It is stuck, so its call ends and the search backs up to D.',
        'D carries on with its last neighbour, E, which is new. dfs(E) marks E and goes on to F.',
        'F has no new neighbours, so its call ends, and then E’s, D’s, B’s and A’s, one after another.',
      ],
    },
    'The order is A B D C E F. A BFS from A visited C second, because C is one link from A. The DFS reached C fourth, the long way round through B and D, because it follows one way as far as it goes. So a DFS does not find the fewest links, but it does visit every node it can reach, each once.',
    'How does it know where to back up to? Every call that has not finished waits on the call stack, and each remembers how far through its list it had got. When dfs(C) returns, the call on top is dfs(D), which carries on with its loop. The call stack is the chalk trail back to the start.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the city',
      text: 'The chalk marks are the Set of visited nodes. The crossings you passed on the way in are the calls still waiting on the call stack. Walking back to the last crossing with an untried road is a call returning to the call that made it.',
    },
  ],

  technical: [
    'A loop with a stack of its own does the same job without recursion. Push the start. Then, as long as the stack is not empty, pop a node. If it is visited already, skip it; otherwise visit it and push its unvisited neighbours.',
    {
      type: 'code',
      code: {
        javascript: `const graph = new Map([
  ['A', ['B', 'C']],
  ['B', ['A', 'D']],
  ['C', ['A', 'D']],
  ['D', ['B', 'C', 'E']],
  ['E', ['D', 'F']],
  ['F', ['E']],
])

const visited = new Set()
const stack = ['A']
const order = []
while (stack.length > 0) {
  const node = stack.pop()
  if (visited.has(node)) {
    continue
  }
  visited.add(node)
  order.push(node)
  const list = graph.get(node)
  for (let i = list.length - 1; i >= 0; i--) {
    if (!visited.has(list[i])) {
      stack.push(list[i])
    }
  }
}
console.log(order.join(' '))
`,
      },
      caption: 'Prints A B D C E F.',
    },
    'Why is each list pushed backwards? A stack gives back the last thing pushed. Pushing A’s list from its end, C and then B, leaves B on top, so B is visited next, as in the recursive version. Pushed in the list’s own order, C would be on top, and the order would be A C D E F B: still a depth-first search, but a different one.',
    'A node can be on the stack more than once. Here C is pushed by A and again by D, and the copy pushed by A is skipped when it is popped at the end. That is why the check comes after `pop`. The stack can hold up to one entry for each end of each link, O(m), while the recursive version waits on at most one call per node, O(n).',
    'For big graphs, prefer the loop. On a long chain of nodes the recursion goes as deep as the chain, and some thousands of waiting calls overflow the call stack; the loop’s own array can grow as far as memory allows.',
    'Each node reached is visited once and its list read once, so the search costs O(n + m). In a directed graph it follows links only the way they point, so it reaches exactly the nodes that some chain of links leads to from the start, the same nodes as a BFS, in a different order.',
    'A pre-order depth-first traversal of a tree is a DFS from the root node. A tree has no loops and one way to each node, so it never meets a visited node and needs no Set.',
  ],

  figures: [
    {
      figure: 'dfs-dive',
      caption:
        'A depth-first search from A goes deep first: A, B, D, then C, where it is stuck and backs up to D, then on to E and F. The thick links are the ones it went deeper along; the link from A to C was never used.',
    },
  ],

  walkthrough: {
    intro: 'The recursive DFS on the example graph, printing a line when each node is visited and another when its call is done, so you can see where it backs up.',
    code: {
      javascript: `function dfs(graph, node, visited) {
  visited.add(node)
  console.log('visit ' + node)
  for (const next of graph.get(node)) {
    if (!visited.has(next)) {
      dfs(graph, next, visited)
    }
  }
  console.log('done ' + node)
}

function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']])
dfs(graph, 'A', new Set())
`,
    },
    steps: [
      { lines: [24], text: 'Build the example graph.' },
      { lines: [12, 22], text: 'makeGraph gives every node its list of neighbours: D’s list is [B, C, E].' },
      { lines: [25], text: 'Start the search at A, with an empty Set of visited nodes.' },
      { lines: [1, 3], text: 'Mark A visited and print “visit A”.' },
      { lines: [4, 6], text: 'A’s first neighbour, B, is not visited, so call dfs for B. The call for A waits on line 6.' },
      { lines: [1, 6], text: 'dfs(B) prints “visit B”. A is visited; D is not, so B calls dfs(D) and waits.' },
      { lines: [1, 6], text: 'dfs(D) prints “visit D”. B is visited; C is not, so D calls dfs(C) and waits.' },
      { lines: [1, 5], text: 'dfs(C) prints “visit C”. Its neighbours A and D are both visited, so it calls nothing.' },
      { lines: [9], text: 'C’s loop is over: print “done C”. Its call ends, and dfs(D) carries on with its loop.' },
      { lines: [4, 6], text: 'D’s last neighbour, E, is new: dfs(E) visits E and calls dfs(F), which visits F.' },
      { lines: [9], text: 'F, E, D, B and A run out of neighbours in turn, each printing its “done” line.' },
    ],
    output: ['visit A', 'visit B', 'visit D', 'visit C', 'done C', 'visit E', 'visit F', 'done F', 'done E', 'done D', 'done B', 'done A'],
  },

  complexity: {
    time: {
      summary: 'O(n + m): each node reached is visited once, and each of its links looked at once from each end.',
      best: 'The start has no links: one visit, one empty list, and the search ends, whatever the size of the graph.',
      average: 'One visit for each node it can reach, and one look for each end of their links.',
      worst: 'Every node can be reached: n visits and 2m looks. The badge means linear in the nodes plus the links.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'A node is searched from only if it is not in the Set, and goes into the Set at once, so each node is visited at most once.',
        'Each visit reads that node’s list once, and the lists hold 2m entries for an undirected graph, m for a directed one.',
        'The loop version pushes at most one entry per look, so it does the same O(n + m) work.',
      ],
    },
    space: {
      summary: 'O(n): the Set, and at most one waiting call per node on the call stack.',
      growth: 'linear',
      why: [
        'At the deepest moment, every call on the way from the start to the current node is waiting: as many as n on a long chain of nodes.',
        'The loop’s own stack can hold a node more than once, up to one entry per end of each link, which is O(m) at worst.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Very little code: a function that calls itself, and a Set.',
      'It visits every node it can reach, each once, in O(n + m).',
      'It follows one way to its end before trying another, which suits mazes, puzzles and anything with dead ends.',
      'The calls waiting at any moment are the way from the start to the current node.',
    ],
    cons: [
      'It does not find the fewest links: it may reach a near node the long way round.',
      'The recursive version can overflow the call stack on a long chain of nodes.',
      'The order of its visits depends on the order of every node’s list.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the Set of visited nodes',
      text: 'Without it, A calls dfs on B, B calls dfs on A, and the two call each other until the call stack overflows. A tree needs no Set; a graph with any loop does.',
      wrong: {
        javascript: `const graph = new Map([['A', ['B']], ['B', ['A']]])
function dfs(node) {
  console.log(node)
  for (const next of graph.get(node)) {
    dfs(next)
  }
}
dfs('A')
`,
      },
      right: {
        javascript: `const graph = new Map([['A', ['B']], ['B', ['A']]])
const visited = new Set()
function dfs(node) {
  visited.add(node)
  console.log(node)
  for (const next of graph.get(node)) {
    if (!visited.has(next)) {
      dfs(next)
    }
  }
}
dfs('A')
`,
      },
    },
    {
      title: 'Expecting the fewest links',
      text: 'A DFS reaches a node by whatever way it happens to follow first, which may be long. In the example it reaches C through B and D, three links, though C is one link from A. To count the fewest links, use a BFS.',
    },
    {
      title: 'Pushing each list in its own order',
      text: 'The loop with its own stack takes the last node pushed first. Pushing a list from its start makes the last neighbour come out first, so the order differs from the recursive version. Push from the end of the list when the two must agree.',
    },
  ],

  applications: [
    {
      title: 'Mazes and puzzles',
      text: 'A DFS explores one way to its end and backs up at dead ends, exactly how you search a maze. A well-known way to make mazes uses the same idea, carving passages deeper until boxed in, then backing up.',
    },
    {
      title: 'Can it be reached?',
      text: 'Can this page be reached from the home page by clicking links? Is this person linked to that one through friends of friends? A DFS from one answers for every other at once.',
    },
    {
      title: 'Finding memory still in use',
      text: 'Garbage collection must find every object that can still be reached by following references from the variables in use. Following them deep first, marking each object found, is one way to do it; anything left unmarked can be freed.',
    },
  ],

  interview: [
    {
      id: 'depth-first-search-versus',
      level: 'beginner',
      type: 'concept',
      question: 'When would you use DFS rather than BFS, and the other way round?',
      expects: 'The difference in order, what each order is good for, and what each holds in memory.',
      approach: 'Compare what each guarantees about order, then what each holds in memory.',
      steps: [
        'Both visit each reachable node once, in O(n + m) time.',
        'BFS visits nearest first, so use it for the fewest links or the nearest match.',
        'DFS follows one way to its end, so use it to explore everything, for mazes and puzzles, or when the current way matters.',
        'BFS’s queue can hold a whole wide ring; DFS holds the current way, which can be long on a long chain.',
      ],
      why: 'The order is the only real difference, and each order suits different questions.',
      alternatives: ['When either will do, DFS is usually shorter to write, as one recursive function.'],
      hints: ['Which one finds the fewest links?', 'What does each keep in memory?'],
      followUps: ['How would you find the way itself with each?', 'When does recursion become a problem for DFS?'],
    },
    {
      id: 'depth-first-search-count',
      level: 'intermediate',
      type: 'coding',
      question:
        'Without recursion, count how many nodes can be reached from a start node, the start included. Write it as `countReachable(graph, start)`; the tests build the graph from one-way links, so a link that goes both ways is given twice.',
      expects: 'A DFS with its own stack and a Set; the answer is the size of the Set at the end. O(n + m) time, O(n + m) memory at worst.',
      approach: 'Any search that visits each reachable node once will do; the loop version avoids deep recursion.',
      steps: [
        'Push the start onto a stack.',
        'Pop nodes until the stack is empty; skip any already visited, otherwise mark it and push its unvisited neighbours.',
        'Return how many nodes the Set holds.',
      ],
      code: {
        javascript: `function countReachable(graph, start) {
  const visited = new Set()
  const stack = [start]
  while (stack.length > 0) {
    const node = stack.pop()
    if (visited.has(node)) {
      continue
    }
    visited.add(node)
    for (const next of graph.get(node)) {
      if (!visited.has(next)) {
        stack.push(next)
      }
    }
  }
  return visited.size
}

// Helpers: build the lists from one-way links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}

function countReachableOf(nodes, links, start) {
  return countReachable(makeGraph(nodes, links), start)
}

console.log(countReachableOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']], 'A'))
`,
      },
      why: 'Every reachable node is pushed and popped, and the Set counts each once. The order does not matter for counting, so lists need not be pushed backwards.',
      complexity: { time: 'O(n + m).', space: 'O(n) for the Set, and up to O(m) for the stack.' },
      alternatives: ['A BFS with a queue counts the same nodes.', 'A recursive DFS is shorter, but can overflow the call stack on a long chain.'],
      hints: ['Which search avoids recursion?', 'What does the Set hold at the end?'],
      run: {
        kind: 'function',
        functionName: 'countReachableOf',
        starter: {
          javascript: `function countReachable(graph, start) {
  // Return how many nodes can be reached from start, start included, with a loop and a stack.
  return 0
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}

function countReachableOf(nodes, links, start) {
  return countReachable(makeGraph(nodes, links), start)
}
`,
        },
        tests: [
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']], 'A'], returns: 4 },
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']], 'D'], returns: 1 },
          { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'A'], ['B', 'C'], ['C', 'B'], ['D', 'E'], ['E', 'D']], 'A'], returns: 3 },
          { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'A'], ['B', 'C'], ['C', 'B'], ['D', 'E'], ['E', 'D']], 'E'], returns: 2 },
          { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']], 'B'], returns: 3 },
          { args: [['A'], [], 'A'], returns: 1 },
        ],
      },
      followUps: ['How would you count the separate groups of a whole graph?', 'What changes for one-way links?'],
    },
    {
      id: 'depth-first-search-shift',
      level: 'intermediate',
      type: 'debugging',
      question: 'This should visit the example graph deep first, A B D C E F, but it prints A C B D E F. Find the bug and fix it.',
      snippet: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D', 'F']], ['F', ['E']]])
const visited = new Set()
const stack = ['A']
const order = []
while (stack.length > 0) {
  const node = stack.shift()
  if (visited.has(node)) {
    continue
  }
  visited.add(node)
  order.push(node)
  const list = graph.get(node)
  for (let i = list.length - 1; i >= 0; i--) {
    if (!visited.has(list[i])) {
      stack.push(list[i])
    }
  }
}
console.log(order.join(' '))
`,
      },
      expects: '`shift` takes the oldest entry, which makes the array a queue, so the search spreads out instead of diving. Taking the newest with `pop` makes it a stack again.',
      approach: 'Check which end of the array nodes are added to and which end they are taken from.',
      steps: [
        'Nodes are pushed onto the end of the array.',
        '`shift` takes them from the front: first in, first out, a queue.',
        'A DFS needs last in, first out: replace `shift` with `pop`.',
      ],
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D', 'F']], ['F', ['E']]])
const visited = new Set()
const stack = ['A']
const order = []
while (stack.length > 0) {
  const node = stack.pop()
  if (visited.has(node)) {
    continue
  }
  visited.add(node)
  order.push(node)
  const list = graph.get(node)
  for (let i = list.length - 1; i >= 0; i--) {
    if (!visited.has(list[i])) {
      stack.push(list[i])
    }
  }
}
console.log(order.join(' '))
`,
      },
      why: 'Whether a search goes deep or wide depends only on which waiting node is taken next: the newest gives depth first, the oldest breadth first.',
      complexity: {
        time: 'O(n + m) with `pop`: each node is visited once and each list read once. With the bug, each `shift` also moves every waiting entry along, which makes it slower as well as wrong.',
        space: 'O(n + m): the visited Set holds n nodes, and the stack up to one entry for each link.',
      },
      alternatives: ['Use recursion instead of the array: a function that visits a node, then calls itself on each unvisited neighbour in list order, gives the same order, A B D C E F.'],
      hints: ['Where are nodes added, and where are they taken from?', 'What is the difference between a stack and a queue?'],
      followUps: ['With `shift`, the list is pushed backwards. Why is the order not quite BFS’s A B C D E F?', 'Why does the visited check come after taking a node?'],
    },
  ],

  exercises: [
    {
      id: 'depth-first-search-reach',
      title: 'Can you get there?',
      level: 'beginner',
      kind: 'function',
      functionName: 'canReachOf',
      prompt: [
        'Write `canReach(graph, from, to)`, which returns true if some chain of links leads from `from` to `to`, and false if not. The links go one way, like one-way roads. A node can always reach itself.',
        'The tests call `canReachOf(nodes, links, from, to)`, which builds the directed graph and calls your function. Only `canReach` needs writing.',
      ],
      examples: [
        { input: "canReachOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']], 'B', 'A')", output: 'true', note: 'B to C, then C to A.' },
        { input: "canReachOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']], 'D', 'A')", output: 'false', note: 'No link leaves D.' },
      ],
      constraints: ['1 to 8 nodes, named by capital letters.', 'from and to are nodes of the graph.'],
      starter: {
        javascript: `function canReach(graph, from, to) {
  // Your code here
  return false
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}

function canReachOf(nodes, links, from, to) {
  return canReach(makeGraph(nodes, links), from, to)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']], 'A', 'D'], returns: true },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']], 'D', 'A'], returns: false },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']], 'B', 'A'], returns: true },
        { args: [['A'], [], 'A', 'A'], returns: true },
        { args: [['A', 'B', 'C'], [['A', 'B']], 'A', 'C'], returns: false },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E']], 'E', 'A'], returns: false },
      ],
      hints: [
        'Run a DFS from `from`, and see whether it ever visits `to`.',
        'A Set of visited nodes stops the search going round the loop A, B, C for ever.',
        'Return true as soon as the node being visited is `to`; return false if the search ends without it.',
      ],
      solutions: [
        {
          title: 'A recursive DFS',
          code: {
            javascript: `function canReach(graph, from, to) {
  const visited = new Set()
  search(graph, from, visited)
  return visited.has(to)
}

function search(graph, node, visited) {
  visited.add(node)
  for (const next of graph.get(node)) {
    if (!visited.has(next)) {
      search(graph, next, visited)
    }
  }
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}

function canReachOf(nodes, links, from, to) {
  return canReach(makeGraph(nodes, links), from, to)
}
`,
          },
          explanation: 'The search marks every node it can reach from `from`, following links only the way they point, and `to` is reachable exactly when it was marked.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Set and the waiting calls.' },
        },
        {
          title: 'A loop with its own stack, stopping early',
          code: {
            javascript: `function canReach(graph, from, to) {
  const visited = new Set()
  const stack = [from]
  while (stack.length > 0) {
    const node = stack.pop()
    if (node === to) {
      return true
    }
    if (visited.has(node)) {
      continue
    }
    visited.add(node)
    for (const next of graph.get(node)) {
      if (!visited.has(next)) {
        stack.push(next)
      }
    }
  }
  return false
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}

function canReachOf(nodes, links, from, to) {
  return canReach(makeGraph(nodes, links), from, to)
}
`,
          },
          explanation: 'The same search without recursion, so a long chain cannot overflow the call stack, and it stops the moment `to` comes off the stack.',
          complexity: { time: 'O(n + m), often less.', space: 'O(n) for the Set, up to O(m) for the stack.' },
        },
      ],
    },
    {
      id: 'depth-first-search-way',
      title: 'A way out of the maze',
      level: 'intermediate',
      kind: 'function',
      functionName: 'findWayOf',
      prompt: [
        'Write `findWay(graph, start, exit)`. Search deep first from start, taking each node’s neighbours in the order of its list, and return the way the search is following when it first reaches exit, as an array from start to exit. If exit cannot be reached, return an empty array.',
        'The tests call `findWayOf(nodes, links, start, exit)`, which builds the undirected graph with makeGraph and calls your function. Only `findWay` needs writing.',
      ],
      examples: [
        { input: "findWayOf(['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E'], ['E', 'F'], ['D', 'G']], 'A', 'F')", output: "['A', 'B', 'D', 'E', 'F']", note: 'The search tries C first, finds a dead end, and backs up to B.' },
        { input: "findWayOf(['A', 'B', 'C'], [['A', 'B']], 'A', 'C')", output: '[]' },
      ],
      constraints: ['1 to 8 nodes, named by capital letters.', 'start and exit are nodes of the graph.'],
      starter: {
        javascript: `function findWay(graph, start, exit) {
  const way = []
  // Your code here
  return way
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

function findWayOf(nodes, links, start, exit) {
  return findWay(makeGraph(nodes, links), start, exit)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E'], ['E', 'F'], ['D', 'G']], 'A', 'F'], returns: ['A', 'B', 'D', 'E', 'F'] },
        { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E'], ['E', 'F'], ['D', 'G']], 'A', 'G'], returns: ['A', 'B', 'D', 'G'] },
        { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E'], ['E', 'F'], ['D', 'G']], 'C', 'A'], returns: ['C', 'B', 'A'] },
        { args: [['A'], [], 'A', 'A'], returns: ['A'] },
        { args: [['A', 'B', 'C'], [['A', 'B']], 'A', 'C'], returns: [] },
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'A', 'E'], returns: ['A', 'B', 'D', 'E'] },
      ],
      hints: [
        'Keep an array, way, of the nodes on the current way: push a node when the search goes into it.',
        'When a node’s neighbours are all tried and exit was not found below it, it is a dead end: pop it off way before backing up.',
        'Let the recursive search return true when it reaches exit, and stop trying other neighbours as soon as a call returns true.',
      ],
      solutions: [
        {
          title: 'Backtracking with a recursive search',
          code: {
            javascript: `function findWay(graph, start, exit) {
  const way = []
  const visited = new Set()
  if (search(graph, start, exit, visited, way)) {
    return way
  }
  return []
}

function search(graph, node, exit, visited, way) {
  visited.add(node)
  way.push(node)
  if (node === exit) {
    return true
  }
  for (const next of graph.get(node)) {
    if (!visited.has(next)) {
      if (search(graph, next, exit, visited, way)) {
        return true
      }
    }
  }
  way.pop()
  return false
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

function findWayOf(nodes, links, start, exit) {
  return findWay(makeGraph(nodes, links), start, exit)
}
`,
          },
          explanation: 'way holds the calls still waiting, from start to the current node. A dead end pops itself off before returning, as in the maze lessons. At the exit, every call returns true at once, leaving way as it is.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Set, the way and the waiting calls.' },
        },
        {
          title: 'A loop that remembers where each node came from',
          code: {
            javascript: `function findWay(graph, start, exit) {
  const cameFrom = new Map()
  const stack = [[start, null]]
  while (stack.length > 0) {
    const [node, from] = stack.pop()
    if (cameFrom.has(node)) {
      continue
    }
    cameFrom.set(node, from)
    if (node === exit) {
      const back = []
      let step = node
      while (step !== null) {
        back.push(step)
        step = cameFrom.get(step)
      }
      const way = []
      for (let i = back.length - 1; i >= 0; i--) {
        way.push(back[i])
      }
      return way
    }
    const list = graph.get(node)
    for (let i = list.length - 1; i >= 0; i--) {
      if (!cameFrom.has(list[i])) {
        stack.push([list[i], node])
      }
    }
  }
  return []
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

function findWayOf(nodes, links, start, exit) {
  return findWay(makeGraph(nodes, links), start, exit)
}
`,
          },
          explanation: 'Each stack entry carries the node that pushed it, and when a node is visited the Map records where it came from; the Map is also the Set of visited nodes. Lists are pushed backwards so the visits match the recursive version. At the exit, cameFrom leads back to the start, and the way is copied the right way round.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Map, up to O(m) for the stack.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'dfs',
    input: {
      graph: { directed: false, nodes: ['A', 'B', 'C', 'D', 'E', 'F'], links: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']] },
      start: 'A',
      method: 'calls',
    },
    intro: 'A depth-first search of the example graph from A, written as a function that calls itself. Watch the calls pile up as it goes deeper, and come off as it backs up from C to D.',
  },

  experiment: {
    visualizer: 'dfs',
    intro: 'Change the graph, the start or the way the search is written, and run it again. Before each run, say the order of the visits and where the search will back up.',
    tasks: [
      'On the example, predict the order of the visits before you run it. At which node does the search first back up?',
      'Switch to the loop with its own stack. Predict whether the order changes, then check. Which node is pushed twice?',
      'Choose the maze with a dead end. Predict the first dead end the search meets and where it backs up to, then watch.',
      'Choose the one-way links and start from D instead of A. Predict which nodes are visited, then check.',
    ],
  },

  quiz: [
    {
      id: 'depth-first-search-quiz-order',
      type: 'choice',
      question: 'A DFS of the example graph (A-B, A-C, B-D, C-D, D-E, E-F) starts at A and always takes a node’s first unvisited neighbour. In what order are the nodes visited?',
      options: [
        { text: 'A B D C E F', correct: true, why: 'A goes to B, B to D, and D’s first unvisited neighbour is C. C is stuck, so the search backs up to D and goes on to E, then F.' },
        { text: 'A B C D E F', why: 'That is the BFS order, nearest first. A DFS goes from B straight on to D before coming back for C.' },
        { text: 'A C D E F B', why: 'That would take each node’s last neighbour first. A’s first neighbour is B.' },
        { text: 'A B D E F C', why: 'D’s list is [B, C, E], so C is tried before E.' },
      ],
    },
    {
      id: 'depth-first-search-quiz-print',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A']], ['C', ['A', 'D']], ['D', ['C']]])
const visited = new Set()

function dfs(node) {
  visited.add(node)
  console.log('in ' + node)
  for (const next of graph.get(node)) {
    if (!visited.has(next)) {
      dfs(next)
    }
  }
  console.log('out ' + node)
}

dfs('A')
`,
      },
      answer: ['in A', 'in B', 'out B', 'in C', 'in D', 'out D', 'out C', 'out A'],
      why: 'B has nowhere new to go, so it comes straight out. C goes into D, and the calls come out in the opposite order: D, C, then A, the first call made.',
    },
    {
      id: 'depth-first-search-quiz-backwards',
      type: 'blank',
      question: 'Fill in the gap so that the loop with its own stack visits the example graph in the same order as the recursive DFS: A B D C E F.',
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D', 'F']], ['F', ['E']]])
const visited = new Set()
const stack = ['A']
const order = []
while (stack.length > 0) {
  const node = stack.pop()
  if (visited.has(node)) {
    continue
  }
  visited.add(node)
  order.push(node)
  const list = graph.get(node)
  for (let i = ___; i >= 0; i--) {
    if (!visited.has(list[i])) {
      stack.push(list[i])
    }
  }
}
console.log(order.join(' '))
`,
      },
      answers: ['list.length - 1', 'list.length-1'],
      prints: ['A B D C E F'],
      why: 'The loop must start at the last neighbour and count down, so that the first neighbour is pushed last and comes off the stack first.',
    },
    {
      id: 'depth-first-search-quiz-forwards',
      type: 'bug',
      question: 'This loop should visit the example graph in the same order as the recursive DFS, A B D C E F, but it prints A C D E F B. Which line is wrong?',
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D', 'F']], ['F', ['E']]])
const visited = new Set()
const stack = ['A']
const order = []
while (stack.length > 0) {
  const node = stack.pop()
  if (visited.has(node)) {
    continue
  }
  visited.add(node)
  order.push(node)
  const list = graph.get(node)
  for (let i = 0; i < list.length; i++) {
    if (!visited.has(list[i])) {
      stack.push(list[i])
    }
  }
}
console.log(order.join(' '))
`,
      },
      line: 13,
      fixed: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D', 'F']], ['F', ['E']]])
const visited = new Set()
const stack = ['A']
const order = []
while (stack.length > 0) {
  const node = stack.pop()
  if (visited.has(node)) {
    continue
  }
  visited.add(node)
  order.push(node)
  const list = graph.get(node)
  for (let i = list.length - 1; i >= 0; i--) {
    if (!visited.has(list[i])) {
      stack.push(list[i])
    }
  }
}
console.log(order.join(' '))
`,
      },
      fixedPrints: ['A B D C E F'],
      why: 'Pushing A’s list in order leaves C on top, so C is visited before B. Pushing it from the end leaves the first neighbour on top, as the recursive version takes it.',
    },
    {
      id: 'depth-first-search-quiz-back',
      type: 'choice',
      question: 'In the recursive DFS, what remembers which node to back up to when a node has no unvisited neighbours left?',
      options: [
        { text: 'The call stack: the call that made the current one is waiting under it', correct: true, why: 'When a call ends, JavaScript carries on with the call underneath, at the place in its loop where it stopped.' },
        { text: 'The Set of visited nodes', why: 'The Set says which nodes have been visited, not the order they were reached in or the way back.' },
        { text: 'A queue of nodes found but not yet visited', why: 'That is BFS’s queue. The recursive DFS has no queue.' },
        { text: 'Nothing: it starts again from the start node', why: 'It carries on from the waiting call, exactly where that call left off, not from the beginning.' },
      ],
    },
    {
      id: 'depth-first-search-quiz-steps',
      type: 'order',
      question: 'Put the steps of one call of the recursive DFS in order.',
      steps: [
        'Mark the node as visited.',
        'Take the next neighbour in the node’s list.',
        'If that neighbour is not visited, call dfs on it and wait for that call to end.',
        'Repeat with the next neighbour until the list is used up.',
        'The call ends, and the call that made it carries on.',
      ],
      why: 'The node is marked first, so no deeper call comes back to it, and each neighbour is searched completely before the next is tried.',
    },
  ],

  takeaways: [
    'A depth-first search (DFS) follows one way as deep as it can, and backs up only when a node has no unvisited neighbours.',
    'As a function that calls itself, the call stack remembers the way back; as a loop, a stack of its own does.',
    'The loop pushes each list backwards so that it visits in the same order as the recursive version, and skips nodes that were pushed twice.',
    'It visits every node it can reach in O(n + m), but does not find the fewest links.',
    'A Set of visited nodes is essential: without it, any loop in the graph makes the search go round for ever.',
  ],

  related: [
    { lesson: 'breadth-first-search', why: 'The other way to explore a graph: nearest first, with a queue.' },
    { lesson: 'backtracking-intro', why: 'Going deep, backing up at dead ends: the same idea as searching a maze.' },
    { lesson: 'tree-traversals-depth-first', why: 'Depth-first traversal of a tree, the special case with no loops.' },
    { lesson: 'graph-cycles', why: 'Using DFS to find loops in a graph.' },
  ],
}
