// Lesson 1 of "Shortest path algorithms". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'shortest-path-intro',
  module: 'shortest-paths',
  title: 'Shortest paths: the cheapest way from here to there',
  summary:
    'A shortest path is the way between two nodes whose links add up to the least; when every link costs the same, a breadth-first search finds it, and walking back through where each node was reached from gives the way.',

  terms: [
    {
      term: 'shortest path',
      meaning: 'The way from one node to another whose links add up to the smallest total weight. When every link costs the same, it is simply the way with the fewest links.',
    },
  ],

  intro: [
    'You open a map app and ask for the quickest route home. A second later it draws a line through the streets. Behind that line is a graph: every crossing is a node, every street between two crossings is a link, and each link has a weight, the minutes it takes to drive along it.',
    'This module is about how a program picks that line. This first lesson says exactly what "the shortest way" means, solves the easy case with the breadth-first search you already know, and shows why streets that take different times need something more.',
  ],

  why: [
    'Questions of the form "what is the cheapest way from here to there?" come up everywhere. The quickest drive home. The train journey with the fewest changes. The fewest moves that solve a puzzle. The way a message should travel across a network so that it arrives soonest.',
    'You could list every way from the start to the goal and add up each one. But even a small town has a huge number of ways through it, and the number of ways grows far faster than the number of streets. A program needs a method that finds the cheapest way without trying them all.',
  ],

  analogy: [
    'Think of the map app again. It knows every street, and how many minutes each one takes right now. You ask for the quickest route home.',
    'The route with the fewest streets is not always the quickest. One long road out of town might be a single street but take twenty minutes, while three short streets through the centre take ten minutes in all. The app adds up the minutes along the routes and shows you the one with the smallest total.',
    'If every street took exactly the same time, the job would be easy: the route with the fewest streets would also be the quickest. That easy case is where this lesson starts.',
  ],

  beginner: [
    'A path is a way through a graph: a start node, then a node joined to it by a link, and so on to the end. Its length is the total weight of its links. Without weights every link counts as 1, so the length is the number of links.',
    'A **shortest path** from one node to another is a path between them whose length is as small as it can be. That length is the distance between the two nodes. Several paths may share it; each is a shortest path. If no path joins the two nodes, the distance is `Infinity`.',
    'When every link costs the same, a shortest path is one with the fewest links, and a breadth-first search already finds it. It takes nodes nearest first: the start, then every node one link away, then every node two links away. So it first reaches each node by the fewest links possible.',
    'To get the path itself, keep a Map called `from`. When the search first reaches a node, write down the node it came from. Then walk back from the goal through `from` to the start. The walk gives the path backwards, so turn it round.',
    'Here is the search on the example graph, from A to E.',
    {
      type: 'table',
      caption: 'A breadth-first search from A, writing down where each node was first reached from',
      head: ['Taken from the queue', 'Reached for the first time', 'Queue afterwards'],
      rows: [
        ['A', 'B and C, both from A', 'B C'],
        ['B', 'D, from B', 'C D'],
        ['C', 'F, from C', 'D F'],
        ['D', 'E, from D', 'F E'],
        ['F', 'nothing new', 'E'],
        ['E', 'the goal: stop', 'empty'],
      ],
    },
    'Now walk back: E came from D, D from B, B from A, the start. Turned round, that is A > B > D > E: 3 links.',
    {
      type: 'code',
      code: {
        javascript: `const graph = new Map([
  ['A', ['B', 'C']],
  ['B', ['A', 'D']],
  ['C', ['A', 'D', 'F']],
  ['D', ['B', 'C', 'E']],
  ['E', ['D', 'F']],
  ['F', ['C', 'E']],
])

const from = new Map([['A', null]])
const queue = ['A']
let front = 0
while (front < queue.length) {
  const node = queue[front]
  front++
  for (const next of graph.get(node)) {
    if (!from.has(next)) {
      from.set(next, node)
      queue.push(next)
    }
  }
}

const path = []
for (let at = 'E'; at !== null; at = from.get(at)) {
  path.push(at)
}
console.log(path.reverse().join(' > '))
`,
      },
      caption: 'Prints A > B > D > E.',
    },
    'A > C > D > E is just as short. The search keeps whichever way it finds first, which depends on the order of the neighbour lists.',
    'Now take four nodes whose links have weights. From A to D there is a direct link of weight 10, and a way through B and C whose links weigh 2, 3 and 1.',
    {
      type: 'code',
      code: {
        javascript: `function totalWeight(weights, path) {
  let total = 0
  for (let i = 0; i + 1 < path.length; i++) {
    total = total + weights.get(path[i] + path[i + 1])
  }
  return total
}

const weights = new Map([['AD', 10], ['AB', 2], ['BC', 3], ['CD', 1]])
console.log(totalWeight(weights, ['A', 'D']))
console.log(totalWeight(weights, ['A', 'B', 'C', 'D']))
`,
      },
      caption: 'Prints 10, then 6.',
    },
    'A breadth-first search would find the direct link, the fewest links. But the way through B and C costs 6, less than 10. With weights, the first way that reaches a node is not always the cheapest.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the map app',
      text: 'Counting streets is the easy case: it only works when every street takes the same time. Real streets take different times, so the app adds up the minutes, and a route of three quick streets can beat one slow road.',
    },
    'The next three lessons give three ways to find shortest paths when the weights differ. The first is fast, but needs every weight to be zero or more. The second is slower, but copes with weights below zero. The third works out the distance between every pair of nodes at once, in a table.',
  ],

  technical: [
    'Exactly: a path is a list of nodes, each joined by a link to the next; in a directed graph each link must point the way you are going. Its length is the sum of its weights, or its number of links when there are no weights. The distance from s to t is the smallest length of any path from s to t: 0 from a node to itself, and `Infinity` when t cannot be reached.',
    'In a directed graph the distance from s to t and from t to s can differ, and one can be `Infinity` while the other is not. Shortest paths need not be unique: a question asking for "the" shortest path usually accepts any of them.',
    'Any part of a shortest path is itself a shortest path between its own ends. If the shortest way from A to E goes through D, its part from A to D is a shortest way to D: a shorter one could be swapped in to make the whole way shorter. That is why one entry per node in `from` is enough. Together those entries form a tree hanging from the start, with a shortest path to every node the start can reach.',
    'Why the first reach is a shortest one: nodes join the queue in order of their number of links from the start, all at 1 link before any at 2. A node first reached from a node d links away is d + 1 links away, and no nearer node can still be waiting. So the search may stop as soon as the goal leaves the queue.',
    'With weights this argument breaks, as 10 and 6 show. The next lessons keep, for every node, the smallest total found so far, lower it whenever a cheaper way turns up, and only trust a total once no cheaper way can be left to find.',
    'One trick works for small whole-number weights: replace a link of weight 3 by three links of weight 1 through two new nodes, then run a breadth-first search. The answer is right, but the graph grows with the weights, so it only helps when they are tiny.',
  ],

  figures: [
    {
      figure: 'fewest-vs-cheapest',
      caption:
        'Two ways from A to D. The direct link has the fewest links, 1, but costs 10. The way through B and C uses 3 links and costs 2 + 3 + 1 = 6: with weights, more links can cost less.',
    },
  ],

  walkthrough: {
    intro: 'The search from the lesson as a function that returns the path from start to goal, or null when there is none.',
    code: {
      javascript: `function shortestPath(graph, start, goal) {
  if (!graph.has(start) || !graph.has(goal)) {
    return null
  }
  const from = new Map([[start, null]])
  const queue = [start]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    if (node === goal) {
      break
    }
    for (const next of graph.get(node)) {
      if (!from.has(next)) {
        from.set(next, node)
        queue.push(next)
      }
    }
  }
  if (!from.has(goal)) {
    return null
  }
  const path = []
  for (let at = goal; at !== null; at = from.get(at)) {
    path.push(at)
  }
  return path.reverse()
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

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'E']])
const path = shortestPath(graph, 'A', 'E')
console.log(path.join(' > ') + ', ' + (path.length - 1) + ' links')
console.log(shortestPath(graph, 'A', 'G'))
`,
    },
    steps: [
      { lines: [43], text: 'Build the example graph from its six nodes and seven links.' },
      { lines: [31, 41], text: 'makeGraph gives every node a list, then adds each link to the lists at both of its ends.' },
      { lines: [44], text: 'Ask for the shortest path from A to E.' },
      { lines: [1, 4], text: 'shortestPath starts. Both A and E are in the graph, so the search can go ahead.' },
      { lines: [5, 7], text: 'A is reached from nowhere: from holds A → null. The queue holds just A.' },
      { lines: [8, 10], text: 'While nodes are waiting, take the one at the front and move front along.' },
      { lines: [11, 13], text: 'If it is the goal, stop: nodes leave the queue nearest first, so no shorter way can turn up.' },
      { lines: [14, 18], text: 'Otherwise, each neighbour not in from yet is reached for the first time: write down where it came from, and queue it.' },
      { lines: [8, 20], text: 'A, B, C, D and F are taken in turn, filling in from as the lesson’s table shows. Then E is taken, and the loop stops.' },
      { lines: [21, 23], text: 'E is in from, so a way was found. Had it never been reached, the function would give back null.' },
      { lines: [24, 27], text: 'Walk back from the goal: E, D, B, A. from.get(A) is null, which ends the loop.' },
      { lines: [28], text: 'The walk is backwards, so reverse it before giving it back.' },
      { lines: [45], text: 'Print the nodes joined by arrows, and the number of links, one less than the nodes: A > B > D > E, 3 links.' },
      { lines: [46], text: 'G is not in the graph, so the check at the top gives back null at once.' },
    ],
    output: ['A > B > D > E, 3 links', 'null'],
  },

  complexity: {
    time: {
      summary: 'O(n + m) for n nodes and m links: each node is queued once and each link looked along once from each end. The badge means linear in the nodes plus the links.',
      best: 'The goal is the start’s only neighbour: it comes out of the queue straight after the start. A few steps, however big the graph.',
      average: 'Part of the graph is searched before the goal leaves the queue: at most every node and every link once.',
      worst: 'The goal is the farthest node, or cannot be reached: every node the start can reach is queued, and all their links are looked along.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'from stops a node from being queued twice, so the loop runs at most once for each node.',
        'Each node’s list is read once, when it is taken: one look at each end of every link, 2m in all.',
        'The walk back follows at most n − 1 links, so the total stays in step with n + m.',
      ],
    },
    space: {
      summary: 'from and the queue each hold every node at most once: O(n) memory for n nodes.',
      growth: 'linear',
      why: [
        'A node goes into from and into the queue at the moment it is first reached, and never again.',
        'The path is at most n nodes long. The graph itself is the input and is not counted.',
      ],
    },
  },

  prosCons: {
    pros: [
      'It finds the fewest links in time in step with the nodes plus the links: about one reading of the graph.',
      'The from Map gives the path itself, with one entry for each node.',
      'One search gives a shortest path from the start to every node it can reach.',
      'It can stop as soon as the goal leaves the queue.',
    ],
    cons: [
      'It only works when every link costs the same. With weights, the fewest links may not be the cheapest way.',
      'Of several shortest paths it gives one, chosen by the order of the neighbour lists.',
      'The walk back gives the path backwards, so it must be turned round.',
    ],
  },

  mistakes: [
    {
      title: 'Trusting the fewest links when the links have weights',
      text: 'A breadth-first search counts links and ignores weights. On a weighted graph its way can cost far more than a way with more links, as the direct link of weight 10 shows. Use it only when every link costs the same.',
    },
    {
      title: 'Forgetting to turn the walk round',
      text: '`from` points backwards, from each node to the node before it, so the walk back starts at the goal and ends at the start. Printed as it is, the path comes out the wrong way round.',
      wrong: {
        javascript: `const from = new Map([['A', null], ['B', 'A'], ['D', 'B'], ['E', 'D']])
const path = []
for (let at = 'E'; at !== null; at = from.get(at)) {
  path.push(at)
}
console.log(path.join(' > '))
`,
      },
      right: {
        javascript: `const from = new Map([['A', null], ['B', 'A'], ['D', 'B'], ['E', 'D']])
const path = []
for (let at = 'E'; at !== null; at = from.get(at)) {
  path.push(at)
}
console.log(path.reverse().join(' > '))
`,
      },
    },
    {
      title: 'Taking from the back instead of the front',
      text: 'With `pop()` the newest node is taken first. That is a stack, not a queue, and the search dives deep instead of going nearest first, so the first way it finds to a node can be long. Here it reaches D from F, by 4 links through C, E and F, when A to D takes only 2 links, through B.',
      wrong: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'E']], ['D', ['B', 'F']], ['E', ['C', 'F']], ['F', ['E', 'D']]])
