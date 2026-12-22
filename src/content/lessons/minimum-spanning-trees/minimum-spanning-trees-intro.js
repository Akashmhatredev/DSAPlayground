// Lesson 1 of "Minimum spanning trees". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'minimum-spanning-trees-intro',
  module: 'minimum-spanning-trees',
  title: 'Spanning trees: joining everything for the least cost',
  summary:
    'A spanning tree joins every node of a graph with n − 1 links and no cycle; the minimum spanning tree is the cheapest one, and the cut property says which links are safe to take.',

  terms: [
    {
      term: 'spanning tree',
      meaning: 'A set of links of a connected graph that joins every node and has no cycle. With n nodes it always has exactly n − 1 links.',
    },
    {
      term: 'minimum spanning tree',
      meaning: 'A spanning tree whose links have the smallest total weight of all spanning trees of the graph. There can be more than one, all with the same total.',
    },
    {
      term: 'MST',
      meaning: 'Short for minimum spanning tree, the cheapest way to join every node of a weighted graph.',
    },
  ],

  intro: [
    'The shortest path lessons found the cheapest route from one place to another. This topic asks a different question about a weighted graph: what is the cheapest set of links that keeps every node joined to every other? Not one route, but a whole network.',
    'This first lesson says what such a set of links looks like, why it always has the same number of links, and one rule, the cut property, that makes the next two lessons work.',
  ],

  why: [
    'Building a network costs money for every link: cable between houses, pipes between buildings, roads between towns. Everything must be joined, and every link you build is paid for. A link that closes a loop is wasted, because the places it joins were joined already.',
    'For a handful of places you could try every choice. With a few dozen, the number of choices runs into the billions, so people needed a rule that says which links are safe to build.',
  ],

  analogy: [
    'Picture a village whose houses must all be wired to the electricity network. Cable can run between some pairs of houses, and each run has a length. Power must be able to flow from any house to any other, and every metre of cable costs money.',
    'You never lay cable in a loop: if power can already flow between two houses along cable you have laid, a second way round adds nothing. And you want the total length of cable to be as small as it can be.',
  ],

  beginner: [
    'Take a connected weighted graph: the houses are nodes, and each possible cable run is a link whose weight is its length. A **spanning tree** is a set of links that joins every node and has no cycle. It spans the graph because it reaches every node, and it is a tree because it has no cycle.',
    'Every spanning tree of n nodes has exactly n − 1 links. With no links there are n separate groups. A link that makes no cycle joins two groups into one, so each link lowers the count by one, and going from n groups to 1 takes n − 1 links. One more link would join two nodes already in one group, which makes a cycle.',
    'Of all the spanning trees, the one with the smallest total weight is the **minimum spanning tree**, or **MST** for short.',
    'Here is the village: five houses, A to E, and seven possible cable runs: A-B 7, A-C 2, B-C 3, B-D 1, C-D 8, D-E 4 and C-E 9. A spanning tree needs 4 of them. A breadth-first search from A keeps the first link that reaches each house:',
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

function anySpanningTree(graph, start) {
  const reached = new Set([start])
  const queue = [start]
  let front = 0
  const tree = []
  let total = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const [next, weight] of graph.get(node)) {
      if (!reached.has(next)) {
        reached.add(next)
        queue.push(next)
        tree.push(node + '-' + next)
        total += weight
      }
    }
  }
  return [tree, total]
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])
const [tree, total] = anySpanningTree(graph, 'A')
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      caption: 'Prints A-B, A-C, B-D, C-E, then total 19.',
    },
    'Those four links join every house with no cycle, so they are a spanning tree. But the search picks links by the order it meets them, not by their weight, and this tree weighs 19. The cheapest spanning tree weighs 10: B-D 1, A-C 2, B-C 3 and D-E 4.',
    'You could find it by trying every set of 4 links out of 7. There are 35 such sets, and 21 of them are spanning trees. But the number of sets explodes: a graph of 20 nodes and 40 links has 131,282,408,400 sets of 19 links.',
    'One rule makes the cheapest tree easy to build: the cut property. Split the nodes into two sides, any way you like. Of all the links that cross from one side to the other, the cheapest one belongs to a minimum spanning tree.',
    'Put A alone on one side: A-B 7 and A-C 2 cross, so A-C belongs. Put A and C on one side: A-B 7, B-C 3, C-D 8 and C-E 9 cross, so B-C 3 belongs too.',
    'Why is it true? Suppose a cheapest tree left out the cheapest crossing link. Add it: it closes a cycle, and to get back to the first side that cycle must cross the split again, by another link that costs at least as much. Take that one out. Everything is still joined, nothing got heavier, and the tree now holds the cheap link.',
    'And a graph in pieces has no spanning tree at all: no set of links can join nodes that no link reaches.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the village',
      text: 'Draw a line across the village map with some houses on each side. Some cable must cross that line, or the two sides never share power, and the cheapest run across is always a safe one to lay.',
    },
  ],

  technical: [
    'Exactly: take an undirected, connected, weighted graph with n nodes and m links. A set of its links is a spanning tree when it joins all n nodes and has no cycle. Any two of these three facts give the third: it has n − 1 links; it joins every node; it has no cycle.',
    'There can be very many spanning trees. A graph in which every pair of n nodes is linked has n to the power n − 2 of them, which is Cayley’s formula: 125 for 5 nodes, 100,000,000 for 10.',
    'If every weight is different, there is exactly one minimum spanning tree. With equal weights there may be several, all with the same total. Negative weights cause no trouble: every spanning tree has exactly n − 1 links, so adding the same number to every weight changes every total by the same amount and never changes which tree is cheapest.',
    'The cut property, exactly: for any split of the nodes into two non-empty sides, a cheapest link crossing the split is in some minimum spanning tree, and if it is the only cheapest, it is in every one. Its partner is the cycle property: a link that is strictly the most expensive on some cycle is in no minimum spanning tree.',
    'A minimum spanning tree is not a set of shortest paths. In the triangle A-B 2, B-C 2, A-C 3, the cheapest tree is A-B and B-C, weighing 4. But the shortest path from A to C is the direct link, 3, which the tree leaves out. The tree keeps the total small, not each route.',
    'The methods in this topic are for undirected graphs; the cheapest set of one-way links reaching every node is a different problem with its own method. For a graph in pieces, each connected component has its own cheapest tree.',
    'Any spanning tree takes O(n + m) to find, with one breadth-first or depth-first search. The cheapest, by trying every set of n − 1 links, is hopeless beyond tiny graphs. The next two lessons use the cut property to find it in O(m log m).',
  ],

  figures: [
    {
      figure: 'village-cut',
      caption: 'The village split in two: A and C on one side, B, D and E on the other. Four links cross the split, and the cheapest of them, B-C 3, belongs to the minimum spanning tree.',
    },
  ],

  walkthrough: {
    intro: 'The slow way to the minimum spanning tree: try every set of n − 1 links, keep the sets that are spanning trees, and remember the cheapest. A union-find, from the last lesson, checks each set.',
    code: {
      javascript: `function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

function isSpanningTree(nodes, chosen) {
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  for (const [a, b] of chosen) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      return false
    }
    parent.set(topB, topA)
  }
  return true
}

function cheapestByTryingAll(nodes, links) {
  const chosen = []
  let count = 0
  let best = Infinity
  let bestTree = ''
  function choose(from) {
    if (chosen.length === nodes.length - 1) {
      if (isSpanningTree(nodes, chosen)) {
        count++
        let total = 0
        const names = []
        for (const [a, b, weight] of chosen) {
          total += weight
          names.push(a + '-' + b)
        }
        if (total < best) {
          best = total
          bestTree = names.join(', ')
        }
      }
      return
    }
    for (let i = from; i < links.length; i++) {
      chosen.push(links[i])
      choose(i + 1)
      chosen.pop()
    }
  }
  choose(0)
  console.log(count + ' spanning trees')
  console.log(bestTree)
  console.log('total ' + best)
}

cheapestByTryingAll(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])
`,
    },
    steps: [
      { lines: [58], text: 'The village: five nodes and seven weighted links.' },
      { lines: [24, 29], text: 'chosen holds the links picked so far; count, best and bestTree remember what has been found. choose is written inside, so it can use them all.' },
      { lines: [52], text: 'choose(0) starts picking, from the first link.' },
      { lines: [46, 50], text: 'Each call tries each remaining link in turn: put it in, choose more from the links after it, take it out again. This is how the subsets lesson visits every subset, here only those of the right size.' },
      { lines: [30, 31], text: 'Once 4 links are chosen, n − 1 for five nodes, check whether they form a spanning tree.' },
      { lines: [8, 12], text: 'isSpanningTree starts a union-find in which every node is its own top.' },
      { lines: [13, 15], text: 'For each chosen link it finds the tops of both ends.' },
      { lines: [1, 5], text: 'find climbs from parent to parent until it reaches a node that is its own parent.' },
      { lines: [16, 18], text: 'If both ends already have the same top, this link closes a cycle: not a tree.' },
      { lines: [19, 21], text: 'Otherwise the two groups merge. With n − 1 links and no cycle, they make one group: every node is joined.' },
      { lines: [32, 38], text: 'A spanning tree: count it, and add up its weights and names.' },
      { lines: [39, 42], text: 'If it is the cheapest so far, remember its total and its links.' },
      { lines: [44], text: 'Return, so that the calling loop can take the last link out and try the next.' },
      { lines: [53, 55], text: 'Every set has been tried. It prints 21 spanning trees, the cheapest, A-C, B-C, B-D, D-E, and its total, 10.' },
    ],
    output: ['21 spanning trees', 'A-C, B-C, B-D, D-E', 'total 10'],
  },

  complexity: {
    time: {
      summary: 'Trying every set of n − 1 links out of m: up to O(2ᵐ) sets, each checked with n − 1 finds. The badge counts the links, m. Some spanning tree, ignoring the weights, takes only O(n + m).',
      best: 'There is no lucky graph: for the same nodes and links, every set of n − 1 links is tried, whatever the weights.',
      average: 'The village has 35 sets of 4 links out of 7. A graph of 20 nodes and 40 links has more than 131 billion sets of 19.',
      worst: 'The same count for every graph of that size: the number of ways to choose n − 1 links out of m.',
      growth: { best: 'exponential', average: 'exponential', worst: 'exponential' },
      why: [
        'Each set of n − 1 links is one of the 2ᵐ sets of links, so there are never more than 2ᵐ to try.',
        'With twice as many links as nodes, each extra node multiplies the number of sets by nearly 4: exponential growth.',
        'The next two lessons find the cheapest tree in O(m log m) instead.',
      ],
    },
    space: {
      summary: 'The chosen links, a parent for each node, and one call for each chosen link: O(n).',
      growth: 'linear',
      why: ['chosen never holds more than n − 1 links, and the calls go n − 1 deep.', 'The parent Map holds one entry for each node.'],
    },
  },

  prosCons: {
    pros: [
      'It joins everything with the fewest possible links, n − 1, and the smallest total weight.',
      'The cut property says which links are always safe, so fast methods exist.',
      'Negative weights and equal weights cause no trouble.',
    ],
    cons: [
      'A tree has no spare way round: one broken link cuts the network in two.',
      'It keeps the total small, not each route: two nodes can be much further apart in the tree than in the graph.',
      'It needs a connected, undirected graph; a graph in pieces has none.',
    ],
  },

  mistakes: [
    {
      title: 'Confusing it with shortest paths',
      text: 'A minimum spanning tree makes the total weight small, not the route between two nodes. In the triangle A-B 2, B-C 2, A-C 3, the tree goes A-B-C, which costs 4, while the shortest path from A to C costs 3.',
    },
    {
      title: 'Expecting a search to give the cheapest tree',
      text: 'A breadth-first or depth-first search gives a spanning tree, but it takes links in the order it meets them and never looks at their weights. In the village it gives 19 where 10 is possible.',
    },
    {
      title: 'Checking only the number of links',
      text: 'n − 1 links can still contain a cycle and leave a node out. Check for the cycle too, for example with a union-find.',
      wrong: {
        javascript: `function isSpanningTree(nodes, chosen) {
  return chosen.length === nodes.length - 1
}
`,
      },
      right: {
        javascript: `function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

function isSpanningTree(nodes, chosen) {
  if (chosen.length !== nodes.length - 1) {
    return false
  }
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  for (const [a, b] of chosen) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      return false
    }
    parent.set(topB, topA)
  }
  return true
}

console.log(isSpanningTree(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A']]))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Laying cable and pipes',
      text: 'The problem was first studied in 1926 by Otakar Borůvka, to plan an electricity network in Moravia. Networks of cable, pipes or fibre that must reach every building can start from a minimum spanning tree.',
    },
    {
      title: 'Grouping similar things',
      text: 'Join data points with links weighted by how different they are, build the minimum spanning tree, then remove its most expensive links. The pieces left are groups of similar points: a standard way to cluster data.',
    },
  ],

  interview: [
    {
      id: 'minimum-spanning-trees-intro-paths',
      level: 'beginner',
      type: 'concept',
      question: 'Is a minimum spanning tree the same as the shortest paths from one node? Give an example.',
      expects: 'No. An MST makes the total weight of all its links as small as possible; shortest paths make each route from the start as short as possible. In the triangle A-B 2, B-C 2, A-C 3, the MST is A-B and B-C (4), but the shortest path from A to C is the direct link, 3.',
      approach: 'Compare what each one makes small: a total, or each route.',
      steps: ['An MST minimises the sum of its n − 1 links.', 'A shortest path tree minimises each distance from one start.', 'The triangle shows they differ: the MST leaves out A-C, which is the shortest way from A to C.'],
      why: 'Dropping A-C saves 3 from the total, but makes the route from A to C 1 longer.',
      alternatives: [],
      hints: ['What does each one add up?', 'Try three nodes in a triangle.'],
      followUps: ['Does an MST depend on a start node?'],
    },
    {
      id: 'minimum-spanning-trees-intro-cut',
      level: 'intermediate',
      type: 'concept',
      question: 'State the cut property of minimum spanning trees and explain why it is true.',
      expects: 'For any split of the nodes into two sides, a cheapest link crossing the split is in some MST. Proof by swapping: add it to an MST that lacks it, which makes a cycle; the cycle crosses the split again by a link at least as heavy; remove that one.',
      approach: 'Take a cheapest tree that does not use the link, and repair it.',
      steps: [
        'Let e be a cheapest link across the split, and T a minimum spanning tree without e.',
        'Adding e to T makes exactly one cycle.',
        'That cycle crosses the split at e, so it crosses back by some other link f.',
        'f crosses the split, so it costs at least as much as e.',
        'T with e in and f out is still a spanning tree, and no heavier: a minimum spanning tree that holds e.',
      ],
      why: 'Removing any link of the cycle keeps everything joined, so the swap never breaks the tree.',
      alternatives: [],
      hints: ['What happens when you add a link to a tree?', 'How many times must a cycle cross the split?'],
      followUps: ['What is the cycle property?', 'Why must every link be different for the MST to be unique?'],
    },
    {
      id: 'minimum-spanning-trees-intro-search',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print? Is the tree it finds the cheapest?',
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

function anySpanningTree(graph, start) {
  const reached = new Set([start])
  const queue = [start]
  let front = 0
  const tree = []
  let total = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const [next, weight] of graph.get(node)) {
      if (!reached.has(next)) {
        reached.add(next)
        queue.push(next)
        tree.push(node + '-' + next)
        total += weight
      }
    }
  }
  return [tree, total]
}

const graph = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B', 5], ['B', 'C', 1], ['A', 'C', 2], ['C', 'D', 4]])
const [tree, total] = anySpanningTree(graph, 'A')
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      expects: 'It prints A-B, A-C, C-D and total 11. That is a spanning tree, 3 links for 4 nodes, but not the cheapest: B-C 1, A-C 2 and C-D 4 weigh 7.',
      approach: 'Follow the queue, writing down the first link that reaches each node.',
      steps: ['From A, B is reached by A-B 5 and C by A-C 2.', 'From B, A and C are reached already.', 'From C, D is reached by C-D 4.', 'Total 5 + 2 + 4 = 11; swapping A-B 5 for B-C 1 gives 7.'],
      why: 'The search keeps whichever link reaches a node first, whatever it weighs.',
      alternatives: [],
      hints: ['Which links leave A?', 'Is there a cheaper way to reach B?'],
      followUps: ['Which link does the cut property choose for the split A, C | B, D?'],
    },
  ],

  exercises: [
    {
      id: 'minimum-spanning-trees-intro-is-tree',
      title: 'Is it a spanning tree?',
      level: 'beginner',
      kind: 'function',
      functionName: 'isSpanningTree',
      prompt: [
        'Write `isSpanningTree(nodes, chosen)`. `nodes` lists the nodes of a graph, and `chosen` is a list of links [a, b]. Return true if the chosen links join every node and have no cycle, and false otherwise.',
      ],
      examples: [
        { input: "isSpanningTree(['A', 'B', 'C', 'D', 'E'], [['B', 'D'], ['A', 'C'], ['B', 'C'], ['D', 'E']])", output: 'true' },
        { input: "isSpanningTree(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A']])", output: 'false', note: 'Three links, but a cycle, and D is left out.' },
      ],
      constraints: ['nodes holds 1 to 8 different capital letters.', 'Each chosen link joins two different nodes of the list.'],
      starter: {
        javascript: `function isSpanningTree(nodes, chosen) {
  // Your code here
  return chosen.length === nodes.length - 1
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['B', 'D'], ['A', 'C'], ['B', 'C'], ['D', 'E']]], returns: true },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A']]], returns: false },
        { args: [['A', 'B', 'C'], [['A', 'B']]], returns: false },
        { args: [['A'], []], returns: true },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['A', 'C']]], returns: false },
        { args: [['A', 'B'], [['A', 'B']]], returns: true },
      ],
      hints: ['A spanning tree of n nodes has exactly n − 1 links. Is that enough?', 'Merge the ends of each link with a union-find; a link whose ends are already together closes a cycle.', 'n − 1 links and no cycle means everything is joined.'],
      solutions: [
        {
          title: 'Count, then a union-find',
          code: {
            javascript: `function isSpanningTree(nodes, chosen) {
  if (chosen.length !== nodes.length - 1) {
    return false
  }
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  for (const [a, b] of chosen) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      return false
    }
    parent.set(topB, topA)
  }
  return true
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}
`,
          },
          explanation: 'With exactly n − 1 links and no link closing a cycle, every link merges two groups, so the n groups become one.',
          complexity: { time: 'O(n²) at worst, because plain finds can climb a line; union by size makes it O(n log n).', space: 'O(n).' },
        },
        {
          title: 'Count, then a search',
          code: {
            javascript: `function isSpanningTree(nodes, chosen) {
  if (chosen.length !== nodes.length - 1) {
    return false
  }
  const lists = new Map()
  for (const node of nodes) {
    lists.set(node, [])
  }
  for (const [a, b] of chosen) {
    lists.get(a).push(b)
    lists.get(b).push(a)
  }
  const reached = new Set([nodes[0]])
  const queue = [nodes[0]]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const next of lists.get(node)) {
      if (!reached.has(next)) {
        reached.add(next)
        queue.push(next)
      }
    }
  }
  return reached.size === nodes.length
}
`,
          },
          explanation: 'n − 1 links that reach every node cannot hold a cycle, so a breadth-first search over the chosen links only has to check that it reaches everything.',
          complexity: { time: 'O(n).', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'minimum-spanning-trees-intro-across',
      title: 'The cheapest link across',
      level: 'intermediate',
      kind: 'function',
      functionName: 'cheapestAcross',
      prompt: [
        'Write `cheapestAcross(links, side)`. `links` are weighted links [a, b, weight], and `side` lists the nodes on one side of a split; every other node is on the other side. Return the cheapest link with exactly one end in `side`, written like \'B-C\', or \'none\' if no link crosses.',
        'If several crossing links cost the same, return the one that comes first in `links`. By the cut property, the link you return belongs to a minimum spanning tree.',
      ],
      examples: [
        { input: "cheapestAcross([['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]], ['A', 'C'])", output: "'B-C'" },
        { input: "cheapestAcross([['A', 'B', 7], ['A', 'C', 2]], [])", output: "'none'" },
      ],
      constraints: ['There are 0 to 10 links; weights are whole numbers from -20 to 20.', 'side holds 0 or more nodes, each at most once.'],
      starter: {
        javascript: `function cheapestAcross(links, side) {
  // Your code here
  return 'none'
}
`,
      },
      tests: [
        { args: [[['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]], ['A', 'C']], returns: 'B-C' },
        { args: [[['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]], ['A']], returns: 'A-C' },
        { args: [[['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]], ['A', 'B', 'C', 'D', 'E']], returns: 'none' },
        { args: [[['A', 'B', 7], ['A', 'C', 2]], []], returns: 'none' },
        { args: [[['A', 'B', 5], ['A', 'C', 5]], ['A']], returns: 'A-B' },
        { args: [[['A', 'B', 3], ['B', 'C', -2], ['C', 'D', 1]], ['C', 'D']], returns: 'B-C' },
      ],
      hints: ['A link crosses when one end is in `side` and the other is not.', '`side.includes(a)` says whether a is on that side. Compare it with the same check for b.', 'Keep the best so far, and replace it only when a crossing link is strictly cheaper, so the first of equal links wins.'],
      solutions: [
        {
          title: 'One pass over the links',
          code: {
            javascript: `function cheapestAcross(links, side) {
  let best = 'none'
  let bestWeight = Infinity
  for (const [a, b, weight] of links) {
    if (side.includes(a) !== side.includes(b) && weight < bestWeight) {
      best = a + '-' + b
      bestWeight = weight
    }
  }
  return best
}
`,
          },
          explanation: 'A link crosses exactly when its two ends give different answers to "is it on this side?". Keeping only strictly cheaper links makes the first of equal links win.',
          complexity: { time: 'O(m × s) for m links and s nodes on the side, because includes looks through the list.', space: 'O(1).' },
        },
        {
          title: 'The same with a Set',
          code: {
            javascript: `function cheapestAcross(links, side) {
  const here = new Set(side)
  let best = 'none'
  let bestWeight = Infinity
  for (const [a, b, weight] of links) {
    if (here.has(a) !== here.has(b) && weight < bestWeight) {
      best = a + '-' + b
      bestWeight = weight
    }
  }
  return best
}
`,
          },
          explanation: 'Putting the side in a Set makes each check a single step instead of a look through the list.',
          complexity: { time: 'O(m + s).', space: 'O(s).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'spanning-tree',
    input: {
      graph: {
        directed: false,
        nodes: ['A', 'B', 'C', 'D', 'E'],
        links: [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]],
      },
    },
    intro: 'The village, searched breadth first from A. Watch each house join by the first link that reaches it, whatever that link costs, and compare the total at the end with the cheapest possible.',
  },

  experiment: {
    visualizer: 'spanning-tree',
    intro: 'Change the graph and run the search again. At the end, the result says how the tree it found compares with the cheapest of all the spanning trees.',
    tasks: [
      'Choose "Already a tree". Predict whether the search keeps every link, and whether a cheaper spanning tree can exist. Then run it.',
      'Choose "Every link the same". Predict the total the search finds, and whether any spanning tree could be cheaper.',
      'Choose "In two pieces". Predict what the search reports before you run it.',
      'Back in the village, change A-B from 7 to 1. Predict the tree the search keeps and its total, then check whether it is the cheapest.',
    ],
  },

  quiz: [
    {
      id: 'minimum-spanning-trees-intro-quiz-links',
      type: 'choice',
      question: 'A connected graph has 6 nodes and 9 links. How many links does each of its spanning trees have?',
      options: [
        { text: '5', correct: true, why: 'Every spanning tree of n nodes has n − 1 links: each link joins two groups, and 6 groups become 1 after 5 joins.' },
        { text: '6', why: 'One link per node sounds right, but 6 links on 6 nodes always close a cycle.' },
        { text: '9', why: 'That is every link. With more than n − 1 links there must be a cycle, so it is not a tree.' },
        { text: 'It depends on which tree.', why: 'Spanning trees can differ in which links they use, but never in how many.' },
      ],
    },
    {
      id: 'minimum-spanning-trees-intro-quiz-cut',
      type: 'choice',
      question: 'In the village, put B and D on one side and A, C and E on the other. Which link does the cut property say belongs to a minimum spanning tree?',
      options: [
        { text: 'B-C 3', correct: true, why: 'A-B 7, B-C 3, C-D 8 and D-E 4 cross the split, and B-C 3 is the cheapest of them.' },
        { text: 'B-D 1', why: 'It is in the cheapest tree, but this split says nothing about it: both its ends are on the same side.' },
        { text: 'D-E 4', why: 'It crosses, but B-C 3 is cheaper.' },
        { text: 'A-B 7', why: 'It crosses, but it is one of the most expensive links across.' },
      ],
    },
    {
      id: 'minimum-spanning-trees-intro-quiz-search',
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

function anySpanningTree(graph, start) {
  const reached = new Set([start])
  const queue = [start]
  let front = 0
  const tree = []
  let total = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    for (const [next, weight] of graph.get(node)) {
      if (!reached.has(next)) {
        reached.add(next)
        queue.push(next)
        tree.push(node + '-' + next)
        total += weight
      }
    }
  }
  return [tree, total]
}

const graph = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B', 1], ['B', 'C', 6], ['C', 'D', 2], ['A', 'D', 3]])
const [tree, total] = anySpanningTree(graph, 'C')
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      answer: ['C-B, C-D, B-A', 'total 9'],
      why: 'From C, the search reaches B by C-B 6 and D by C-D 2. From B it reaches A by B-A 1. From D, everything is reached. 6 + 2 + 1 = 9, though A-B, C-D and A-D would weigh 6.',
    },
    {
      id: 'minimum-spanning-trees-intro-quiz-count',
      type: 'bug',
      question: 'This should print true, then false. It prints false twice. Which line is wrong?',
      code: {
        javascript: `function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

function isSpanningTree(nodes, chosen) {
  if (chosen.length !== nodes.length) {
    return false
  }
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  for (const [a, b] of chosen) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      return false
    }
    parent.set(topB, topA)
  }
  return true
}

console.log(isSpanningTree(['A', 'B', 'C'], [['A', 'B'], ['B', 'C']]))
console.log(isSpanningTree(['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']]))
`,
      },
      line: 9,
      fixed: {
        javascript: `function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

function isSpanningTree(nodes, chosen) {
  if (chosen.length !== nodes.length - 1) {
    return false
  }
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  for (const [a, b] of chosen) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      return false
    }
    parent.set(topB, topA)
  }
  return true
}

console.log(isSpanningTree(['A', 'B', 'C'], [['A', 'B'], ['B', 'C']]))
console.log(isSpanningTree(['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']]))
`,
      },
      fixedPrints: ['true', 'false'],
      why: 'A spanning tree of n nodes has n − 1 links, not n. The real tree, with 2 links on 3 nodes, is turned away at once; the set of 3 links only fails later, because of its cycle.',
    },
    {
      id: 'minimum-spanning-trees-intro-quiz-crosses',
      type: 'blank',
      question: 'Fill in the gap so that only links with one end on each side are looked at, and the program prints B-C 3.',
      code: {
        javascript: `const links = [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]
const side = ['A', 'C']
let best = null
for (const [a, b, weight] of links) {
  if (side.includes(a) !== ___) {
    if (best === null || weight < best[2]) {
      best = [a, b, weight]
    }
  }
}
console.log(best[0] + '-' + best[1] + ' ' + best[2])
`,
      },
      answers: ['side.includes(b)'],
      prints: ['B-C 3'],
      why: 'A link crosses when one end is on the side and the other is not, so the two answers to "is it on this side?" must differ.',
    },
    {
      id: 'minimum-spanning-trees-intro-quiz-swap',
      type: 'order',
      question: 'Put the steps of the argument for the cut property in order.',
      steps: [
        'Take a cheapest tree that leaves out e, the cheapest link across the split.',
        'Add e to it: now there is a cycle.',
        'The cycle crosses the split at e, so it must cross back by another link, f.',
        'f crosses the split, so it costs at least as much as e.',
        'Remove f: every node is still joined, and the total is no bigger.',
      ],
      why: 'The cycle only exists once e is added, f is found on that cycle, its cost is compared with e, and only then can it be swapped out.',
    },
  ],

  takeaways: [
    'A spanning tree joins every node of a connected graph with no cycle, using exactly n − 1 links.',
    'A minimum spanning tree, or MST, is a spanning tree with the smallest total weight; with all weights different there is only one.',
    'A search finds some spanning tree in O(n + m) but ignores the weights; trying every set of links finds the cheapest but explodes.',
    'The cut property: across any split of the nodes, the cheapest crossing link belongs to a minimum spanning tree.',
    'A minimum spanning tree keeps the total small, not each route, and a graph in pieces has none.',
  ],

  related: [
    { lesson: 'kruskal', why: 'Kruskal’s algorithm: the cut property applied to the links, cheapest first.' },
    { lesson: 'union-find-intro', why: 'The structure that checks for cycles in the walkthrough.' },
    { lesson: 'breadth-first-search', why: 'The search that gives a spanning tree, though not the cheapest.' },
    { lesson: 'shortest-path-intro', why: 'The other question about weighted graphs: one cheapest route, not the cheapest network.' },
  ],
}
