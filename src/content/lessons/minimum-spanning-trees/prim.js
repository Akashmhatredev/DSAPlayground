// Lesson 3 of "Minimum spanning trees". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'prim',
  module: 'minimum-spanning-trees',
  title: 'Prim’s algorithm',
  summary:
    'Prim’s algorithm grows one tree from a start node, each time adding the cheapest link from the tree to a node outside it, kept in a min-heap: Dijkstra’s shape with a different priority, O(m log m).',

  terms: [
    {
      term: "Prim's algorithm",
      meaning: 'A way to build a minimum spanning tree: start from one node and, again and again, add the cheapest link from the tree to a node outside it, until every node is in.',
    },
  ],

  intro: [
    'Kruskal’s algorithm builds the cheapest network from many small pieces that merge. This lesson builds the same network a different way: as one tree that starts at a single node and grows outward, one link at a time.',
    'If that sounds like Dijkstra’s algorithm, it should. The code has the same shape, a min-heap and a loop, and only the number that decides what comes out of the heap is different.',
  ],

  why: [
    'Kruskal’s algorithm sorts every link before it starts, and it needs a union-find. When a graph is kept as lists of neighbours, or when nearly every pair of nodes is linked, growing one tree from a start is simpler and can be faster.',
    'Growing from one place also matches how many networks are really built: outward from something that already exists, each new part joined to what is there.',
  ],

  analogy: [
    'In the village, the power station stands next to house A. The electrician grows the network outward from there. Each day she looks at every cable run that would join a house that has power to a house that has none, and lays the shortest one.',
    'The new house brings new runs within reach. A run whose far house got power some other way in the meantime is no longer any use, so she crosses it off. When every house has power, the cable laid is the shortest network possible.',
  ],

  beginner: [
    '**Prim\'s algorithm** grows one tree. Start with the start node alone in the tree. Then, again and again, take the cheapest link that joins a node in the tree to a node outside it, and add that node and that link to the tree. Stop when every node is in.',
    'To find the cheapest link quickly, keep the links leaving the tree in a min-heap, each as [weight, from, to]:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Put the start node in the tree, and every link out of it in the heap.',
        'Take the cheapest link from the heap. If its far end is in the tree already, skip it: it would close a cycle.',
        'Otherwise add the far end and the link to the tree, and put that node’s links to nodes outside the tree into the heap.',
        'Repeat until the heap is empty.',
      ],
    },
    'Here is the village again, from A: A-B 7, A-C 2, B-C 3, B-D 1, C-D 8, D-E 4 and C-E 9.',
    {
      type: 'table',
      caption: 'Prim’s algorithm on the village, from A',
      head: ['Take', 'What happens', 'Links waiting'],
      rows: [
        ['(start)', 'A is in the tree.', 'A-B 7, A-C 2'],
        ['A-C 2', 'Add C. Its links to B, D and E go in.', 'C-B 3, A-B 7, C-D 8, C-E 9'],
        ['C-B 3', 'Add B. B-D goes in.', 'B-D 1, A-B 7, C-D 8, C-E 9'],
        ['B-D 1', 'Add D. D-E goes in.', 'D-E 4, A-B 7, C-D 8, C-E 9'],
        ['D-E 4', 'Add E. Every house is in.', 'A-B 7, C-D 8, C-E 9'],
        ['A-B 7, C-D 8, C-E 9', 'Each far end is in the tree: skip.', '(none)'],
      ],
    },
    'The tree is A-C, C-B, B-D and D-E, weighing 10: the same total as Kruskal’s algorithm, found in a different order. Here is the idea in code, finding the cheapest waiting link by looking through a plain list; the walkthrough swaps the list for a min-heap.',
    {
      type: 'code',
      code: {
        javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b, weight] of links) {
    graph.get(a).push([b, weight])
    graph.get(b).push([a, weight])
  }
  return graph
}

