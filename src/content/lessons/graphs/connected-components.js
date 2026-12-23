// Lesson 5 of "Graphs and graph traversal". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'connected-components',
  module: 'graphs',
  title: 'Connected components: the separate pieces',
  summary:
    'A graph can fall into separate pieces, its connected components; starting a search from every node that no search has reached yet finds them all, gives each node a group number, and costs O(n + m).',

  terms: [
    {
      term: 'connected graph',
      meaning: 'A graph in which every node can reach every other node by following links.',
    },
    {
      term: 'connected component',
      meaning: 'One separate piece of a graph: a group of nodes that can all reach one another, together with every node any of them can reach. Every node is in exactly one.',
    },
  ],

  intro: [
    'Think of a social network, where two people are joined by a link when they are friends. You are joined to your friends, through them to their friends, and so on. But the network is not always one web: a group of friends at another school may know nobody at yours.',
    'The last two lessons searched a graph from one start. Breadth-first search and depth-first search both find every node the start can reach, and nothing else. This lesson is about everything else: how many separate pieces does a graph fall into, and which node belongs to which? The answer is a search, started again and again.',
  ],

  why: [
    'Many questions about a network are about its pieces. Is the road network of a country in one piece, so that every town can reach every other? After a storm closes some roads, which villages are cut off? How many separate friend groups are there in a class?',
    'One search only answers "what can I reach from here?". Searching from every node and comparing would repeat the same work n times. The method of this lesson finds every piece in one pass over the graph, and gives each node a number saying which piece it is in, so that "are these two joined?" becomes a single look-up.',
  ],

  analogy: [
    'A teacher wants to know how many separate friend groups her class has. She whispers a colour, "red", to one pupil, who passes it on to their friends, who pass it on to theirs. Everyone who hears "red" puts on a red sticker. When the word stops spreading, the red stickers are one group. Nobody else can be in it: if they had a friend in that group, the word would have reached them.',
    'Then she finds a pupil with no sticker yet and whispers a new colour, "blue", which spreads the same way. Then "green", and so on, until every pupil wears a sticker.',
    'The number of colours she used is the number of friend groups. She never starts a colour with a pupil who already wears a sticker, so no group is counted twice.',
  ],

  beginner: [
    'A graph is a **connected graph** when every node can reach every other node by following links. A road map of one island, where you can drive from any town to any other, is a connected graph. Many graphs are not: they fall into separate pieces, with no link at all between one piece and another.',
    'Each separate piece is a **connected component**: a group of nodes that can all reach one another, together with every node any of them can reach. Every node is in exactly one connected component, so a node with no links is a piece on its own.',
    'Here is the example of this lesson: eight friends, Ana, Ben, Cara, Dev, Eli, Finn, Gita and Hugo, written A to H. A link means that two of them are friends: A-B, B-C, D-E, F-G, G-H and F-H.',
    'Ana reaches Ben directly, and Cara through Ben. Dev and Eli know only each other. Finn, Gita and Hugo all know each other. So the graph has three connected components: A, B and C; D and E; F, G and H. It is not a connected graph: Ana cannot reach Dev, however many links she follows.',
    'To find the pieces, go through the nodes in order. A node that no search has found yet starts a new group, and a search from it finds everything in that group. A node already found is skipped: it belongs to a group counted before.',
    {
      type: 'code',
      code: {
        javascript: `function countGroups(graph) {
  const seen = new Set()
  let count = 0
  for (const start of graph.keys()) {
    if (seen.has(start)) {
      continue
    }
    count++
    seen.add(start)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return count
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']])
console.log(countGroups(graph))

// Helper: give every node a list of its neighbours, from the links.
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
`,
      },
      caption: 'Prints 3.',
    },
    {
      type: 'table',
      caption: 'The outer loop on the example',
      head: ['Node', 'Found already?', 'What happens'],
      rows: [
        ['A', 'no', 'Starts group 1; the search finds B and C.'],
        ['B, C', 'yes', 'Skipped.'],
        ['D', 'no', 'Starts group 2; the search finds E.'],
        ['E', 'yes', 'Skipped.'],
        ['F', 'no', 'Starts group 3; the search finds G and H.'],
        ['G, H', 'yes', 'Skipped.'],
      ],
    },
    'Three searches, so three groups. Each search is an ordinary breadth-first search; the only new thing is the loop around it.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the stickers',
      text: 'Each group number is a sticker colour. Starting a search is whispering a new colour to a pupil with no sticker, and the search spreads it from friend to friend. Skipping a node is walking past a pupil who already wears a sticker.',
    },
  ],

  technical: [
    'In a graph whose links go both ways, "can reach" behaves tidily. Every node reaches itself. If A reaches B, then B reaches A, along the same links backwards. If A reaches B and B reaches C, then A reaches C, through B. These three facts mean that the nodes split cleanly into connected components: no node is in two pieces, and every node is in one.',
    'So a search from any node of a piece finds exactly that piece, whichever node you start from and whichever search you use. The group numbers depend on the order of the outer loop; the pieces never do.',
    'Every node is given a group once, when it is first found, and joins a queue once. Each link sits in two lists, so it is looked at twice. With n nodes and m links that is O(n + m). A graph with no links still costs n steps, and has n connected components of one node each.',
    'A link can join at most two pieces into one. Start with n nodes and no links, which is n pieces, and add the links one at a time: each one joins two pieces or falls inside a piece. So a graph with n nodes and m links has at least n − m connected components, and a connected graph of n nodes needs at least n − 1 links.',
    'With the numbers stored in a Map, as in the walkthrough, "are A and F in the same piece?" is one comparison of two numbers.',
    'With one-way links, a link A → B does not let B reach A. Ignoring the arrows, as if every link went both ways, gives the pieces this method finds. Groups in which every node reaches every other along the arrows are a harder problem, beyond this lesson.',
    'A recursive depth-first search works just as well inside the loop and is shorter to write, but on a very long chain of nodes its calls go as deep as the chain, and the call stack can overflow. A queue in an ordinary array has no such limit.',
  ],

  figures: [
    {
      figure: 'friend-groups',
      caption:
        'The example: eight friends, A to H, and six links. They fall into three connected components, each inside its own dashed box: A, B and C; D and E; F, G and H. No link crosses from one box to another.',
    },
  ],

  walkthrough: {
    intro: 'The method on the example, giving every node a group number in a Map and then printing each node’s number. Watch the outer loop start a new group only at A, D and F.',
    code: {
      javascript: `function findGroups(graph) {
  const group = new Map()
  let count = 0
  for (const start of graph.keys()) {
    if (group.has(start)) {
      continue
    }
    count++
    group.set(start, count)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!group.has(next)) {
          group.set(next, count)
          queue.push(next)
        }
      }
    }
  }
  return group
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']])
const group = findGroups(graph)
for (const [node, number] of group) {
  console.log(node + ': group ' + number)
}

// Helper: give every node a list of its neighbours, from the links.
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
`,
    },
    steps: [
      { lines: [26], text: 'Build the example graph: eight friends and six links.' },
      { lines: [32, 43], text: 'The helper gives every node a list, and writes each link into the lists at both ends.' },
      { lines: [27], text: 'Ask findGroups for every node’s group number.' },
      { lines: [1, 3], text: '`group` will map each node to its number; no group has been started yet.' },
      { lines: [4, 7], text: 'Go through the nodes in order. A has no group, so it is not skipped.' },
      { lines: [8, 11], text: 'A starts group 1, and a queue starts with A for a breadth-first search.' },
      { lines: [12, 14], text: 'Take A from the front of the queue.' },
      { lines: [15, 19], text: 'A’s neighbour B has no group: it gets group 1 and joins the queue. From B, C joins the same way.' },
      { lines: [12, 21], text: 'The queue is used up: group 1 is A, B and C.' },
      { lines: [4, 7], text: 'Back in the outer loop, B and C have a group, so they are skipped.' },
      { lines: [8, 21], text: 'D starts group 2 and finds E. F starts group 3 and finds G and H. E, G and H are skipped later.' },
      { lines: [23], text: 'Every node has a number: hand back the Map.' },
      { lines: [28, 29], text: '`[node, number]` takes the two halves of each pair. Print each node with its group.' },
    ],
    output: ['A: group 1', 'B: group 1', 'C: group 1', 'D: group 2', 'E: group 2', 'F: group 3', 'G: group 3', 'H: group 3'],
  },

  complexity: {
    time: {
      summary: 'O(n + m) for n nodes and m links: each node is given a group once, and each link is looked at from both ends.',
      best: 'There is no lucky graph of the same size: every node gets a group and every list is read.',
      average: 'n nodes handled once each and 2m looks along the links.',
      worst: 'The same O(n + m): more links only means more lists to read.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The outer loop looks at all n nodes once; a node already found costs one check.',
        'Each node joins a queue once, when it is first found, and leaves it once.',
        'Each link is in two lists, so reading every list is 2m looks.',
        'So the total is about n + 2m: O(n + m). The badge means linear in the nodes plus the links.',
      ],
    },
    space: {
      summary: 'O(n): the Map holds every node, and a queue at most every node.',
      growth: 'linear',
      why: ['The Map ends with one entry for each of the n nodes, and a queue holds at most one piece.', 'The graph itself is the input, so it is not counted.'],
    },
  },

  prosCons: {
    pros: [
      'One pass over the graph finds every piece, in O(n + m).',
      'It is only a loop around a search you already know: breadth-first and depth-first both work.',
      'Once every node has a group number, "are these two joined?" is a single comparison.',
      'Nodes with no links need no special case: each becomes a group of one.',
    ],
    cons: [
      'If links are added later, the numbers must be worked out again.',
      'With one-way links it only finds the pieces you get by ignoring the arrows.',
      'It needs a group number for every node, on top of the graph itself.',
    ],
  },

  mistakes: [
    {
      title: 'Starting a group at every node',
      text: 'Without the check at the top of the outer loop, every node starts a new group, even one an earlier search found. The count comes out as the number of nodes, not the number of pieces.',
      wrong: {
        javascript: `function countGroups(graph) {
  const seen = new Set()
  let count = 0
  for (const start of graph.keys()) {
    count++
    seen.add(start)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return count
}
`,
      },
      right: {
        javascript: `function countGroups(graph) {
  const seen = new Set()
  let count = 0
  for (const start of graph.keys()) {
    if (seen.has(start)) {
      continue
    }
    count++
    seen.add(start)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return count
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']])
console.log(countGroups(graph))

// Helper: give every node a list of its neighbours, from the links.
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
`,
      },
    },
    {
      title: 'Marking a node when it leaves the queue',
      text: 'Give a node its group the moment it joins the queue. Otherwise it can join several times: in the triangle F, G, H, both F and G would put H in the queue. The answer stays right, but the work grows.',
    },
    {
      title: 'Leaving out the nodes with no links',
      text: 'A node with no links is a connected component of its own. Code that builds the graph from the links alone never hears of it. Build the graph from the list of nodes too, as `makeGraph` does.',
    },
  ],

  applications: [
    {
      title: 'Is a network in one piece?',
      text: 'A road network is a connected graph exactly when one search reaches every town. If a road is closed, counting the connected components again shows whether any town has been cut off.',
    },
    {
      title: 'Groups in a social network',
      text: 'Friends of friends form a connected component. Finding the components, and their sizes, shows how a network splits into communities that share no links.',
    },
    {
      title: 'Records about the same person',
      text: 'A list of customers may hold one person several times. Linking records that share an email address or a phone number, then finding the connected components, gathers each person’s records into one group.',
    },
  ],

  interview: [
    {
      id: 'connected-components-what',
      level: 'beginner',
      type: 'concept',
      question: 'What is a connected component of a graph, and how many does a graph with six nodes and no links have?',
      expects:
        'A connected component is a largest group of nodes that can all reach one another: a separate piece of the graph. Every node is in exactly one. With no links, each node is a piece of its own: six components.',
      approach: 'Say what "can reach" means, then ask what each node reaches when there are no links.',
      steps: [
        'Two nodes are in the same component when a path of links joins them.',
        'A component takes in everything its nodes can reach.',
        'With no links, each node reaches only itself: six components.',
      ],
      why: 'With two-way links, reaching works both ways and passes along, so the nodes split into pieces with no overlap.',
      alternatives: [],
      hints: ['What can a node reach when it has no links?', 'Can a node be in no component at all?'],
      followUps: ['What is the fewest number of components a graph with n nodes and m links can have?', 'How would you find the components in code?'],
    },
    {
      id: 'connected-components-check',
      level: 'beginner',
      type: 'coding',
      question: 'Write `isConnected(nodes, links)`, which says whether a graph with two-way links is a connected graph. A graph with no nodes counts as connected.',
      expects: 'One search from any node, then a check that it reached every node. O(n + m) time and O(n) memory.',
      approach: 'A graph is connected exactly when a search from one node reaches all of them, so one search is enough.',
      steps: [
        'If there are no nodes, return true.',
        'Run a breadth-first search from the first node, keeping a Set of the nodes found.',
        'Return whether the Set holds as many nodes as the graph.',
      ],
      code: {
        javascript: `function isConnected(nodes, links) {
  if (nodes.length === 0) {
    return true
  }
  const graph = makeGraph(nodes, links)
  const seen = new Set()
  seen.add(nodes[0])
  const queue = [nodes[0]]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const next of graph.get(node)) {
      if (!seen.has(next)) {
        seen.add(next)
        queue.push(next)
      }
    }
  }
  return seen.size === nodes.length
}

console.log(isConnected(['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'D']]))
console.log(isConnected(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D']]))

// Helper: give every node a list of its neighbours, from the links.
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
`,
      },
      why: 'With two-way links, if every node can be reached from the first one, any two nodes can reach each other through it.',
      complexity: { time: 'O(n + m): one breadth-first search.', space: 'O(n) for the Set and the queue.' },
      alternatives: ['Count the connected components with the method of this lesson and check that there is at most one; it costs the same O(n + m).'],
      hints: ['Does it matter which node the search starts from?', 'How do you know the search missed a node?'],
      run: {
        kind: 'function',
        functionName: 'isConnected',
        starter: {
          javascript: `function isConnected(nodes, links) {
  // Return true if every node can be reached from every other node.
  return true
}

// Helper: give every node a list of its neighbours, from the links.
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
`,
        },
        tests: [
          { args: [[], []], returns: true },
          { args: [['A'], []], returns: true },
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'D']]], returns: false },
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D']]], returns: true },
          { args: [['A', 'B'], []], returns: false },
          { args: [['A', 'B', 'C'], [['C', 'A'], ['B', 'C']]], returns: true },
        ],
      },
      followUps: ['What changes if the links go one way?', 'How many links must a connected graph of n nodes have at least?'],
    },
    {
      id: 'connected-components-queries',
      level: 'intermediate',
      type: 'scenario',
      question: 'A program must answer thousands of questions of the form "are X and Y in the same piece of this graph?". The graph does not change. How would you make each answer fast?',
      expects: 'Find the connected components once, giving every node a group number, in O(n + m). Then each question is one comparison, O(1), instead of a search each time.',
      approach: 'Do the expensive work once, and store its result in a form that answers every question cheaply.',
      steps: [
        'From each node with no group yet, start a search that gives a new number to everything it reaches.',
        'Keep the numbers in a Map from node to group number.',
        'X and Y are in the same piece exactly when their numbers are equal.',
      ],
      why: 'Two nodes are in the same piece exactly when the same search found both, which is what an equal number records.',
      complexity: { time: 'O(n + m) once, to number the groups; then O(1) for each question.', space: 'O(n) for the Map of group numbers.' },
      alternatives: ['One search per question costs O(n + m) every time: fine once, slow for thousands.', 'If links keep arriving, a structure from a later lesson keeps the groups up to date.'],
      hints: ['What could you work out once, before any question arrives?', 'What does an equal group number say about two nodes?'],
      followUps: ['What if a new link is added between questions?', 'How much memory do the group numbers need?'],
    },
  ],

  exercises: [
    {
      id: 'connected-components-count',
      title: 'Count the groups',
      level: 'beginner',
      kind: 'function',
      functionName: 'countGroupsOf',
      prompt: [
        'Write `countGroups(graph)`, which returns the number of connected components of a graph whose links go both ways. The graph is a Map from each node to the list of its neighbours, as `makeGraph` builds it.',
        'The tests call `countGroupsOf(nodes, links)`, which builds the graph and calls your function. Only `countGroups` needs writing.',
      ],
      examples: [
        { input: "countGroupsOf(['A', 'B', 'C'], [['A', 'B']])", output: '2', note: 'A and B are one piece; C is a piece on its own.' },
        { input: 'countGroupsOf([], [])', output: '0' },
      ],
      constraints: ['There are 0 to 8 nodes, named by capital letters.', 'Each link joins two different nodes, and no link appears twice.'],
      starter: {
        javascript: `function countGroups(graph) {
  // Your code here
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
    graph.get(b).push(a)
  }
  return graph
}
function countGroupsOf(nodes, links) {
  return countGroups(makeGraph(nodes, links))
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C'], [['A', 'B']]], returns: 2 },
        { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']]], returns: 3 },
        { args: [[], []], returns: 0 },
        { args: [['A'], []], returns: 1 },
        { args: [['A', 'B', 'C', 'D', 'E'], []], returns: 5 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']]], returns: 1 },
      ],
      hints: [
        'Go through `graph.keys()`, and remember in a Set every node a search has found.',
        'A node not in the Set starts a new group: add 1 to the count and search from it.',
        'Use a breadth-first search: add each neighbour not yet in the Set to the Set and to the queue.',
      ],
      solutions: [
        {
          title: 'A breadth-first search from each new node',
          code: {
            javascript: `function countGroups(graph) {
  const seen = new Set()
  let count = 0
  for (const start of graph.keys()) {
    if (seen.has(start)) {
      continue
    }
    count++
    seen.add(start)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return count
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
function countGroupsOf(nodes, links) {
  return countGroups(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'Each node not yet found starts one group, and its search marks the whole piece as found, so the rest of the piece is skipped. An empty graph never enters the loop and gives 0.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Set and the queue.' },
        },
        {
          title: 'A depth-first search that calls itself',
          code: {
            javascript: `function countGroups(graph) {
  const seen = new Set()
  let count = 0
  for (const start of graph.keys()) {
    if (!seen.has(start)) {
      count++
      explore(graph, start, seen)
    }
  }
  return count
}

function explore(graph, node, seen) {
  seen.add(node)
  for (const next of graph.get(node)) {
    if (!seen.has(next)) {
      explore(graph, next, seen)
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
    graph.get(b).push(a)
  }
  return graph
}
function countGroupsOf(nodes, links) {
  return countGroups(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'The same loop with a recursive depth-first search. It finds the same pieces, because any search finds everything a start can reach, but a long chain makes the calls go as deep as the chain.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Set and the calls waiting on the call stack.' },
        },
      ],
    },
    {
      id: 'connected-components-largest',
      title: 'The biggest group',
      level: 'intermediate',
      kind: 'function',
      functionName: 'largestGroupOf',
      prompt: [
        'Write `largestGroup(graph)`, which returns how many nodes the biggest connected component has. A graph with no nodes gives 0.',
        'The tests call `largestGroupOf(nodes, links)`, which builds the graph first. Only `largestGroup` needs writing.',
      ],
      examples: [
        { input: "largestGroupOf(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']])", output: '3' },
        { input: "largestGroupOf(['A', 'B', 'C', 'D', 'E'], [['A', 'B']])", output: '2', note: 'C, D and E are pieces of one node each.' },
      ],
      constraints: ['There are 0 to 8 nodes, named by capital letters.', 'Each link joins two different nodes, and no link appears twice.'],
      starter: {
        javascript: `function largestGroup(graph) {
  let largest = 0
  // Your code here
  return largest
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
function largestGroupOf(nodes, links) {
  return largestGroup(makeGraph(nodes, links))
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']]], returns: 3 },
        { args: [[], []], returns: 0 },
        { args: [['A'], []], returns: 1 },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B']]], returns: 2 },
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F']]], returns: 6 },
        { args: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], [['A', 'B'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'C']]], returns: 4 },
      ],
      hints: [
        'Find the pieces as when counting them: a search from every node not yet found.',
        'Count how many nodes each search finds, and keep the biggest count.',
        'Every node of a piece joins the queue once, so the queue’s length at the end is the size of the piece.',
      ],
      solutions: [
        {
          title: 'Measure each piece with its queue',
          code: {
            javascript: `function largestGroup(graph) {
  const seen = new Set()
  let largest = 0
  for (const start of graph.keys()) {
    if (seen.has(start)) {
      continue
    }
    seen.add(start)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
    largest = Math.max(largest, queue.length)
  }
  return largest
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
function largestGroupOf(nodes, links) {
  return largestGroup(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'Each search starts a new queue, and every node of the piece joins it exactly once, because it is marked as it joins. So `queue.length` at the end is the size of the piece.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Set and the queue.' },
        },
        {
          title: 'A recursive search that counts as it goes',
          code: {
            javascript: `function largestGroup(graph) {
  const seen = new Set()
  let largest = 0
  for (const start of graph.keys()) {
    if (!seen.has(start)) {
      largest = Math.max(largest, explore(graph, start, seen))
    }
  }
  return largest
}

function explore(graph, node, seen) {
  seen.add(node)
  let size = 1
  for (const next of graph.get(node)) {
    if (!seen.has(next)) {
      size = size + explore(graph, next, seen)
    }
  }
  return size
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
function largestGroupOf(nodes, links) {
  return largestGroup(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'Each call counts itself, 1, plus what its calls for new neighbours count. A node is marked before its neighbours are searched, so none is counted twice, and the first call hands back the size of the piece.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Set and the call stack.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'components',
    input: {
      graph: {
        directed: false,
        nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        links: [
          ['A', 'B'],
          ['B', 'C'],
          ['D', 'E'],
          ['F', 'G'],
          ['G', 'H'],
          ['F', 'H'],
        ],
      },
    },
    intro: 'The example: eight friends and six links. Watch the outer loop skip every node that already has a group, and start a new search, with a new group number, only at A, D and F.',
  },

  experiment: {
    visualizer: 'components',
    intro: 'Type your own graph, with links such as A-B and lonely nodes written alone, and watch the pieces being found one search at a time.',
    tasks: [
      'Choose "All joined up". Predict how many searches the outer loop starts, then run it. Is it a connected graph?',
      'Choose "Nodes on their own". Predict how many groups there are and how big each is, then check.',
      'On the example, add the link C-D. Predict the group numbers of D and E, and how many groups are left.',
      'Type six nodes and two links. Work out the fewest groups there could be from n − m, then check yours.',
    ],
  },

  quiz: [
    {
      id: 'connected-components-quiz-count',
      type: 'choice',
      question: 'A graph has the nodes A, B, C, D, E and F, and the links A-B, C-D and D-E. How many connected components does it have?',
      options: [
        { text: '3', correct: true, why: 'A and B are one piece, C, D and E another, and F, with no links, is a piece on its own.' },
        { text: '2', why: 'That counts the pieces with links but forgets F. A node with no links is a connected component of its own.' },
        { text: '6', why: 'That is the number of nodes. Nodes joined by links share one component, so there are fewer.' },
        { text: '1', why: 'A cannot reach C at all: no link leads from A and B to the rest. The graph is not a connected graph.' },
      ],
    },
    {
      id: 'connected-components-quiz-numbers',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function findGroups(graph) {
  const group = new Map()
  let count = 0
  for (const start of graph.keys()) {
    if (group.has(start)) {
      continue
    }
    count++
    group.set(start, count)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!group.has(next)) {
          group.set(next, count)
          queue.push(next)
        }
      }
    }
  }
  return group
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'D'], ['B', 'E'], ['D', 'F']])
const group = findGroups(graph)
for (const node of graph.keys()) {
  console.log(node + ' ' + group.get(node))
}

// Helper: give every node a list of its neighbours, from the links.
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
`,
      },
      answer: ['A 1', 'B 2', 'C 3', 'D 1', 'E 2', 'F 1'],
      why: 'A starts group 1, and its search finds D and then F. B starts group 2 and finds E. C has no links, so it is group 3 on its own. The last loop prints the nodes in order, each with its number.',
    },
    {
      id: 'connected-components-quiz-inner',
      type: 'bug',
      question: 'This should print 3, the number of pieces of the example graph. It prints 8 instead. Which line is wrong?',
      code: {
        javascript: `function countGroups(graph) {
  const seen = new Set()
  let count = 0
  for (const start of graph.keys()) {
    if (seen.has(start)) {
      continue
    }
    count++
    seen.add(start)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!seen.has(node)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return count
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']])
console.log(countGroups(graph))

// Helper: give every node a list of its neighbours, from the links.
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
`,
      },
      line: 16,
      fixed: {
        javascript: `function countGroups(graph) {
  const seen = new Set()
  let count = 0
  for (const start of graph.keys()) {
    if (seen.has(start)) {
      continue
    }
    count++
    seen.add(start)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return count
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']])
console.log(countGroups(graph))

// Helper: give every node a list of its neighbours, from the links.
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
`,
      },
      fixedPrints: ['3'],
      why: 'Line 16 asks about `node`, which is always marked already, so no neighbour ever joins. Each search finds only its start, and every node starts its own group. The question must be about `next`.',
    },
    {
      id: 'connected-components-quiz-skip',
      type: 'blank',
      question: 'Fill in the gap so that the outer loop skips every node an earlier search has found, and the program prints 3.',
      code: {
        javascript: `function countGroups(graph) {
  const seen = new Set()
  let count = 0
  for (const start of graph.keys()) {
    if (___) {
      continue
    }
    count++
    seen.add(start)
    const queue = [start]
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return count
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [['A', 'B'], ['B', 'C'], ['D', 'E'], ['F', 'G'], ['G', 'H'], ['F', 'H']])
console.log(countGroups(graph))

// Helper: give every node a list of its neighbours, from the links.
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
`,
      },
      answers: ['seen.has(start)', 'seen.has(start) === true'],
      prints: ['3'],
      why: 'A node already in `seen` belongs to a piece a search has found, so starting from it would count that piece again.',
    },
    {
      id: 'connected-components-quiz-steps',
      type: 'order',
      question: 'Put the steps of finding every connected component in order.',
      steps: [
        'Go through the nodes one at a time.',
        'Skip any node that already has a group number.',
        'Otherwise, start a new group number with that node.',
        'Search from it, giving the same number to every node the search reaches.',
        'When every node has been looked at, the number of groups started is the number of pieces.',
      ],
      why: 'Only a node with no number starts a group, and its search numbers the whole piece before the loop moves on. The count is known only at the end.',
    },
    {
      id: 'connected-components-quiz-fewest',
      type: 'choice',
      question: 'A graph with two-way links has 7 nodes and 3 links. What is the fewest connected components it can have?',
      options: [
        { text: '4', correct: true, why: 'Seven nodes start as seven pieces, and each link can join at most two pieces into one: 7 − 3 = 4 at the fewest.' },
        { text: '1', why: 'One piece of seven nodes needs at least 6 links. With only 3, some nodes must stay cut off.' },
        { text: '3', why: 'That is the number of links. Each link takes at most one away from the number of pieces, starting from 7.' },
        { text: '7', why: 'That is the most there could be only if no link joined anything, but each of the 3 links does join two nodes.' },
      ],
    },
  ],

  takeaways: [
    'A connected graph is one where every node can reach every other; many graphs fall into separate pieces instead.',
    'Each piece is a connected component: every node is in exactly one, and a node with no links is a piece by itself.',
    'To find them all, go through the nodes and start a new search, with a new group number, from each node that no search has reached.',
    'Each node is numbered once and each link looked at twice, so finding every piece costs O(n + m).',
    'With the group numbers stored, "are these two joined?" is one comparison.',
  ],

  related: [
    { lesson: 'breadth-first-search', why: 'The search inside the loop, which finds one piece.' },
    { lesson: 'depth-first-search', why: 'The other search, which finds exactly the same pieces.' },
    { lesson: 'grid-traversal', why: 'Counting the islands on a map is counting the connected components of a grid.' },
    { module: 'union-find', why: 'Keeping groups up to date while links keep arriving, without searching again.' },
  ],
}
