// Lesson 3 of "Graphs and graph traversal". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'breadth-first-search',
  module: 'graphs',
  title: 'Breadth-first search: nearest first',
  summary:
    'Breadth-first search visits a graph outwards from a start, ring by ring, with a queue of nodes found but not yet visited and a Set of every node found, so each node is reached by the fewest links.',

  terms: [
    {
      term: 'breadth-first search',
      meaning: 'A way to visit every node that can be reached from a start, nearest first: the nodes one link away, then two links away, and so on, using a queue.',
    },
    {
      term: 'BFS',
      meaning: 'Short for breadth-first search.',
    },
  ],

  intro: [
    'Drop a stone into a still pond. A ring of ripples spreads out from where it fell: a small ring, then a bigger one, then a bigger one again. Every spot on the water is reached in order of how far it is from the stone.',
    'This lesson explores a graph the same way. From one starting node it visits the nodes one link away, then the nodes two links away, and so on outwards. Along the way it finds out how many links each node is from the start.',
  ],

  why: [
    'A graph has no first node and no natural order, and its links can go round in loops. To visit its nodes you need a plan that reaches every node it can, visits each one once, and never goes round a loop for ever.',
    'The level-order traversal of a tree did this for trees, with a queue. A graph needs one thing more: a record of the nodes already found, because two different nodes can lead to the same one. And visiting nearest first answers a question people ask all the time: how few links does it take to get from here to there?',
  ],

  analogy: [
    'You tell some news to your friends and ask them to pass it on. Each friend who hears it tells all of their friends who have not heard it yet. First your friends hear it, then their friends, then the friends of those, ring after ring, like ripples on the pond.',
    'To keep it orderly, you keep two lists. One names everyone who has heard the news, so nobody is told twice. The other is a line of people who have heard it but not yet passed it on, in the order they heard it. The person at the front of the line passes it on next, and everyone new they tell joins the back.',
    'Everyone one friend away from you hears the news before anyone two friends away does.',
  ],

  beginner: [
    'A **breadth-first search**, or **BFS**, visits the nodes of a graph outwards from a start node: first the start, then every node one link away, then every node two links away, and so on. Breadth means width: it covers the whole width of each ring before it goes further out.',
    'It uses two things you already know. A queue holds the nodes that have been found but not yet visited, in the order they were found. A Set holds every node found so far, so that no node joins the queue twice.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Put the start in the Set and in the queue.',
        'Take the node at the front of the queue and visit it.',
        'Go through its neighbours. Each one not yet in the Set is new: add it to the Set and to the back of the queue.',
        'Go back to step 2, until the queue is empty.',
      ],
    },
    'Here is the example graph: six nodes, A to F, joined by A-B, A-C, B-D, C-D, D-E and E-F. The search starts at A.',
    {
      type: 'table',
      caption: 'A breadth-first search of the example graph from A',
      head: ['Visit', 'New neighbours, to the back', 'Queue afterwards'],
      rows: [
        ['A', 'B, then C', 'B C'],
        ['B', 'D (A is found already)', 'C D'],
        ['C', 'none: A and D are found', 'D'],
        ['D', 'E (B and C are found)', 'E'],
        ['E', 'F', 'F'],
        ['F', 'none', 'empty: the search ends'],
      ],
    },
    'Look at D. Both B and C lead to it, but it joined the queue once, when B found it. When C looked at D, the Set already held it. Without the Set, D would be queued twice, and in a graph with a loop, nodes would be queued for ever.',
    'New nodes join the back of the queue, so every node one link from A is visited before any node two links away. That is why a BFS also tells you how many links each node is from the start: B and C are 1, D is 2, E is 3 and F is 4. There is no way from A to F in fewer than 4 links.',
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

