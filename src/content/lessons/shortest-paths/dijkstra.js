// Lesson 2 of "Shortest path algorithms". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'dijkstra',
  module: 'shortest-paths',
  title: 'Dijkstra’s algorithm',
  summary:
    'Dijkstra’s algorithm finds the shortest distances from one node to all the others by always settling the nearest unsettled node, taken from a min-heap; it needs every weight to be zero or more.',

  terms: [
    {
      term: "Dijkstra's algorithm",
      meaning: 'A way to find the shortest distance from one start node to every other node when no weight is below zero: again and again, settle the unsettled node with the smallest distance so far, and try every link out of it.',
    },
    {
      term: 'relaxation',
      meaning: 'Trying one link to see whether it gives a shorter way to the node at its far end, and lowering that node’s distance so far if it does.',
    },
    {
      term: 'negative weight',
      meaning: 'A weight below zero on a link, so that taking the link makes a way cheaper instead of dearer. Dijkstra’s algorithm can give wrong answers on a graph that has one.',
    },
  ],

  intro: [
    'The last lesson ended with a problem. Streets take different times, so the route with the fewest streets is not always the quickest, and a breadth-first search cannot be trusted to find it.',
    'This lesson gives the classic method for that job. It works out the distance from one start node to every other node, using a min-heap to choose which node to deal with next. It is fast, and it has one weakness, which the end of the lesson shows.',
  ],

  why: [
    'With weights, the first way that reaches a node may not be the cheapest, so a search cannot deal with nodes in the order it happens to meet them. Trying every way is far too slow. What is needed is an order of dealing with nodes in which, once a node is dealt with, its distance is certain and never needs another look.',
    'Edsger Dijkstra, a Dutch computer scientist, published such an order in 1959: deal with the nodes nearest first, measured by weight, not by links. His method is still the usual way to find shortest paths when no weight is below zero.',
  ],

  analogy: [
    'Picture the map app working outwards from your home. At first it knows only one thing: home is 0 minutes away. It looks at every street out of your home and writes a time on each crossing it reaches, in pencil: 4 minutes, 1 minute.',
    'Then it picks the crossing with the smallest time in pencil and writes that time in ink. Nothing can beat it: any other route there would pass through a crossing that is already further away, and no street takes less than no time. From the inked crossing it looks along every street again, rubbing out a pencilled time wherever it finds a quicker way.',
    'It keeps going, always inking the nearest crossing still in pencil, until every crossing is in ink. The inked times are the quickest routes from home to everywhere.',
  ],

  beginner: [
    'Every node has a distance so far: the cost of the best way found to it yet. The start has 0, and every other node starts at `Infinity`, no way found yet. Trying a link to see whether it gives a shorter way is called **relaxation**: if the near node has distance d, the link weighs w, and d + w is less than the far node’s distance so far, lower it to d + w and remember where it came from.',
    '**Dijkstra\'s algorithm** repeats one move: take the unsettled node with the smallest distance so far, settle it, because its distance is now final, and relax every link out of it. A min-heap holds entries [distance, node], so the smallest is always on top.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Set every distance to Infinity and the start’s to 0. Put [0, start] in the heap.',
        'Take the smallest entry from the heap. If its node is settled already, the entry is out of date: skip it.',
        'Otherwise settle the node, and relax every link out of it. Each lowered distance goes into the heap as a new entry.',
        'Repeat from step 2 until the heap is empty.',
      ],
    },
    'Here it is on the example graph, from A. The links go both ways: A-B 4, A-C 1, C-B 2, B-D 5, C-D 8 and D-E 3. In the table, ∞ means no way found yet.',
    {
      type: 'table',
      caption: 'Dijkstra’s algorithm from A on the example graph',
      head: ['Taken from the heap', 'What happens', 'Distances afterwards'],
      rows: [
        ['[0, A]', 'Settle A. B: 0 + 4 = 4. C: 0 + 1 = 1.', 'A 0, B 4, C 1, D ∞, E ∞'],
        ['[1, C]', 'Settle C. B: 1 + 2 = 3, less than 4. D: 1 + 8 = 9.', 'A 0, B 3, C 1, D 9, E ∞'],
        ['[3, B]', 'Settle B. D: 3 + 5 = 8, less than 9.', 'A 0, B 3, C 1, D 8, E ∞'],
        ['[4, B]', 'B is settled: an old entry. Skip it.', 'no change'],
        ['[8, D]', 'Settle D. E: 8 + 3 = 11.', 'A 0, B 3, C 1, D 8, E 11'],
        ['[9, D]', 'D is settled: an old entry. Skip it.', 'no change'],
        ['[11, E]', 'Settle E. Its only link leads to D, settled already.', 'A 0, B 3, C 1, D 8, E 11'],
      ],
    },
    'B was first given 4 by the direct link. Then C, which is nearer, offered 3, and B was lowered before it was settled. That is the whole idea: a node is only settled once it is the nearest left, and by then no cheaper way to it can turn up.',
    'Walking back through where each node came from gives the way to E: A > C > B > D > E, 1 + 2 + 5 + 3 = 11.',
    'The heap makes "take the smallest" quick. Without one, you can look through every unsettled node each time, as this short version does.',
    {
      type: 'code',
      code: {
        javascript: `const graph = new Map([
  ['A', [['B', 4], ['C', 1]]],
  ['B', [['A', 4], ['C', 2], ['D', 5]]],
  ['C', [['A', 1], ['B', 2], ['D', 8]]],
  ['D', [['B', 5], ['C', 8], ['E', 3]]],
  ['E', [['D', 3]]],
])
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity], ['D', Infinity], ['E', Infinity]])
const settled = new Set()
while (settled.size < dist.size) {
  let node = null
  for (const [candidate, d] of dist) {
    if (!settled.has(candidate) && (node === null || d < dist.get(node))) {
      node = candidate
    }
  }
  settled.add(node)
  for (const [next, weight] of graph.get(node)) {
    if (dist.get(node) + weight < dist.get(next)) {
      dist.set(next, dist.get(node) + weight)
    }
  }
}
const parts = []
for (const [node, d] of dist) {
  parts.push(node + ' ' + d)
}
console.log(parts.join(', '))
`,
      },
      caption: 'Prints A 0, B 3, C 1, D 8, E 11.',
    },
    'Taking the nearest node is taking the best-looking choice at each step, and here that choice is always right. But it rests on one promise: going further along a way never makes it cheaper. A **negative weight**, a weight below zero, breaks that promise.',
    'Take one-way links A>B 1, A>C 4, C>B -4 and B>D 1, the experiment’s "A negative weight". The algorithm settles B at 1, then D at 2, then C at 4. Only then does it see C>B: 4 + (-4) = 0, less than B’s 1. But B is settled, so it keeps 1, and D, worked out from B, is wrong too. The true distances are B 0 and D 1.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the map app',
      text: 'Inking the nearest crossing is safe because driving further never takes less time. If one street paid you back time, a crossing already in ink could have a quicker route after all, and the ink would be wrong.',
    },
  ],

  technical: [
    'Why settling is safe when no weight is below zero: when node u comes out of the heap with distance d, every unsettled node has a distance so far of at least d. Any other way to u must leave the settled nodes through some unsettled node v, which costs at least d to reach, and the rest of the way only adds weights of zero or more. So no way to u costs less than d, and d is final.',
    'Old entries: this heap cannot change an entry already inside it, so the code adds a new entry each time a distance falls, and skips an entry whose node is already settled when it comes out. At most one entry goes in per link, plus the start.',
    'Nodes the start cannot reach keep `Infinity` and never enter the heap. To find the way to one goal only, stop when the goal is settled, not when it is first reached: its first distance may still be lowered. On a tie, either entry may come out first; the distances are the same, but the path recorded can differ.',
    'A negative weight breaks the proof above, because the rest of a way can now make it cheaper. Adding the same amount to every weight does not fix it: a way with more links gets more added, so the cheapest way can change. The next lesson gives a slower method that copes with weights below zero.',
    'Cost: each node is settled once and each link relaxed once from each settled end. Every heap step costs about log₂ of the heap’s size, and log₂(m + 1) is at most about 2 log₂ n. So the whole run is O((n + m) log n). Looking through every node for the smallest, as the short version does, costs O(n²) instead, which is no worse for a graph where almost every pair of nodes is linked.',
  ],

  figures: [
    {
      figure: 'settle-nearest',
      caption:
        'Dijkstra’s algorithm from A, after settling A and C. B has been lowered from 4 to 3 through C. The heap holds [3, B] on top, so B is settled next; [4, B] will be skipped as an old entry.',
    },
  ],

  walkthrough: {
    intro: 'Dijkstra’s algorithm with a min-heap and a from Map, run on the lesson’s example graph from A. It prints every distance, then the path to E.',
    code: {
      javascript: `function dijkstra(graph, start) {
  const dist = new Map()
  for (const node of graph.keys()) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  const from = new Map()
  const settled = new Set()
  const heap = [[0, start]]
  while (heap.length > 0) {
    const [d, node] = takeSmallest(heap)
    if (settled.has(node)) {
      continue
    }
    settled.add(node)
    for (const [next, weight] of graph.get(node)) {
      if (!settled.has(next) && d + weight < dist.get(next)) {
        dist.set(next, d + weight)
        from.set(next, node)
        add(heap, [d + weight, next])
      }
    }
  }
  return [dist, from]
}

function pathTo(from, goal) {
  const path = [goal]
  while (from.has(path[path.length - 1])) {
    path.push(from.get(path[path.length - 1]))
  }
  return path.reverse()
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 5], ['C', 'D', 8], ['D', 'E', 3]])
const [dist, from] = dijkstra(graph, 'A')
for (const [node, d] of dist) {
  console.log(node + ': ' + d)
}
console.log(pathTo(from, 'E').join(' > '))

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
      { lines: [35], text: 'Build the example graph from its five nodes and six weighted links.' },
      { lines: [86, 97], text: 'makeGraph gives every node a list, then adds each link to the lists at both ends, as [neighbour, weight].' },
      { lines: [36], text: 'Run the algorithm from A. It gives back the distances and where each node came from.' },
      { lines: [1, 9], text: 'Every distance starts at Infinity, A’s at 0. Nothing is settled, and the heap holds [0, A].' },
      { lines: [10, 11], text: 'While the heap has entries, take the smallest: first [0, A], so d is 0 and node is A.' },
      { lines: [42, 84], text: 'add and takeSmallest are the min-heap of the heaps lessons, comparing the first item of each entry.' },
      { lines: [12, 15], text: 'A is not settled yet, so settle it: 0 is final.' },
      { lines: [16, 20], text: 'Relax each link out of A: 0 + 4 beats Infinity, so B becomes 4, came from A, and [4, B] goes into the heap. C gets 1 the same way.' },
      { lines: [10, 22], text: 'C is settled at 1 and lowers B to 3; B is settled at 3 and lowers D to 8, as the lesson’s table shows.' },
      { lines: [12, 13], text: '[4, B] comes out next, but B is settled, so this old entry is skipped. Later [9, D] is skipped too.' },
      { lines: [10, 24], text: 'D is settled at 8 and gives E 11; E is settled. The heap is empty, so both Maps are given back.' },
      { lines: [37, 39], text: 'Print each node’s distance: A 0, B 3, C 1, D 8, E 11.' },
      { lines: [40], text: 'Ask for the path to E and print it joined by arrows.' },
      { lines: [27, 33], text: 'pathTo starts at E and keeps adding the node the last one came from, until A, which came from nowhere. Reversed: A > C > B > D > E.' },
    ],
    output: ['A: 0', 'B: 3', 'C: 1', 'D: 8', 'E: 11', 'A > C > B > D > E'],
  },

  complexity: {
    time: {
      summary: 'O((n + m) log n) for n nodes and m links: each node settled once, each link relaxed once from each end, each heap step about log n. The badge means linearithmic in the nodes plus the links.',
      best: 'Each node’s first distance is already its final one, so each goes into the heap once. That still costs a heap step of about log n for each node.',
      average: 'Some distances are lowered more than once, adding extra entries: between n and m + 1 entries pass through the heap.',
      worst: 'Nearly every link lowers a distance, so about m entries go in and come out of the heap, each costing about log n.',
      growth: { best: 'linearithmic', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Every node the start can reach is settled once, and each settle relaxes all its links: 2m tries at most for links that go both ways.',
        'Each lowered distance adds one heap entry, taken out once: at most m + 1 adds and takes.',
        'Each costs about log₂ of the heap’s size, at most about 2 log₂ n. Together: O((n + m) log n).',
      ],
    },
    space: {
      summary: 'O(n + m): the distances, the from Map and the settled set hold one entry per node, and the heap can hold one entry per link.',
      growth: 'linear',
      why: [
        'dist, from and settled each hold at most n entries.',
        'Old entries stay in the heap until they come out, so at its fullest it can hold up to m + 1 entries.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Finds the shortest distance from one start to every node in O((n + m) log n).',
      'Each node is settled once and never looked at again.',
      'It can stop as soon as the goal is settled.',
      'The from Map gives the path to every node, not just its distance.',
    ],
    cons: [
      'A negative weight can make it give wrong answers, without any warning.',
      'It needs a min-heap, which JavaScript does not have built in.',
      'It answers for one start at a time; for every pair of nodes it must be run from each node in turn.',
      'Old entries stay in the heap, so it can hold up to one entry per link.',
    ],
  },

  mistakes: [
    {
      title: 'Settling a node the first time it is reached',
      text: 'A distance is only final when its entry is the smallest in the heap. Settling a node as soon as some way reaches it keeps the first way rather than the cheapest: B would keep the 4 of the direct link instead of the 3 through C.',
    },
    {
      title: 'Stopping as soon as the goal is reached',
      text: 'When you only want the way to one goal, it is tempting to stop the moment the goal gets a distance. But that distance can still be lowered, as B’s was. Stop when the goal comes out of the heap.',
    },
    {
      title: 'Shifting every weight up to remove a negative weight',
      text: 'Adding the same amount to every link makes every weight zero or more, but it changes which way is cheapest: a way with more links gets more added. Below, the way through B costs 2 and beats the direct 3; after adding 5 to every link it costs 12 and loses to 8.',
      wrong: {
        javascript: `const throughB = [1, 1]
const direct = [3]
const shift = 5
let before = 0
let after = 0
for (const weight of throughB) {
  before = before + weight
  after = after + weight + shift
}
console.log('through B: ' + before + ', then ' + after)
console.log('direct: ' + direct[0] + ', then ' + (direct[0] + shift))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Maps and route planners',
      text: 'Route planners find quick journeys through road networks whose weights are travel times. Dijkstra’s algorithm is the starting point. On a whole country’s roads it is too slow on its own, so real planners add extra work done in advance, such as precomputed shortcuts, on top of it.',
    },
    {
      title: 'Network routing',
      text: 'In OSPF, a routing protocol used inside large networks, every router keeps a map of the network and runs Dijkstra’s algorithm on it to choose the next router for each destination.',
    },
    {
      title: 'Games',
      text: 'A game character crossing ground that is slower in some places, such as swamp or sand, needs the cheapest way rather than the fewest squares. Each square is a node, and each move a link weighted by how slow the ground is.',
    },
  ],

  interview: [
    {
      id: 'dijkstra-negative',
      level: 'intermediate',
      type: 'concept',
      question: 'Why can Dijkstra’s algorithm give a wrong answer when a link has a negative weight? Would adding a constant to every weight fix it?',
      expects:
        'It settles a node when it is the nearest unsettled one and never changes it again. That is only safe if going further never makes a way cheaper. A negative weight found later can give a cheaper way to a node already settled. Adding a constant does not help: it adds more to ways with more links, so it changes which way is cheapest.',
      approach: 'Say what the algorithm assumes when it settles a node, then build a small graph where that is false.',
      steps: [
        'Settling u at distance d assumes every other way to u passes a node at least d away and only adds weights of zero or more.',
        'Example: A>B 1, A>C 4, C>B -4. B is settled at 1 before C’s link is seen; the true distance is 0.',
        'Adding 5 to every link makes A>B 6 and A>C>B 9 + 1 = 10, so the cheaper of the two ways changes.',
      ],
      why: 'The algorithm is right exactly because a settled distance can never be beaten, and that rests on weights never being below zero.',
      alternatives: ['Use a method that goes over every link again and again, as the next lesson does; it copes with weights below zero.'],
      hints: ['When is a node’s distance treated as final?', 'Try three nodes with one link of weight -4.'],
      followUps: ['Which method would you use instead?'],
    },
    {
      id: 'dijkstra-route',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given a graph whose links have weights of zero or more, return the cheapest route from start to goal as a list of nodes, or an empty list if there is none. Write it as a function `cheapestRoute(graph, start, goal)`; the tests build the graph for you, and in each of them only one route is cheapest.',
      expects:
        'Dijkstra’s algorithm with a from Map, stopping when the goal is settled, then a walk back from the goal through from. O((n + m) log n) time, O(n + m) memory.',
      approach: 'Distances alone are not enough: remember, whenever a distance is lowered, which node the cheaper way came from.',
      steps: [
        'Run Dijkstra’s algorithm, recording from[next] = node each time next’s distance is lowered.',
        'Stop when the goal is settled; if its distance is still Infinity, return [].',
        'Walk back from the goal through from to the start, then reverse.',
      ],
      code: {
        javascript: `function cheapestRoute(graph, start, goal) {
  const dist = new Map()
  for (const node of graph.keys()) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  const from = new Map()
  const settled = new Set()
  const heap = [[0, start]]
  while (heap.length > 0) {
    const [d, node] = takeSmallest(heap)
    if (settled.has(node)) {
      continue
    }
    settled.add(node)
    if (node === goal) {
      break
    }
    for (const [next, weight] of graph.get(node)) {
      if (!settled.has(next) && d + weight < dist.get(next)) {
        dist.set(next, d + weight)
        from.set(next, node)
        add(heap, [d + weight, next])
      }
    }
  }
  if (dist.get(goal) === Infinity) {
    return []
  }
  const path = [goal]
  while (from.has(path[path.length - 1])) {
    path.push(from.get(path[path.length - 1]))
  }
  return path.reverse()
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

function cheapestRouteOf(nodes, links, start, goal) {
  return cheapestRoute(makeGraph(nodes, links), start, goal)
}

console.log(cheapestRouteOf(['A', 'B', 'C', 'D'], [['A', 'B', 4], ['A', 'C', 1], ['B', 'C', 2], ['B', 'D', 5], ['C', 'D', 8]], 'A', 'D').join(' > '))
`,
      },
      why: 'Every lowered distance records the node its new way came from, and a settled node’s record is final. So the walk back follows a cheapest way, link by link.',
      complexity: { time: 'O((n + m) log n), and often less, because it stops at the goal.', space: 'O(n + m) for the Maps and the heap.' },
      alternatives: ['Without a heap, look through every unsettled node for the smallest each time: O(n²), fine for small graphs.'],
      hints: ['What must you remember when a distance is lowered?', 'When can you be sure the goal’s distance is final?'],
      run: {
        kind: 'function',
        functionName: 'cheapestRouteOf',
        starter: {
          javascript: `function cheapestRoute(graph, start, goal) {
  // Return the nodes of the cheapest route, start first and goal last, or [] if there is none
  // Each node's list in graph holds [neighbour, weight] entries
  return []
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

function cheapestRouteOf(nodes, links, start, goal) {
  return cheapestRoute(makeGraph(nodes, links), start, goal)
}
`,
        },
        tests: [
          { args: [['A', 'B', 'C', 'D'], [['A', 'B', 4], ['A', 'C', 1], ['B', 'C', 2], ['B', 'D', 5], ['C', 'D', 8]], 'A', 'D'], returns: ['A', 'C', 'B', 'D'] },
          { args: [['A', 'B'], [['A', 'B', 7]], 'A', 'A'], returns: ['A'] },
          { args: [['A', 'B', 'C', 'D'], [['A', 'B', 3], ['B', 'C', 4]], 'A', 'D'], returns: [] },
          { args: [['A', 'B', 'C', 'D'], [['A', 'D', 10], ['A', 'B', 2], ['B', 'C', 3], ['C', 'D', 1]], 'A', 'D'], returns: ['A', 'B', 'C', 'D'] },
          { args: [['A', 'B', 'C'], [['A', 'B', 0], ['B', 'C', 2], ['A', 'C', 5]], 'C', 'A'], returns: ['C', 'B', 'A'] },
        ],
      },
      followUps: ['What changes if links go one way only?'],
    },
    {
      id: 'dijkstra-steps',
      level: 'beginner',
      type: 'concept',
      question: 'Describe the steps of Dijkstra’s algorithm, and explain why a node’s distance is final when it is settled.',
      expects:
        'Distances start at Infinity, the start at 0. Repeatedly take the smallest entry from a min-heap, skip it if its node is settled, else settle the node and relax its links. A settled distance is final because any other way passes a node at least as far and adds weights of zero or more.',
      approach: 'Describe one round first: take, settle, relax. Then say what is true of the node taken.',
      steps: [
        'Set every distance to Infinity and the start’s to 0; put [0, start] in a min-heap.',
        'Take the smallest entry; skip it if its node is settled.',
        'Settle the node and relax each link out of it, adding an entry for each lowered distance.',
        'Repeat until the heap is empty.',
      ],
      why: 'Every unsettled node is at least as far as the one taken, and weights of zero or more can only add, so nothing can reach the taken node more cheaply.',
      alternatives: [],
      hints: ['Which node is taken from the heap?', 'Could a way through a further node be cheaper?'],
      followUps: ['What does the heap cost per step?', 'What happens to nodes the start cannot reach?'],
    },
  ],

  exercises: [
    {
      id: 'dijkstra-cheapest-cost',
      title: 'The cheapest cost',
      level: 'intermediate',
      kind: 'function',
      functionName: 'cheapestCostOf',
      prompt: [
        'Write `cheapestCost(graph, start, goal)`: the total weight of a shortest path from `start` to `goal`, or -1 if there is no way. Links go both ways and every weight is 0 or more. Each node’s list holds [neighbour, weight] entries.',
        'The helpers give you `add` and `takeSmallest` for a min-heap of [distance, node] entries. The tests call `cheapestCostOf(nodes, links, start, goal)`, which builds the graph and calls your function. Only the first function needs writing.',
      ],
      examples: [
        { input: "cheapestCostOf(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 5], ['C', 'D', 8], ['D', 'E', 3]], 'A', 'E')", output: '11' },
        { input: "cheapestCostOf(['A', 'B', 'C', 'D'], [['A', 'B', 3], ['B', 'C', 4]], 'A', 'D')", output: '-1', note: 'D has no links at all.' },
      ],
      constraints: ['Start and goal are nodes of the graph.', 'Weights are whole numbers from 0 to 20.'],
      starter: {
        javascript: `function cheapestCost(graph, start, goal) {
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

function cheapestCostOf(nodes, links, start, goal) {
  return cheapestCost(makeGraph(nodes, links), start, goal)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 5], ['C', 'D', 8], ['D', 'E', 3]], 'A', 'E'], returns: 11 },
        { args: [['A', 'B'], [['A', 'B', 7]], 'A', 'A'], returns: 0 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 3], ['B', 'C', 4]], 'A', 'D'], returns: -1 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'D', 10], ['A', 'B', 2], ['B', 'C', 3], ['C', 'D', 1]], 'A', 'D'], returns: 6 },
        { args: [['A', 'B', 'C'], [['A', 'B', 0], ['B', 'C', 2], ['A', 'C', 5]], 'C', 'A'], returns: 2 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 1], ['B', 'D', 1], ['A', 'C', 1], ['C', 'D', 1]], 'A', 'D'], returns: 2 },
      ],
      hints: [
        'Keep a Map of distances, Infinity for every node except the start, and a heap holding [0, start].',
        'Take the smallest entry; skip it if its node is settled; otherwise settle it and relax each of its links, adding [new distance, neighbour] to the heap.',
        'When the goal is settled, its distance is final. If the heap runs out first, return -1.',
      ],
      solutions: [
        {
          title: 'Dijkstra’s algorithm with the heap',
          code: {
            javascript: `function cheapestCost(graph, start, goal) {
  const dist = new Map()
  for (const node of graph.keys()) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  const settled = new Set()
  const heap = [[0, start]]
  while (heap.length > 0) {
    const [d, node] = takeSmallest(heap)
    if (settled.has(node)) {
      continue
    }
    if (node === goal) {
      return d
    }
    settled.add(node)
    for (const [next, weight] of graph.get(node)) {
      if (!settled.has(next) && d + weight < dist.get(next)) {
        dist.set(next, d + weight)
        add(heap, [d + weight, next])
      }
    }
  }
  return -1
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

function cheapestCostOf(nodes, links, start, goal) {
  return cheapestCost(makeGraph(nodes, links), start, goal)
}
`,
          },
          explanation:
            'The goal’s distance is final the moment its entry comes out of the heap unsettled, so return it there. If the heap empties first, the goal was never reached. A start that is the goal gives 0 at once.',
          complexity: { time: 'O((n + m) log n).', space: 'O(n + m) for the distances, the settled set and the heap.' },
        },
        {
          title: 'Look through the list for the smallest',
          code: {
            javascript: `function cheapestCost(graph, start, goal) {
  const dist = new Map()
  for (const node of graph.keys()) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  const settled = new Set()
  while (settled.size < dist.size) {
    let node = null
    for (const [candidate, d] of dist) {
      if (!settled.has(candidate) && (node === null || d < dist.get(node))) {
        node = candidate
      }
    }
    if (dist.get(node) === Infinity) {
      return -1
    }
    if (node === goal) {
      return dist.get(node)
    }
    settled.add(node)
    for (const [next, weight] of graph.get(node)) {
      if (dist.get(node) + weight < dist.get(next)) {
        dist.set(next, dist.get(node) + weight)
      }
    }
  }
  return -1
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

function cheapestCostOf(nodes, links, start, goal) {
  return cheapestCost(makeGraph(nodes, links), start, goal)
}
`,
          },
          explanation:
            'The same idea with no heap: each round looks through every node for the unsettled one with the smallest distance. If that is Infinity, the rest cannot be reached. Each round costs n steps.',
          complexity: { time: 'O(n² + m): n rounds of looking through n nodes.', space: 'O(n) for the distances and the settled set.' },
        },
      ],
    },
    {
      id: 'dijkstra-signal',
      title: 'How long until everyone hears?',
      level: 'advanced',
      kind: 'function',
      functionName: 'signalTimeOf',
      prompt: [
        'A signal starts at one node of a network and travels along one-way links, each taking a number of seconds. Write `signalTime(graph, start)`: the time when the last node hears the signal, or -1 if some node never hears it.',
        'Each node’s list holds [neighbour, seconds] entries, one way only. The helpers give you `add` and `takeSmallest`. The tests call `signalTimeOf(nodes, links, start)`, which builds the graph and calls your function. Only the first function needs writing.',
      ],
      examples: [
        { input: "signalTimeOf(['A', 'B', 'C', 'D'], [['A', 'B', 1], ['A', 'C', 4], ['B', 'C', 2], ['C', 'D', 1]], 'A')", output: '4', note: 'B hears at 1, C at 3 through B, D at 4.' },
        { input: "signalTimeOf(['A', 'B'], [['B', 'A', 1]], 'A')", output: '-1', note: 'The only link points towards A, so B never hears.' },
      ],
      constraints: ['The start is a node of the graph.', 'Times are whole numbers from 0 to 20.'],
      starter: {
        javascript: `function signalTime(graph, start) {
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
  }
  return graph
}

function signalTimeOf(nodes, links, start) {
  return signalTime(makeGraph(nodes, links), start)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 1], ['A', 'C', 4], ['B', 'C', 2], ['C', 'D', 1]], 'A'], returns: 4 },
        { args: [['A'], [], 'A'], returns: 0 },
        { args: [['A', 'B'], [['B', 'A', 1]], 'A'], returns: -1 },
        { args: [['A', 'B', 'C'], [['A', 'B', 0], ['B', 'C', 0]], 'A'], returns: 0 },
        { args: [['A', 'B', 'C'], [['A', 'B', 2], ['B', 'C', 2], ['C', 'A', 2]], 'B'], returns: 4 },
        { args: [['A', 'B', 'C'], [['A', 'B', 10], ['A', 'C', 1], ['C', 'B', 1]], 'A'], returns: 2 },
      ],
      hints: [
        'Each node hears the signal at its shortest distance from the start.',
        'Run Dijkstra’s algorithm to the end, settling every node that can be reached.',
        'If fewer nodes were settled than there are in the graph, return -1. Otherwise return the largest distance.',
      ],
      solutions: [
        {
          title: 'Every distance, then the largest',
          code: {
            javascript: `function signalTime(graph, start) {
  const dist = new Map()
  for (const node of graph.keys()) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  const settled = new Set()
  const heap = [[0, start]]
  let last = 0
  while (heap.length > 0) {
    const [d, node] = takeSmallest(heap)
    if (settled.has(node)) {
      continue
    }
    settled.add(node)
    last = d
    for (const [next, weight] of graph.get(node)) {
      if (!settled.has(next) && d + weight < dist.get(next)) {
        dist.set(next, d + weight)
        add(heap, [d + weight, next])
      }
    }
  }
  if (settled.size < graph.size) {
    return -1
  }
  return last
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
  }
  return graph
}

function signalTimeOf(nodes, links, start) {
  return signalTime(makeGraph(nodes, links), start)
}
`,
          },
          explanation:
            'Nodes are settled in order of distance, so the last node settled is the one that hears last, and its distance is the answer. If some node was never settled, no way leads to it, and the signal never arrives there.',
          complexity: { time: 'O((n + m) log n).', space: 'O(n + m).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'dijkstra',
    input: {
      graph: { directed: false, nodes: ['A', 'B', 'C', 'D', 'E'], links: [['A', 'B', 4], ['A', 'C', 1], ['C', 'B', 2], ['B', 'D', 5], ['C', 'D', 8], ['D', 'E', 3]] },
      start: 'A',
    },
    intro: 'The lesson’s example from A. Watch the heap: the smallest entry is always taken next, B is lowered from 4 to 3 before it is settled, and the old entries [4, B] and [9, D] are skipped when they come out.',
  },

  experiment: {
    visualizer: 'dijkstra',
    intro: 'Change the graph and the start, and run the algorithm again. Before each run, predict the order the nodes are settled in and their final distances.',
    tasks: [
      'On the example, predict the order in which the five nodes are settled, then check it against the run.',
      'Change the link C-B to weigh 5 instead of 2. Predict B’s final distance and the node it comes from, then run it.',
      'Press "A negative weight". Predict the distance the algorithm prints for B, and B’s true distance. Then find the step where the cheaper way to B turns up too late.',
      'Press "A node out of reach". Predict what is printed for D, and whether D ever enters the heap, then check.',
    ],
  },

  quiz: [
    {
      id: 'dijkstra-quiz-next',
      type: 'choice',
      question: 'Only A is settled. The distances so far are B 7, C 3 and D 5. Which node does Dijkstra’s algorithm settle next?',
      options: [
        { text: 'C, the one with the smallest distance so far.', correct: true, why: 'The unsettled node with the smallest distance is always settled next: no way to it can be cheaper.' },
        { text: 'B, the next letter after A.', why: 'The order of the names does not matter. The algorithm goes by distance.' },
        { text: 'D, the one in the middle.', why: 'There is no rule about the middle. D is not the smallest, so it may still be lowered through C.' },
        { text: 'B, C and D together, since all three are next to A.', why: 'Only the nearest node is settled. B and D may still be lowered through C.' },
      ],
    },
    {
      id: 'dijkstra-quiz-run',
      type: 'output',
      question: 'This short version settles the nearest node each time. What does it print?',
      code: {
        javascript: `const graph = new Map([
  ['A', [['B', 5], ['C', 2]]],
  ['B', [['A', 5], ['C', 1], ['D', 1]]],
  ['C', [['A', 2], ['B', 1]]],
  ['D', [['B', 1]]],
])
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity], ['D', Infinity]])
const settled = new Set()
const order = []
while (settled.size < dist.size) {
  let node = null
  for (const [candidate, d] of dist) {
    if (!settled.has(candidate) && (node === null || d < dist.get(node))) {
      node = candidate
    }
  }
  settled.add(node)
  order.push(node)
  for (const [next, weight] of graph.get(node)) {
    if (dist.get(node) + weight < dist.get(next)) {
      dist.set(next, dist.get(node) + weight)
    }
  }
}
console.log(order.join(' '))
console.log(dist.get('B') + ' ' + dist.get('D'))
`,
      },
      answer: ['A C B D', '3 4'],
      why: 'A gives B 5 and C 2. C is nearest, and lowers B to 2 + 1 = 3. B is settled next and gives D 3 + 1 = 4. D comes last.',
    },
    {
      id: 'dijkstra-quiz-forgot',
      type: 'bug',
      question: 'This should print B 2, C 3. It prints B 2, C 4. Which line is wrong?',
      code: {
        javascript: `const graph = new Map([['A', [['B', 2], ['C', 3]]], ['B', [['A', 2], ['C', 2]]], ['C', [['A', 3], ['B', 2]]]])
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity]])
const settled = new Set()
while (settled.size < dist.size) {
  let node = null
  for (const [candidate, d] of dist) {
    if (!settled.has(candidate) && (node === null || d < dist.get(node))) {
      node = candidate
    }
  }
  settled.add(node)
  const d = dist.get(node)
  for (const [next, weight] of graph.get(node)) {
    if (weight < dist.get(next)) {
      dist.set(next, d + weight)
    }
  }
}
console.log('B ' + dist.get('B') + ', C ' + dist.get('C'))
`,
      },
      line: 14,
      fixed: {
        javascript: `const graph = new Map([['A', [['B', 2], ['C', 3]]], ['B', [['A', 2], ['C', 2]]], ['C', [['A', 3], ['B', 2]]]])
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity]])
const settled = new Set()
while (settled.size < dist.size) {
  let node = null
  for (const [candidate, d] of dist) {
    if (!settled.has(candidate) && (node === null || d < dist.get(node))) {
      node = candidate
    }
  }
  settled.add(node)
  const d = dist.get(node)
  for (const [next, weight] of graph.get(node)) {
    if (d + weight < dist.get(next)) {
      dist.set(next, d + weight)
    }
  }
}
console.log('B ' + dist.get('B') + ', C ' + dist.get('C'))
`,
      },
      fixedPrints: ['B 2, C 3'],
      why: 'Relaxation must compare the whole new way, d + weight, with the distance so far. Comparing the weight alone lets B’s link of 2 beat C’s 3, and C is set to 2 + 2 = 4.',
    },
    {
      id: 'dijkstra-quiz-relax',
      type: 'blank',
      question: 'Fill in the gap so that relaxation lowers the distance to the cost of the new way, and the program prints B 5, D 6.',
      code: {
        javascript: `const graph = new Map([['A', [['B', 6], ['C', 2]]], ['B', [['A', 6], ['C', 3], ['D', 1]]], ['C', [['A', 2], ['B', 3]]], ['D', [['B', 1]]]])
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity], ['D', Infinity]])
const settled = new Set()
while (settled.size < dist.size) {
  let node = null
  for (const [candidate, d] of dist) {
    if (!settled.has(candidate) && (node === null || d < dist.get(node))) {
      node = candidate
    }
  }
  settled.add(node)
  const d = dist.get(node)
  for (const [next, weight] of graph.get(node)) {
    if (d + weight < dist.get(next)) {
      dist.set(next, ___)
    }
  }
}
console.log('B ' + dist.get('B') + ', D ' + dist.get('D'))
`,
      },
      answers: ['d + weight', 'd+weight', 'weight + d', 'dist.get(node) + weight'],
      prints: ['B 5, D 6'],
      why: 'The new way is the way to the near node, d, plus the link, weight. B gets 6 from A, then 2 + 3 = 5 through C; D gets 5 + 1 = 6.',
    },
    {
      id: 'dijkstra-quiz-negative',
      type: 'choice',
      question: 'One-way links: A>B 1, A>C 4, C>B -4, B>D 1. Dijkstra’s algorithm from A prints B 1, but the true distance is 0. Why?',
      options: [
        { text: 'B was settled at 1 before C was taken, so the cheaper way through the link of -4 came too late to change it.', correct: true, why: 'Settled distances never change. With a negative weight, a further node can still lead to a cheaper way.' },
        { text: 'The heap gave the entries out in the wrong order.', why: 'The heap worked: 1 was the smallest distance when B was taken. The trouble is what the algorithm assumes.' },
        { text: 'C was never reached, so its link was never tried.', why: 'C was settled at 4 and its link to B was tried, but B was settled already.' },
        { text: 'The algorithm cannot follow one-way links.', why: 'One-way links are fine: they are followed in their own direction. The problem is the weight below zero.' },
      ],
    },
    {
      id: 'dijkstra-quiz-steps',
      type: 'order',
      question: 'Put the steps of Dijkstra’s algorithm in order.',
      steps: [
        'Set every distance to Infinity, the start’s to 0, and put [0, start] in a min-heap.',
        'Take the smallest entry from the heap.',
        'If its node is settled already, skip it; otherwise settle the node.',
        'Relax every link out of the node, adding an entry for each lowered distance.',
        'Repeat from taking the smallest entry until the heap is empty.',
      ],
      why: 'Nothing can be taken before the heap holds the start, a node must be settled before its links are relaxed, and the repeat comes last.',
    },
  ],

  takeaways: [
    'Relaxation tries one link: if the near node’s distance plus the weight beats the far node’s distance so far, lower it.',
    'Dijkstra’s algorithm settles the unsettled node with the smallest distance, from a min-heap, then relaxes its links; a settled distance never changes.',
    'Old entries left in the heap are skipped when they come out; recording where each lowered distance came from gives every path.',
    'It costs O((n + m) log n) time and O(n + m) memory.',
    'A negative weight can make it wrong, because a cheaper way can turn up after a node is settled.',
  ],

  related: [
    { lesson: 'shortest-path-intro', why: 'Shortest paths without weights, and why weights need more.' },
    { lesson: 'priority-queues', why: 'The min-heap that hands out the nearest node.' },
    { lesson: 'bellman-ford', why: 'The method that copes with weights below zero.' },
    { lesson: 'prim', why: 'A close cousin that grows a cheap set of links the same way, nearest first.' },
  ],
}
