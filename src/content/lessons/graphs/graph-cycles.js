// Lesson 6 of "Graphs and graph traversal". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'graph-cycles',
  module: 'graphs',
  title: 'Cycles in graphs',
  summary:
    'A cycle in a graph is a way round from a node back to itself; a depth-first search finds one by watching for a link back to a visited node with two-way links, or to a node on its current path with one-way links.',

  terms: [
    {
      term: 'acyclic graph',
      meaning: 'A graph with no cycle: there is no way to leave a node along links and come back to it without using a link twice.',
    },
  ],

  intro: [
    'In the linked lists lessons, a cycle was a pointer leading back to an earlier node, so that following the pointers went round for ever. Graphs have cycles too, and they are everywhere: three friends who all know each other, a ring road round a city, three tasks that each wait for another.',
    'This lesson shows how a depth-first search notices a cycle, and why the test has to change when the links go one way.',
  ],

  why: [
    'Sometimes a cycle is a problem. If task A waits for B, B waits for C and C waits for A, none of them can ever start. Computers meet exactly this when programs wait for each other, and it is called a deadlock. A list of steps that must run in order makes sense only if no step waits, through others, for itself.',
    'Sometimes a cycle is useful to know about: if a road on a cycle is closed, there is still a way round, but in a road network with no cycle, closing any road cuts it in two. Either way you need a quick test: is there a cycle, and where is it?',
  ],

  analogy: [
    'Picture exploring a city by car, always taking a road you have not tried yet, and drawing a chalk mark at every crossroads you reach. On two-way roads, coming to a crossroads that already has a chalk mark means you have found a way round: two different roads lead to the same place. The one exception is the road you have just driven along. Driving straight back down it is not a new way round.',
    'On one-way roads, chalk is not enough. You may reach a marked crossroads simply because two streets lead into it, and from there you could never get back to where you are. So you also unroll a string behind you as you drive, and wind it back up when you back out of a dead end. Only reaching a crossroads your string runs through means you have driven in a circle.',
  ],

  beginner: [
    'In a graph, a cycle is a way round: start at a node, follow links without using any link twice, and arrive back where you started. Three friends A, B and C who all know each other make a cycle, A-B-C-A. A graph with no cycle at all is an **acyclic graph** ("a-" means "not"). The folders on a computer, drawn as a tree, are one: following their links, you never come back round.',
    'Here is the example: the links A-B, B-C, C-D, D-B and A-E, going both ways. A depth-first search from A finds its cycle like this:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Visit A and mark it visited. Its first neighbour, B, is new: visit B, remembering that you came from A.',
        'B’s list starts with A. That is the node you came from, so skip it: it is the same link, not a way round. C is new: visit C.',
        'C skips B, the node it came from, and visits D.',
        'D skips C. Its next neighbour is B, which is visited and is not where D came from. B was reached another way, so B → C → D → B is a cycle.',
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `function hasCycle(graph) {
  const visited = new Set()
  for (const start of graph.keys()) {
    if (!visited.has(start) && visit(graph, start, null, visited)) {
      return true
    }
  }
  return false
}

function visit(graph, node, from, visited) {
  visited.add(node)
  for (const next of graph.get(node)) {
    if (next === from) {
      continue
    }
    if (visited.has(next)) {
      return true
    }
    if (visit(graph, next, node, visited)) {
      return true
    }
  }
  return false
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B'], ['A', 'E']])
console.log(hasCycle(graph))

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
      caption: 'Prints true.',
    },
    'The node you came from is skipped because every two-way link is in both lists: stepping back along the link you just used would always look like a cycle.',
    'With one-way links, that test goes wrong. Take A>B, A>C, B>D and C>D. The search reaches D through B, and later meets D again from C. D is visited, and C did not come from D, yet there is no cycle: two ways lead into D, and nothing leads back out.',
    'So with one-way links the search also keeps the nodes on its current path: a node goes on when its visit starts and comes off when it ends. Only a link to a node on the path closes a cycle, because from that node the path leads forward to here, and the link leads back.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the chalk and the string',
      text: 'The visited Set is the chalk: where you have been. The path is the string: how you got here. On two-way roads the chalk is enough, if you ignore the road you just came along. On one-way roads, only the string tells a circle from two streets that meet.',
    },
  ],

  technical: [
    'Exactly: a cycle is a path that starts and ends at the same node and uses no link twice. With two-way links it needs at least three nodes, because A to B and back uses the link A-B twice. With one-way links, A → B and B → A are two different links, so two nodes are enough.',
    'Why the two-way test works: a visited neighbour that is not the node you came from was reached by a different route. That route and this link are two separate ways between two nodes, which make a way round. (The test assumes no link is written twice, as in every graph of this course.)',
    'The one-way search keeps three states: not seen yet, on the path, and done. A link to a done node is skipped: everything after it was searched already and no cycle came back. So each node is visited once and each link followed once, and the whole search costs O(n + m).',
    'Both versions loop over every node, as in the last lesson, because a cycle may sit in a piece the first search never reaches.',
    'A tree is an acyclic graph in one piece. Between two of its nodes there is exactly one path; a cycle would give two, one each way round. Counting links shows the same thing: a piece with n nodes and no cycle has exactly n − 1 links, and each link more closes a cycle. So with two-way links, a graph in one piece with n nodes and n or more links must have a cycle. With one-way links counting proves nothing: the four links A>B, A>C, B>D and C>D join four nodes with no cycle.',
    'Both versions make one call for each node on the path, so a very long path can overflow the call stack; a loop with its own stack avoids that.',
  ],

  figures: [
    {
      figure: 'cycle-tests',
      caption:
        'Left, two-way links: D meets B, which is visited and is not the node D came from, so B, C and D are a cycle. Right, one-way links: D is reached twice, from B and from C, but no arrow leads back, so there is no cycle.',
    },
  ],

  walkthrough: {
    intro: 'The one-way search, run on two graphs: the diamond A>B, A>C, B>D, C>D, which has two ways into D and no cycle, and a ring where D leads back to B.',
    code: {
      javascript: `function hasCycle(graph) {
  const onPath = new Set()
  const done = new Set()
  for (const start of graph.keys()) {
    if (!done.has(start) && visit(graph, start, onPath, done)) {
      return true
    }
  }
  return false
}

function visit(graph, node, onPath, done) {
  onPath.add(node)
  for (const next of graph.get(node)) {
    if (onPath.has(next)) {
      return true
    }
    if (!done.has(next) && visit(graph, next, onPath, done)) {
      return true
    }
  }
  onPath.delete(node)
  done.add(node)
  return false
}

const diamond = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']])
console.log(hasCycle(diamond))
const ring = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B']])
console.log(hasCycle(ring))

// Helper: give every node a list of its neighbours, from the links.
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
`,
    },
    steps: [
      { lines: [27], text: 'Build the diamond: D can be reached through B or through C.' },
      { lines: [32, 42], text: 'The helper writes each link only into the list of the node it leaves.' },
      { lines: [28], text: 'Ask whether the diamond has a cycle.' },
      { lines: [1, 5], text: '`onPath` holds the current path, `done` the finished nodes. Visit A.' },
      { lines: [12, 14], text: 'A goes on the path. Its first link leads to B.' },
      { lines: [15, 18], text: 'B is new: visit it. B leads to D the same way. The path is A, B, D.' },
      { lines: [21, 24], text: 'D has no links: it comes off the path, is marked done and gives back false. B finishes the same way.' },
      { lines: [14, 18], text: 'A’s next link leads to C. C leads to D, which is done and not on the path: skipped.' },
      { lines: [22, 24], text: 'C finishes, then A. No call found a cycle.' },
      { lines: [4, 9], text: 'The loop skips the done nodes, and false is printed.' },
      { lines: [29, 30], text: 'Now the ring. The search goes down the path A, B, C, D.' },
      { lines: [15, 16], text: 'D leads to B, which is on the path: B → C → D → B is a cycle.' },
      { lines: [18, 19], text: 'Each waiting call passes the true back.' },
      { lines: [5, 6], text: 'hasCycle returns true, which is printed.' },
    ],
    output: ['false', 'true'],
  },

  complexity: {
    time: {
      summary: 'O(n + m) for n nodes and m links: each node is visited at most once and each link followed at most once.',
      best: 'A cycle among the first links the search follows: it stops after a few steps, however big the graph.',
      average: 'With no cycle, or one found late, the whole graph is searched: linear in the nodes plus the links.',
      worst: 'An acyclic graph: every node and link is searched before the answer, false, is certain.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each node is visited at most once, and each visit reads its list once, so every link is read once, or twice with two-way links.',
        'The search stops at the first cycle; with none, it costs n + m. The badge means linear in the nodes plus the links.',
      ],
    },
    space: {
      summary: 'O(n): the Sets hold each node once, and the calls waiting are at most the nodes on one path.',
      growth: 'linear',
      why: ['The visited Set, or the path and done Sets, each hold at most n nodes.', 'Every node on the current path has a call waiting on the call stack: at most n.'],
    },
  },

  prosCons: {
    pros: [
      'One depth-first search answers the question in O(n + m), and stops at the first cycle.',
      'When it finds a cycle, the current path shows exactly which nodes are on it.',
      'The one-way version needs only one more Set than an ordinary search.',
    ],
    cons: [
      'The two tests are different: using the two-way test on one-way links reports cycles that are not there.',
      'Written as a function that calls itself, it can overflow the call stack on a very long path.',
      'It finds one cycle, not all of them, and not necessarily the shortest.',
    ],
  },

  mistakes: [
    {
      title: 'Using the visited test on one-way links',
      text: 'With one-way links, a visited node may simply be reachable two ways. The diamond A>B, A>C, B>D, C>D has no cycle, but a search that reports any visited neighbour says it has. Keep the nodes on the current path instead.',
      wrong: {
        javascript: `function visit(graph, node, visited) {
  visited.add(node)
  for (const next of graph.get(node)) {
    if (visited.has(next)) {
      return true
    }
    if (visit(graph, next, visited)) {
      return true
    }
  }
  return false
}

const graph = new Map()
graph.set('A', ['B', 'C'])
graph.set('B', ['D'])
graph.set('C', ['D'])
graph.set('D', [])
console.log(visit(graph, 'A', new Set()))
`,
      },
      right: {
        javascript: `function visit(graph, node, onPath, done) {
  onPath.add(node)
  for (const next of graph.get(node)) {
    if (onPath.has(next)) {
      return true
    }
    if (!done.has(next) && visit(graph, next, onPath, done)) {
      return true
    }
  }
  onPath.delete(node)
  done.add(node)
  return false
}

const graph = new Map()
graph.set('A', ['B', 'C'])
graph.set('B', ['D'])
graph.set('C', ['D'])
graph.set('D', [])
console.log(visit(graph, 'A', new Set(), new Set()))
`,
      },
    },
    {
      title: 'Forgetting the node you came from',
      text: 'With two-way links, each link is in both lists. Without skipping the node you came from, the very first step back along a link looks like a cycle, and even the graph A-B is reported as having one.',
    },
    {
      title: 'Searching from one node only',
      text: 'A cycle can sit in a piece the first search never reaches. Loop over every node and search from each one not yet visited.',
    },
  ],

  applications: [
    {
      title: 'Deadlocks',
      text: 'Which program waits for which can be drawn as one-way links. A cycle is a deadlock: every program on it waits for the next for ever. Some databases look for such cycles and cancel one program to break it.',
    },
    {
      title: 'Circular references',
      text: 'A spreadsheet cell whose formula, through other cells, uses itself has no answer. Spreadsheets find such a cycle among the cells and report a circular reference instead of a number.',
    },
    {
      title: 'Loops in a network',
      text: 'In a network of switches joined by cables, a cycle can send a message round for ever. Switches can agree to switch off links until no cycle is left, which first needs the cycles to be found.',
    },
  ],

  interview: [
    {
      id: 'graph-cycles-two-tests',
      level: 'intermediate',
      type: 'concept',
      question: 'Why does the cycle test for two-way links skip the node it came from, and why is "a visited neighbour" not enough with one-way links?',
      expects:
        'Each two-way link is in both lists, so going back along it would look like a cycle. With one-way links, a visited node may just be reachable two ways; only a link to a node on the current path closes a cycle.',
      approach: 'Try the two-way test on A-B and on the one-way diamond, and see where it goes wrong.',
      steps: [
        'In A-B, B’s list holds A: without skipping it, B reports a cycle.',
        'In the one-way diamond, D is met again from C, with no way back.',
        'Only a link back onto the current path leads round.',
      ],
      why: 'A cycle needs a way back. With two-way links any second route gives one; with one-way links only a link onto the path does.',
      alternatives: ['Give each node a colour: white for not seen, grey for on the path, black for done. A link to a grey node is a cycle.'],
      hints: ['What is in B’s list in the graph A-B?', 'In the diamond, can you get from D back to C?'],
      followUps: ['How would you print the nodes of the cycle?', 'How many nodes does the smallest cycle need in each kind of graph?'],
    },
    {
      id: 'graph-cycles-tree',
      level: 'intermediate',
      type: 'coding',
      question: 'Write `isTree(nodes, links)`, which says whether a graph with two-way links is a tree: in one piece, with no cycle. A graph with no nodes is not a tree.',
      expects: 'A tree with n nodes has n − 1 links and is in one piece: check the count, then that one search reaches every node. O(n + m).',
      approach: 'Use the counting fact: with n − 1 links, being in one piece and having no cycle go together.',
      steps: [
        'If there are not exactly n − 1 links, it is not a tree.',
        'Run a breadth-first search from the first node.',
        'It is a tree exactly when the search reaches every node.',
      ],
      code: {
        javascript: `function isTree(nodes, links) {
  if (nodes.length === 0 || links.length !== nodes.length - 1) {
    return false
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

console.log(isTree(['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['C', 'D']]))
console.log(isTree(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A']]))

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
      why: 'One piece with n − 1 links has no cycle, since each link beyond n − 1 closes one. The second graph has the right count, but its cycle leaves D cut off.',
      complexity: { time: 'O(n + m).', space: 'O(n) for the Set and the queue.' },
      alternatives: ['Run the two-way cycle test, then check that one search reaches every node: the same cost, without the counting fact.'],
      hints: ['How many links does a tree of n nodes have?', 'With the right number of links, what else can go wrong?'],
      run: {
        kind: 'function',
        functionName: 'isTree',
        starter: {
          javascript: `function isTree(nodes, links) {
  // Return true if the graph is in one piece and has no cycle.
  return false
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
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['C', 'D']]], returns: true },
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A']]], returns: false },
          { args: [[], []], returns: false },
          { args: [['A'], []], returns: true },
          { args: [['A', 'B', 'C'], [['A', 'B']]], returns: false },
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D']]], returns: true },
          { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['D', 'E']]], returns: false },
        ],
      },
      followUps: ['What if the links go one way?', 'How would you find which link to remove to make a tree?'],
    },
    {
      id: 'graph-cycles-deadlock',
      level: 'advanced',
      type: 'scenario',
      question: 'You are given, for each running program, the programs it is waiting for. Describe how to find whether some programs are stuck waiting for each other for ever, and which ones.',
      expects: 'A one-way link from each program to each program it waits for. Programs stuck for ever are on a cycle; the three-state depth-first search finds one, and its path names them.',
      approach: 'Turn "waits for" into one-way links, then ask the one-way cycle question.',
      steps: [
        'Make a node for each program and a link from each program to each one it waits for.',
        'Search depth first from every program not yet done, keeping the nodes on the current path.',
        'A link to a node on the path is a cycle: report the path from that node onwards.',
        'If every search finishes without one, no program is stuck in a circle.',
      ],
      why: 'Programs on a cycle each wait for the next, so none can go first.',
      complexity: {
        time: 'O(n + m) for n programs and m waits: each program is searched from once, and each wait is followed once.',
        space: 'O(n) for the state of each program and the current path.',
      },
      alternatives: ['Repeatedly remove programs that wait for nobody, along with every wait for them; whatever cannot be removed is stuck.'],
      hints: ['Which way should the links point?', 'Why are two-way links the wrong model here?'],
      followUps: ['Which program would you stop to free the others?', 'How often would you need to run the check?'],
    },
  ],

  exercises: [
    {
      id: 'graph-cycles-two-way',
      title: 'Is there a way round?',
      level: 'beginner',
      kind: 'function',
      functionName: 'hasCycleOf',
      prompt: [
        'Write `hasCycle(graph)`, which returns true when a graph with two-way links has a cycle, and false when it is an acyclic graph.',
        'The tests call `hasCycleOf(nodes, links)`, which builds the graph and calls your function. Only `hasCycle` needs writing.',
      ],
      examples: [
        { input: "hasCycleOf(['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']])", output: 'true' },
        { input: "hasCycleOf(['A', 'B', 'C'], [['A', 'B'], ['B', 'C']])", output: 'false' },
      ],
      constraints: ['There are 0 to 8 nodes, named by capital letters.', 'Each link joins two different nodes, and no link appears twice.'],
      starter: {
        javascript: `function hasCycle(graph) {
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
    graph.get(b).push(a)
  }
  return graph
}
function hasCycleOf(nodes, links) {
  return hasCycle(makeGraph(nodes, links))
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']]], returns: true },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C']]], returns: false },
        { args: [[], []], returns: false },
        { args: [['A'], []], returns: false },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['C', 'D'], ['D', 'E'], ['E', 'C']]], returns: true },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['C', 'D'], ['C', 'E']]], returns: false },
      ],
      hints: [
        'Search depth first from every node not yet visited.',
        'Pass each call the node it came from, and skip that neighbour.',
        'Any other visited neighbour means a cycle: return true all the way back.',
      ],
      solutions: [
        {
          title: 'A depth-first search that remembers where it came from',
          code: {
            javascript: `function hasCycle(graph) {
  const visited = new Set()
  for (const start of graph.keys()) {
    if (!visited.has(start) && visit(graph, start, null, visited)) {
      return true
    }
  }
  return false
}

function visit(graph, node, from, visited) {
  visited.add(node)
  for (const next of graph.get(node)) {
    if (next === from) {
      continue
    }
    if (visited.has(next)) {
      return true
    }
    if (visit(graph, next, node, visited)) {
      return true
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
    graph.get(b).push(a)
  }
  return graph
}
function hasCycleOf(nodes, links) {
  return hasCycle(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'The search skips the link it arrived by; any other visited neighbour was reached a second way. The outer loop finds a cycle in any piece.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Set and the calls waiting.' },
        },
        {
          title: 'Count the links and the pieces',
          code: {
            javascript: `function hasCycle(graph) {
  let links = 0
  for (const list of graph.values()) {
    links = links + list.length
  }
  links = links / 2
  const seen = new Set()
  let pieces = 0
  for (const start of graph.keys()) {
    if (seen.has(start)) {
      continue
    }
    pieces++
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
  return links > graph.size - pieces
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
function hasCycleOf(nodes, links) {
  return hasCycle(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'Each link is in two lists, so the lists hold twice the number of links. A piece of k nodes with no cycle has k − 1 links, so an acyclic graph with n nodes in c pieces has n − c links. Any more means a cycle.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Set and the queue.' },
        },
      ],
    },
    {
      id: 'graph-cycles-one-way',
      title: 'Waiting in a circle',
      level: 'intermediate',
      kind: 'function',
      functionName: 'waitsInCircleOf',
      prompt: [
        'Each link [a, b] means "a waits for b", so the links go one way. Write `waitsInCircle(graph)`, which returns true when some tasks wait for each other in a circle: when the graph has a cycle.',
        'The tests call `waitsInCircleOf(nodes, links)`, which builds the graph with one-way links. Only `waitsInCircle` needs writing.',
      ],
      examples: [
        { input: "waitsInCircleOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']])", output: 'false', note: 'Two tasks wait for D, but D waits for nobody.' },
        { input: "waitsInCircleOf(['A', 'B'], [['A', 'B'], ['B', 'A']])", output: 'true' },
      ],
      constraints: ['There are 0 to 8 nodes, named by capital letters.', 'No link appears twice, but A>B and B>A may both appear.'],
      starter: {
        javascript: `function waitsInCircle(graph) {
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
function waitsInCircleOf(nodes, links) {
  return waitsInCircle(makeGraph(nodes, links))
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']]], returns: false },
        { args: [['A', 'B'], [['A', 'B'], ['B', 'A']]], returns: true },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B']]], returns: true },
        { args: [[], []], returns: false },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D']]], returns: false },
        { args: [['A', 'B', 'C', 'D'], [['B', 'C'], ['C', 'D'], ['D', 'B']]], returns: true },
      ],
      hints: [
        'A visited node is not enough here: the first test reaches D twice with no circle.',
        'Keep a Set of the nodes on the current path: add a node when its visit starts, delete it when the visit ends.',
        'A link to a node on the path is a circle. Keep a second Set of done nodes so that none is searched twice.',
      ],
      solutions: [
        {
          title: 'The path and the done nodes',
          code: {
            javascript: `function waitsInCircle(graph) {
  const onPath = new Set()
  const done = new Set()
  for (const start of graph.keys()) {
    if (!done.has(start) && visit(graph, start, onPath, done)) {
      return true
    }
  }
  return false
}

function visit(graph, node, onPath, done) {
  onPath.add(node)
  for (const next of graph.get(node)) {
    if (onPath.has(next)) {
      return true
    }
    if (!done.has(next) && visit(graph, next, onPath, done)) {
      return true
    }
  }
  onPath.delete(node)
  done.add(node)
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
function waitsInCircleOf(nodes, links) {
  return waitsInCircle(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'A link back onto the current path closes a circle. A done node was searched completely without finding one, so it is skipped, and every node is visited once.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the two Sets and the calls waiting.' },
        },
        {
          title: 'The slow way: can a task reach itself?',
          code: {
            javascript: `function waitsInCircle(graph) {
  for (const start of graph.keys()) {
    const seen = new Set()
    const queue = []
    for (const next of graph.get(start)) {
      seen.add(next)
      queue.push(next)
    }
    let front = 0
    while (front < queue.length) {
      const node = queue[front]
      front++
      if (node === start) {
        return true
      }
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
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
function waitsInCircleOf(nodes, links) {
  return waitsInCircle(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'A task is on a circle exactly when following the links from it leads back to it. A search from each task checks that directly, but repeats the work for every task.',
          complexity: { time: 'O(n × (n + m)): one search for each of the n tasks.', space: 'O(n) for one search at a time.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'graph-cycle',
    input: {
      graph: {
        directed: false,
        nodes: ['A', 'B', 'C', 'D', 'E'],
        links: [
          ['A', 'B'],
          ['B', 'C'],
          ['C', 'D'],
          ['D', 'B'],
          ['A', 'E'],
        ],
      },
    },
    intro: 'The example: watch each call skip the node it came from, until D meets B, which is visited and is not where D came from. Then the true is passed back through every waiting call.',
  },

  experiment: {
    visualizer: 'graph-cycle',
    intro: 'Type links with - for two-way links or > for one-way links, and see whether the search finds a cycle, and where.',
    tasks: [
      'Choose "No cycle: a tree". Predict whether any call meets a visited node other than the one it came from, then run it.',
      'Choose "One-way: two ways in, no cycle". D is reached twice. Predict what happens when C leads to D, then check.',
      'Type the one-way links A>B, B>A. Predict whether two nodes can make a cycle this way, then check.',
      'On the example, remove the link D-B. Predict the answer and how many calls of visit it takes.',
    ],
  },

  quiz: [
    {
      id: 'graph-cycles-quiz-acyclic',
      type: 'choice',
      question: 'Which of these graphs is an acyclic graph?',
      options: [
        { text: 'Two-way links A-B, B-C and C-D.', correct: true, why: 'They make a line. Going from A to D and back would use each link twice, so there is no way round.' },
        { text: 'Two-way links A-B, B-C and C-A.', why: 'A triangle: A to B to C and back to A uses three different links. That is a cycle.' },
        { text: 'One-way links A>B, B>C and C>A.', why: 'Following the arrows from A leads to B, then C, then back to A: a cycle.' },
        { text: 'One-way links A>B and B>A.', why: 'With one-way links these are two different links, so A to B and back to A is a cycle of two.' },
      ],
    },
    {
      id: 'graph-cycles-quiz-trace',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function visit(graph, node, from, visited) {
  visited.add(node)
  console.log('visit ' + node)
  for (const next of graph.get(node)) {
    if (next === from) {
      continue
    }
    if (visited.has(next)) {
      console.log(node + ' meets ' + next)
      return true
    }
    if (visit(graph, next, node, visited)) {
      return true
    }
  }
  return false
}

const graph = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']])
console.log(visit(graph, 'A', null, new Set()))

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
      answer: ['visit A', 'visit B', 'visit D', 'visit C', 'C meets A', 'true'],
      why: 'A visits B first. B skips A and visits D. D skips B and visits C. C’s list starts with A, which is visited and is not D, where C came from: a cycle, A, B, D, C and back.',
    },
    {
      id: 'graph-cycles-quiz-from',
      type: 'bug',
      question: 'The graph A-B, A-C, C-D, C-E is a tree, so this should print false. It prints true. Which line is wrong?',
      code: {
        javascript: `function hasCycle(graph) {
  const visited = new Set()
  for (const start of graph.keys()) {
    if (!visited.has(start) && visit(graph, start, null, visited)) {
      return true
    }
  }
  return false
}

function visit(graph, node, from, visited) {
  visited.add(node)
  for (const next of graph.get(node)) {
    if (next === node) {
      continue
    }
    if (visited.has(next)) {
      return true
    }
    if (visit(graph, next, node, visited)) {
      return true
    }
  }
  return false
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['C', 'D'], ['C', 'E']])
console.log(hasCycle(graph))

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
      line: 14,
      fixed: {
        javascript: `function hasCycle(graph) {
  const visited = new Set()
  for (const start of graph.keys()) {
    if (!visited.has(start) && visit(graph, start, null, visited)) {
      return true
    }
  }
  return false
}

function visit(graph, node, from, visited) {
  visited.add(node)
  for (const next of graph.get(node)) {
    if (next === from) {
      continue
    }
    if (visited.has(next)) {
      return true
    }
    if (visit(graph, next, node, visited)) {
      return true
    }
  }
  return false
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['C', 'D'], ['C', 'E']])
console.log(hasCycle(graph))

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
      fixedPrints: ['false'],
      why: 'A node is never in its own list, so line 14 skips nothing. B’s list holds A, the node B came from, which is visited, so B reports a cycle at once. The skip must be for `from`.',
    },
    {
      id: 'graph-cycles-quiz-leave',
      type: 'blank',
      question: 'Fill in the gap so that the diamond gives false and the ring gives true.',
      code: {
        javascript: `function hasCycle(graph) {
  const onPath = new Set()
  const done = new Set()
  for (const start of graph.keys()) {
    if (!done.has(start) && visit(graph, start, onPath, done)) {
      return true
    }
  }
  return false
}

function visit(graph, node, onPath, done) {
  onPath.add(node)
  for (const next of graph.get(node)) {
    if (onPath.has(next)) {
      return true
    }
    if (!done.has(next) && visit(graph, next, onPath, done)) {
      return true
    }
  }
  ___
  done.add(node)
  return false
}

const diamond = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']])
console.log(hasCycle(diamond))
const ring = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'B']])
console.log(hasCycle(ring))

// Helper: give every node a list of its neighbours, from the links.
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
`,
      },
      answers: ['onPath.delete(node)'],
      prints: ['false', 'true'],
      why: 'A finished node must come off the path. If D stayed on it, C’s link to D would look like a link back onto the path.',
    },
    {
      id: 'graph-cycles-quiz-steps',
      type: 'order',
      question: 'Put the steps of one visit in the one-way cycle search in order.',
      steps: [
        'Put the node on the current path.',
        'Take the next link leaving it.',
        'If the link leads to a node on the path, report a cycle.',
        'If it leads to a node not seen yet, visit that node first.',
        'When no links are left, take the node off the path and mark it done.',
      ],
      why: 'A node is on the path while its links are searched, each link is checked before going deeper, and the node leaves the path only at the end.',
    },
    {
      id: 'graph-cycles-quiz-count',
      type: 'choice',
      question: 'A graph with two-way links is in one piece. It has 6 nodes and 6 links. What can you say for certain?',
      options: [
        { text: 'It has a cycle.', correct: true, why: 'A piece of 6 nodes with no cycle is a tree, with exactly 5 links. The sixth link closes a cycle.' },
        { text: 'It has no cycle.', why: 'That would need exactly 5 links. Every link beyond n − 1 in one piece makes a way round.' },
        { text: 'It may or may not have a cycle.', why: 'That is true for one-way links, but with two-way links in one piece, the count settles it.' },
        { text: 'It has exactly 6 cycles.', why: 'The count only proves that there is at least one cycle; it says nothing about how many.' },
      ],
    },
  ],

  takeaways: [
    'A cycle in a graph is a way round from a node back to itself without using a link twice; a graph with none is an acyclic graph.',
    'With two-way links, a depth-first search finds a cycle when it meets a visited neighbour that is not the node it came from.',
    'With one-way links, a visited node is not enough: only a link back to a node on the current path closes a cycle.',
    'Search from every node not yet visited, so that a cycle in any piece is found; the cost is O(n + m).',
    'A tree has no cycle: a piece of n nodes with two-way links and n or more links must have one.',
  ],

  related: [
    { lesson: 'depth-first-search', why: 'The search both cycle tests are built on.' },
    { lesson: 'connected-components', why: 'Why the search starts again from every node not yet visited.' },
    { lesson: 'fast-and-slow-pointers', why: 'Cycles in a linked list, found with two pointers.' },
    { module: 'topological-sort', why: 'Putting tasks in order, which is possible exactly when the one-way graph has no cycle.' },
  ],
}