const found = new Set(['A'])
const queue = ['A']
let front = 0
const order = []
while (front < queue.length) {
  const node = queue[front]
  front++
  order.push(node)
  for (const next of graph.get(node)) {
    if (!found.has(next)) {
      found.add(next)
      queue.push(next)
    }
  }
}
console.log(order.join(' '))
`,
      },
      caption: 'Prints A B C D E F.',
    },
    'A node that no chain of links leads to from the start is never found, so it is never visited. If a graph has a second group of nodes with no link to the first, a BFS from A never reaches them.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the news',
      text: 'The Set is everyone who has heard the news. The queue is the line of people waiting to pass it on. A friend who hears it a second time, from someone else, does not join the line again.',
    },
  ],

  technical: [
    'Why nearest first is certain: the queue only ever holds nodes from two rings, in order, some k links from the start and behind them some k + 1 links away. A node k links away can only find new nodes k + 1 away. So all of ring k leaves the queue before any of ring k + 1, and each node is first found from a node one ring nearer, by a way with as few links as possible.',
    'Mark a node as found when it joins the queue, not when it is visited. If it is marked only at its visit, two nodes can both queue the same neighbour before it is visited, and it is visited twice. Even with a check that skips it the second time, the queue can then grow to one entry for every link.',
    'In a directed graph the search follows links only the way they point. If D has a link to A but A has none to D, a BFS from A never reaches D, while a BFS from D reaches A and everything A reaches.',
    'Keep the queue as an array with a front position, as in the queues lesson. `queue.shift()` also works, but it moves every waiting node along each time, which can make a big search much slower.',
    'To keep the number of links as well, replace the Set by a Map from each found node to its distance from the start. The start maps to 0, and a node found from `node` maps to one more than `node` does. `away.has(next)` then does the Set’s job. The walkthrough does this.',
    'A level-order traversal of a tree is a BFS from the root node. A tree has no loops and only one way to each node, so no node can be found twice, and the Set is not needed.',
  ],

  figures: [
    {
      figure: 'bfs-rings',
      caption:
        'A breadth-first search from A spreads out in rings, like ripples: B and C are 1 link away, D 2, E 3 and F 4. Part way through, A and B have been visited, and C and D wait in the queue.',
    },
  ],

  walkthrough: {
    intro: 'A breadth-first search that keeps each node’s number of links from the start in a Map, on the example graph plus a node G with no links.',
    code: {
      javascript: `function bfs(graph, start) {
  const away = new Map([[start, 0]])
  const queue = [start]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    console.log(node + ' is ' + away.get(node) + ' away')
    for (const next of graph.get(node)) {
      if (!away.has(next)) {
        away.set(next, away.get(node) + 1)
        queue.push(next)
      }
    }
  }
  return away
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

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']])
const away = bfs(graph, 'A')
console.log('Reached ' + away.size + ' of ' + graph.size)
`,
    },
    steps: [
      { lines: [31], text: 'Build the example graph, with a seventh node, G, that has no links.' },
      { lines: [19, 29], text: 'makeGraph, from the first lesson, gives every node a list of its neighbours. G’s list is empty.' },
      { lines: [32], text: 'Start the search at A.' },
      { lines: [1, 2], text: 'bfs starts. away records each found node’s number of links from the start. A is 0 links from itself. It also does the Set’s job: a node is found once it is in away.' },
      { lines: [3, 4], text: 'The queue starts with A, and front is the position of the node at its front.' },
      { lines: [5, 8], text: 'While nodes are waiting, take the one at the front and visit it: “A is 0 away”.' },
      { lines: [9, 12], text: 'A’s neighbours B and C are not in away yet: each is 0 + 1 = 1 link away, and joins the back of the queue.' },
      { lines: [5, 12], text: 'Visit B, 1 away: A is found already, and D is new, 2 away. Visit C, 1 away: A and D are both found, so nothing joins.' },
      { lines: [5, 14], text: 'Visit D, which adds E at 3; then E, which adds F at 4; then F, which adds nothing. The queue is empty and the loop ends.' },
      { lines: [16], text: 'Hand back away, which holds the six nodes that were reached.' },
      { lines: [33], text: 'Print “Reached 6 of 7”: no link leads to G, so it was never found.' },
    ],
    output: ['A is 0 away', 'B is 1 away', 'C is 1 away', 'D is 2 away', 'E is 3 away', 'F is 4 away', 'Reached 6 of 7'],
  },

  complexity: {
    time: {
      summary: 'O(n + m): each node reached is visited once, and each of its links is looked at once, so a two-way link is looked at twice, once from each end.',
      best: 'The start has no links: it is visited, its empty list is read, and the search ends after a few steps, whatever the size of the rest of the graph.',
      average: 'One visit for each node that can be reached, and one look for each end of their links.',
      worst: 'Every node can be reached: n visits and 2m looks for an undirected graph. The badge means linear in the nodes plus the links.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'A node joins the queue only if it is not in the Set, and joins the Set at that moment, so each node joins the queue at most once.',
        'Each node visited has its whole list read once, and all the lists together hold 2m entries for an undirected graph, m for a directed one.',
        'So the work is at most n visits plus 2m looks: O(n + m). Building the lists with makeGraph is another O(n + m), done once before the search.',
      ],
    },
    space: {
      summary: 'The Set and the queue hold each node at most once: O(n).',
      growth: 'linear',
      why: [
        'Both grow by one when a node is found, and a node is found at most once.',
        'When the start is linked to every other node, n − 1 nodes wait in the queue at once.',
      ],
    },
  },

  prosCons: {
    pros: [
      'It visits nodes nearest first, so it finds how few links each node is from the start.',
      'Each node and each link is handled once: O(n + m).',
      'It is a loop with a queue, not recursion, so a huge graph cannot overflow the call stack.',
      'It can stop as soon as it reaches the node it is looking for, sure that no nearer way exists.',
    ],
    cons: [
      'The queue can hold a large part of the graph at once, for example when the start has many neighbours.',
      'It counts links, not weights: on a road map, the fewest roads are not always the fewest kilometres.',
      'It needs a queue and a Set of its own.',
    ],
  },

  mistakes: [
    {
      title: 'Marking a node when it is visited, not when it is found',
      text: 'If the Set is only updated when a node is visited, B and C both queue D before D’s visit, and D is visited twice.',
      wrong: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C']]])
const visited = new Set()
const queue = ['A']
let front = 0
while (front < queue.length) {
  const node = queue[front]
  front++
  visited.add(node)
  console.log(node)
  for (const next of graph.get(node)) {
    if (!visited.has(next)) {
      queue.push(next)
    }
  }
}
`,
      },
      right: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C']]])
