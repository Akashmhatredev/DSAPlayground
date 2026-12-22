// Lesson 2 of "Minimum spanning trees". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'kruskal',
  module: 'minimum-spanning-trees',
  title: 'Kruskal’s algorithm',
  summary:
    'Kruskal’s algorithm sorts the links cheapest first and keeps each one whose ends are still in different groups, which union-find answers, until n − 1 links join everything: O(m log m).',

  terms: [
    {
      term: "Kruskal's algorithm",
      meaning: 'A way to build a minimum spanning tree: sort the links cheapest first, and keep each link whose two ends are not yet joined, until n − 1 links are kept.',
    },
  ],

  intro: [
    'The last lesson said what the cheapest network looks like and gave one rule about it, the cut property. This lesson turns that rule into a method, using two tools you already have: sorting, and union-find.',
    'The idea fits in one sentence. Look at the links from cheapest to dearest, and keep every link that joins two nodes that are not joined yet.',
  ],

  why: [
    'Trying every set of n − 1 links finds the cheapest tree, but there are billions of sets in a graph of a few dozen nodes. The cut property says that the cheapest link across any split is safe to take, so you never need to look back or undo a choice.',
    'All that is left is to check quickly whether a link joins two separate groups or closes a cycle. That is exactly the question union-find answers, in a handful of steps.',
  ],

  analogy: [
    'Back in the village, the electrician writes every possible cable run on a card, with its length, and sorts the cards from shortest to longest.',
    'She works down the pile. For each card she asks one question: can power already flow between these two houses along the cable laid so far? If not, she lays the cable. If it can, the cable would only make a loop, so she puts the card aside. When every house is joined, she stops: the cable left on the cards is never needed.',
  ],

  beginner: [
    '**Kruskal\'s algorithm** builds a minimum spanning tree in three steps:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Sort the links by weight, cheapest first.',
        'Start with every node in a group of its own, in a union-find.',
        'Take each link in turn. If its two ends are in different groups, keep it and merge the groups. If they are in the same group, skip it: it would close a cycle. Stop when n − 1 links are kept.',
      ],
    },
    'Here is the village again: A-B 7, A-C 2, B-C 3, B-D 1, C-D 8, D-E 4 and C-E 9.',
    {
      type: 'table',
      caption: 'Kruskal’s algorithm on the village, links cheapest first',
      head: ['Link', 'The groups before it', 'What happens'],
      rows: [
        ['B-D 1', 'Everyone apart', 'Keep it: B and D join.'],
        ['A-C 2', 'B with D', 'Keep it: A and C join.'],
        ['B-C 3', 'B with D, A with C', 'Keep it: the two groups merge.'],
        ['D-E 4', 'A, B, C, D together', 'Keep it: E joins. That is 4 links, so stop.'],
        ['A-B 7', 'Everyone together', 'Skip it: A and B are joined already.'],
        ['C-D 8', 'Everyone together', 'Skip it.'],
        ['C-E 9', 'Everyone together', 'Skip it.'],
      ],
    },
    'The tree is B-D, A-C, B-C and D-E, weighing 10. The code of the demonstration does not stop early: it looks at the last three links too and skips each one, as the table shows.',
    {
      type: 'code',
      code: {
        javascript: `function kruskal(nodes, links) {
  const sorted = links.slice().sort((x, y) => x[2] - y[2])
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  const tree = []
  let total = 0
  for (const [a, b, weight] of sorted) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      continue
    }
    parent.set(topB, topA)
    tree.push(a + '-' + b)
    total += weight
  }
  return [tree, total]
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

const nodes = ['A', 'B', 'C', 'D', 'E']
const [tree, total] = kruskal(nodes, [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      caption: 'Prints B-D, A-C, B-C, D-E, then total 10.',
    },
    'Why is the result the cheapest? Each kept link joins some group to a different one. Split the nodes into that group on one side and everything else on the other. Every cheaper link has been looked at already and lies inside a group, so this link is the cheapest one across the split, and by the cut property it belongs to a minimum spanning tree.',
    'At every step the algorithm takes the best-looking link and never goes back. Here that is safe, because the cut property guarantees each choice.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the village',
      text: 'The electrician never compares whole networks. She only ever asks about the next card on the pile, and the cut property makes sure the shortest card that joins two separate parts of the village is never a mistake.',
    },
  ],

  technical: [
    'Kruskal’s algorithm works straight from an edge list, a plain list of links, so there are no lists of neighbours to build. JavaScript’s sort is stable, so links of equal weight stay in the order they were given.',
    'The cost has two parts. Sorting m links takes O(m log m). Then each link costs two finds, and with union by size and path compression each one is as good as constant: O(m α(n)). So the whole is O(m log m). Because m is at most n², log m is at most 2 log n, so the same cost is often written O(m log n). With plain finds and no union by size, a find can climb a long line, and the loop alone could take O(n × m).',
    'Equal weights. When several links weigh the same, their order decides which tree you get, but never its total. In the graph A-B 2, B-C 2, C-A 2, C-D 1, Kruskal’s algorithm keeps C-D, then A-B and B-C, and skips C-A: total 5. Had C-A come before B-C, it would keep C-A and skip B-C: total 5 again. The reason: once every link of weight w or less has been looked at, the groups are the connected components of those links, whatever order the ties came in. So the same number of links of each weight is kept.',
    'A graph in pieces. The loop ends with fewer than n − 1 links kept. What it has built is the cheapest tree of each piece, which is the best that can be done; checking `tree.length < nodes.length - 1` tells you there is no spanning tree.',
    'Variations. To stop early, end the loop as soon as n − 1 links are kept. To build the most expensive spanning tree instead, sort dearest first. Negative weights need no change: the method only compares weights, it never adds them up along a route.',
  ],

  figures: [
    {
      figure: 'cheapest-first',
      caption: 'Kruskal’s algorithm on the village: the links sorted cheapest first, the first four kept and the last three skipped, and the tree they make, weighing 10.',
    },
  ],

  walkthrough: {
    intro: 'Kruskal’s algorithm with union by size, which stops as soon as it has n − 1 links. It prints every decision, on a small graph where one link has to be skipped.',
    code: {
      javascript: `function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

function union(parent, size, a, b) {
  let topA = find(parent, a)
  let topB = find(parent, b)
  if (topA === topB) {
    return false
  }
  if (size.get(topA) < size.get(topB)) {
    const held = topA
    topA = topB
    topB = held
  }
  parent.set(topB, topA)
  size.set(topA, size.get(topA) + size.get(topB))
  return true
}

function kruskal(nodes, links) {
  const sorted = links.slice().sort((x, y) => x[2] - y[2])
  const parent = new Map()
  const size = new Map()
  for (const node of nodes) {
    parent.set(node, node)
    size.set(node, 1)
  }
  const tree = []
  let total = 0
  for (const [a, b, weight] of sorted) {
    if (tree.length === nodes.length - 1) {
      break
    }
    if (union(parent, size, a, b)) {
      tree.push(a + '-' + b)
      total += weight
      console.log('keep ' + a + '-' + b + ' ' + weight)
    } else {
      console.log('skip ' + a + '-' + b + ' ' + weight)
    }
  }
  if (tree.length < nodes.length - 1) {
    return 'no spanning tree'
  }
  return tree.join(', ') + ', total ' + total
}

console.log(kruskal(['A', 'B', 'C', 'D'], [['A', 'B', 1], ['C', 'D', 4], ['B', 'D', 6], ['A', 'C', 3], ['B', 'C', 2]]))
`,
    },
    steps: [
      { lines: [52], text: 'Four nodes and five weighted links, typed in no particular order.' },
      { lines: [24, 25], text: 'slice copies the links, so the caller’s list is not changed, and the comparator sorts the copy by weight: A-B 1, B-C 2, A-C 3, C-D 4, B-D 6.' },
      { lines: [26, 31], text: 'A union-find kept in two Maps: every node its own parent, every group of size 1.' },
      { lines: [32, 33], text: 'The tree starts empty, with total 0.' },
      { lines: [34, 37], text: 'Take the links in order. Only 0 links are kept, so there is no reason to stop yet.' },
      { lines: [38], text: 'Try to merge the groups of A and B.' },
      { lines: [8, 11], text: 'union finds both tops. A and B are tops of their own groups, so they differ.' },
      { lines: [1, 5], text: 'Each find climbs from parent to parent until it reaches a node that is its own parent.' },
      { lines: [14, 21], text: 'The smaller group goes under the larger, the size is added, and union returns true.' },
      { lines: [39, 41], text: 'So A-B 1 is kept: it prints keep A-B 1.' },
      { lines: [34, 41], text: 'B-C 2: B is in the group of A, C is alone. They merge, and it prints keep B-C 2.' },
      { lines: [9, 12], text: 'A-C 3: both finds give the same top, because A and C are joined through B. union returns false.' },
      { lines: [42, 43], text: 'So it prints skip A-C 3: that link would close the cycle A-B-C.' },
      { lines: [38, 41], text: 'C-D 4 joins D to the big group: keep C-D 4. Three links are kept.' },
      { lines: [35, 36], text: 'Before B-D 6, the loop sees n − 1 = 3 links already kept and stops. B-D is never even looked at.' },
      { lines: [46, 48], text: 'Three links for four nodes: everything is joined, so there is a spanning tree.' },
      { lines: [49], text: 'It returns the tree and its total, and the last line prints A-B, B-C, C-D, total 7.' },
    ],
    output: ['keep A-B 1', 'keep B-C 2', 'skip A-C 3', 'keep C-D 4', 'A-B, B-C, C-D, total 7'],
  },

  complexity: {
    time: {
      summary: 'O(m log m) for m links: the sort is most of the work. The rest, two finds per link, is as good as constant per link.',
      best: 'The links arrive already sorted, cheapest first. The built-in sort, being adaptive, passes over them once, and the loop does a near-constant amount of work per link.',
      average: 'Sorting m links in no order: m × log₂ m comparisons, then the loop.',
      worst: 'The same O(m log m): the sort never takes longer, and the loop never more than m rounds.',
      growth: { best: 'linear', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Sorting m links takes about m × log₂ m comparisons.',
        'The loop runs at most m times, each with two finds, which union by size and path compression keep as good as constant.',
        'So the sort decides the growth. The badge counts the links, m; the nodes only add O(n) to set up the groups.',
      ],
    },
    space: {
      summary: 'The sorted copy of the links, and a parent and a size for each node: O(n + m).',
      growth: 'linear',
      why: ['slice makes a copy of the m links before sorting.', 'The union-find holds two entries for each of the n nodes, and the tree at most n − 1 links.'],
    },
  },

  prosCons: {
    pros: [
      'Short to write once you have union-find: a sort and one loop.',
      'Works straight from a list of links, with no lists of neighbours to build.',
      'O(m log m), quick for graphs with few links.',
      'In a graph in pieces it still gives the cheapest tree of each piece.',
    ],
    cons: [
      'It sorts every link first, even the ones it will never need.',
      'When nearly every pair of nodes is linked, sorting about n² links costs more than growing one tree, as the next lesson does.',
      'It needs a union-find; with plain finds the loop can become slow.',
    ],
  },

  mistakes: [
    {
      title: 'Sorting without a comparator',
      text: 'With no comparator, `sort` turns each link into text such as "A,B,7" and puts the texts in alphabetical order, so the links end up sorted by their names, not their weights. On the village that gives a tree weighing 19.',
      wrong: {
        javascript: `const links = [['A', 'B', 7], ['A', 'C', 2], ['B', 'D', 1]]
const sorted = links.slice().sort()
`,
      },
      right: {
        javascript: `const links = [['A', 'B', 7], ['A', 'C', 2], ['B', 'D', 1]]
const sorted = links.slice().sort((x, y) => x[2] - y[2])
console.log(sorted[0].join(' '))
`,
      },
    },
    {
      title: 'Skipping a link because its ends already have links',
      text: 'A node can have several tree links: in the village, B has two, B-D and B-C. A link is skipped only when its two ends are already in the same group, which only find can tell.',
    },
    {
      title: 'Sorting the caller’s list',
      text: '`sort` changes the array it is called on. Sort a copy made with `slice()`, or the list of links the caller passed in comes back in a different order.',
    },
  ],

  applications: [
    {
      title: 'Planning a network',
      text: 'Cable, pipes or roads that must reach every place at the least total cost can be planned from a list of possible links and their costs, which is exactly what Kruskal’s algorithm takes.',
    },
    {
      title: 'Groups of similar things',
      text: 'Stop Kruskal’s algorithm when k groups are left instead of one. The groups are clusters of similar points, joined by their cheapest links first.',
    },
    {
      title: 'Making mazes',
      text: 'Give every wall of a grid a random weight and run Kruskal’s algorithm on the cells: knocking down a wall is keeping a link. The result is a maze with exactly one path between any two cells.',
    },
  ],

  interview: [
    {
      id: 'kruskal-steps',
      level: 'beginner',
      type: 'concept',
      question: 'Describe Kruskal’s algorithm and its running time.',
      expects: 'Sort the links by weight; start a union-find with every node apart; for each link, keep it and union if its ends have different tops, otherwise skip; stop at n − 1 links. O(m log m), dominated by the sort.',
      approach: 'Say what is sorted, what is checked for each link, and when it stops.',
      steps: ['Sort the m links cheapest first.', 'Make every node its own group.', 'For each link, compare the tops of its two ends.', 'Different: keep the link and merge the groups. Same: skip it.', 'Stop when n − 1 links are kept.'],
      why: 'Each kept link is the cheapest link out of its group, so the cut property makes it safe.',
      alternatives: ['Grow one tree from a start node with a min-heap of links: the next lesson.'],
      hints: ['What order are the links taken in?', 'Which structure says whether two nodes are joined?'],
      followUps: ['What changes if the graph is in pieces?', 'How would you build the most expensive spanning tree?'],
    },
    {
      id: 'kruskal-safe',
      level: 'intermediate',
      type: 'concept',
      question: 'Kruskal’s algorithm never goes back on a choice. Why is it safe to keep the cheapest link that joins two different groups?',
      expects: 'Take the group on one side of the link and everything else on the other: a split. Every cheaper link was looked at earlier and lies inside a group, so this link is a cheapest one across the split. By the cut property it belongs to a minimum spanning tree.',
      approach: 'Find a split for which this link is the cheapest crossing.',
      steps: ['Let the link join group G to some other group.', 'Split the nodes into G and the rest.', 'Every cheaper link was seen before and either kept or skipped, so it lies inside one group and does not cross.', 'So this link is a cheapest one across the split.', 'The cut property says it belongs to a minimum spanning tree.'],
      why: 'Choosing the split well turns each local choice into a case of the cut property.',
      alternatives: [],
      hints: ['Which split makes this link the cheapest crossing?', 'Where are all the cheaper links?'],
      followUps: ['What goes wrong if the links are not sorted?'],
    },
    {
      id: 'kruskal-sort',
      level: 'intermediate',
      type: 'debugging',
      question: 'This should print 10, the weight of the village’s minimum spanning tree. It prints 19. Find the bug.',
      snippet: {
        javascript: `function kruskal(nodes, links) {
  const sorted = links.slice().sort()
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  let total = 0
  for (const [a, b, weight] of sorted) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA !== topB) {
      parent.set(topB, topA)
      total += weight
    }
  }
  return total
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

console.log(kruskal(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]))
`,
      },
      expects: 'The sort has no comparator, so it compares links as text ("A,B,7"), which puts them in order of their names, not their weights. C-E then comes before D-E, so the tree is A-B 7, A-C 2, B-D 1 and C-E 9: 19. Sort with `(x, y) => x[2] - y[2]`.',
      approach: 'Print the sorted links and check that the weights go up.',
      steps: ['The union-find part is right: it skips links inside one group.', 'The order is wrong: `sort()` with no comparator compares text.', 'As text, the links come out in order of their names: A-B, A-C, B-C, B-D, C-D, C-E, D-E. The weights play no part, so C-E 9 is taken before D-E 4 can join E.', 'Add the comparator on the weight.'],
      code: {
        javascript: `function kruskal(nodes, links) {
  const sorted = links.slice().sort((x, y) => x[2] - y[2])
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  let total = 0
  for (const [a, b, weight] of sorted) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA !== topB) {
      parent.set(topB, topA)
      total += weight
    }
  }
  return total
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