function prim(graph, start) {
  const inTree = new Set([start])
  const waiting = []
  for (const [next, weight] of graph.get(start)) {
    waiting.push([weight, start, next])
  }
  const tree = []
  let total = 0
  while (waiting.length > 0) {
    let best = 0
    for (let i = 1; i < waiting.length; i++) {
      if (waiting[i][0] < waiting[best][0]) {
        best = i
      }
    }
    const [weight, from, to] = waiting.splice(best, 1)[0]
    if (inTree.has(to)) {
      continue
    }
    inTree.add(to)
    tree.push(from + '-' + to)
    total += weight
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        waiting.push([w, to, next])
      }
    }
  }
  return [tree, total]
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])
const [tree, total] = prim(graph, 'A')
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      caption: 'Prints A-C, C-B, B-D, D-E, then total 10.',
    },
    'Why is it the cheapest? At every step, put the tree on one side and every other node on the other. The link taken is the cheapest one crossing that split, so by the cut property it belongs to a minimum spanning tree. Like Kruskal’s algorithm, it takes the best-looking link at each step and never goes back.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the village',
      text: 'The houses with power are one side of the split, the houses without are the other. The electrician’s shortest run from a powered house to an unpowered one is exactly the cheapest link across the split.',
    },
  ],

  technical: [
    'Prim’s algorithm and Dijkstra’s algorithm have the same shape: a set of finished nodes, a min-heap, take the smallest, skip it if its node is finished, otherwise finish the node and push its neighbours. The only difference is the priority of the link from u to v. Dijkstra’s algorithm pushes `[dist + w, v]`, the whole distance from the start. Prim’s algorithm pushes `[w, u, v]`, the weight of that one link. So Dijkstra’s algorithm keeps routes from the start short, while Prim’s algorithm keeps the total short.',
    'The cost with a heap. Each link goes into the heap at most once from each end, and each add or take costs O(log m). That makes O(m log m), the same as Kruskal’s algorithm; since log m is at most 2 log n, it is often written O(m log n). The heap can hold out-of-date links, whose far end joined the tree after they went in. They are skipped when they come out, which costs memory but keeps the code simple.',
    'The cost with an array. Keep, for every node outside the tree, the weight of its cheapest link to the tree. Each round, look through all n nodes for the smallest, add that node, and update its neighbours. That is n rounds of n steps: O(n²), with no heap at all. When nearly every pair of nodes is linked, m is close to n², and O(n²) beats O(m log m). The second exercise uses this version.',
    'From any start node, Prim’s algorithm gives a tree with the same total as Kruskal’s algorithm, the minimum. With equal weights the tree itself may differ, depending on the start and on how the heap breaks ties.',
    'Edge cases. Negative weights are fine, unlike in Dijkstra’s algorithm, because the priority is never a sum. A graph in pieces leaves the heap empty while some nodes are still outside: the tree covers only the piece holding the start, which the demonstration’s code spots by comparing `inTree.size` with the number of nodes. A start that is not in the graph has no list of neighbours, so check for it first.',
  ],

  figures: [
    {
      figure: 'growing-tree',
      caption: 'Prim’s algorithm on the village from A, after one step: A and C are in the tree. The heap holds the four links that leave it, and the cheapest, C-B 3, comes out next.',
    },
  ],

  walkthrough: {
    intro: 'Prim’s algorithm with a min-heap, on the village from A. It prints each node as it joins, and each out-of-date link it skips. The helpers at the bottom are the ones the demonstration shows.',
    code: {
      javascript: `function prim(graph, start) {
  const inTree = new Set([start])
  const heap = []
  for (const [next, weight] of graph.get(start)) {
    add(heap, [weight, start, next])
  }
  const tree = []
  let total = 0
  while (heap.length > 0) {
    const [weight, from, to] = takeSmallest(heap)
    if (inTree.has(to)) {
      console.log('skip ' + from + '-' + to + ' ' + weight)
      continue
    }
    inTree.add(to)
    tree.push(from + '-' + to)
    total += weight
    console.log('add ' + to + ' by ' + from + '-' + to + ' ' + weight)
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        add(heap, [w, to, next])
      }
    }
  }
  return [tree, total, inTree.size]
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])
const [tree, total, size] = prim(graph, 'A')
if (size < graph.size) {
  console.log('The graph is in pieces: no spanning tree')
} else {
  console.log(tree.join(', ') + ', total ' + total)
}

// Helpers: a min-heap of lists, the smallest first item on top.
function add(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent][0] <= heap[i][0]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}

function takeSmallest(heap) {
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    let i = 0
    while (true) {
      const left = 2 * i + 1
      const right = 2 * i + 2
      let best = i
      if (left < heap.length && heap[left][0] < heap[best][0]) {
        best = left
      }
      if (right < heap.length && heap[right][0] < heap[best][0]) {
        best = right
      }
      if (best === i) {
        break
      }
      const held = heap[i]
      heap[i] = heap[best]
      heap[best] = held
      i = best
    }
  }
  return top
}

// Helper: give every node a list of its neighbours, from the links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b, weight] of links) {
    graph.get(a).push([b, weight])
    graph.get(b).push([a, weight])
  }
  return graph
}
`,
    },
    steps: [
      { lines: [28], text: 'Build the village as lists of neighbours, each entry [neighbour, weight].' },
      { lines: [80, 91], text: 'makeGraph gives every node an empty list, then puts each link in the lists of both its ends.' },
      { lines: [29], text: 'Call prim to grow a tree from A.' },
      { lines: [1, 3], text: 'The tree starts as A alone, and the heap starts empty.' },
      { lines: [4, 6], text: 'Every link out of A goes into the heap as [weight, from, to]: [7, A, B] and [2, A, C].' },
      { lines: [36, 50], text: 'add puts an entry at the end of the heap and sifts it up while its weight is smaller than its parent’s.' },
      { lines: [7, 10], text: 'While the heap is not empty, take the cheapest link: [2, A, C].' },
      { lines: [52, 78], text: 'takeSmallest keeps the top, moves the last entry up to the top and sifts it down to its place.' },
      { lines: [11], text: 'C is not in the tree yet, so this link is useful.' },
      { lines: [15, 18], text: 'Add C and the link A-C to the tree: the total is 2, and it prints add C by A-C 2.' },
      { lines: [19, 23], text: 'C’s links to B, D and E go into the heap. Its link back to A does not: A is in the tree.' },
      { lines: [9, 23], text: 'The loop takes C-B 3, then B-D 1, then D-E 4, adding B, D and E and pushing their links to nodes still outside. The total reaches 10.' },
      { lines: [11, 13], text: 'Then A-B 7, C-D 8 and C-E 9 come out. Each far end joined the tree after the link went in, so each is skipped.' },
      { lines: [25], text: 'The heap is empty. prim returns the tree, its total and how many nodes it reached: 5.' },
      { lines: [30, 34], text: '5 nodes reached out of 5, so it prints the tree and its total: A-C, C-B, B-D, D-E, total 10.' },
    ],
    output: ['add C by A-C 2', 'add B by C-B 3', 'add D by B-D 1', 'add E by D-E 4', 'skip A-B 7', 'skip C-D 8', 'skip C-E 9', 'A-C, C-B, B-D, D-E, total 10'],
  },

  complexity: {
    time: {
      summary: 'O(m log m) for m links with a min-heap: each link goes in and comes out at most once from each end. With an array instead, O(n²).',
      best: 'Every link weighs the same: each add and each take stops at once, as nothing is smaller, so each link costs a fixed amount and the whole run grows in step with n + m.',
      average: 'Links of different weights: each add and take sifts through about log₂ of the heap’s size.',
      worst: 'Every link is pushed and sifted the full height of the heap: m adds and m takes of O(log m) each.',
      growth: { best: 'linear', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'A link goes into the heap when the first of its ends joins the tree, and comes out once.',
        'Each add and each take costs up to log₂ of the heap’s size, and the heap holds at most m links.',
        'The badge counts the links, m; the nodes add O(n) for the Set and the lists.',
      ],
    },
    space: {
      summary: 'The heap can hold one entry for every link, and the Set one entry for every node: O(n + m).',
      growth: 'linear',
      why: ['Out-of-date links stay in the heap until they come out, so it can hold up to m entries.', 'inTree and the tree hold at most n nodes and n − 1 links.'],
    },
  },

  prosCons: {
    pros: [
      'It grows one connected tree, so at every moment what has been built already works.',
      'It works from lists of neighbours, the form most graphs are kept in, with no sorting and no union-find.',
      'With an array instead of a heap it runs in O(n²), best when nearly every pair of nodes is linked.',
      'It has the shape of Dijkstra’s algorithm, so one piece of code teaches both.',
    ],
    cons: [
      'It needs a min-heap, which JavaScript does not have built in.',
      'The heap can fill with out-of-date links, up to one for every link of the graph.',
      'From one start it only reaches one piece of a graph in pieces.',
    ],
  },

  mistakes: [
    {
      title: 'Not skipping out-of-date links',
      text: 'A link can wait in the heap while its far end joins the tree by a cheaper link. When it comes out, it must be skipped, or the tree gets a cycle and too much weight.',
      wrong: {
        javascript: `const [weight, from, to] = takeSmallest(heap)
inTree.add(to)
tree.push(from + '-' + to)
total += weight
`,
      },
      right: {
        javascript: `const inTree = new Set(['A', 'C'])
const waiting = [[3, 'C', 'B'], [7, 'A', 'B']]
let total = 2
for (const [weight, from, to] of waiting) {
  if (inTree.has(to)) {
    continue
  }
  inTree.add(to)
  total += weight
}
console.log(total)
`,
      },
    },
    {
      title: 'Using the distance from the start as the priority',
      text: 'That is Dijkstra’s algorithm, and it builds a tree of short routes from the start, not the cheapest network. In the triangle A-B 2, B-C 2, A-C 3 from A, it keeps A-C 3 and weighs 5, where A-B and B-C weigh 4.',
    },
    {
      title: 'Starting from a node that is not in the graph',
      text: '`graph.get(start)` is then undefined, and looping over it throws an error. Check `graph.has(start)` first, as the demonstration’s code does.',
    },
  ],

  applications: [
    {
      title: 'Networks grown from one place',
      text: 'When a network must spread from one existing site, such as a power station, the order in which Prim’s algorithm adds nodes is an order in which they can be built, each joined to what is already there.',
    },
    {
      title: 'Joining points on a map',
      text: 'When any point may be joined to any other, as with cable between buildings on a site, the array version needs no list of links at all: it works out each distance when it needs it, in O(n²).',
    },
    {
      title: 'Making mazes',
      text: 'Grow a maze from one cell, each time opening a wall between the maze and a cell outside it, chosen at random instead of cheapest first. This is a well-known way to make a maze with one path between any two cells.',
    },
  ],

  interview: [
    {
      id: 'prim-dijkstra',
      level: 'intermediate',
      type: 'concept',
      question: 'Compare Prim’s algorithm with Dijkstra’s algorithm. What is the same, and what is different?',
      expects: 'Same shape: a min-heap, take the smallest, skip finished nodes, finish the node and push its neighbours. Different priority: Dijkstra uses dist[u] + w, Prim uses w. Dijkstra gives shortest routes from the start and fails on negative weights; Prim gives the cheapest total network and does not care about negative weights.',
      approach: 'Write the loop once, then say what each pushes into the heap.',
      steps: ['Both keep a set of finished nodes and a min-heap.', 'Both take the smallest entry and skip it if its node is finished.', 'Dijkstra pushes the distance from the start plus the link’s weight.', 'Prim pushes only the link’s weight.', 'So one minimises each route, the other the total.'],
      why: 'Changing what "cheapest next" means changes what is being made small.',
      alternatives: [],
      hints: ['What number goes into the heap in each?', 'Which one cares where the start is?'],
      followUps: ['Can the two give different trees on the same graph? Show one.'],
    },
    {
      id: 'prim-or-kruskal',
      level: 'intermediate',
      type: 'concept',
      question: 'When would you choose Prim’s algorithm over Kruskal’s algorithm, and the other way round?',
      expects: 'Both find a minimum spanning tree in O(m log m). Kruskal suits a list of links and graphs with few links, and handles a graph in pieces. Prim suits lists of neighbours, growing from one place, and, in its O(n²) array version, graphs where nearly every pair is linked.',
      approach: 'Compare the input each one wants and the cost on few links and on many.',
      steps: ['Kruskal sorts the links: natural for an edge list.', 'Prim follows neighbours: natural for lists of neighbours.', 'With few links both are O(m log m).', 'With nearly n² links, Prim with an array is O(n²), better than sorting n² links.'],
      why: 'The cost of sorting every link is what Prim’s array version avoids.',
      alternatives: [],
      hints: ['What form is the graph given in?', 'What happens when m is close to n²?'],
      followUps: ['Which would you use for a graph in pieces?'],
    },
    {
      id: 'prim-trace',
      level: 'beginner',
      type: 'output',
      question: 'In what order do the houses join the tree when this runs from D, and what does it print?',
      snippet: {
        javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b, weight] of links) {
    graph.get(a).push([b, weight])
    graph.get(b).push([a, weight])
  }
  return graph
}