const from = new Map([['A', null]])
const stack = ['A']
while (stack.length > 0) {
  const node = stack.pop()
  for (const next of graph.get(node)) {
    if (!from.has(next)) {
      from.set(next, node)
      stack.push(next)
    }
  }
}
console.log(from.get('D'))
`,
      },
      right: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'E']], ['D', ['B', 'F']], ['E', ['C', 'F']], ['F', ['E', 'D']]])
const from = new Map([['A', null]])
const queue = ['A']
let front = 0
while (front < queue.length) {
  const node = queue[front]
  front++
  for (const next of graph.get(node)) {
    if (!from.has(next)) {
      from.set(next, node)
      queue.push(next)
    }
  }
}
console.log(from.get('D'))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Puzzles and games',
      text: 'The fewest moves that solve a sliding puzzle, or take a game character across a map of squares, is a shortest path: each position is a node, each move a link of cost 1.',
    },
    {
      title: 'How closely two people are connected',
      text: 'Some professional networks label other members as first, second or third connections. That label is the fewest friend links between you and them, which a breadth-first search from you finds.',
    },
    {
      title: 'Route planners',
      text: 'A map app or a journey planner turns streets, stops and lines into a weighted graph and asks for a shortest path in it. The weights are minutes, so it needs the methods of the next lessons.',
    },
  ],

  interview: [
    {
      id: 'shortest-path-intro-why-bfs',
      level: 'beginner',
      type: 'concept',
      question: 'Why does a breadth-first search find a shortest path in a graph without weights, and why is it not enough for a graph with weights?',
      expects:
        'Nodes leave the queue in order of their number of links from the start, so each node is first reached by the fewest links; recording where it came from gives the path. With weights, fewest links is not cheapest: more, lighter links can cost less.',
      approach: 'Say what order nodes leave the queue in, then ask whether that order still means anything once links cost different amounts.',
      steps: [
        'The queue holds nodes in order of distance: all at 1 link, then all at 2, and so on.',
        'So each node is first reached by the fewest links; walking back through where each came from gives the path.',
        'With weights, a node reached first by 1 heavy link may have a cheaper way through 3 light ones, found later.',
      ],
      why: 'With equal costs, fewest links and cheapest are the same thing, and the queue hands out nodes by fewest links. With different costs they are not.',
      alternatives: ['For small whole-number weights, split each link into that many links of weight 1, then search.'],
      hints: ['In which order do nodes come out of the queue?', 'Picture one link of weight 10 beside three links of weight 1.'],
      followUps: ['What changes in a directed graph?'],
    },
    {
      id: 'shortest-path-intro-grid',
      level: 'intermediate',
      type: 'coding',
      question:
        'A maze is a grid of 0s (open) and 1s (walls). Return the fewest moves from the top-left square to the bottom-right one, moving up, down, left or right, or -1 if it cannot be done. Write it as a function `fewestMoves(maze)`.',
      expects:
        'A breadth-first search on the grid graph from the top-left square, keeping each square’s number of moves in a grid of the same size, -1 meaning not reached. O(rows × columns) time and memory.',
      approach: 'Each open square is a node and each move to a next-door open square is a link of cost 1: this is the fewest links.',
      steps: [
        'If the start or the end is a wall, return -1.',
        'Keep a grid of moves, -1 everywhere except 0 at the start, and a queue holding the start.',
        'Take the front square; give each neighbour inside the grid, open and not reached, one more move, and queue it.',
        'Return the moves of the bottom-right square, still -1 if it was never reached.',
      ],
      code: {
        javascript: `function fewestMoves(maze) {
  const rows = maze.length
  const columns = maze[0].length
  if (maze[0][0] === 1 || maze[rows - 1][columns - 1] === 1) {
    return -1
  }
  const moves = []
  for (let r = 0; r < rows; r++) {
    moves.push(new Array(columns).fill(-1))
  }
  moves[0][0] = 0
  const queue = [[0, 0]]
  let front = 0
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  while (front < queue.length) {
    const [r, c] = queue[front]
    front++
    for (const [dr, dc] of steps) {
      const nr = r + dr
      const nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < columns && maze[nr][nc] === 0 && moves[nr][nc] === -1) {
        moves[nr][nc] = moves[r][c] + 1
        queue.push([nr, nc])
      }
    }
  }
  return moves[rows - 1][columns - 1]
}