console.log(kruskal(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]))
`,
      },
      why: 'The cut property only covers the cheapest link across a split. Taken in any other order, the links kept are still a spanning tree, but not the cheapest.',
      complexity: {
        time: 'O(m log m) for the sort. These plain finds have no union by size, so one can climb up to n − 1 steps, and the loop can cost O(m × n) in the worst case.',
        space: 'O(n + m): the sorted copy of the links and a parent for each node.',
      },
      alternatives: [
        'Keep the comparator and add union by size and path compression, as the lesson does, so that the loop is as good as constant per link.',
        'When the weights are small whole numbers, a counting sort on the weight puts the links in order without comparing them.',
      ],
      hints: ['Is anything wrong with how cycles are found?', 'What does `sort()` compare when it is given no function?'],
      followUps: ['Would sorting numbers alone with `sort()` work?'],
    },
  ],

  exercises: [
    {
      id: 'kruskal-total',
      title: 'The weight of the cheapest tree',
      level: 'intermediate',
      kind: 'function',
      functionName: 'kruskalTotal',
      prompt: [
        'Write `kruskalTotal(nodes, links)` that returns the total weight of a minimum spanning tree of the graph, or -1 if the graph is in pieces. Each link is [a, b, weight].',
      ],
      examples: [
        { input: "kruskalTotal(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])", output: '10' },
        { input: "kruskalTotal(['A', 'B', 'C'], [['A', 'B', 3]])", output: '-1', note: 'C cannot be reached.' },
      ],
      constraints: ['nodes holds 1 to 7 different capital letters.', 'There are 0 to 10 links; weights are whole numbers from -20 to 20. Two links may join the same pair of nodes.'],
      starter: {
        javascript: `function kruskalTotal(nodes, links) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]], returns: 10 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 2], ['B', 'C', 2], ['C', 'A', 2], ['C', 'D', 1]]], returns: 5 },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B', 3], ['B', 'C', 1], ['D', 'E', 2]]], returns: -1 },
        { args: [['A'], []], returns: 0 },
        { args: [['A', 'B', 'C'], [['A', 'B', -3], ['B', 'C', 4], ['A', 'C', -1]]], returns: -4 },
        { args: [['A', 'B'], [['A', 'B', 5], ['A', 'B', 2]]], returns: 2 },
      ],
      hints: ['Sort a copy of the links by weight, with a comparator.', 'Keep a link only when find gives different tops for its two ends, and add its weight.', 'At the end, fewer than n − 1 kept links means the graph is in pieces.'],
      solutions: [
        {
          title: 'Kruskal’s algorithm',
          code: {
            javascript: `function kruskalTotal(nodes, links) {
  const sorted = links.slice().sort((x, y) => x[2] - y[2])
  const parent = new Map()
  const size = new Map()
  for (const node of nodes) {
    parent.set(node, node)
    size.set(node, 1)
  }
  let kept = 0
  let total = 0
  for (const [a, b, weight] of sorted) {
    let topA = find(parent, a)
    let topB = find(parent, b)
    if (topA === topB) {
      continue
    }
    if (size.get(topA) < size.get(topB)) {
      const held = topA
      topA = topB
      topB = held
    }
    parent.set(topB, topA)
    size.set(topA, size.get(topA) + size.get(topB))
    kept++
    total += weight
  }
  if (kept < nodes.length - 1) {
    return -1
  }
  return total
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}
`,
          },
          explanation: 'Links cheapest first; each one that joins two groups is kept and merges them. Of two links between the same pair, the cheaper comes first and the other is skipped. Negative weights need nothing special.',
          complexity: { time: 'O(m log m).', space: 'O(n + m).' },
        },
        {
          title: 'The slow way: try every set of n − 1 links',
          code: {
            javascript: `function kruskalTotal(nodes, links) {
  let best = Infinity
  const chosen = []
  function choose(from) {
    if (chosen.length === nodes.length - 1) {
      const parent = new Map()
      for (const node of nodes) {
        parent.set(node, node)
      }
      let total = 0
      for (const [a, b, weight] of chosen) {
        const topA = find(parent, a)
        const topB = find(parent, b)
        if (topA === topB) {
          return
        }
        parent.set(topB, topA)
        total += weight
      }
      best = Math.min(best, total)
      return
    }
    for (let i = from; i < links.length; i++) {
      chosen.push(links[i])
      choose(i + 1)
      chosen.pop()
    }
  }
  choose(0)
  if (best === Infinity) {
    return -1
  }
  return best
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}
`,
          },
          explanation: 'The method of the last lesson: every set of n − 1 links with no cycle is a spanning tree, and the cheapest one wins. If no set works, the graph is in pieces. Fine for ten links, hopeless for a thousand.',
          complexity: { time: 'Grows with the number of ways to choose n − 1 links out of m: explodes.', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'kruskal-already-laid',
      title: 'Some cable is already laid',
      level: 'advanced',
      kind: 'function',
      functionName: 'cheapestExtra',
      prompt: [
        'Some houses of a village are already joined by cable that is free to use, listed in `laid` as pairs [a, b]. `offers` lists cable runs that could still be laid, as [a, b, cost].',
        'Write `cheapestExtra(nodes, laid, offers)` that returns the least extra cost to join every house, or -1 if the offers cannot join them all.',
      ],
      examples: [
        { input: "cheapestExtra(['A', 'B', 'C', 'D', 'E'], [['A', 'B']], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]])", output: '7' },
        { input: "cheapestExtra(['A', 'B', 'C'], [['A', 'B'], ['B', 'C']], [['A', 'C', 5]])", output: '0' },
      ],
      constraints: ['nodes holds 1 to 7 different capital letters.', 'laid holds 0 to 6 pairs and may contain a loop; offers holds 0 to 10 runs with costs from 1 to 20.'],
      starter: {
        javascript: `function cheapestExtra(nodes, laid, offers) {
  // Your code here
  return -1
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B']], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]], returns: 7 },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C']], [['A', 'C', 5]]], returns: 0 },
        { args: [['A', 'B', 'C', 'D', 'E'], [], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]], returns: 10 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B']], [['B', 'C', 2]]], returns: -1 },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']], []], returns: 0 },
        { args: [['A'], [], []], returns: 0 },
      ],
      hints: ['Start the union-find with the laid cable already merged.', 'Then run Kruskal’s algorithm on the offers, adding only the cost of the runs you keep.', 'Count the groups: start at n, take one away for every merge, laid or bought. One group at the end means everything is joined.'],
      solutions: [
        {
          title: 'Merge the laid cable first, then Kruskal’s algorithm',
          code: {
            javascript: `function cheapestExtra(nodes, laid, offers) {
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  let groups = nodes.length
  for (const [a, b] of laid) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA !== topB) {
      parent.set(topB, topA)
      groups--
    }
  }
  const sorted = offers.slice().sort((x, y) => x[2] - y[2])
  let extra = 0
  for (const [a, b, cost] of sorted) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA !== topB) {
      parent.set(topB, topA)
      groups--
      extra += cost
    }
  }
  if (groups > 1) {
    return -1
  }
  return extra
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}
`,
          },
          explanation: 'The laid cable decides some groups before anything is bought. Kruskal’s algorithm then carries on from those groups, buying the cheapest run that joins two of them each time.',
          complexity: { time: 'O(m log m) for m offers, plus the laid pairs.', space: 'O(n + m).' },
        },
        {
          title: 'Laid cable as runs that cost 0',
          code: {
            javascript: `function cheapestExtra(nodes, laid, offers) {
  const all = []
  for (const [a, b] of laid) {
    all.push([a, b, 0])
  }
  for (const offer of offers) {
    all.push(offer)
  }
  all.sort((x, y) => x[2] - y[2])
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  let groups = nodes.length
  let extra = 0
  for (const [a, b, cost] of all) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA !== topB) {
      parent.set(topB, topA)
      groups--
      extra += cost
    }
  }
  if (groups > 1) {
    return -1
  }
  return extra
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}
`,
          },
          explanation: 'Give each laid run a cost of 0 and put it with the offers. Sorted cheapest first, the free runs come first, so plain Kruskal’s algorithm uses them before paying for anything.',
          complexity: { time: 'O(m log m) for m runs in all.', space: 'O(n + m).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'kruskal',
    input: {
      graph: {
        directed: false,
        nodes: ['A', 'B', 'C', 'D', 'E'],
        links: [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]],
      },
    },
    intro: 'The village, links cheapest first. Watch the parent Map: each kept link merges two groups, and each skipped link has both ends climbing to the same top.',
  },

  experiment: {
    visualizer: 'kruskal',
    intro: 'Change the graph and run Kruskal’s algorithm again. Predict which links are kept before each run.',
    tasks: [
      'Choose "Equal weights". Predict which link is left out, and the total.',
      'Choose "A heavy shortcut". Predict whether A-D 20 is kept, then check.',
      'Choose "In two pieces". Predict how many links are kept, and what the result says.',
      'Back in the village, change D-E from 4 to 10. Predict the new tree and its total before you run it.',
    ],
  },

  quiz: [
    {
      id: 'kruskal-quiz-steps',
      type: 'order',
      question: 'Put the steps of Kruskal’s algorithm in order.',
      steps: [
        'Sort the links cheapest first, and make every node a group of its own.',
        'Take the next link in the sorted order.',
        'Find the groups of its two ends.',
        'If they differ, keep the link and merge the groups; if not, skip it.',
        'Stop when n − 1 links are kept.',
      ],
      why: 'The order and the groups must be ready before the first link is taken, and each link is checked before it is kept.',
    },
    {
      id: 'kruskal-quiz-trace',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function kruskal(nodes, links) {
  const sorted = links.slice().sort((x, y) => x[2] - y[2])
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  const tree = []
  let total = 0
  for (const [a, b, weight] of sorted) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      continue
    }
    parent.set(topB, topA)
    tree.push(a + '-' + b)
    total += weight
  }
  return [tree, total]
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

const [tree, total] = kruskal(['A', 'B', 'C', 'D'], [['A', 'B', 4], ['B', 'C', 1], ['C', 'D', 3], ['A', 'D', 2], ['A', 'C', 5]])
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      answer: ['B-C, A-D, C-D', 'total 6'],
      why: 'Sorted: B-C 1, A-D 2, C-D 3, A-B 4, A-C 5. The first three each join two groups; then A-B and A-C both have ends in the one group left, so they are skipped.',
    },
    {
      id: 'kruskal-quiz-skip',
      type: 'choice',
      question: 'In the village, B-D 1, A-C 2 and B-C 3 have been kept. Why would A-B 7 be skipped?',
      options: [
        { text: 'A and B are in the same group already, so A-B would close a cycle.', correct: true, why: 'A-C and B-C joined A and B through C. find gives both the same top.' },
        { text: 'It is the most expensive link so far.', why: 'Cost alone never decides. A link that joins two groups is kept however heavy it is.' },
        { text: 'A already has a link in the tree.', why: 'A node may have many tree links: B has two already. What matters is whether A and B are joined.' },
        { text: 'B-C and A-B share the node B.', why: 'Sharing a node is normal: B-D and B-C share B and both were kept.' },
      ],
    },
    {
      id: 'kruskal-quiz-condition',
      type: 'bug',
      question: 'This should print 4 links, total 10 for the village. It prints 0 links, total 0. Which line is wrong?',
      code: {
        javascript: `function kruskal(nodes, links) {
  const sorted = links.slice().sort((x, y) => x[2] - y[2])
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  const tree = []
  let total = 0
  for (const [a, b, weight] of sorted) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA !== topB) {
      continue
    }
    parent.set(topB, topA)
    tree.push(a + '-' + b)
    total += weight
  }
  return tree.length + ' links, total ' + total
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