function prim(graph, start) {
  const inTree = new Set([start])
  const waiting = []
  for (const [next, weight] of graph.get(start)) {
    waiting.push([weight, start, next])
  }
  const tree = []
  let total = 0
  while (waiting.length > 0) {
    let best = 0
    for (let i = 1; i < waiting.length; i++) {
      if (waiting[i][0] < waiting[best][0]) {
        best = i
      }
    }
    const [weight, from, to] = waiting.splice(best, 1)[0]
    if (inTree.has(to)) {
      continue
    }
    inTree.add(to)
    tree.push(from + '-' + to)
    total += weight
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        waiting.push([w, to, next])
      }
    }
  }
  return [tree, total]
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])
const [tree, total] = prim(graph, 'D')
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      expects: 'D, then B by D-B 1, C by B-C 3, A by C-A 2, and E by D-E 4. It prints D-B, B-C, C-A, D-E and total 10: the same total as from A.',
      approach: 'Keep a list of the waiting links and cross out the cheapest each round.',
      steps: ['Waiting: D-B 1, D-C 8, D-E 4. Take D-B 1.', 'B adds B-A 7 and B-C 3. Take B-C 3.', 'C adds C-A 2 and C-E 9. Take C-A 2.', 'A adds nothing new. Take D-E 4; everything left is skipped.'],
      why: 'Each round takes the cheapest link leaving the tree, and the cheapest is not always from the newest node: D-E waits three rounds.',
      alternatives: [],
      hints: ['Which links leave D?', 'After B joins, which waiting link is cheapest?'],
      followUps: ['Why is D-E 4 not taken before C-A 2?'],
    },
    {
      id: 'prim-every-pair',
      level: 'advanced',
      type: 'complexity',
      question:
        'Here every pair of the n nodes is linked, and the weights come as an n × n table. This version of Prim’s algorithm keeps no heap: for each node outside the tree it keeps the cheapest link from the tree to it, in a plain array. How do its time and its memory grow with n? Is it better or worse than the heap version on this graph?',
      snippet: {
        javascript: `function primTable(cost) {
  const n = cost.length
  const inTree = []
  const best = []
  for (let i = 0; i < n; i++) {
    inTree.push(false)
    best.push(Infinity)
  }
  best[0] = 0
  let total = 0
  for (let round = 0; round < n; round++) {
    let next = -1
    for (let i = 0; i < n; i++) {
      if (!inTree[i] && (next === -1 || best[i] < best[next])) {
        next = i
      }
    }
    inTree[next] = true
    total += best[next]
    for (let i = 0; i < n; i++) {
      if (!inTree[i] && cost[next][i] < best[i]) {
        best[i] = cost[next][i]
      }
    }
  }
  return total
}

const cost = [
  [0, 7, 2, 5],
  [7, 0, 3, 1],
  [2, 3, 0, 8],
  [5, 1, 8, 0],
]
console.log(primTable(cost))
`,
      },
      expects:
        'O(n²) time: n rounds, each scanning all n nodes to pick the cheapest and all n again to update. O(n) memory beyond the table: two arrays of n. Better than the heap version here: with every pair linked there are m = n(n − 1)/2 links, so O(m log m) is O(n² log n).',
      approach: 'Count the rounds, then the work inside one round. Then write m in terms of n for this graph and put it into the heap version’s cost.',
      steps: [
        'The outer loop adds one node a round: n rounds.',
        'Each round scans all n nodes for the cheapest `best`, then all n again to lower `best` through the new node: about 2n steps.',
        'n rounds of 2n steps is O(n²), whatever the weights: there is no lucky table.',
        'Memory: `inTree` and `best` hold one entry per node, O(n). The table is the input, so it is not counted.',
        'With every pair linked, m = n(n − 1)/2. The heap version costs O(m log m), which is O(n² log n): a factor of log n worse.',
      ],
      why: 'Keeping one cheapest link per node, instead of every waiting link, caps the work of a round at n steps however many links there are. When nearly every pair is linked, that beats paying log m for each of about n² links.',
      complexity: {
        time: 'O(n²): n rounds of two scans over n nodes.',
        space: 'O(n): two arrays of n, beyond the table itself.',
      },
      answer: { time: 'quadratic', space: 'linear' },
      alternatives: [
        'The heap version, O(m log m), is the better choice when there are few links: with m close to n, that is about n log n.',
        'Kruskal’s algorithm would first sort about n²/2 links: O(n² log n) on this graph, like the heap version.',
      ],
      hints: [
        'How many rounds does the outer loop make, and how many steps does each round take?',
        'Does the number of links change the work of a round in this version?',
        'With every pair linked, how many links are there? Put that number into O(m log m) and compare with n × n.',
      ],
      followUps: ['What does this program print?', 'Which version would you choose for a road map, where each place links to only a few others?'],
    },
  ],

  exercises: [
    {
      id: 'prim-total',
      title: 'Grow the cheapest tree',
      level: 'intermediate',
      kind: 'function',
      functionName: 'primTotalOf',
      prompt: [
        'Write `primTotal(graph, start)` that grows a minimum spanning tree from `start` and returns its total weight, or -1 if some node cannot be reached. `graph` is a Map from each node to its list of [neighbour, weight].',
        'The tests call the wrapper `primTotalOf(nodes, links, start)`, which builds the graph with `makeGraph`. Only the first function needs writing; `add` and `takeSmallest` are a min-heap of lists, ordered by their first item.',
      ],
      examples: [
        { input: "primTotalOf(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]], 'E')", output: '10' },
        { input: "primTotalOf(['A', 'B', 'C'], [['A', 'B', 3]], 'A')", output: '-1' },
      ],
      constraints: ['nodes holds 1 to 7 different capital letters, and start is one of them.', 'There are 0 to 10 links; weights are whole numbers from -20 to 20. Two links may join the same pair.'],
      starter: {
        javascript: `function primTotal(graph, start) {
  // Your code here
  return 0
}

// Helpers: do not change these.
function add(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent][0] <= heap[i][0]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}

function takeSmallest(heap) {
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    let i = 0
    while (true) {
      const left = 2 * i + 1
      const right = 2 * i + 2
      let best = i
      if (left < heap.length && heap[left][0] < heap[best][0]) {
        best = left
      }
      if (right < heap.length && heap[right][0] < heap[best][0]) {
        best = right
      }
      if (best === i) {
        break
      }
      const held = heap[i]
      heap[i] = heap[best]
      heap[best] = held
      i = best
    }
  }
  return top
}

function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b, weight] of links) {
    graph.get(a).push([b, weight])
    graph.get(b).push([a, weight])
  }
  return graph
}

function primTotalOf(nodes, links, start) {
  return primTotal(makeGraph(nodes, links), start)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]], 'A'], returns: 10 },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]], 'E'], returns: 10 },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B', 3], ['B', 'C', 1], ['D', 'E', 2]], 'A'], returns: -1 },
        { args: [['A'], [], 'A'], returns: 0 },
        { args: [['A', 'B', 'C'], [['A', 'B', -3], ['B', 'C', 4], ['A', 'C', -1]], 'C'], returns: -4 },
        { args: [['A', 'B'], [['A', 'B', 5], ['A', 'B', 2]], 'B'], returns: 2 },
      ],
      hints: [
        'Start a Set with the start node, and add every link out of it to the heap as [weight, start, next].',
        'Take the smallest; skip it if its far end is in the Set already, otherwise add the node, add the weight to the total, and push its links.',
        'When the heap is empty, compare the size of the Set with `graph.size`.',
      ],
      solutions: [
        {
          title: 'A min-heap of links',
          code: {
            javascript: `function primTotal(graph, start) {
  const inTree = new Set([start])
  const heap = []
  for (const [next, weight] of graph.get(start)) {
    add(heap, [weight, start, next])
  }
  let total = 0
  while (heap.length > 0) {
    const [weight, from, to] = takeSmallest(heap)
    if (inTree.has(to)) {
      continue
    }
    inTree.add(to)
    total += weight
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        add(heap, [w, to, next])
      }
    }
  }
  if (inTree.size < graph.size) {
    return -1
  }
  return total
}

function add(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent][0] <= heap[i][0]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}