const found = new Set(['A'])
const queue = ['A']
let front = 0
while (front < queue.length) {
  const node = queue[front]
  front++
  console.log(node)
  for (const next of graph.get(node)) {
    if (!found.has(next)) {
      found.add(next)
      queue.push(next)
    }
  }
}
`,
      },
    },
    {
      title: 'Taking the newest node instead of the oldest',
      text: 'Taking nodes with `pop` turns the queue into a stack. The search then dives away from the start along one branch, and the nodes are no longer visited nearest first.',
    },
    {
      title: 'Expecting every node to be visited',
      text: 'A BFS only reaches the nodes that some chain of links leads to from the start, following one-way links only the way they point. To visit every node of the graph, you must start again from each node that has not been found.',
    },
  ],

  applications: [
    {
      title: 'Fewest moves in a puzzle',
      text: 'Treat each position of a puzzle as a node, and each move as a link to the position it makes. A BFS from the starting position reaches the solved position by the fewest moves.',
    },
    {
      title: 'People you may know',
      text: 'On a social network, a BFS from you that stops after two rings finds your friends’ friends, the people two links away, who are natural suggestions.',
    },
    {
      title: 'Exploring the web',
      text: 'A program that collects web pages can follow links from a start page in breadth-first order, so that pages a few clicks from the start are collected before pages many clicks away.',
    },
  ],

  interview: [
    {
      id: 'breadth-first-search-fewest',
      level: 'beginner',
      type: 'concept',
      question: 'Why does BFS reach every node by the fewest links from the start?',
      expects: 'The queue holds nodes in order of their distance: ring k, then ring k + 1. A node is first found from the nearest possible ring, so its distance is one more than its finder’s, and no shorter way can exist.',
      approach: 'Think about which rings can be in the queue at one time.',
      steps: [
        'The start is ring 0. Visiting a node in ring k can only add nodes in ring k + 1.',
        'New nodes join the back, so all of ring k leaves the queue before any of ring k + 1.',
        'So a node is first found by a node from the nearest ring that links to it, by a way with the fewest links.',
      ],
      why: 'First in, first out keeps the nodes in the order they were found, and they are found ring by ring.',
      alternatives: [],
      hints: ['Which nodes can a node in ring 2 add to the queue?', 'What would happen with a stack instead?'],
      followUps: ['Does this still hold when the links have different weights?', 'Why must a node be marked when it joins the queue?'],
    },
    {
      id: 'breadth-first-search-between',
      level: 'intermediate',
      type: 'coding',
      question:
        'Return the fewest links between two nodes of an undirected graph, or -1 if there is no way between them. Write it as `fewestLinks(graph, from, to)`; the tests build the graph from a list of nodes and a list of two-way links.',
      expects: 'A BFS from the first node with a Map of distances, stopping as soon as the second node is taken from the queue. O(n + m).',
      approach: 'BFS finds nodes nearest first, so the first time the target turns up, its distance is the answer.',
      steps: [
        'If the two nodes are the same, the answer is 0.',
        'Run a BFS from the first node, keeping each node’s distance in a Map.',
        'When the target is found, return its distance. If the queue runs out first, return -1.',
      ],
      code: {
        javascript: `function fewestLinks(graph, from, to) {
  const away = new Map([[from, 0]])
  const queue = [from]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    if (node === to) {
      return away.get(node)
    }
    for (const next of graph.get(node)) {
      if (!away.has(next)) {
        away.set(next, away.get(node) + 1)
        queue.push(next)
      }
    }
  }
  return -1
}