console.log(fewestMoves([[0, 0, 1], [1, 0, 1], [1, 0, 0]]))
console.log(fewestMoves([[0, 1], [1, 0]]))
`,
      },
      why: 'Squares leave the queue in order of their number of moves, so each is first reached by the fewest moves. The moves grid also records which squares were reached.',
      complexity: { time: 'O(rows × columns): each square is queued once and looks at four neighbours.', space: 'O(rows × columns) for the moves grid and the queue.' },
      alternatives: ['Search from both ends at once and stop when the searches meet; it looks at fewer squares on big open grids.'],
      hints: ['What are the nodes and the links here?', 'Which search reaches squares in order of their number of moves?'],
      run: {
        kind: 'function',
        functionName: 'fewestMoves',
        starter: {
          javascript: `function fewestMoves(maze) {
  // Return the fewest moves from the top-left square to the bottom-right one, or -1
  return 0
}
`,
        },
        tests: [
          { args: [[[0, 0, 1], [1, 0, 1], [1, 0, 0]]], returns: 4 },
          { args: [[[0, 1], [1, 0]]], returns: -1 },
          { args: [[[0]]], returns: 0 },
          { args: [[[1]]], returns: -1 },
          { args: [[[0, 1, 0, 0], [0, 1, 0, 1], [0, 0, 0, 0]]], returns: 5 },
          { args: [[[0, 0], [0, 1]]], returns: -1 },
        ],
      },
      followUps: ['What if some squares cost more to cross than others?'],
    },
    {
      id: 'shortest-path-intro-trace',
      level: 'intermediate',
      type: 'output',
      question: 'The links of this graph go one way only. What does the program print?',
      snippet: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['D']], ['C', ['B']], ['D', []]])
const from = new Map([['A', null]])
const queue = ['A']
let front = 0
while (front < queue.length) {
  const node = queue[front]
  front++
  for (const next of graph.get(node)) {
    if (!from.has(next)) {
      from.set(next, node)
      queue.push(next)
    }
  }
}
console.log(from.get('D'), from.get('B'), from.has('E'))
`,
      },
      expects:
        'It prints B A false. A reaches B and C, so B came from A. B reaches D, so D came from B. C’s link to B changes nothing. E is never reached.',
      approach: 'Follow the queue one node at a time, writing down each node’s from the first time it is reached.',
      steps: [
        'Take A: B and C are new, both from A.',
        'Take B: D is new, from B.',
        'Take C: its link goes to B, already in from, so nothing changes. D has no links.',
        'from.get(D) is B, from.get(B) is A, and E was never reached: B A false.',
      ],
      why: 'A node’s from is written once, the first time it is reached; later ways to it are ignored. In a breadth-first search that first way has the fewest links.',
      alternatives: [],
      hints: ['Which node first reaches B?', 'Does the link from C to B change anything?'],
      followUps: ['What would from.get(A) give?', 'Is there a way from D back to A?'],
    },
  ],

  exercises: [
    {
      id: 'shortest-path-intro-fewest-links',
      title: 'The fewest links',
      level: 'beginner',
      kind: 'function',
      functionName: 'fewestLinksOf',
      prompt: [
        'Write `fewestLinks(graph, start, goal)`: the number of links on a shortest path from `start` to `goal`, or -1 if there is no way. `graph` is a Map from each node to the list of its neighbours.',
        'The tests call `fewestLinksOf(nodes, links, start, goal)`, which builds the graph and calls your function. Only the first function needs writing.',
      ],
      examples: [
        { input: "fewestLinksOf(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'E']], 'A', 'E')", output: '3' },
        { input: "fewestLinksOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'D']], 'A', 'D')", output: '-1', note: 'No link joins the A-B part to the C-D part.' },
      ],
      constraints: ['Start and goal are nodes of the graph.', 'The graph has 1 to 8 nodes; links go both ways.'],
      starter: {
        javascript: `function fewestLinks(graph, start, goal) {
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

function fewestLinksOf(nodes, links, start, goal) {
  return fewestLinks(makeGraph(nodes, links), start, goal)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'E']], 'A', 'E'], returns: 3 },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C']], 'B', 'B'], returns: 0 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'D']], 'A', 'D'], returns: -1 },
        { args: [['A', 'B'], [['A', 'B']], 'B', 'A'], returns: 1 },
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'A']], 'A', 'E'], returns: 2 },
        { args: [['A', 'B', 'C'], [['A', 'B']], 'A', 'C'], returns: -1 },
      ],
      hints: [
        'A breadth-first search from the start reaches nodes in order of their number of links.',
        'Keep a Map from each node reached to its number of links: the start has 0, and a new neighbour has one more than the node it was reached from.',
        'Return the goal’s number when it leaves the queue. If the queue runs out first, return -1.',
      ],
      solutions: [
        {
          title: 'A breadth-first search with a Map of links',
          code: {
            javascript: `function fewestLinks(graph, start, goal) {
  const dist = new Map([[start, 0]])
  const queue = [start]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    if (node === goal) {
      return dist.get(node)
    }
    for (const next of graph.get(node)) {
      if (!dist.has(next)) {
        dist.set(next, dist.get(node) + 1)
        queue.push(next)
      }
    }
  }
  return -1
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

function fewestLinksOf(nodes, links, start, goal) {
  return fewestLinks(makeGraph(nodes, links), start, goal)
}
`,
          },
          explanation:
            'Each node’s number of links is written when it is first reached, as one more than the node it came from. Nodes leave the queue nearest first, so that number is the fewest. If the goal never leaves the queue, no way leads to it.',
          complexity: { time: 'O(n + m) for n nodes and m links.', space: 'O(n) for the Map and the queue.' },
        },
        {
          title: 'One whole level at a time',
          code: {
            javascript: `function fewestLinks(graph, start, goal) {
  const seen = new Set([start])
  let level = [start]
  let links = 0
  while (level.length > 0) {
    if (level.includes(goal)) {
      return links
    }
    const nextLevel = []
    for (const node of level) {
      for (const next of graph.get(node)) {
        if (!seen.has(next)) {
          seen.add(next)
          nextLevel.push(next)
        }
      }
    }
    level = nextLevel
    links++
  }
  return -1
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

function fewestLinksOf(nodes, links, start, goal) {
  return fewestLinks(makeGraph(nodes, links), start, goal)
}
`,
          },
          explanation:
            'Keep the nodes exactly `links` away in a list, and build the next level’s list from it. The number of levels passed before the goal turns up is its number of links: the same search, counted level by level.',
          complexity: { time: 'O(n + m), plus the includes check on each level, at most O(n) more in all.', space: 'O(n) for the set and the two levels.' },
        },
      ],
    },
    {
      id: 'shortest-path-intro-route',
      title: 'The route itself',
      level: 'intermediate',
      kind: 'function',
      functionName: 'routeOf',
      prompt: [
        'Write `routeTo(graph, start, goal)`: the nodes of a shortest path from `start` to `goal`, in order, or an empty array if there is no way. In every test there is only one shortest path.',
        'The tests call `routeOf(nodes, links, start, goal)`, which builds the graph and calls your function. Only the first function needs writing.',
      ],
      examples: [
        { input: "routeOf(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'E']], 'A', 'F')", output: "['A', 'C', 'F']" },
        { input: "routeOf(['A', 'B'], [['A', 'B']], 'B', 'B')", output: "['B']", note: 'From a node to itself the path is just that node.' },
      ],
      constraints: ['Start and goal are nodes of the graph.', 'The graph has 1 to 8 nodes; links go both ways.'],
      starter: {
        javascript: `function routeTo(graph, start, goal) {
  // Your code here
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

function routeOf(nodes, links, start, goal) {
  return routeTo(makeGraph(nodes, links), start, goal)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'E']], 'A', 'F'], returns: ['A', 'C', 'F'] },
        { args: [['A', 'B'], [['A', 'B']], 'B', 'B'], returns: ['B'] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'D']], 'A', 'C'], returns: [] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D']], 'A', 'D'], returns: ['A', 'B', 'C', 'D'] },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['A', 'E']], 'A', 'D'], returns: ['A', 'E', 'D'] },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['A', 'E']], 'C', 'A'], returns: ['C', 'B', 'A'] },
      ],
      hints: [
        'Run a breadth-first search from the start, and write down in a Map where each node was first reached from.',
        'If the goal is not in that Map when the search ends, return [].',
        'Walk back from the goal through the Map until you reach the start, pushing each node, then reverse the array.',
      ],
      solutions: [
        {
          title: 'A Map of where each node came from',
          code: {
            javascript: `function routeTo(graph, start, goal) {
  const from = new Map([[start, null]])
  const queue = [start]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const next of graph.get(node)) {
      if (!from.has(next)) {
        from.set(next, node)
        queue.push(next)
      }
    }
  }
  if (!from.has(goal)) {
    return []
  }
  const path = []
  for (let at = goal; at !== null; at = from.get(at)) {
    path.push(at)
  }
  return path.reverse()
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

function routeOf(nodes, links, start, goal) {
  return routeTo(makeGraph(nodes, links), start, goal)
}
`,
          },
          explanation:
            'The search writes one entry per node: the node it was first reached from, on a shortest way to it. Walking back from the goal follows those entries to the start, whose null ends the walk; reversing gives the path forwards.',
          complexity: { time: 'O(n + m).', space: 'O(n) for from, the queue and the path.' },
        },
        {
          title: 'Carry the whole path in the queue',
          code: {
            javascript: `function routeTo(graph, start, goal) {
  const seen = new Set([start])
  const queue = [[start]]
  let front = 0
  while (front < queue.length) {
    const path = queue[front]
    front++
    const node = path[path.length - 1]
    if (node === goal) {
      return path
    }
    for (const next of graph.get(node)) {
      if (!seen.has(next)) {
        seen.add(next)
        queue.push(path.concat([next]))
      }
    }
  }
  return []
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

function routeOf(nodes, links, start, goal) {
  return routeTo(makeGraph(nodes, links), start, goal)
}
`,
          },
          explanation:
            'Each entry of the queue is a whole path from the start, ending at the node to visit next. No walk back is needed, but every entry copies a path, which costs far more memory than one from entry per node.',
          complexity: { time: 'O(n × n + m) at worst, for copying paths.', space: 'O(n × n) at worst: up to n paths of up to n nodes.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bfs-path',
    input: {
      graph: { directed: false, nodes: ['A', 'B', 'C', 'D', 'E', 'F'], links: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'E']] },
      start: 'A',
      goal: 'E',
    },
    intro: 'The search from A to E on the lesson’s graph. Watch the from Map fill up as nodes are reached for the first time, then the walk back from E along it to the start.',
  },

  experiment: {
    visualizer: 'bfs-path',
    intro: 'Change the graph, the start and the goal, and run the search again. Before each run, predict the path and its number of links, then follow the from Map to check.',
    tasks: [
      'Keep the example graph but set Go to F. Predict the path the search finds and its number of links, then run it.',
      'Add one more link to the example, A-E. Predict the new path from A to E and how many links it has, then check.',
      'Press "No way there". Predict how many nodes leave the queue before the search gives up, then count them in the run.',
      'Press "One-way streets", where links go one way only. Predict whether there is a way from C to A, then check. Is there a way from A to C?',
    ],
  },

  quiz: [
    {
      id: 'shortest-path-intro-quiz-which',
      type: 'choice',
      question: 'Every link of a graph costs the same. Which search is sure to find a way from A to G with the fewest links?',
      options: [
        { text: 'A breadth-first search, recording where each node was first reached from.', correct: true, why: 'It takes nodes nearest first, so the first way it reaches each node uses the fewest links.' },
        { text: 'A depth-first search, recording where each node was first reached from.', why: 'It goes as deep as it can first, so the first way it reaches a node can be long, even when a short one exists.' },
        { text: 'From each node, always follow the neighbour whose letter comes first.', why: 'One fixed choice at each node can wander far from G, or go round in a circle, and never compares ways.' },
        { text: 'Any search at all: every way between two nodes uses the same number of links.', why: 'Ways can use very different numbers of links, as A > B > D > E and longer ways round show.' },
      ],
    },
    {
      id: 'shortest-path-intro-quiz-levels',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D']]])
const dist = new Map([['A', 0]])
const queue = ['A']
let front = 0
while (front < queue.length) {
  const node = queue[front]
  front++
  for (const next of graph.get(node)) {
    if (!dist.has(next)) {
      dist.set(next, dist.get(node) + 1)
      queue.push(next)
    }
  }
}
console.log(dist.get('D') + ' ' + dist.get('E'))
console.log(queue.join(''))
`,
      },
      answer: ['2 3', 'ABCDE'],
      why: 'B and C are reached from A, so they are 1. D is first reached from B: 2. E is reached from D: 3. The queue holds the nodes in the order they were reached.',
    },
    {
      id: 'shortest-path-intro-quiz-reverse',
      type: 'bug',
      question: 'This should print the way from A to E, A > B > D > E. Which line is wrong?',
      code: {
        javascript: `const from = new Map([['A', null], ['B', 'A'], ['C', 'A'], ['D', 'B'], ['E', 'D']])
const path = []
for (let at = 'E'; at !== null; at = from.get(at)) {
  path.push(at)
}
console.log(path.join(' > '))
`,
      },
      line: 6,
      fixed: {
        javascript: `const from = new Map([['A', null], ['B', 'A'], ['C', 'A'], ['D', 'B'], ['E', 'D']])
const path = []
for (let at = 'E'; at !== null; at = from.get(at)) {
  path.push(at)
}
console.log(path.reverse().join(' > '))
`,
      },
      fixedPrints: ['A > B > D > E'],
      why: 'The walk starts at the goal and follows from back to the start, so path holds E, D, B, A. It prints E > D > B > A until it is reversed.',
    },
    {
      id: 'shortest-path-intro-quiz-from',
      type: 'blank',
      question: 'Fill in the gap so that from records where each node was first reached from, and the program prints the path A > C > F.',
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'F']], ['D', ['B']], ['F', ['C']]])
const from = new Map([['A', null]])
const queue = ['A']
let front = 0
while (front < queue.length) {
  const node = queue[front]
  front++
  for (const next of graph.get(node)) {
    if (!from.has(next)) {
      from.set(next, ___)
      queue.push(next)
    }
  }
}
const path = []
for (let at = 'F'; at !== null; at = from.get(at)) {
  path.push(at)
}
console.log(path.reverse().join(' > '))
`,
      },
      answers: ['node', 'queue[front - 1]'],
      prints: ['A > C > F'],
      why: 'next is reached from the node being looked at, `node`, so that is what from must remember. The walk back then follows F to C to A.',
    },
    {
      id: 'shortest-path-intro-quiz-weights',
      type: 'choice',
      question: 'A link joins A straight to D with weight 10. Another way goes A to B to C to D, with weights 2, 3 and 1. What is the distance from A to D?',
      options: [
        { text: '6', correct: true, why: 'The distance is the smallest total of any way: 2 + 3 + 1 = 6 beats 10.' },
        { text: '10', why: 'That is the way with the fewest links, which a breadth-first search would find. With weights, fewest links is not cheapest.' },
        { text: '3', why: 'That is the number of links of the cheaper way, not the total of their weights.' },
        { text: '1', why: 'That is the number of links of the direct way. The distance adds up weights.' },
      ],
    },
    {
      id: 'shortest-path-intro-quiz-steps',
      type: 'order',
      question: 'Put the steps for finding a shortest path in a graph without weights in order.',
      steps: [
        'Put the start in the queue, and record that it came from nowhere.',
        'Take the node at the front of the queue.',
        'For each neighbour not reached yet, record the node it came from and add it to the queue.',
        'Once the goal leaves the queue, walk back from it through the record to the start.',
        'Turn the walk round to get the path from the start to the goal.',
      ],
      why: 'The record must exist before the walk back can follow it, and the walk back gives the path backwards, so turning it round comes last.',
    },
  ],

  takeaways: [
    'A shortest path is a way between two nodes whose weights add up to the least; without weights, a way with the fewest links.',
    'A breadth-first search finds the fewest links: nodes leave its queue nearest first, so the first way to reach a node is a shortest one.',
    'Recording where each node was first reached from gives the path: walk back from the goal, then turn the walk round.',
    'With weights, a way with more links can cost less, so the first way that reaches a node cannot be trusted.',
    'The distance to a node that cannot be reached is Infinity, and there can be several shortest paths of the same length.',
  ],

  related: [
    { lesson: 'breadth-first-search', why: 'The search this lesson builds on, which takes nodes nearest first.' },
    { lesson: 'dijkstra', why: 'Shortest paths when links have weights of zero or more.' },
    { lesson: 'grid-traversal', why: 'Grids as graphs, where the fewest moves is a shortest path.' },
    { lesson: 'graphs-intro', why: 'Nodes, links and weights, the words this lesson uses.' },
  ],
}