function takeSmallest(heap) {
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    let i = 0
    while (true) {
      const left = 2 * i + 1
      const right = 2 * i + 2
      let best = i
      if (left < heap.length && heap[left][0] < heap[best][0]) {
        best = left
      }
      if (right < heap.length && heap[right][0] < heap[best][0]) {
        best = right
      }
      if (best === i) {
        break
      }
      const held = heap[i]
      heap[i] = heap[best]
      heap[best] = held
      i = best
    }
  }
  return top
}

function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b, weight] of links) {
    graph.get(a).push([b, weight])
    graph.get(b).push([a, weight])
  }
  return graph
}

function primTotalOf(nodes, links, start) {
  return primTotal(makeGraph(nodes, links), start)
}
`,
          },
          explanation: 'The walkthrough’s method without the printing. Two links between the same pair both go into the heap; the cheaper comes out first, and the other is skipped as out of date. If the heap empties before every node is in, the graph is in pieces.',
          complexity: { time: 'O(m log m).', space: 'O(n + m).' },
        },
        {
          title: 'Look through a list instead of a heap',
          code: {
            javascript: `function primTotal(graph, start) {
  const inTree = new Set([start])
  const waiting = []
  for (const [next, weight] of graph.get(start)) {
    waiting.push([weight, start, next])
  }
  let total = 0
  while (waiting.length > 0) {
    let best = 0
    for (let i = 1; i < waiting.length; i++) {
      if (waiting[i][0] < waiting[best][0]) {
        best = i
      }
    }
    const [weight, from, to] = waiting.splice(best, 1)[0]
    if (inTree.has(to)) {
      continue
    }
    inTree.add(to)
    total += weight
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        waiting.push([w, to, next])
      }
    }
  }
  if (inTree.size < graph.size) {
    return -1
  }
  return total
}