// Helpers: build the lists from two-way links.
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

function fewestLinksOf(nodes, links, from, to) {
  return fewestLinks(makeGraph(nodes, links), from, to)
}

console.log(fewestLinksOf(['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'A', 'F'))
`,
      },
      why: 'Nodes leave the queue nearest first, so when the target leaves it, no nearer way to it can turn up later.',
      complexity: { time: 'O(n + m), and often less, because it stops early.', space: 'O(n) for the Map and the queue.' },
      alternatives: ['Search from both ends at once and stop when the two searches meet, which often looks at far fewer nodes.'],
      hints: ['Which search finds nodes in order of distance?', 'When can you stop?'],
      run: {
        kind: 'function',
        functionName: 'fewestLinksOf',
        starter: {
          javascript: `function fewestLinks(graph, from, to) {
  // Return the fewest links between from and to, or -1 if to cannot be reached.
  return -1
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

function fewestLinksOf(nodes, links, from, to) {
  return fewestLinks(makeGraph(nodes, links), from, to)
}
`,
        },
        tests: [
          { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'A', 'F'], returns: 4 },
          { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'A', 'G'], returns: -1 },
          { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'A', 'A'], returns: 0 },
          { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'D', 'A'], returns: 2 },
          { args: [['A', 'B'], [], 'A', 'B'], returns: -1 },
          { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['A', 'C']], 'A', 'C'], returns: 1 },
        ],
      },
      followUps: ['How would you return the way itself, not just its length?', 'What if the links had weights?'],
    },
    {
      id: 'breadth-first-search-trace',
      level: 'intermediate',
      type: 'output',
      question: 'What does this print? The links go one way.',
      snippet: {
        javascript: `const graph = new Map([['A', ['C', 'B']], ['B', ['D']], ['C', ['D', 'A']], ['D', []]])
const found = new Set(['A'])
const queue = ['A']
let front = 0
const order = []
while (front < queue.length) {
  const node = queue[front]
  front++
  order.push(node)
  for (const next of graph.get(node)) {
    if (!found.has(next)) {
      found.add(next)
      queue.push(next)
    }
  }
}
console.log(order.join(' '))
`,
      },
      expects: 'A C B D. A’s list adds C then B; C adds D and skips A; B finds D already found; D has no links.',
      approach: 'Keep the queue and the Set on paper, one visit at a time.',
      steps: [
        'Visit A: C and B are new, so the queue is C B.',
        'Visit C: D is new and A is found, so the queue is B D.',
        'Visit B: D is found already. Visit D: nothing. It prints A C B D.',
      ],
      why: 'Neighbours join in the order of each list, so C, listed first in A’s list, is visited before B.',
      alternatives: [],
      hints: ['Which of A’s neighbours joins the queue first?', 'Is D queued a second time when B is visited?'],
      followUps: ['What would it print starting from D?', 'What changes if A’s list is [B, C]?'],
    },
  ],

  exercises: [
    {
      id: 'breadth-first-search-away',
      title: 'How many links away?',
      level: 'beginner',
      kind: 'function',
      functionName: 'linksAwayOf',
      prompt: [
        'Write `linksAway(graph, start)`, which returns how many links each node is from start, by the fewest links, as an array in the order of the graph’s nodes. A node that cannot be reached gets -1.',
        'The tests call `linksAwayOf(nodes, links, start)`, which builds the undirected graph with makeGraph and calls your function. Only `linksAway` needs writing.',
      ],
      examples: [
        { input: "linksAwayOf(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'A')", output: '[0, 1, 1, 2, 3, 4]' },
        { input: "linksAwayOf(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'C'], ['D', 'E']], 'B')", output: '[1, 0, 1, -1, -1]', note: 'D and E cannot be reached from B.' },
      ],
      constraints: ['1 to 8 nodes, named by capital letters in alphabetical order.', 'start is a node of the graph.'],
      starter: {
        javascript: `function linksAway(graph, start) {
  const result = []
  // Your code here
  return result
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

function linksAwayOf(nodes, links, start) {
  return linksAway(makeGraph(nodes, links), start)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'A'], returns: [0, 1, 1, 2, 3, 4] },
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'D'], returns: [2, 1, 1, 0, 1, 2] },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'C'], ['D', 'E']], 'B'], returns: [1, 0, 1, -1, -1] },
        { args: [['A'], [], 'A'], returns: [0] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], 'A'], returns: [0, 1, 2, 1] },
        { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'G'], ['G', 'H']], 'H'], returns: [7, 6, 5, 4, 3, 2, 1, 0] },
      ],
      hints: [
        'Run a BFS from start, keeping each found node’s number of links in a Map, as the walkthrough does.',
        'A node found from `node` is one link further than `node`.',
        'At the end, go through the graph’s nodes with `for (const [node, list] of graph)` and push the number from the Map, or -1 if the Map does not have the node.',
      ],
      solutions: [
        {
          title: 'BFS with a Map of distances',
          code: {
            javascript: `function linksAway(graph, start) {
  const away = new Map([[start, 0]])
  const queue = [start]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const next of graph.get(node)) {
      if (!away.has(next)) {
        away.set(next, away.get(node) + 1)
        queue.push(next)
      }
    }
  }
  const result = []
  for (const [node, list] of graph) {
    if (away.has(node)) {
      result.push(away.get(node))
    } else {
      result.push(-1)
    }
  }
  return result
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

function linksAwayOf(nodes, links, start) {
  return linksAway(makeGraph(nodes, links), start)
}
`,
          },
          explanation: 'The BFS gives every node it reaches one more than the node that found it, and nodes are found nearest first, so each number is the fewest links. Nodes never found are not in the Map and get -1.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Map and the queue.' },
        },
        {
          title: 'One ring at a time',
          code: {
            javascript: `function linksAway(graph, start) {
  const found = new Set([start])
  const away = new Map()
  let ring = [start]
  let links = 0
  while (ring.length > 0) {
    const nextRing = []
    for (const node of ring) {
      away.set(node, links)
      for (const next of graph.get(node)) {
        if (!found.has(next)) {
          found.add(next)
          nextRing.push(next)
        }
      }
    }
    ring = nextRing
    links = links + 1
  }
  const result = []
  for (const [node, list] of graph) {
    if (away.has(node)) {
      result.push(away.get(node))
    } else {
      result.push(-1)
    }
  }
  return result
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

function linksAwayOf(nodes, links, start) {
  return linksAway(makeGraph(nodes, links), start)
}
`,
          },
          explanation: 'Instead of one queue, keep each ring in its own array and build the next ring from its neighbours. The ring number is the same for every node in it, so it is counted once per ring.',
          complexity: { time: 'O(n + m).', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'breadth-first-search-suggest',
      title: 'People you may know',
      level: 'intermediate',
      kind: 'function',
      functionName: 'suggestOf',
      prompt: [
        'Write `suggest(graph, person)`, which returns, in alphabetical order, everyone exactly two links from person: friends of friends who are not already friends, and not the person themselves.',
        'The tests call `suggestOf(nodes, links, person)`, which builds the undirected graph with makeGraph and calls your function. Only `suggest` needs writing.',
      ],
      examples: [
        { input: "suggestOf(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'D')", output: "['A', 'F']" },
        { input: "suggestOf(['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['A', 'C']], 'A')", output: '[]', note: 'C is a friend of B, but already a friend of A.' },
      ],
      constraints: ['1 to 8 nodes, named by capital letters.', 'person is a node of the graph.'],
      starter: {
        javascript: `function suggest(graph, person) {
  const result = []
  // Your code here
  return result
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

function suggestOf(nodes, links, person) {
  return suggest(makeGraph(nodes, links), person)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'A'], returns: ['D'] },
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']], 'D'], returns: ['A', 'F'] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['A', 'D']], 'B'], returns: ['C', 'D'] },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['A', 'C']], 'A'], returns: [] },
        { args: [['A', 'B'], [], 'A'], returns: [] },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E']], 'A'], returns: ['C'] },
      ],
      hints: [
        'A BFS from person finds everyone’s number of links. You want the ones at exactly 2.',
        'Nothing beyond 2 matters, so the search can stop adding nodes once it visits a node 2 links away.',
        'Collect the nodes whose number is 2, then sort them.',
      ],
      solutions: [
        {
          title: 'A BFS that stops after two rings',
          code: {
            javascript: `function suggest(graph, person) {
  const away = new Map([[person, 0]])
  const queue = [person]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    if (away.get(node) === 2) {
      break
    }
    for (const next of graph.get(node)) {
      if (!away.has(next)) {
        away.set(next, away.get(node) + 1)
        queue.push(next)
      }
    }
  }
  const result = []
  for (const [node, links] of away) {
    if (links === 2) {
      result.push(node)
    }
  }
  result.sort()
  return result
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

function suggestOf(nodes, links, person) {
  return suggest(makeGraph(nodes, links), person)
}
`,
          },
          explanation: 'Nodes leave the queue nearest first, so the first node 2 links away to leave it means every node 1 link away has been visited, and every node 2 links away has been found. The search stops there.',
          complexity: { time: 'O(the friends and friends of friends, and their links), at most O(n + m).', space: 'O(n).' },
        },
        {
          title: 'Friends of friends, with a Set',
          code: {
            javascript: `function suggest(graph, person) {
  const friends = new Set(graph.get(person))
  const picked = new Set()
  for (const friend of graph.get(person)) {
    for (const other of graph.get(friend)) {
      if (other !== person && !friends.has(other)) {
        picked.add(other)
      }
    }
  }
  const result = []
  for (const node of picked) {
    result.push(node)
  }
  result.sort()
  return result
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

function suggestOf(nodes, links, person) {
  return suggest(makeGraph(nodes, links), person)
}
`,
          },
          explanation: 'Two rings are few enough to write out directly: look at every friend’s friends, and keep those who are neither the person nor already a friend. The Set picked drops repeats, such as D reached through both B and C.',
          complexity: { time: 'O(the total length of the friends’ lists).', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bfs',
    input: {
      graph: { directed: false, nodes: ['A', 'B', 'C', 'D', 'E', 'F'], links: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']] },
      start: 'A',
    },
    intro: 'A breadth-first search of the example graph from A. Watch each node join the back of the queue once, with its number of links from A written under it, and the visits spread out ring by ring.',
  },

  experiment: {
    visualizer: 'bfs',
    intro: 'Change the graph or the start and run the search again. Before each run, say which nodes will be visited, and in what order.',
    tasks: [
      'On the example, predict the number written under each node when it is found. Run it and check E and F.',
      'Choose the preset with two groups. Predict which nodes are never visited, then check.',
      'Choose the one-way links. Predict whether D is visited from A, then check. Then start from D instead.',
      'Type A-B, A-C, A-D, A-E, A-F, starting from A. Predict the most nodes waiting in the queue at once, then watch.',
    ],
  },

  quiz: [
    {
      id: 'breadth-first-search-quiz-order',
      type: 'choice',
      question: 'A BFS of the example graph (A-B, A-C, B-D, C-D, D-E, E-F) starts at E. In what order are the nodes visited?',
      options: [
        { text: 'E D F B C A', correct: true, why: 'E’s list is [D, F], so D and F are 1 link away. D then adds B and C, which are 2 away, and B adds A, 3 away.' },
        { text: 'E D B A C F', why: 'That keeps going deeper from D before visiting F. A BFS visits all of ring 1, D and F, before ring 2.' },
        { text: 'E F D C B A', why: 'E’s list has D before F, because D-E was typed before E-F, so D joins the queue first.' },
        { text: 'E D F C B A', why: 'D’s list is [B, C, E], so B joins the queue before C.' },
      ],
    },
    {
      id: 'breadth-first-search-quiz-print',
      type: 'output',
      question: 'What does this program print? The links go one way.',
      code: {
        javascript: `const graph = new Map([['A', ['D', 'B']], ['B', ['C']], ['C', []], ['D', ['B', 'E']], ['E', []]])
const found = new Set(['A'])
const queue = ['A']
let front = 0
const order = []
while (front < queue.length) {
  const node = queue[front]
  front++
  order.push(node)
  for (const next of graph.get(node)) {
    if (!found.has(next)) {
      found.add(next)
      queue.push(next)
    }
  }
}
console.log(order.join(' '))
console.log(queue.length)
`,
      },
      answer: ['A D B E C', '5'],
      why: 'A adds D, then B. D finds B already found and adds E. B adds C. E and C add nothing. Each of the five nodes joined the queue exactly once, so it holds 5 entries.',
    },
    {
      id: 'breadth-first-search-quiz-away',
      type: 'blank',
      question: 'Fill in the gap so that the search prints each node with its number of links from A.',
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A']], ['D', ['B']]])
const away = new Map([['A', 0]])
const queue = ['A']
let front = 0
while (front < queue.length) {
  const node = queue[front]
  front++
  console.log(node + ' ' + away.get(node))
  for (const next of graph.get(node)) {
    if (!away.has(next)) {
      away.set(next, ___)
      queue.push(next)
    }
  }
}
`,
      },
      answers: ['away.get(node) + 1', 'away.get(node)+1', '1 + away.get(node)', '1+away.get(node)'],
      prints: ['A 0', 'B 1', 'C 1', 'D 2'],
      why: 'next is found from node, one link further out, so its number is one more than node’s.',
    },
    {
      id: 'breadth-first-search-quiz-found',
      type: 'bug',
      question: 'This should print A B C D E F, a BFS of the example graph. It prints only A. Which line is wrong?',
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D', 'F']], ['F', ['E']]])
const found = new Set(['A'])
const queue = ['A']
let front = 0
const order = []
while (front < queue.length) {
  const node = queue[front]
  front++
  order.push(node)
  for (const next of graph.get(node)) {
    if (!found.has(node)) {
      found.add(next)
      queue.push(next)
    }
  }
}
console.log(order.join(' '))
`,
      },
      line: 11,
      fixed: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D', 'F']], ['F', ['E']]])
const found = new Set(['A'])
const queue = ['A']
let front = 0
const order = []
while (front < queue.length) {
  const node = queue[front]
  front++
  order.push(node)
  for (const next of graph.get(node)) {
    if (!found.has(next)) {
      found.add(next)
      queue.push(next)
    }
  }
}
console.log(order.join(' '))
`,
      },
      fixedPrints: ['A B C D E F'],
      why: 'The check asks whether node, the one being visited, has been found. It always has, so no neighbour ever joins the queue. The question is whether next is new.',
    },
    {
      id: 'breadth-first-search-quiz-unreached',
      type: 'choice',
      question: 'A BFS starts at A in an undirected graph with the links A-B, B-C and D-E. Which nodes are never visited?',
      options: [
        { text: 'D and E', correct: true, why: 'No chain of links leads from A to D or E, so they are never found.' },
        { text: 'None: a BFS visits every node', why: 'It visits only the nodes it can reach from the start by following links.' },
        { text: 'C, D and E', why: 'C is two links from A, through B, so it is found and visited.' },
        { text: 'E only', why: 'D is not linked to A, B or C either. Being next to E does not help.' },
      ],
    },
    {
      id: 'breadth-first-search-quiz-steps',
      type: 'order',
      question: 'Put the steps of a breadth-first search in order.',
      steps: [
        'Put the start in the Set and in the queue.',
        'Take the node at the front of the queue.',
        'Visit that node.',
        'Add each of its neighbours not yet in the Set to the Set and to the back of the queue.',
        'Go back to taking the front node, until the queue is empty.',
      ],
      why: 'The start must be found before anything is taken. Each round takes the oldest node, visits it, and lines up its new neighbours behind everyone already waiting.',
    },
  ],

  takeaways: [
    'A breadth-first search (BFS) visits a graph outwards from a start: everything 1 link away, then 2, then 3.',
    'A queue holds nodes found but not yet visited; a Set holds every node found, so none joins the queue twice.',
    'Mark a node as found when it joins the queue, not when it is visited.',
    'Nodes come out nearest first, so BFS finds how few links each node is from the start, and nodes it cannot reach are never visited.',
    'It costs O(n + m) time and O(n) memory.',
  ],

  related: [
    { lesson: 'tree-traversal-level-order', why: 'The same queue on a tree, where no node can be found twice.' },
    { lesson: 'queues', why: 'The queue, kept as an array and a front position.' },
    { lesson: 'depth-first-search', why: 'The other way to explore a graph: as deep as you can go first.' },
    { lesson: 'shortest-path-intro', why: 'Using BFS to find the way itself, not just how many links it takes.' },
  ],
}