console.log(kruskal(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]))
`,
      },
      line: 12,
      fixed: {
        javascript: `function kruskal(nodes, links) {
  const sorted = links.slice().sort((x, y) => x[2] - y[2])
  const parent = new Map()
  for (const node of nodes) {
    parent.set(node, node)
  }
  const tree = []
  let total = 0
  for (const [a, b, weight] of sorted) {
    const topA = find(parent, a)
    const topB = find(parent, b)
    if (topA === topB) {
      continue
    }
    parent.set(topB, topA)
    tree.push(a + '-' + b)
    total += weight
  }
  return tree.length + ' links, total ' + total
}

function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

console.log(kruskal(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]))
`,
      },
      fixedPrints: ['4 links, total 10'],
      why: 'The test is the wrong way round: it skips every link that joins two groups, and at the start every link does, so nothing is ever kept. Skip a link only when its ends have the same top.',
    },
    {
      id: 'kruskal-quiz-comparator',
      type: 'blank',
      question: 'Fill in the comparator so that the links are taken cheapest first and the program prints the village’s minimum spanning tree.',
      code: {
        javascript: `function find(parent, x) {
  while (parent.get(x) !== x) {
    x = parent.get(x)
  }
  return x
}

const links = [['A', 'B', 7], ['A', 'C', 2], ['B', 'C', 3], ['B', 'D', 1], ['C', 'D', 8], ['D', 'E', 4], ['C', 'E', 9]]
const sorted = links.slice().sort((x, y) => ___)
const parent = new Map([['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D'], ['E', 'E']])
const tree = []
let total = 0
for (const [a, b, weight] of sorted) {
  const topA = find(parent, a)
  const topB = find(parent, b)
  if (topA !== topB) {
    parent.set(topB, topA)
    tree.push(a + '-' + b)
    total += weight
  }
}
console.log(tree.join(', '))
console.log('total ' + total)
`,
      },
      answers: ['x[2] - y[2]', 'x[2]-y[2]'],
      prints: ['B-D, A-C, B-C, D-E', 'total 10'],
      why: 'The weight is the third item of each link, x[2]. A negative result puts x first, so x[2] - y[2] puts the lighter link first. y[2] - x[2] would sort dearest first and build the most expensive tree, 27.',
    },
    {
      id: 'kruskal-quiz-ties',
      type: 'choice',
      question: 'Some links of a graph weigh the same, so it has two different minimum spanning trees. What is true of their totals?',
      options: [
        { text: 'They are equal.', correct: true, why: 'Both are minimum spanning trees, so both have the smallest total there is. Only which of the equal links is used differs.' },
        { text: 'The one Kruskal’s algorithm finds is cheaper.', why: 'Any minimum spanning tree has the smallest possible total; Kruskal’s algorithm just finds one of them.' },
        { text: 'It depends on the start node.', why: 'Kruskal’s algorithm has no start node: it looks at all the links at once, cheapest first.' },
        { text: 'The one with fewer links is cheaper.', why: 'Every spanning tree of n nodes has exactly n − 1 links.' },
      ],
    },
  ],

  takeaways: [
    'Kruskal’s algorithm: sort the links cheapest first, and keep each link whose ends are in different groups, until n − 1 are kept.',
    'Union-find answers "different groups?" for each link, and merges the groups when a link is kept.',
    'Each kept link is the cheapest across the split between its group and the rest, so the cut property makes every choice safe.',
    'O(m log m): the sort is most of the work. Sort a copy, and always with a comparator.',
    'Equal weights can change which tree is built, never its total; a graph in pieces leaves fewer than n − 1 links.',
  ],

  related: [
    { lesson: 'union-find-intro', why: 'The structure that tells Kruskal’s algorithm which links would close a cycle.' },
    { lesson: 'minimum-spanning-trees-intro', why: 'Spanning trees and the cut property, which this algorithm relies on.' },
    { lesson: 'prim', why: 'The other classic method, which grows one tree from a start node.' },
    { lesson: 'graph-representations', why: 'The edge list, the form of graph Kruskal’s algorithm works from.' },
  ],
}