function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b, weight] of links) {
    graph.get(a).push([b, weight])
    graph.get(b).push([a, weight])
  }
  return graph
}

function primTotalOf(nodes, links, start) {
  return primTotal(makeGraph(nodes, links), start)
}
`,
          },
          explanation: 'The same steps, but the cheapest waiting link is found by looking through the whole list each time. Simpler, with no heap, but each take costs up to m steps.',
          complexity: { time: 'O(m²).', space: 'O(n + m).' },
        },
      ],
    },
    {
      id: 'prim-points',
      title: 'Cable between points',
      level: 'advanced',
      kind: 'function',
      functionName: 'connectPoints',
      prompt: [
        'Buildings stand at points [x, y]. Cable runs along the streets, so joining two points costs |x1 − x2| + |y1 − y2|. Any two buildings may be joined. Write `connectPoints(points)` that returns the least total cable that joins every building.',
        'Every pair of points is a link, so there are about n² of them. Use the array version of Prim’s algorithm: for every point outside the tree, keep the cheapest cost to join it to the tree.',
      ],
      examples: [
        { input: 'connectPoints([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]])', output: '20' },
        { input: 'connectPoints([[0, 0]])', output: '0' },
      ],
      constraints: ['There are 1 to 50 points; two may stand in the same place.', 'Coordinates are whole numbers from -1,000,000 to 1,000,000. `Math.abs(x)` gives the size of x without its sign.'],
      starter: {
        javascript: `function connectPoints(points) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [[[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]], returns: 20 },
        { args: [[[3, 12], [-2, 5], [-4, 1]]], returns: 18 },
        { args: [[[0, 0]]], returns: 0 },
        { args: [[[1, 1], [1, 1]]], returns: 0 },
        { args: [[[0, 0], [1, 1], [1, 0], [-1, 1]]], returns: 4 },
        { args: [[[-1000000, -1000000], [1000000, 1000000]]], returns: 4000000 },
      ],
      hints: [
        'Make an array `cheapest` with Infinity for every point, and 0 for point 0, and an array saying which points are in the tree.',
        'n times: pick the point outside the tree with the smallest cheapest value, add it, and add that value to the total.',
        'Then, for every point still outside, see whether the cable to the new point is cheaper than its cheapest so far.',
      ],
      solutions: [
        {
          title: 'Prim’s algorithm with arrays',
          code: {
            javascript: `function connectPoints(points) {
  const n = points.length
  const inTree = []
  const cheapest = []
  for (let i = 0; i < n; i++) {
    inTree.push(false)
    cheapest.push(Infinity)
  }
  cheapest[0] = 0
  let total = 0
  for (let round = 0; round < n; round++) {
    let pick = -1
    for (let i = 0; i < n; i++) {
      if (!inTree[i] && (pick === -1 || cheapest[i] < cheapest[pick])) {
        pick = i
      }
    }
    inTree[pick] = true
    total += cheapest[pick]
    for (let i = 0; i < n; i++) {
      const cost = Math.abs(points[i][0] - points[pick][0]) + Math.abs(points[i][1] - points[pick][1])
      if (!inTree[i] && cost < cheapest[i]) {
        cheapest[i] = cost
      }
    }
  }
  return total
}
`,
          },
          explanation: 'No heap and no list of links: each round looks through every point for the cheapest one to join, then lets the new point offer cheaper cable to the rest. Each cost is worked out when needed.',
          complexity: { time: 'O(n²).', space: 'O(n).' },
        },
        {
          title: 'Kruskal’s algorithm on every pair',
          code: {
            javascript: `function connectPoints(points) {
  const links = []
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const cost = Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1])
      links.push([i, j, cost])
    }
  }
  links.sort((x, y) => x[2] - y[2])
  const parent = []
  for (let i = 0; i < points.length; i++) {
    parent.push(i)
  }
  let total = 0
  for (const [a, b, cost] of links) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA !== topB) {
      parent[topB] = topA
      total += cost
    }
  }
  return total
}

function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}
`,
          },
          explanation: 'Write out all n(n − 1)/2 links, sort them and run Kruskal’s algorithm. Correct, but it stores and sorts about n² links, which the array version never makes.',
          complexity: { time: 'O(n² log n).', space: 'O(n²).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'prim',
    input: {
      graph: {
        directed: false,
        nodes: ['A', 'B', 'C', 'D', 'E'],
        links: [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]],
      },
      start: 'A',
    },
    intro: 'The village, grown from A. Watch the heap: each new node pushes its links to nodes outside, the cheapest comes out next, and the last three links come out out of date.',
  },

  experiment: {
    visualizer: 'prim',
    intro: 'Change the graph or the start node and grow the tree again. Predict which link leaves the heap next before each step.',
    tasks: [
      'Choose "The village, from E". Predict the first link taken and the total at the end, then check.',
      'Choose "In two pieces". Predict which nodes end up in the tree and what the result says.',
      'Choose "A start not in the graph". Predict what the code does before it builds anything.',
      'In the village from A, change B-D from 1 to 5. Predict whether B-D is still kept, and the new total.',
    ],
  },

  quiz: [
    {
      id: 'prim-quiz-heap',
      type: 'choice',
      question: 'What does the min-heap hold while Prim’s algorithm runs?',
      options: [
        { text: 'Links from the tree to nodes that were outside it when the link went in, cheapest on top.', correct: true, why: 'Each node that joins pushes its links to nodes outside; some of those nodes may join later by another link, which makes the entry out of date.' },
        { text: 'Every link of the graph, sorted by weight.', why: 'That is Kruskal’s sorted list. Prim’s heap only gets a link once one of its ends is in the tree.' },
        { text: 'The distance of each node from the start.', why: 'That is Dijkstra’s priority. Prim’s priority is the weight of one link.' },
        { text: 'The nodes still outside the tree, in alphabetical order.', why: 'It holds links with their weights, ordered by weight, so the cheapest link out of the tree is on top.' },
      ],
    },
    {
      id: 'prim-quiz-order',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b, weight] of links) {
    graph.get(a).push([b, weight])
    graph.get(b).push([a, weight])
  }
  return graph
}

function prim(graph, start) {
  const inTree = new Set([start])
  const waiting = []
  for (const [next, weight] of graph.get(start)) {
    waiting.push([weight, start, next])
  }
  const tree = []
  let total = 0
  while (waiting.length > 0) {
    let best = 0
    for (let i = 1; i < waiting.length; i++) {
      if (waiting[i][0] < waiting[best][0]) {
        best = i
      }
    }
    const [weight, from, to] = waiting.splice(best, 1)[0]
    if (inTree.has(to)) {
      continue
    }
    inTree.add(to)
    tree.push(from + '-' + to)
    total += weight
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        waiting.push([w, to, next])
      }
    }
  }
  return [tree, total]
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])
const [tree, total] = prim(graph, 'E')
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      answer: ['E-D, D-B, B-C, C-A', 'total 10'],
      why: 'From E, the waiting links are E-D 4 and E-C 9: take E-D. D brings D-B 1 and D-C 8: take D-B. B brings B-A 7 and B-C 3: take B-C. C brings C-A 2: take it. A different order from A, the same total.',
    },
    {
      id: 'prim-quiz-largest',
      type: 'bug',
      question: 'This should print total 4, the weight of the cheapest tree. It prints total 5. Which line is wrong?',
      code: {
        javascript: `function prim(graph, start) {
  const inTree = new Set([start])
  const waiting = []
  for (const [next, weight] of graph.get(start)) {
    waiting.push([weight, start, next])
  }
  let total = 0
  while (waiting.length > 0) {
    let best = 0
    for (let i = 1; i < waiting.length; i++) {
      if (waiting[i][0] > waiting[best][0]) {
        best = i
      }
    }
    const [weight, from, to] = waiting.splice(best, 1)[0]
    if (inTree.has(to)) {
      continue
    }
    inTree.add(to)
    total += weight
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        waiting.push([w, to, next])
      }
    }
  }
  return total
}

const graph = new Map([
  ['A', [['B', 2], ['C', 3]]],
  ['B', [['A', 2], ['C', 2]]],
  ['C', [['B', 2], ['A', 3]]],
])
console.log('total ' + prim(graph, 'A'))
`,
      },
      line: 11,
      fixed: {
        javascript: `function prim(graph, start) {
  const inTree = new Set([start])
  const waiting = []
  for (const [next, weight] of graph.get(start)) {
    waiting.push([weight, start, next])
  }
  let total = 0
  while (waiting.length > 0) {
    let best = 0
    for (let i = 1; i < waiting.length; i++) {
      if (waiting[i][0] < waiting[best][0]) {
        best = i
      }
    }
    const [weight, from, to] = waiting.splice(best, 1)[0]
    if (inTree.has(to)) {
      continue
    }
    inTree.add(to)
    total += weight
    for (const [next, w] of graph.get(to)) {
      if (!inTree.has(next)) {
        waiting.push([w, to, next])
      }
    }
  }
  return total
}

const graph = new Map([
  ['A', [['B', 2], ['C', 3]]],
  ['B', [['A', 2], ['C', 2]]],
  ['C', [['B', 2], ['A', 3]]],
])
console.log('total ' + prim(graph, 'A'))
`,
      },
      fixedPrints: ['total 4'],
      why: 'With > the search keeps the dearest waiting link, so A-C 3 is taken first. The tree must grow by the cheapest link out of it each time.',
    },
    {
      id: 'prim-quiz-skip',
      type: 'blank',
      question: 'Fill in the gap so that out-of-date links are skipped and the program prints total 10.',
      code: {
        javascript: `const graph = new Map([
  ['A', [['B', 7], ['C', 2]]],
  ['B', [['A', 7], ['C', 3], ['D', 1]]],
  ['C', [['A', 2], ['B', 3], ['D', 8], ['E', 9]]],
  ['D', [['B', 1], ['C', 8], ['E', 4]]],
  ['E', [['D', 4], ['C', 9]]],
])
const inTree = new Set(['A'])
const waiting = [[7, 'A', 'B'], [2, 'A', 'C']]
let total = 0
while (waiting.length > 0) {
  let best = 0
  for (let i = 1; i < waiting.length; i++) {
    if (waiting[i][0] < waiting[best][0]) {
      best = i
    }
  }
  const [weight, from, to] = waiting.splice(best, 1)[0]
  if (inTree.has(___)) {
    continue
  }
  inTree.add(to)
  total += weight
  for (const [next, w] of graph.get(to)) {
    waiting.push([w, to, next])
  }
}
console.log('total ' + total)
`,
      },
      answers: ['to'],
      prints: ['total 10'],
      why: 'The link leads from `from`, which is always in the tree, to `to`. It is useful only if `to` is still outside; if `to` joined meanwhile, the link would close a cycle.',
    },
    {
      id: 'prim-quiz-steps',
      type: 'order',
      question: 'Put the steps of Prim’s algorithm in order.',
      steps: [
        'Put the start node in the tree and its links in the heap.',
        'Take the cheapest link from the heap.',
        'If its far end is in the tree already, skip it.',
        'Otherwise add the far end and the link to the tree.',
        'Put the new node’s links to nodes outside the tree into the heap.',
      ],
      why: 'The heap needs links before anything can be taken; a link is checked before its node is added; and only a newly added node has new links to push.',
    },
    {
      id: 'prim-quiz-dijkstra',
      type: 'choice',
      question: 'Prim’s and Dijkstra’s algorithms push an entry for the link from u to v, where u has just been finished. What is its priority in each?',
      options: [
        { text: 'Prim: the weight of the link. Dijkstra: the distance to u plus the weight.', correct: true, why: 'Prim cares about the cost of the next link only; Dijkstra about the whole route from the start.' },
        { text: 'Prim: the distance to u plus the weight. Dijkstra: the weight of the link.', why: 'This is the wrong way round: a route from the start is what Dijkstra measures.' },
        { text: 'Both: the weight of the link.', why: 'Then Dijkstra would not find shortest routes: it must add up the weights along the way.' },
        { text: 'Both: the distance to u plus the weight.', why: 'Then Prim would build a tree of short routes, which in the triangle A-B 2, B-C 2, A-C 3 weighs 5 instead of 4.' },
      ],
    },
  ],

  takeaways: [
    'Prim’s algorithm grows one tree from a start node, each time adding the cheapest link from the tree to a node outside it.',
    'A min-heap holds the links out of the tree; a link whose far end joined meanwhile is skipped.',
    'It has the shape of Dijkstra’s algorithm; only the priority differs: the link’s weight, not the distance from the start.',
    'O(m log m) with a heap, or O(n²) with an array, which is better when nearly every pair of nodes is linked.',
    'From any start it gives a tree with the same total as Kruskal’s algorithm.',
  ],

  related: [
    { lesson: 'dijkstra', why: 'The same loop and heap, with the distance from the start as the priority.' },
    { lesson: 'kruskal', why: 'The other way to the same total: links cheapest first, with union-find.' },
    { lesson: 'priority-queues', why: 'The min-heap that hands Prim’s algorithm the cheapest link.' },
    { lesson: 'minimum-spanning-trees-intro', why: 'The cut property, which makes every step of Prim’s algorithm safe.' },
  ],
}
